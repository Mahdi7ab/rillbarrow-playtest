'use strict';

// Authored starting layouts. The simulation and Classic balance are shared.
const FarmStarts=(()=>{
 const sim=typeof module==='undefined'?{N,orchardProfile,freshOrchardProgression,fresh,freshFirstBuild,firstBuild,freshTownProgression,townProgression,millAtTheBend,valid,migrate}:require('./sim.js');
 const {N:size,firstBuild:tutorial}=sim;
 const at=(x,y)=>y*size+x;
 function put(farm,kind,coords){for(const [x,y] of coords)farm.tiles[at(x,y)]={k:kind,p:0};}
 function poultry(){
  const farm=sim.fresh();
  put(farm,'feedmill',[[8,4]]);
  put(farm,'coop',[[8,6]]);
  put(farm,'rancherhouse',[[9,7]]);
  put(farm,'wheat',[[3,4]]);
  farm.stock.Feed=4;
  return farm;
 }
 function fuelWorks(){
  const farm=sim.fresh();
  put(farm,'paved',[[10,5],[11,5],[12,5],[13,5],[14,5]]);
  put(farm,'oilpump',[[10,4]]);
  put(farm,'turbine',[[11,4]]);
  put(farm,'refinery',[[12,4]]);
  put(farm,'warehouse',[[13,4]]);
  put(farm,'waterfacility',[[14,3]]);
  farm.gas=0;
  return farm;
 }
 const forestryMill=at(6,8);
 function forestryCamp(){
  const farm=sim.fresh();
  // Reuse the planted rows and road, but keep the Wood supply for the Lumber Mill.
  farm.tiles[tutorial.plot]={k:'grass',p:0};
  farm.tiles[at(4,8)]={k:'logger',p:0,turn:3};
  put(farm,'lumberyard',[[4,9]]);
  put(farm,'forest',[[2,7],[3,7]]);
  farm.tiles[forestryMill]={k:'lumbermill',p:0,turn:1,recipe:'Lumber'};
  farm.stock.Wood=0;
  return farm;
 }
 const vineyardWinery=at(6,4);
 function vineyardCellar(){
  const farm=sim.fresh();
  // Replace the fast wheat harvests so they cannot fill the Silo before the grapes ripen.
  put(farm,'vines',[[3,3],[4,3],[3,4],[4,4]]);
  farm.tiles[at(3,3)].ready=true;
  put(farm,'oakfarm',[[1,8],[2,8],[3,8],[1,9],[2,9],[1,10]]);
  farm.tiles[at(3,8)].ready=true;
  put(farm,'lumberyard',[[3,9]]);
  put(farm,'warehouse',[[6,9]]);
  farm.tiles[at(6,8)]={k:'lumbermill',p:0,turn:1,recipe:'Oak Barrel'};
  farm.tiles[vineyardWinery]={k:'winery',p:0,turn:2,recipe:'Chardonnay'};
  // Keep the starter Wheat lot for an immediate sale, and leave room for harvested Oak Wood.
  farm.stock.Wood=0;
  return farm;
 }
 const textilePlant=at(6,4);
 function textileWorks(){
  const farm=sim.fresh();
  // Replace wheat so Cotton has the whole Silo. Start with a ripe field, not stock.
  put(farm,'cotton',[[3,3],[4,3],[3,4],[4,4]]);
  farm.tiles[at(4,4)].ready=true;
  farm.tiles[textilePlant]={k:'fabric',p:0,turn:2,recipe:'Cotton Yarn'};
  farm.stock.Wheat=0;
  farm.stock.Wood=0;
  return farm;
 }
 // The road links the west-bank cottages and storage to the mill and edge
 // depot by following the southern shore of the pond.
 const millAtTheBendLayout=[
  'fff.........ff..',
  'f...f........f..',
  'f..............f',
  '..o.r..~~..f....',
  '...crW~~~~.ms.g.',
  '...crw~~~~.rrrrd',
  '.ttirw~~~~.r....',
  '.tthrwww~~.r....',
  '.ttjrrrrrrrr....',
  '..t.............',
  'f..f....o.......',
  '.ff...........f.',
  '............f...',
  '...............f',
  '......f..f...ff.',
  'ff..............',
 ].join('');
 const millAtTheBendKinds={
  '.':'grass',f:'forest',o:'rocks','~':'pond',r:'road',
  c:'house',w:'wheat',W:'wheat',i:'silo',h:'woodshed',
  j:'lumberjack',t:'treefarm',m:'mill',s:'store',g:'fuelstore',d:'depot',
 };
 function createMillAtTheBend(){
  const farm=sim.fresh();
  farm.tiles=Array.from(millAtTheBendLayout,symbol=>{
   const tile={k:millAtTheBendKinds[symbol],p:0};
   if('cihj'.includes(symbol))tile.turn=3; // Face east onto the road.
   if(symbol==='W')tile.ready=true;
   if(symbol==='m')tile.recipe='Flour';
   return tile;
  });
  farm.farmer.i=at(4,4); // Road outside the northern cottage.
  // Keep the ordinary starter stock; Flour starts at zero.
  return farm;
 }
 const millAtTheBendPreview=Object.freeze({
  id:sim.millAtTheBend.mode,mode:sim.millAtTheBend.mode,
  title:'The Mill at the Bend',detail:'Mill a full lot of Flour and send it to market.',
  image:'mill.webp',key:'rillbarrow.mill-at-the-bend.v1',plot:millAtTheBendLayout.indexOf('m'),
  create:()=>({...createMillAtTheBend(),mode:sim.millAtTheBend.mode}),
 });
 const presets=Object.freeze([
  {id:'classic',title:'Classic Farm',detail:'Grow wheat, mill flour and sell your first shipment.',image:'mill.webp',key:'rillbarrow.classic.v1',create:sim.fresh,plot:tutorial.plot},
  {id:tutorial.mode,title:'First Build',detail:'Learn to build a Wind Mill, make Flour and send it to market.',image:'builderhouse.svg',key:'rillbarrow.first-build.v1',create:sim.freshFirstBuild,plot:tutorial.plot,mode:tutorial.mode},
  {id:'poultry',title:'Poultry Farm',detail:'Start with a Feed Mill, Chicken Coop and a Rancher to deliver Eggs.',image:'coop.webp',key:'rillbarrow.poultry.v1',create:poultry,plot:at(8,6)},
  {id:'fuel-works',title:'Fuel Works',detail:'Start with an empty tank. Make Petroleum, then select Gasoline.',image:'refinery.webp',key:'rillbarrow.fuel-works.v1',create:fuelWorks,plot:at(12,4)},
  {id:'forestry-camp',title:'Forestry Camp',detail:'Harvest wild and planted trees, store Wood in the Lumber Yard and mill Lumber for market.',image:'lumbermill.webp',key:'rillbarrow.forestry-camp.v1',create:forestryCamp,plot:forestryMill},
  {id:'vineyard-cellar',title:'Vineyard Cellar',detail:'Harvest Chardonnay grapes and oak, mill barrels and make wine for market.',image:'winery.webp',key:'rillbarrow.vineyard-cellar.v1',create:vineyardCellar,plot:vineyardWinery},
  {id:'textile-works',title:'Textile Works',detail:'Harvest Cotton, spin it into Cotton Yarn at the Fabric Plant and ship it to market.',image:'fabric.webp',key:'rillbarrow.textile-works.v1',create:textileWorks,plot:textilePlant},
  {id:sim.townProgression.mode,title:'Town Progression',detail:'Sell your first Flour shipment to unlock new industries.',image:'mill.webp',key:'rillbarrow.town-progression.v1',create:sim.freshTownProgression,plot:tutorial.plot,mode:sim.townProgression.mode},
 ].map(Object.freeze));
 const orchardPreview=Object.freeze({id:sim.orchardProfile.mode,mode:sim.orchardProfile.mode,title:'AnariStudio Orchard',
  detail:'An optional one-shipment charter after Town Level 3.',image:'pomegranateorchard.svg',key:'rillbarrow.town-progression-orchard.v1',
  create:sim.freshOrchardProgression,plot:tutorial.plot});
 // Playable presets only. The standalone QA layouts are not registered starts or save slots.
 function defaultGuidedEntry(href,portal){
  return portal==='crazygames'&&!new URL(href).searchParams.has('scene');
 }
 function requested(href,{development=false,portal}={}){
  if(defaultGuidedEntry(href,portal))return presets[1];
  const params=new URL(href).searchParams;
  const scenes=params.getAll('scene');
  const [scene]=scenes;
  if(scenes.includes(orchardPreview.id))return development&&scenes.length===1&&params.getAll('orchard-preview').length===1&&params.get('orchard-preview')==='1'?orchardPreview:presets[0];
  return presets.find(({id})=>id===scene)??presets[0];
 }
 // Resolve after the platform hydrates. An existing Classic farm is not migrated
 // into the tutorial slot or replaced just because the portal default changed.
 function resumeEntry(href,portal,read){
  const preset=requested(href,{portal});
  const farm=load(read(preset.key),preset);
  if(farm||!defaultGuidedEntry(href,portal))return {preset,farm};
  const classic=load(read(presets[0].key),presets[0]);
  return classic?{preset:presets[0],farm:classic}:{preset,farm:null};
 }
 function url(href,preset,{portal}={}){
  const next=new URL(href);
  if(preset===presets[0]&&portal!=='crazygames')next.searchParams.delete('scene');
  else next.searchParams.set('scene',preset.id);
  if(preset===millAtTheBendPreview)next.searchParams.set('workshop-preview','1');
  else next.searchParams.delete('workshop-preview');
  if(preset===orchardPreview)next.searchParams.set('orchard-preview','1');
  else next.searchParams.delete('orchard-preview');
  next.hash='';
  return next.href;
 }
 function load(raw,preset){
  try{
   const farm=sim.migrate(JSON.parse(raw));
   if(sim.valid(farm)&&farm.mode===preset.mode)return farm;
  }catch{}
  return null;
 }
 function start(storage,preset){
  const farm=preset.create();
  if(!sim.valid(farm)||farm.mode!==preset.mode)throw new Error('Invalid starting layout.');
  storage.setItem(preset.key,JSON.stringify(farm));
 }
 const tourKey='rillbarrow.first-build.start-tour';
 function queueTour(win,enabled){
  try{if(enabled)win.sessionStorage.setItem(tourKey,'1');else win.sessionStorage.removeItem(tourKey);}catch{}
 }
 function takeTour(win){
  try{
   const pending=win.sessionStorage.getItem(tourKey)==='1';
   win.sessionStorage.removeItem(tourKey);
   return pending;
  }catch{return false;}
 }
 return {queueTour,takeTour,presets,orchardPreview,millAtTheBendPreview,createMillAtTheBend,requested,resumeEntry,url,load,start};
})();
if(typeof module!=='undefined')module.exports=FarmStarts;
