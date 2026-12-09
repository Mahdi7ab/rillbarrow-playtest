(() => {
  'use strict';

  const TIMEOUT = Symbol('platform timeout');
  const phaseChanges = {
    loadingStart: ['loading', true], loadingFinished: ['loading', false],
    gameplayStart: ['gameplay', true], gameplayStop: ['gameplay', false],
  };

  function browserValue(read) {
    try { return read(); } catch { return undefined; }
  }

  function timeoutMs(value, fallback) {
    return Number.isInteger(value) && value > 0 && value <= 2147483647 ? value : fallback;
  }

  async function bounded(operation, ms) {
    let timer;
    try {
      return await Promise.race([
        operation,
        new Promise(resolve => { timer = setTimeout(resolve, ms, TIMEOUT); }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  const sdkUrls = Object.freeze({
    poki: 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js',
    crazygames: 'https://sdk.crazygames.com/crazygames-sdk-v3.js',
    yandex: '/sdk.js',
  });

  function loadSdk(document, url, signal) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const finish = ok => {
        signal.removeEventListener('abort', abort);
        script.onload = script.onerror = null;
        if (ok) resolve();
        else { script.remove(); reject(new Error('Portal SDK unavailable')); }
      };
      const abort = () => finish(false);
      if (signal.aborted) { abort(); return; }
      signal.addEventListener('abort', abort, { once: true });
      script.async = true;
      script.onload = () => finish(true);
      script.onerror = abort;
      script.src = url;
      document.head.append(script);
    });
  }

  function callbackAd(start, callbacks) {
    return new Promise((resolve, reject) => {
      // Some hosts also return a promise. Only documented callbacks confirm completion.
      Promise.resolve(start(callbacks(resolve))).catch(reject);
    });
  }

  function createPortalAdapter(id, { host = globalThis, loadScript = loadSdk, onHostHold = () => {}, onHostMute = () => {} } = {}) {
    if (!Object.hasOwn(sdkUrls, id)) return null;
    let sdk, player, remoteYandex = {};
    async function readYandex() {
      const data = await player.getData(['rillbarrowProgress']);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid cloud response');
      const slots = Object.hasOwn(data, 'rillbarrowProgress') ? data.rillbarrowProgress : {};
      if (!slots || typeof slots !== 'object' || Array.isArray(slots)) throw new Error('Invalid cloud progress');
      return slots;
    }
    const globalSdk = () => id === 'poki' ? host.PokiSDK : id === 'crazygames' ? host.CrazyGames?.SDK : host.YaGames;
    const notify = event => {
      const method = { loadingStart: 'loadingStart', loadingFinished: 'loadingStop', gameplayStart: 'gameplayStart', gameplayStop: 'gameplayStop' }[event];
      if (id === 'crazygames') return sdk.game?.[method]?.();
      if (id === 'poki') return event === 'loadingFinished' ? sdk.gameLoadingFinished?.() :
        event.startsWith('gameplay') ? sdk[event]?.() : undefined;
      if (event === 'loadingFinished') return sdk.features?.LoadingAPI?.ready?.();
      if (event.startsWith('gameplay')) return sdk.features?.GameplayAPI?.[event === 'gameplayStart' ? 'start' : 'stop']?.();
    };
    async function ad(rewarded) {
      if (id === 'poki') {
        if (rewarded) return (await sdk.rewardedBreak?.(() => {})) === true;
        if (typeof sdk.commercialBreak !== 'function') return false;
        await sdk.commercialBreak(() => {});
        return true; // Break resolved; not an impression count.
      }
      if (id === 'crazygames') {
        if (typeof sdk.ad?.requestAd !== 'function') return false;
        // adError also covers blocked, unfilled and disabled ads.
        return callbackAd(callbacks => sdk.ad.requestAd(rewarded ? 'rewarded' : 'midgame', callbacks),
          finish => ({ adStarted() {}, adFinished: () => finish(true), adError: () => finish(false) }));
      }
      const method = rewarded ? 'showRewardedVideo' : 'showFullscreenAdv';
      if (typeof sdk.adv?.[method] !== 'function') return false;
      return callbackAd(callbacks => sdk.adv[method]({ callbacks }), finish => {
        let credited = false;
        return { onOpen() {}, onRewarded() { credited = true; },
          onClose: shown => finish(rewarded ? credited : shown === true),
          onError: () => finish(false), onOffline: () => finish(false) };
      });
    }
    return {
      id,
      canShowRewarded: () => typeof (id === 'poki' ? sdk?.rewardedBreak :
        id === 'crazygames' ? sdk?.ad?.requestAd : sdk?.adv?.showRewardedVideo) === 'function',
      ...(id === 'crazygames' ? { dataStore: () => sdk.data } : {}),
      async init({ signal }) {
        if (!globalSdk()) await loadScript(host.document, sdkUrls[id], signal);
        if (signal.aborted) return false;
        const source = globalSdk();
        if (typeof source?.init !== 'function') return false;
        const result = await source.init();
        if (result === false || signal.aborted) return false;
        sdk = id === 'yandex' ? result : source;
        if (!sdk) return false;
        if (id === 'yandex') {
          try {
            sdk.on?.('game_api_pause', () => onHostHold(true));
            sdk.on?.('game_api_resume', () => onHostHold(false));
          } catch { /* Optional host events. */ }
        }
        if (id === 'crazygames') {
          try {
            onHostMute(sdk.game?.settings?.muteAudio === true);
            sdk.game?.addSettingsChangeListener?.(settings => onHostMute(settings?.muteAudio === true));
          } catch { /* Optional host settings. */ }
        }
        return true;
      },
      notify,
      getLanguage() {
        if (id === 'crazygames') return sdk?.user?.systemInfo?.locale;
        if (id === 'yandex') return sdk?.environment?.i18n?.lang;
      },
      showInterstitial: () => ad(false), showRewarded: () => ad(true),
      // Poki has no private checkpoint adapter here; never put saves in public-by-code AUDS.
      ...(id !== 'yandex' ? {} : {
        async readCloud() {
          player = await sdk.getPlayer();
          const owner = player.getUniqueID();
          if (typeof owner !== 'string' || !owner || owner.length > 256) throw new Error('Missing cloud owner');
          remoteYandex = await readYandex();
          return { owner, slots: remoteYandex };
        },
        async writeCloud(changes) {
          const latest = await readYandex();
          for (const key of Object.keys(changes)) {
            if (latest[key] !== remoteYandex[key]) throw new Error('Cloud slot changed in another session');
          }
          // Merge unrelated changes from other devices. The SDK has no atomic CAS.
          const next = { ...latest, ...changes }, payload = { rillbarrowProgress: next };
          if (new TextEncoder().encode(JSON.stringify(payload)).length > 190000) throw new Error('Cloud save too large');
          await player.setData(payload, true);
          remoteYandex = next;
        },
      }),
    };
  }

  class PlatformManager {
    #adapter;
    #storage;
    #language;
    #onAdHold;
    #adTimeoutMs;
    #initTimeoutMs;
    #initPromise;
    #ready = false;
    #phases = { loading: false, gameplay: false };
    #pending = [];
    #notifying = false;
    #adBusy = false;
    #cloudKeys = new Set();
    #providerSlots = new Map();
    #providerValues = new Map();
    #scopedKeys = new Set();
    #owner;
    #localScope;
    #dataStore;
    #hydrated = false;
    #dirty = new Map();
    #cloudTimer;
    #cloudWrite;
    #cloudDelay;
    #cloudTimeout;
    #cloudValidators;

    #validCloud(key, text) { return browserValue(() => this.#cloudValidators[key](text)) === true; }

    // Adapter hooks (all optional): init(), notify(event), showInterstitial({ signal }),
    // showRewarded({ signal }). Keep notify and onAdHold synchronous. The hold owns
    // only the ad's pause/mute reason; releasing it must not clear other reasons.
    constructor({
      adapter = null,
      storage = browserValue(() => globalThis.localStorage),
      language = browserValue(() => globalThis.navigator.language),
      onAdHold = () => {},
      adTimeoutMs, initTimeoutMs, cloudDelayMs, cloudTimeoutMs,
    } = {}) {
      this.#adapter = adapter;
      this.#localScope = adapter?.id === 'crazygames' || adapter?.id === 'yandex' ? adapter.id : null;
      this.#storage = storage;
      // CrazyGames requires English when the SDK locale is unavailable. Do not
      // infer it from the browser, country, or account state (including before init).
      this.#language = adapter?.id === 'crazygames' ? 'en' : (typeof language === 'string' && language.trim() || 'en');
      this.#onAdHold = onAdHold;
      this.#adTimeoutMs = timeoutMs(adTimeoutMs, 30000);
      this.#initTimeoutMs = timeoutMs(initTimeoutMs, 5000);
      this.#cloudDelay = timeoutMs(cloudDelayMs, 10000);
      this.#cloudTimeout = timeoutMs(cloudTimeoutMs, 2500);
    }

    // One attempt per manager. False means the optional adapter failed and local
    // storage/language still work. An absent adapter is normal standalone mode.
    init() {
      return this.#initPromise ??= Promise.resolve().then(async () => {
        if (!this.#adapter) return true;
        const controller = new AbortController();
        try {
          const operation = Promise.resolve(this.#adapter.init?.({ signal: controller.signal }));
          const result = await bounded(operation, this.#initTimeoutMs);
          if (result !== false && result !== TIMEOUT) {
            this.#ready = true;
            const language = browserValue(() => this.#adapter.getLanguage?.());
            if (typeof language === 'string' && browserValue(() => new Intl.Locale(language.trim()))) {
              this.#language = language.trim();
            }
            this.#flushNotifications();
            return true;
          }
        } catch { /* The host must not prevent local play. */ }
        controller.abort();
        this.#adapter = null;
        this.#pending.length = 0;
        return false;
      });
    }

    // True means a state transition was accepted, not that the host received it.
    // Queue transitions during boot; once ready, dispatch in the same call stack.
    notify(event) {
      if (typeof event !== 'string' || !Object.hasOwn(phaseChanges, event)) return false;
      const [phase, active] = phaseChanges[event];
      if (this.#phases[phase] === active) return false;
      this.#phases[phase] = active;
      if (this.#adapter) {
        this.#pending.push(event);
        this.#flushNotifications();
      }
      return true;
    }

    #flushNotifications() {
      if (!this.#ready || this.#notifying) return;
      this.#notifying = true;
      try {
        for (const event of this.#pending) {
          try { Promise.resolve(this.#adapter.notify?.(event)).catch(() => {}); }
          catch { /* A host notification is best-effort. */ }
        }
      } finally {
        this.#pending.length = 0;
        this.#notifying = false;
      }
    }

    getLanguage() { return this.#language; }

    get provider() { return this.#ready ? this.#adapter.id ?? 'custom' : 'standalone'; }

    // Run once before inputs or ticks start, with schema checks supplied by the game.
    // An unreadable or conflicting remote slot is never overwritten by a fresh town.
    async hydrate(validators) {
      if (!this.#ready || this.#hydrated) return;
      this.#hydrated = true;
      this.#cloudValidators = validators;
      try {
        const keys = Object.keys(validators);
        if (typeof this.#adapter.dataStore === 'function') {
          this.#dataStore = this.#adapter.dataStore();
          for (const key of keys) {
            try {
              const raw = this.#dataStore.getItem(key);
              // An empty SDK slot is authoritative; never seed another account from localStorage.
              if (raw === null || (typeof raw === 'string' && validators[key](raw))) {
                this.#providerSlots.set(key, raw);
                this.#providerValues.set(key, raw);
              }
            } catch { /* Disabled data module: use browser storage. */ }
          }
          return;
        }
        if (typeof this.#adapter.readCloud !== 'function') return;
        const response = await bounded(Promise.resolve(this.#adapter.readCloud(keys)), this.#cloudTimeout);
        if (!response || typeof response.owner !== 'string' || !response.slots) return;
        this.#owner = encodeURIComponent(response.owner);
        this.#scopedKeys = new Set(keys);
        const remote = response.slots;
        for (const key of keys) {
          const raw = Object.hasOwn(remote,key) ? remote[key] : null;
          try {
            const localKey = this.#localKey(key);
            const local = this.#storage.getItem(localKey);
            if (raw !== null && (typeof raw !== 'string' || !validators[key](raw))) continue;
            const baselineKey = localKey + '.confirmed';
            const baseline = this.#storage.getItem(baselineKey);
            const localValid = local !== null && validators[key](local);
            // A missing remote value after a confirmed save may be a deletion; don't re-create it silently.
            if (raw === null && baseline !== null) continue;
            if (raw !== null && localValid && raw !== local && raw !== baseline && local !== baseline) continue;
            if (raw !== null && raw !== local && (!localValid || local === baseline)) this.#storage.setItem(localKey, raw);
            if (raw !== null && raw !== baseline) browserValue(() => this.#storage.setItem(baselineKey, raw));
            this.#cloudKeys.add(key);
            if (localValid && local !== raw && (raw === null || (raw === baseline && local !== baseline))) this.#mirrorSave(key, local);
          } catch { /* Storage or validation failure isolates this slot. */ }
        }
      } catch { /* A failed read must never authorize writes. */ }
    }

    #localKey(key) {
      if (this.#scopedKeys.has(key)) return 'rillbarrow.yandex.' + this.#owner + '.' + key;
      return this.#localScope && key.startsWith('rillbarrow.') && key !== 'rillbarrow.profile.name'
        ? 'rillbarrow.' + this.#localScope + '.fallback.' + key : key;
    }

    restoreCheckpoint(restore, farmKey, checkpoint) {
      // FarmSaves owns validation/rollback; the SDK sees only a committed farm.
      restore({
        getItem: key => this.#storage.getItem(this.#localKey(key)),
        setItem: (key, value) => {
          if (key === farmKey && this.#providerSlots.has(key)) {
            if (!this.save(key, value)) throw new Error('Save unavailable');
          } else this.#storage.setItem(this.#localKey(key), value);
        },
        removeItem: key => this.#storage.removeItem(this.#localKey(key)),
      }, farmKey, checkpoint);
      if (!this.#providerSlots.has(farmKey)) this.#mirrorSave(farmKey, JSON.stringify(checkpoint.farm));
    }

    #mirrorSave(key, text) {
      if (!this.#cloudKeys.has(key) || !this.#validCloud(key, text)) return;
      this.#dirty.set(key, text);
      this.#scheduleCloud();
    }

    #scheduleCloud() {
      if (this.#dirty.size && !this.#cloudTimer && !this.#cloudWrite) {
        this.#cloudTimer = setTimeout(() => { this.#cloudTimer = undefined; void this.flushCloud(); }, this.#cloudDelay);
      }
    }

    // Keep at most one write in flight, even if the SDK stalls. A failed batch is
    // not retried automatically; a subsequent local save can enqueue a new batch.
    flushCloud() {
      if (this.#cloudTimer) clearTimeout(this.#cloudTimer);
      this.#cloudTimer = undefined;
      if (this.#cloudWrite) return this.#cloudWrite;
      if (!this.#dirty.size) return Promise.resolve(false);
      const changes = Object.fromEntries(this.#dirty);
      this.#dirty.clear();
      const write = Promise.resolve().then(() => this.#adapter.writeCloud(changes));
      this.#cloudWrite = write.then(() => {
        for (const [key, value] of Object.entries(changes)) browserValue(() => this.#storage.setItem(this.#localKey(key) + '.confirmed', value));
        return true;
      }, () => false).finally(() => {
        this.#cloudWrite = undefined;
        this.#scheduleCloud();
      });
      return this.#cloudWrite;
    }

    // The local commit is authoritative for the action; cloud failures stay isolated.
    save(key, text) {
      if (typeof text !== 'string') return false;
      if (this.#providerSlots.has(key) && this.#validCloud(key, text)) {
        try {
          // The SDK switches data when the player signs in/out. Do not copy a
          // running town onto a different account after the backing slot changes.
          if (this.#dataStore.getItem(key) === this.#providerValues.get(key)) {
            this.#dataStore.setItem(key, text);
            this.#providerValues.set(key, text);
            this.#providerSlots.set(key, text);
            return true;
          }
        } catch { /* Fall back locally without ever seeding the SDK slot. */ }
      }
      try {
        this.#storage.setItem(this.#localKey(key), text);
        if (this.#providerSlots.has(key)) this.#providerSlots.set(key,text);
        else this.#mirrorSave(key, text);
        return true;
      } catch { return false; }
    }

    load(key) {
      if (this.#providerSlots.has(key)) return this.#providerSlots.get(key);
      try {
        const text = this.#storage?.getItem(this.#localKey(key));
        return typeof text === 'string' ? text : null;
      } catch { return null; }
    }

    get canShowRewarded() {
      return this.#ready && browserValue(() => typeof this.#adapter.showRewarded === 'function' &&
        (this.#adapter.canShowRewarded?.() ?? true)) === true;
    }

    showInterstitial() { return this.#showAd('showInterstitial'); }
    async showRewarded({ isCurrent = () => true, grant } = {}) {
      if (!await this.#showAd('showRewarded')) return false;
      // A caller can bind the verified completion to an eligible town/offer.
      try {
        if (isCurrent() !== true) return false;
        return grant ? grant() === true : true;
      } catch { return false; }
    }

    async #showAd(method) {
      if (!this.#ready || this.#adBusy) return false;
      let show;
      try { show = this.#adapter[method]; } catch { return false; }
      if (typeof show !== 'function') return false;
      const controller = new AbortController();
      this.#adBusy = true;
      let operation;
      let timedOut = false;
      try {
        this.#onAdHold(true);
        operation = Promise.resolve(show.call(this.#adapter, { signal: controller.signal }));
        const result = await bounded(operation, this.#adTimeoutMs);
        timedOut = result === TIMEOUT;
        return result === true;
      } catch {
        return false;
      } finally {
        if (timedOut) controller.abort();
        try { this.#onAdHold(false); } catch { /* Never strand the manager's ad lock. */ }
        const unlock = () => { this.#adBusy = false; };
        // Release gameplay/audio on time even if a host ignores abort. Do not
        // open a second ad until that host operation actually settles.
        if (timedOut) operation.then(unlock, unlock);
        else unlock();
      }
    }
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { PlatformManager, createPortalAdapter };
  else Object.assign(globalThis, { PlatformManager, createPortalAdapter });
})();
