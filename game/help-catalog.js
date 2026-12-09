'use strict';
const FarmHelp=((sim,shop,classic)=>{
 const {names,price,storageLimits,firstBuild,buildRequirements,guideCrop,guideBatches,tradeRoutes}=sim;
 const notes={
  house:'Adds one Farmer. Keep the entrance open so the Farmer can carry water and deliver harvests.',
  lumberjack:'Adds one Lumberjack to cut trees and haul wood to a Wood Shed or Lumber Yard.',
  logger:'Adds one Logger. Loggers cut trees and haul wood without the Lumberjack’s meadow movement delay.',
  workerhouse:'Adds one Industrial Worker to pick up finished goods and deliver them to storage. Keep pickup and storage entrances reachable.',
  rancherhouse:'Adds one Rancher to deliver Eggs, Milk and Wool to a Storehouse.',
  builderhouse:'Adds a Builder only in First Build. Outside that tutorial it is a model preview.',
  well:'A Farmer collects one bucket at a time for Wheat, Cocoa and Strawberries. The Well does not supply the Water Facility.',
  windpump:'A Farmer can collect a crop bucket here just like at a Well. It does not water fields passively or supply the Water Facility.',
  waterpump:'Passively waters Wheat, Cocoa and Strawberries on the surrounding eight plots, including diagonals, while the pump shares an edge with a Pond. It does not supply the Water Facility.',
  waterfacility:'The Water Facility makes Water Drums without a water source. It does not use Well or Wind Pump buckets or passive water from a Water Pump. Newly opened facilities need one Wood delivered by a forestry worker per drum.',
  turbine:'The Wind Turbine makes one Energy per fixed cycle. There is no wind modifier: nearby buildings, including edge-adjacent or diagonal Wind Mills, do not change the cycle time.',
  road:'Connect work sites and storage. Workers usually cross roads faster than meadow.',
  paved:'Supports buildings that require paved access, such as a Refinery or Shallow Mine.',
  depot:'Load one eligible good at the Trade Depot. Choose a destination and select Sell: cargo and Gasoline leave immediately, but cash and stars arrive only when the truck returns.',
  winery:'The Winery starts a batch when its grapes and Oak Barrel are in stock. Finished wine waits at the Winery if the Storehouse is missing or full.',
  silo:'Holds delivered crops and Feed from the Feed Mill. Ranch buildings draw Feed directly from the shared Silo stock. Leave a clear route to the Silo entrance for crop deliveries.',
  feedmill:'Uses Wheat from shared stock and sends finished Feed directly to the Silo. If the Silo is missing or full, finished Feed waits at the mill. The Chicken Coop, Sheep Pen and Milk Barn draw Feed from the Silo stock without a worker or Trough.',
  store:'Holds finished goods such as Cotton Yarn and Eggs. Leave its entrance clear for Ranchers.',
  woodshed:'Holds Wood and Oak Wood in the shared forestry pool. It shows finished Lumber only while a Lumber Yard exists; Industrial Workers unload Lumber at a Lumber Yard, not a Wood Shed. Keep the entrance clear for forestry workers and Millers.',
  lumberyard:'Shares forestry stock with Wood Sheds. If the town has at least one Lumber Yard, finished Lumber goes into this shared pool. Industrial Workers need a reachable Lumber Yard entrance.',
  warehouse:'Holds industrial goods such as Water Drums and Energy. Oak Barrel always goes here. Lumber goes here only if there is no Lumber Yard. Industrial Workers use its entrance when assigned to deliveries.',
  candyshop:'Candy Canes can be shipped. Chocolate Covered Strawberries go to the Storehouse and cannot be shipped.',
  chocolate:'Chocolate Bars, Fancy Cake and Decorative Cake go to the Storehouse and cannot be shipped.',
  bakery:'Baguette can be made and stored, but the Trade Depot cannot ship it. Butter and Dough can be shipped.',
  shallowmine:'Compared with an Iron Mine, each ore takes twice as long. A mountain is not required.',
  nuclearpower:'While placed, supplies up to 2 Energy per batch across a shared edge and 1 two steps away (including a diagonal). Only the strongest reactor counts. This reduces Energy taken from stock; it does not fill the Warehouse. Stored Energy production is separate.',
  fuelstore:'Crude Oil, Petroleum and Jet Fuel share one town-wide pool across all Fuel Storage buildings. Truck Gasoline uses a separate gauge and takes no slots.',
  trough:'Preview only: the Trough does not store or deliver Feed and is not needed for ranch production.', pasture:'Preview only: grazing is not active.',
  atv:'Preview only: ranch transport is not active.', beehive:'Preview only: honey and pollination are not active.',
  beekeeper:'Preview only: does not add a worker.', duckhouse:'Preview only: does not add a worker and does not produce goods.',
  tractor:'Preview only: does not add a worker or harvest crops.', tradepier:'Preview only: water shipments are not active.',
  freightpier:'Preview only: water shipments are not active.', boxingfacility:'Preview only: packing is not active.',
  forklift:'Preview only: cargo transport is not active.', clayfield:'Preview only: clay collection is not active.',
  wildclover:'Preview only: has no gameplay effects.'
 };
 // Russian prose stays in the guide; recipes, keys and numeric requirements stay shared.
 const russianNotes={
  house:'Добавляет фермера. Оставьте вход свободным, чтобы он мог носить воду и доставлять урожай.',
  lumberjack:'Лесоруб рубит деревья и носит древесину в сарай или на лесобазу.',
  logger:'Заготовщик рубит деревья и носит древесину. На лугу он не замедляется, в отличие от лесоруба.',
  workerhouse:'Промышленный рабочий доставляет готовые товары в хранилища. Оставьте проходы свободными.',
  rancherhouse:'Животновод доставляет яйца, молоко и шерсть в кладовую.',
  builderhouse:'Строитель работает только в режиме «Первые шаги». В других режимах это макет.',
  well:'Фермер берёт по одному ведру для пшеницы, какао и клубники. Станцию розлива колодец не питает.',
  windpump:'Фермер берёт здесь ведро воды, как из колодца. Пассивного полива и подачи воды на станцию розлива нет.',
  waterpump:'Если насос граничит с прудом, он поливает пшеницу, какао и клубнику на восьми соседних участках. Станцию розлива не питает.',
  waterfacility:'Производит бочки воды без источника воды: вёдра и пассивный полив не нужны. Для каждой бочки на новой станции лесоруб приносит одну древесину.',
  turbine:'Производит одну единицу энергии за цикл. Соседние мельницы не влияют на длительность цикла.',
  road:'Соединяет постройки и хранилища. По дороге рабочие обычно идут быстрее, чем по лугу.',
  paved:'Нужна для зданий, требующих асфальта, например НПЗ или неглубокой шахты.',
  depot:'Выберите товар и пункт назначения, затем нажмите «Продать». Груз и бензин списываются сразу, а деньги и звёзды начисляются только по возвращении грузовика.',
  winery:'Винодельня начинает работу, когда в запасе есть нужный виноград и дубовая бочка. Если кладовой нет или она заполнена, готовое вино ждёт на винодельне.',
  silo:'Хранит доставленный урожай и корм. Животноводческие постройки берут корм из общих запасов. Оставьте вход свободным.',
  feedmill:'Перерабатывает пшеницу в корм и отправляет его в элеватор. Если там нет места или элеватора нет, корм ждёт в цехе.',
  store:'Хранит готовые товары, например пряжу и яйца. Оставьте вход свободным для животноводов.',
  woodshed:'Общие запасы древесины и дуба. Пиломатериалы отображаются здесь только при наличии лесобазы и доставляются на лесобазу, а не в сарай.',
  lumberyard:'Делит запасы с дровяными сараями. При наличии лесобазы пиломатериалы поступают сюда. Оставьте вход свободным.',
  warehouse:'Хранит промышленные товары: бочки воды, энергию и дубовые бочки. Пиломатериалы поступают сюда, только если нет лесобазы.',
  candyshop:'Леденцы можно продать. Клубника в шоколаде идёт в кладовую и не продаётся.',
  chocolate:'Плитки шоколада, праздничные и украшенные торты идут в кладовую и не продаются.',
  bakery:'Багет можно произвести и хранить, но не продавать. Масло и тесто можно отправить на продажу.',
  shallowmine:'Цикл добычи каждой руды вдвое дольше, чем в железной шахте. Гора не нужна.',
  nuclearpower:'Даёт до 2 ед. энергии на соседнем по стороне участке и 1 ед. на расстоянии двух шагов, в том числе по диагонали. Учитывается лишь самая сильная станция. Местная энергия уменьшает расход запасов и не поступает на склад.',
  fuelstore:'Сырая нефть, нефтепродукты и авиатопливо занимают общие места хранения. Бензин идёт в отдельный бак грузовика.',
  trough:'Макет: не хранит и не доставляет корм, для животноводства не нужна.',pasture:'Макет: выпас пока недоступен.',
  atv:'Макет: перевозки по ферме пока недоступны.',beehive:'Макет: мёд и опыление пока недоступны.',
  beekeeper:'Макет: не добавляет рабочего.',duckhouse:'Макет: не добавляет рабочего и не производит товары.',
  tractor:'Макет: не добавляет рабочего и не собирает урожай.',tradepier:'Макет: водные перевозки пока недоступны.',
  freightpier:'Макет: водные перевозки пока недоступны.',boxingfacility:'Макет: упаковка пока недоступна.',
  forklift:'Макет: перевозки пока недоступны.',clayfield:'Макет: добыча глины пока недоступна.',wildclover:'Макет: не влияет на игру.'
 };
 const russianSections={
  "Rillbarrow trade routes":"Торговые маршруты Риллбарроу",
  "{route}: {time} seconds per round trip · Fuel: {fuel}":"{route}: {time} с игрового времени на рейс, бензин: {fuel} ед.",
  "Both routes pay the same for {lot} units of the same product. You can send one shipment at a time.":"За {lot} ед. одного и того же товара платят одинаково на обоих маршрутах. Одновременно возможен только один рейс.",
  "This farm starts with a ripe Chardonnay vine and a ripe oak, not a stockpile of grapes or barrels.":"В начале на ферме уже созрели одна лоза Шардоне и один дуб, но запасов винограда и бочек нет.",
  "Farmers bring grapes to the Silo. Forestry workers haul Oak Wood to shared forestry storage; the Lumber Mill turns it into Oak Barrels for the Warehouse.":"Фермеры несут виноград в элеватор, а лесорубы — дубовую древесину в общее хранилище. Лесопилка делает из неё дубовые бочки для склада.",
  "The Winery turns grapes and barrels into wine for the Storehouse. No Glass Factory is needed. You can sell the starter Wheat while the first wine is in the works.":"Винодельня делает из винограда и бочек вино для кладовой. Стекольный завод не нужен. Пока готовится первое вино, можно продать начальный запас пшеницы."
 };
 function localGuide(key,locale){
  const number=locale?.number??money;
  const t=(text,args={})=>{
   const message=locale?.language==='ru'?russianSections[text]:undefined;
   return message?message.replace(/\{(\w+)\}/g,(token,id)=>args[id]??token):
    locale?.t(text,args)??text.replace(/\{(\w+)\}/g,(token,id)=>args[id]??token);
  };
  if(key==='depot')return {
   searchTerms:[tradeRoutes.market.name,tradeRoutes.junction.name],
   sections:[{heading:t('Rillbarrow trade routes'),lines:[
    ...Object.values(tradeRoutes).map(({name,seconds,fuel})=>t('{route}: {time} seconds per round trip · Fuel: {fuel}',{
     route:t(name),time:number(seconds),fuel:number(fuel)
    })),
    t('Both routes pay the same for {lot} units of the same product. You can send one shipment at a time.',{lot:number(classic.lot)})
   ]}]
  };
  if(key==='winery')return {
   searchTerms:['Vineyard Cellar'],
   sections:[{heading:t('Vineyard Cellar'),lines:[
    t('This farm starts with a ripe Chardonnay vine and a ripe oak, not a stockpile of grapes or barrels.'),
    t('Farmers bring grapes to the Silo. Forestry workers haul Oak Wood to shared forestry storage; the Lumber Mill turns it into Oak Barrels for the Warehouse.'),
    t('The Winery turns grapes and barrels into wine for the Storehouse. No Glass Factory is needed. You can sell the starter Wheat while the first wine is in the works.')
   ],links:['vines','oakfarm','lumbermill','depot']}]
  };
  return {};
 }
 function russianEntry(item,mode,locale){
  const {name,good,number,t}=locale;
  if(!item)return null;
  const {key,group,crop,recipes}=item,{road,pond,edge,upgrade}=buildRequirements(key);
  const firstMill=key==='mill'&&mode===firstBuild.mode;
  const buildSteps=[edge?'Выберите свободный участок луга на краю карты. Сначала снесите существующий торговый пункт.':
   upgrade?'Выберите луг или грунтовую дорогу для улучшения.':'Выберите свободный участок луга.'];
  if(road||pond)buildSteps.push('Участок должен граничить по стороне '+[road==='paved'?'с асфальтовой дорогой':road==='any'?'с грунтовой или асфальтовой дорогой':null,pond?'с прудом':null].filter(Boolean).join(' и ')+'.');
  buildSteps.push('Откройте «Магазин → '+t(group)+'» и выберите «'+name(key,item.title)+'»'+(price[key]?' · $'+number(price[key]):' · Бесплатно')+'.');
  if(firstMill)buildSteps.push('Строитель принесёт древесину: '+number(firstBuild.wood)+' ед. После доставки подождите '+number(firstBuild.ticks)+' с и нажмите «Открыть».');
  const work=[];
  if(russianNotes[key])work.push(russianNotes[key]);
  if(storageLimits[key])work.push('Добавляет места в общее хранилище: '+number(storageLimits[key])+'.');
  if(crop){
   if(crop.water)work.push('Вода: '+number(crop.water)+' ед. из прудов, насоса или вёдер фермера.');
   work.push('Время роста: '+number(crop.ticks)+' с. '+(crop.forestry?'Лесоруб или заготовщик несёт ресурс «'+good(crop.output)+'» в сарай или на лесобазу.':'Фермер несёт урожай «'+good(crop.output)+'» в элеватор.')+' Нужны свободный проход и место в хранилище.');
  }
  if(firstMill)work.push('Выберите рецепт в меню производства. Мельница запускается автоматически, а мельник носит сырьё из доступных хранилищ по одной единице.');
  else if(recipes.length>1)work.push('Выберите здание и рецепт в меню производства или в сведениях об участке.');
  if(key==='mill'&&!firstMill)work.push('Мельник забирает сырьё у входов в хранилища. Соседние мельницы могут замедлить помол.');
  if(key==='refinery')work.push('Выберите нефтепродукты, чтобы переработать сырую нефть, затем бензин, чтобы заправить грузовик. Авиатопливо идёт на продажу, а не в бак грузовика.',
   'Сырая нефть, нефтепродукты и авиатопливо занимают общий запас. Для бензина нужно топливное хранилище, но он идёт в бак даже при заполненных запасах.',
   'Нефтепродукты и авиатопливо резервируют место в хранилище с учётом расхода сырья. Рецепт нельзя менять до доставки партии.',
   'Нефтяная качалка даёт сырую нефть, ветрогенератор — энергию, а станция розлива — бочки воды. Энергия и вода хранятся на складе.');
  if(['coop','sheeppen','milkbarn'].includes(key))work.push('Корм поступает из элеватора без кормушки и доставки. Товары идут в кладовую напрямую, если нет дома животновода. Если он есть, рабочему нужен свободный проход.');
  if(key==='waterfacility')work.push('Если склада нет или он заполнен, готовая бочка ждёт доставки.', 'Без дома рабочего бочки идут на склад напрямую. В остальных случаях их носит рабочий; оставьте проходы свободными.');
  if(['sandmine','glassfactory','steelmill','lumbermill','powerplant','nuclearpower','turbine','ironmine','shallowmine'].includes(key))work.push('Если есть рабочий, оставьте свободным путь от производства до хранилища.');
  return {...item,buildSteps,work,...localGuide(key,locale)};
 }
 const money=n=>n.toLocaleString('en-US');
 function entry(key,mode,locale){
  if(locale?.language==='ru')return russianEntry(entry(key,mode),mode,locale);

  const group=shop.category(key);
  if(!group)return null;
  const {road,pond,edge,upgrade}=buildRequirements(key), crop=guideCrop(key), recipes=guideBatches(key);
  const firstMill=key==='mill'&&mode===firstBuild.mode;
  const buildSteps=[edge?'Select empty meadow on the edge of the farm. Remove any existing Trade Depot first.':
   upgrade?'Select empty meadow or a Dirt Road to upgrade.':'Select an empty meadow plot.'];
  if(road||pond)buildSteps.push('The plot must share an edge with '+[road==='paved'?'a Paved Road':road==='any'?'a Dirt Road or Paved Road':null,pond?'a Pond':null].filter(Boolean).join(' and ')+'.');
  buildSteps.push('Open Shop → '+group+' and choose '+names[key][0]+(price[key]?' · $'+money(price[key]):' · Free')+'.');
  if(firstMill)buildSteps.push('A Builder from a Builder House brings '+firstBuild.wood+' Wood. Wait '+firstBuild.ticks+' farm seconds after delivery, then select Open.');
  const work=[];
  if(notes[key])work.push(notes[key]);
  if(storageLimits[key])work.push('Adds '+storageLimits[key]+' slots to the shared storage pool.');
  if(crop){
   if(crop.water)work.push('Supply '+crop.water+' water from Ponds, a Water Pump, or buckets delivered by a Farmer.');
   work.push('Allow '+crop.ticks+' farm seconds for growth. '+(crop.forestry?
    'A Lumberjack or Logger brings '+crop.output+' to a reachable Wood Shed or Lumber Yard with space.':
    'A Farmer delivers '+crop.output+' to a reachable Silo with space.'));
  }
  if(firstMill)work.push('Select a recipe in Craft. The mill starts automatically; the Miller brings ingredients from reachable storage one at a time.');
  else if(recipes.length>1)work.push('Select the building and choose a recipe with Craft or in its plot details.');
  if(key==='mill'&&!firstMill)work.push('A Miller picks up ingredients at storage doors. Nearby Wind Mills can slow a batch.');
  if(key==='refinery')work.push(
   'Choose Petroleum to refine Crude Oil, then Gasoline to refuel the truck. Jet Fuel is trade cargo, not truck fuel.',
   'Crude Oil, Petroleum and Jet Fuel share the town-wide Fuel Storage pool. Gasoline needs a Fuel Storage building to be delivered, but goes straight to the truck fuel gauge even if the pool is full.',
   'Jet Fuel only starts if there is an unreserved slot after accounting for the Petroleum it will consume. Petroleum and Jet Fuel batches reserve a slot against Oil Pump deliveries. Once a batch starts, its recipe stays locked until delivery.',
   'Use an Oil Pump for Crude Oil, a Wind Turbine for Energy, and a Water Facility for Water Drums. Energy and Water Drums are stored in the Warehouse.');
  if(['coop','sheeppen','milkbarn'].includes(key))work.push('Uses Feed from shared Silo stock without a Trough or physical feed delivery. Finished goods go directly to the Storehouse unless you have a Rancher House; then keep the pickup and Storehouse entrances reachable for the Rancher.');
  if(key==='waterfacility')work.push(
   'If the Warehouse is missing or full, the Facility holds one finished drum until it can be delivered.',
   'With no Worker House, drums go directly into the Warehouse. Otherwise, an Industrial Worker carries them; keep the pickup and Warehouse entrances reachable.');
  if(['sandmine','glassfactory','steelmill','lumbermill','powerplant','nuclearpower','turbine','ironmine','shallowmine'].includes(key))
   work.push('When a Worker House is staffed, keep pickup and storage routes clear for the Industrial Worker.');
  return {key,title:names[key][0],group,buildSteps,work,crop,recipes,...localGuide(key,locale)};
 }
 function entries(mode,locale){return shop.keys().map(key=>entry(key,mode,locale)).sort((a,b)=>a.title.localeCompare(b.title,'en'));}
 function outputOf(item,good){return item.crop?.output===good||item.recipes.some(batch=>batch.output===good);}
 function sources(items,good){return items.filter(item=>outputOf(item,good));}
 function search(items,query,locale){
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(item=>{
   const terms=item.searchTerms??[];
   const text=[item.title,item.group,item.crop?.output,...item.recipes.map(batch=>batch.output),...terms].join(' ').toLowerCase();
   return locale?.language==='ru'?
    locale.matches(query,text,...terms.map(term=>locale.t(term)),locale.name(item.key,item.title),locale.t(item.group),...(item.crop?[locale.good(item.crop.output)]:[]),...item.recipes.map(batch=>locale.good(batch.output))):
    words.every(word=>text.includes(word));
  });
 }
 function destination(key,batch,locale){
  if(key==='refinery'&&batch.output==='Gasoline')return locale?.t('Truck fuel gauge · requires Fuel Storage')??'Truck fuel gauge · requires Fuel Storage';
  if(key==='lumbermill'&&batch.output==='Lumber')return locale?.t('Shared forestry pool if a Lumber Yard exists; otherwise Warehouse')??'Shared forestry pool if a Lumber Yard exists; otherwise Warehouse';
  return batch.storage?(locale?.name(batch.storage,names[batch.storage][0])??names[batch.storage][0]):locale?.t('Town inventory')??'Town inventory';
 }
 return {entry,entries,search,sources,destination};
})(typeof module==='undefined'?{names,price,storageLimits,firstBuild,buildRequirements,guideCrop,guideBatches,tradeRoutes}:require('./sim.js'),
 typeof module==='undefined'?FarmShop:require('./shop.js'),
 typeof module==='undefined'?Classic:require('../data/classic.js'));
if(typeof module!=='undefined')module.exports=FarmHelp;
