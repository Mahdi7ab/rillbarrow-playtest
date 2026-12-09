'use strict';
(() => {
 const {t}=FarmI18n;
 const profile=$('#farm-profile'), opener=$('#open-new-game');
 const standaloneOpener=$('#standalone-new-game');
 let activeOpener=opener;
 const dialog=$('#new-game'), restart=$('#restart-game');
 const options=$('#new-game-starts'), status=$('#new-game-status');
 const createButton=$('#create-start'), continueButton=$('#continue-start');
 let selected=startingFarm;
 function availability(preset){
  const active=!referenceMode&&preset===startingFarm;
  try{
   const raw=platform.load(preset.key);
   return {active,exists:active||raw!==null,canContinue:active||!!FarmStarts.load(raw,preset)};
  }catch{return {active,exists:active,canContinue:active,unavailable:true};}
 }
 const visibleStarts=FarmStarts.presets.includes(startingFarm)?FarmStarts.presets:[...FarmStarts.presets,startingFarm];
 const choices=visibleStarts.map(preset=>{
  const row=document.createElement('label'), radio=document.createElement('input');
  const image=document.createElement('img'), copy=document.createElement('span');
  const title=document.createElement('strong'), detail=document.createElement('small');
  row.className='start-option';
  radio.type='radio'; radio.name='start-preset'; radio.value=preset.id;
  radio.setAttribute('aria-labelledby','start-title-'+preset.id);
  radio.setAttribute('aria-describedby','start-detail-'+preset.id);
  image.alt='';image.width=image.height=52;
  title.id='start-title-'+preset.id;title.textContent=t(preset.title);
  detail.id='start-detail-'+preset.id;detail.textContent=t(preset.detail);
  copy.append(title,detail);row.append(radio,image,copy);options.append(row);
  radio.addEventListener('change',()=>{selected=preset;update();});
  return {preset,radio,image,title,detail};
 });
 function update(){
  const {active,exists,canContinue,unavailable}=availability(selected);
  continueButton.hidden=!canContinue;
  continueButton.textContent=t(active?'Return to farm':'Continue saved farm');
  createButton.textContent=t(exists?'Start over':'Start new farm');
  status.toggleAttribute('data-error',!!unavailable);
  status.textContent=t(unavailable?'Browser storage is unavailable.':active?'You are playing this farm.':canContinue?'An autosave is available for this farm.':exists?'This autosave could not be read.':'No autosave yet.');
 }
 function start(){
  try{FarmStarts.start({setItem(key,value){if(!platform.save(key,value))throw new Error('Local save failed');}},selected);}
  catch{
   if(restart.open)restart.close();
   status.setAttribute('data-error','');
   status.textContent=t('Could not save the new farm. No progress was changed.');
   return;
  }
  navigateToStart(selected,{restart:true});
 }
 FarmI18n.onChange(()=>{
  for(const {preset,title,detail} of choices){title.textContent=t(preset.title);detail.textContent=t(preset.detail);}
  if(dialog.open)update();
 });
 function open(event){
  activeOpener=event.currentTarget;
  selected=startingFarm;
  const choice=choices.find(({preset})=>preset===selected);
  choice.radio.checked=true;
  update();dialog.showModal();
  for(const {preset,image} of choices){
   if(!image.getAttribute('src'))image.src='assets/'+preset.image;
  }
  choice.radio.focus({preventScroll:true});
  choice.radio.closest('.start-option').scrollIntoView({block:'nearest'});
 }
 opener.addEventListener('click',open);
 standaloneOpener?.addEventListener('click',open);
 dialog.addEventListener('close',()=>{
  (profile.open?activeOpener:profile.querySelector('summary')).focus({preventScroll:true});
 });
 window.addEventListener('storage',event=>{
  if(dialog.open&&(event.key===selected.key||event.key===null))update();
 });
 continueButton.addEventListener('click',()=>{
  const state=availability(selected);
  if(state.active)dialog.close();
  else if(state.canContinue)navigateToStart(selected);
  else update();
 });
 createButton.addEventListener('click',()=>{
  if(!availability(selected).exists){start();return;}
  $('#restart-copy').textContent=t('Start {farm} from the beginning? This replaces only its autosave. Your manual save and other farms are kept.',{farm:t(selected.title)});
  restart.showModal();
 });
 restart.addEventListener('close',()=>{if(dialog.open)createButton.focus({preventScroll:true});});
 $('#confirm-restart').addEventListener('click',start);
})();
