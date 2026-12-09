const R=typeof module==='undefined'?Classic:require('../data/classic.js');
// Tutorial parameters below are local overrides, NOT historical balancing data.
const N=16,price={house:1250,silo:1500,store:2500,well:1250,tradepier:4000,freightpier:9000,clayfield:500,wildclover:250,ironmine:6500,shallowmine:4000,boxingfacility:5000,forklift:3500,nuclearpower:16000,steelmill:12000,powerplant:7500,waterpump:3500,builderhouse:3000,workerhouse:2000,wheat:250,cane:250,mint:350,saltfield:500,candyshop:8000,cotton:250,pumpkin:500,vines:750,cabernet:750,pinot:750,winery:9000,road:100,paved:500,refinery:5000,treefarm:500,oakfarm:750,lumbermill:6500,mill:15000,fabric:10000,cakery:12000,bakery:12000,cocoa:2500,duckhouse:1250,strawberry:1000,chocolate:10000,tractor:8000,lumberjack:2500,windpump:4000,logger:5000,turbine:2500,warehouse:5000,oilpump:4000,fuelstore:3000,waterfacility:3500,sandmine:3500,glassfactory:7000,feedmill:2000,coop:3000,woodshed:500,lumberyard:1500,sheeppen:3500,trough:500,rancherhouse:1500,milkbarn:4500,pasture:300,atv:8000,beehive:2500,beekeeper:3500}, names={tradepier:['Trade Pier','Trade'],freightpier:['Freight Pier','Trade'],clayfield:['Clay Field','Terrain'],wildclover:['Wild Clover','Terrain'],ironmine:['Iron Mine','Production'],shallowmine:['Shallow Mine','Production'],boxingfacility:['Boxing Facility','Production'],forklift:['Forklift','Industrial'],nuclearpower:['Nuclear Power','Production'],steelmill:['Steel Mill','Production'],powerplant:['Power Plant','Production'],waterpump:['Water Pump','Water supply'],builderhouse:['Builder House','Housing'],workerhouse:['Worker House','Housing'],grass:['Meadow','Terrain'],road:['Dirt Road','Infrastructure'],paved:['Paved Road','Infrastructure'],refinery:['Refinery','Production'],pond:['Pond','Terrain'],forest:['Forest','Terrain'],rocks:['Rocks','Terrain'],wheat:['Wheat Field','Crop'],cane:['Sugarcane Field','Crop'],mint:['Peppermint Field','Crop'],saltfield:['Salt Field','Crop'],candyshop:['Candy Shop','Production'],cotton:['Cotton Field','Crop'],pumpkin:['Pumpkin Patch','Crop'],vines:['Chardonnay Vines','Crop'],cabernet:['Cabernet Vines','Crop'],pinot:['Pinot Noir Vines','Crop'],winery:['Winery','Production'],treefarm:['Tree Farm','Forestry'],oakfarm:['Oak Tree Farm','Forestry'],house:['Worker Cottage','Housing'],well:['Well','Water supply'],lumbermill:['Lumber Mill','Production'],mill:['Wind Mill','Production'],fabric:['Fabric Plant','Production'],cakery:['Cakery','Production'],bakery:['Bakery','Production'],cocoa:['Cocoa Tree','Crop'],duckhouse:['Duck House','Housing'],strawberry:['Strawberry Field','Crop'],chocolate:['Chocolate Shop','Production'],tractor:['Farm Tractor','Housing'],lumberjack:['Lumberjack House','Housing'],windpump:['Wind Pump','Water supply'],logger:['The Logger House','Housing'],turbine:['Wind Turbine','Production'],warehouse:['Warehouse','Storage'],woodshed:['Wood Shed','Storage'],lumberyard:['Lumber Yard','Storage'],sheeppen:['Sheep Pen','Ranch'],trough:['Trough','Ranch'],rancherhouse:['Rancher House','Ranch'],milkbarn:['Milk Barn','Ranch'],pasture:['Pasture','Terrain'],atv:['ATV','Ranch'],beehive:['Beehive','Ranch'],beekeeper:['Beekeeper House','Ranch'],oilpump:['Oil Pump','Production'],fuelstore:['Fuel Storage','Storage'],waterfacility:['Water Facility','Production'],sandmine:['Sand Mine','Production'],glassfactory:['Glass Factory','Production'],feedmill:['Feed Mill','Production'],coop:['Chicken Coop','Production'],silo:['Silo','Storage'],store:['Storehouse','Storage'],depot:['Trade Depot','Trade']};
const SAVE_VERSION=19;
const starterTrade={
 legacyDepot:5*N+10,legacyFuel:4*N+10,approach:5*N+9,
 depot:5*N+N-1,fuel:4*N+N-1,
 roads:[...Array.from({length:N-11},(_,n)=>5*N+10+n),4*N+N-2]
};
function fresh(){let s={v:SAVE_VERSION,t:0,cash:22000,stars:0,gas:40,stock:{Wheat:10,Wood:6,Flour:0,Cotton:0,'Cotton Yarn':0,Pumpkin:0,'Pumpkin Pie':0,Energy:0,'Crude Oil':0,'Water Drum':0,Petroleum:0,Lumber:0,'Oak Wood':0,'Oak Barrel':0,'Chardonnay Grapes':0,Chardonnay:0,'Cabernet Grapes':0,'Cabernet Sauvignon':0,'Pinot Noir Grapes':0,'Pinot Noir':0,Silica:0,'Wine Bottle':0,Sugarcane:0,Sugar:0,Peppermint:0,'Candy Canes':0,Brine:0,Salt:0,Feed:0,Eggs:0,...Object.fromEntries(additiveStock.map(good=>[good,0]))},tiles:Array.from({length:N*N},()=>({k:'grass',p:0})),farmer:{i:6*N+5,load:null,delay:0},shipments:0};let set=(k,coords)=>coords.forEach(([x,y])=>s.tiles[y*N+x]={k,p:0});// The existing approach now connects to the east boundary.
set('road',[...Array.from({length:8},(_,n)=>[5,10-n]),[6,3],[7,3],[8,3],[9,3],[9,2],[9,4],[9,5]]);set('pond',[[2,2],[3,2],[2,3],[1,3],[2,4]]);set('wheat',[[3,3],[4,3]]);s.tiles[3*N+3].ready=true;set('treefarm',[[1,8],[2,8],[3,8]]);set('lumberjack',[[4,8]]);s.tiles[8*N+4].turn=3;s.doorRouting=true;set('woodshed',[[4,9]]);set('mill',[[6,4]]);s.tiles[4*N+6].recipe='Flour';set('silo',[[4,5]]);set('house',[[7,5],[7,7]]);set('store',[[3,5]]);set('well',[[3,1]]);set('forest',[[0,0],[1,0],[3,0],[5,0],[0,2],[0,5],[0,7],[0,9],[1,10],[2,11],[6,11],[10,10],[11,8],[10,1],[9,0],[11,2],[9,9]]);set('rocks',[[7,1],[0,4],[8,10]]);set('forest',[[12,0],[13,1],[14,2],[15,2],[13,6],[12,8],[13,9],[14,10],[13,12],[12,13],[15,14],[2,14],[3,15],[7,13],[9,14],[5,12]]);set('pond',[[11,12],[11,13],[10,13]]);
// New-town frontage extends one plot beyond the turn to Fuel Storage. It is not a migration.
for(const i of [...starterTrade.roads,6*N+N-2])s.tiles[i]={k:'road',p:0};
s.tiles[starterTrade.depot]={k:'depot',p:0};s.tiles[starterTrade.fuel]={k:'fuelstore',p:0};return s;}
const firstBuild=Object.freeze({mode:'first-build',plot:4*N+6,home:7*N+6,wood:5,ticks:15});
// Local progression profile; never use historical cash or stars as progression XP.
const townProgression=Object.freeze({mode:'town-progression'});
const orchardProfile=Object.freeze({mode:'town-progression-orchard',kind:'pomegranateorchard',good:'Pomegranate',cost:2500000,reserve:25000,ticks:120,payout:Object.freeze([2750000,0])});
names[orchardProfile.kind]=['Pomegranate Orchard','Crop'];
function isTownProgression(s){return s.mode===townProgression.mode||s.mode===orchardProfile.mode;}
function freshOrchardProgression(){
 const s=freshTownProgression();s.mode=orchardProfile.mode;s.orchardCharter='locked';s.stock[orchardProfile.good]=0;return s;
}
function orchardUnits(s){
 return s.stock[orchardProfile.good]+roleWorkers(s,'farmer').filter(w=>w.load===orchardProfile.good).length+(s.trip?.good===orchardProfile.good?R.lot:0);
}
function orchardGrowing(s){return s.orchardCharter==='active'&&orchardUnits(s)<R.lot;}
function orchardPlacementCost(s){return s.orchardCharter==='active'?0:orchardProfile.cost;}
function orchardPlacementBlock(s){
 if(s.mode!==orchardProfile.mode)return 'This item cannot be built.';
 if(s.orchardCharter==='locked')return 'At Town Level 3, send a full lot of Blue Steel and wait for the truck to return.';
 if(s.orchardCharter==='fulfilled'||s.trip?.good===orchardProfile.good)return 'The orchard shipment is already committed.';
 if(s.tiles.some(t=>t.k===orchardProfile.kind||t.k===siteKind&&t.target===orchardProfile.kind))return 'Only one Pomegranate Orchard is allowed.';
 if(s.orchardCharter==='eligible'&&s.cash<orchardProfile.cost+orchardProfile.reserve)return 'Keep $25,000 after the charter fee.';
 return s.orchardCharter==='active'||s.orchardCharter==='eligible'?null:'This item cannot be built.';
}
function validOrchard(s){
 const {kind,good,ticks}=orchardProfile, plots=s.tiles.filter(t=>t.k===kind);
 const carrying=roleWorkers(s,'farmer').some(w=>w.load===good), onTruck=s.trip?.good===good;
 if(s.mode!==orchardProfile.mode)return !Object.hasOwn(s,'orchardCharter')&&!Object.hasOwn(s.stock,good)&&!plots.length&&!carrying&&!onTruck;
 const phase=s.orchardCharter, stock=s.stock[good];
 if(!['locked','eligible','active','fulfilled'].includes(phase)||!Number.isSafeInteger(stock)||stock<0||plots.length>1)return false;
 if(phase!=='locked'&&(s.townLevel!==3||s.shipments<(phase==='fulfilled'?4:3)))return false;
 if(phase!=='active'&&(stock||carrying||onTruck))return false;
 if(plots.length&&phase!=='active'&&phase!=='fulfilled')return false;
 const total=orchardUnits(s);
 return total<=R.lot&&plots.every(t=>t.p<ticks&&(t.ready===undefined||typeof t.ready==='boolean')&&(!t.ready||t.p===0&&total<R.lot)&&
  (!(onTruck||phase==='fulfilled')||t.p===0&&!t.ready));
}
// Local scenario mode; the layout and any registration belong to the caller.
const millAtTheBend=Object.freeze({mode:'mill-at-the-bend'});
const progressionObjectives=Object.freeze([
 'Ship a full lot of Flour and wait for the truck to return.',
 'Ship a full lot of Cotton Yarn or Eggs and wait for the truck to return.',
 'All Town Levels unlocked.'
]);
// Local milestones: stars from any sale fill the ring, but only the right returned load unlocks each tier.
const townMilestones=[{stars:120,goods:['Flour']},{stars:240,goods:['Cotton Yarn','Eggs']}];
const progressionBasics=new Set(['house','silo','store','well','waterpump','windpump','workerhouse','wheat','road','paved','treefarm','mill','lumberjack','logger','woodshed','lumberyard','turbine','warehouse','oilpump','fuelstore','waterfacility','refinery','depot']);
const progressionVillage=new Set(['cotton','fabric','feedmill','coop','rancherhouse','sheeppen','milkbarn']);
function freshTownProgression(){return {...fresh(),mode:townProgression.mode,townLevel:1};}
function townProgressionStatus(s){
 return isTownProgression(s)?{level:s.townLevel,objective:progressionObjectives[s.townLevel-1]}:null;
}
function townLevelProgress(s){
 if(!isTownProgression(s))return null;
 const level=s.townLevel, milestone=townMilestones[level-1];
 if(!milestone)return {level,percent:100,objective:progressionObjectives[2]};
 const floor=townMilestones[level-2]?.stars??0;
 return {level,next:level+1,missingStars:Math.max(0,milestone.stars-s.stars),
  percent:Math.floor(80*Math.min(1,Math.max(0,(s.stars-floor)/(milestone.stars-floor)))),objective:progressionObjectives[level-1]};
}
function townBuildLevel(kind){return progressionBasics.has(kind)?1:progressionVillage.has(kind)?2:3;}
function validTownProgression(s){
 if(!isTownProgression(s))return s.townLevel===undefined;
 return s.v===SAVE_VERSION&&[1,2,3].includes(s.townLevel)&&s.shipments>=s.townLevel-1;
}
const siteKind='millsite';
names[siteKind]=['Construction Site','Construction'];
// Local construction balance; separate from historical production recipes.
const foundationProjects=new Set(['road','paved','wheat','cane','mint','saltfield','cotton','pumpkin','vines','cabernet','pinot','treefarm','oakfarm','cocoa','strawberry','clayfield','wildclover','pasture','lumberjack','logger','woodshed','lumberyard']);
function constructionPlan(kind){
 if(typeof kind!=='string')return null;
 if(kind!==orchardProfile.kind&&kind!=='depot'&&!Object.hasOwn(price,kind))return null;
 if(foundationProjects.has(kind))return {wood:0,ticks:isRoad(kind)?3:8};
 if(kind==='mill')return {wood:firstBuild.wood,ticks:firstBuild.ticks};
 if(kind==='waterfacility')return {wood:3,ticks:20};
 const cost=price[kind]??0;
 return cost>=8000?{wood:5,ticks:30}:cost>=3500?{wood:3,ticks:20}:{wood:2,ticks:12};
}
function siteTarget(tile){return tile.target===undefined?'mill':tile.target;}
function siteCost(s,tile){const kind=siteTarget(tile);return kind===orchardProfile.kind?orchardPlacementCost(s):price[kind]??0;}
function startConstruction(s,i,k){
 if(buildBlock(s,i,k))return false;
 if(s.mode===firstBuild.mode&&k==='mill')return build(s,i,k);
 const plot=s.tiles[i],site={k:siteKind,target:k,p:0,wood:0};
 if(plot.k==='road')site.upgrade=true;
 if(plot.stump)site.clearedStump=true;
 s.cash-=siteCost(s,site);
 s.tiles[i]=site;
 return true;
}
function freshFirstBuild(){
 const s=fresh();
 s.mode=firstBuild.mode;
 s.tiles[firstBuild.plot]={k:'grass',p:0};
 s.tiles[firstBuild.home]={k:'builderhouse',p:0};
 s.builder={i:firstBuild.home,load:null,delay:0};
 return s;
}
function near(i,j){return Math.max(Math.abs(i%N-j%N),Math.abs(Math.floor(i/N)-Math.floor(j/N)));}
function water(s,i,limit=3){return Math.min(limit,s.tiles.reduce((sum,a,j)=>{if(a.k!=='pond')return sum;let dx=Math.abs(i%N-j%N),dy=Math.abs((i/N|0)-(j/N|0));return sum+(Math.max(dx,dy)===1?2:Math.max(dx,dy)===2&&dx+dy<=3?1:0)},0))}
function isRoad(k){return k==='road'||k==='paved'}
function walkable(k){return k==='grass'||isRoad(k)}
// Harvest crews may cross planted rows; forestry crews can also enter dense woodland.
function harvestWalkable(k){return walkable(k)||isCrop(k)||isWoodCrop(k)}
function forestryWalkable(k){return harvestWalkable(k)||k==='forest'}
function bordersPond(s,i){return neighbors(i).some(j=>s.tiles[j].k==='pond')}
const roadsideBuilds=new Set(['ironmine','boxingfacility','forklift','nuclearpower','steelmill','powerplant','waterpump','builderhouse','workerhouse','mill','fabric','cakery','bakery','chocolate','duckhouse','tractor','lumberjack','logger','atv','beekeeper','lumbermill','winery','glassfactory','candyshop']);
function buildRequirements(k){
 return {road:k==='refinery'||k==='shallowmine'?'paved':roadsideBuilds.has(k)?'any':null,
  pond:k==='tradepier'||k==='freightpier'||k==='waterpump',edge:k==='depot',upgrade:k==='paved'};
}
function buildBlock(s,i,k){
 if(!Number.isInteger(i)||!s.tiles[i])return 'Select a farm plot first.';
 const orchard=k===orchardProfile.kind;
 if(orchard){const blocked=orchardPlacementBlock(s);if(blocked)return blocked;}
 if(!orchard&&k!=='depot'&&!Object.hasOwn(price,k))return 'This item cannot be built.';
 if(isTownProgression(s)&&s.townLevel<townBuildLevel(k))return 'Unlocks at Town Level '+townBuildLevel(k)+'.';
 if(k==='depot'&&s.tiles.some(t=>t.k==='depot'||t.k===siteKind&&t.target==='depot'))return 'Remove the existing Trade Depot first.';
 const requirements=buildRequirements(k);
 if(requirements.edge&&!isEdgePlot(i))return 'Choose an empty plot on the map edge for the Trade Depot.';
 const occupants=farmWorkers(s).filter(({worker})=>worker.i===i||worker.visit?.from===i);
 if(occupants.length)return 'Wait for the '+workerLabels[occupants[0].key]+' to move.';
 const terrain=s.tiles[i].k;
 if(terrain!=='grass'&&!(requirements.upgrade&&terrain==='road'))return requirements.upgrade?'Choose meadow or a dirt road.':'Choose an empty meadow plot.';
 if(requirements.pond&&!bordersPond(s,i))return 'Needs an adjacent pond.';
 if(requirements.road==='paved'&&!neighbors(i).some(j=>s.tiles[j].k==='paved'))return 'Needs an adjacent paved road.';
 if(requirements.road==='any'&&!neighbors(i).some(j=>isRoad(s.tiles[j].k)))return 'Needs an adjacent dirt or paved road.';
 if(s.mode===firstBuild.mode&&k==='mill'&&s.tiles.some(t=>t.k===siteKind&&t.target===undefined))return 'Finish or cancel the current Wind Mill site first.';
 if(s.cash<(price[k]??0))return 'Not enough cash.';
 return null;
}
function build(s,i,k){
 if(buildBlock(s,i,k))return false;
 if(k===orchardProfile.kind){s.cash-=orchardPlacementCost(s);s.tiles[i]={k,p:0};s.orchardCharter='active';return true;}
 if(s.mode===firstBuild.mode&&k==='mill'){
  s.tiles[i]={k:siteKind,p:0,wood:0};
  s.cash-=price[k];return true;
 }
 installBuilding(s,i,k);
 s.cash-=price[k]??0;return true;
}
function installBuilding(s,i,k){
 s.tiles[i]={k,p:0};
 if(k==='mill')s.tiles[i].recipe='Flour';
 if(k==='lumbermill')s.tiles[i].recipe='Lumber';
 if(k==='winery')s.tiles[i].recipe='Chardonnay';
 if(k===orchardProfile.kind)s.orchardCharter='active';
}
// Local plot-editing rules; rotating an authored door changes its approach tile.
const rotatableBuildings=new Set(['nuclearpower','house','workerhouse','store','silo','mill','well','fabric','cakery','turbine','warehouse','oilpump','fuelstore','waterfacility','refinery','lumbermill','winery','sandmine','glassfactory','candyshop','feedmill','coop','woodshed','lumberyard','sheeppen','trough','rancherhouse','milkbarn','bakery','chocolate','tractor','lumberjack','atv','beehive','beekeeper','windpump','logger','duckhouse']);
function rotateBlock(s,i){
 if(!Number.isInteger(i)||!rotatableBuildings.has(s.tiles[i]?.k))return 'This plot cannot be rotated.';
 if(activeVisitAt(s,i))return 'Wait for the worker to leave this building.';
 return null;
}
function rotateBuilding(s,i){
 if(rotateBlock(s,i))return false;
 const tile=s.tiles[i];
 const turn=((tile.turn??0)+1)%4;
 if(turn)tile.turn=turn;else delete tile.turn;
 return true;
}
function removalRefund(k){
 if(k===siteKind)return price.mill;
 if(!Object.hasOwn(names,k)||k==='grass')return null;
 if(!Object.hasOwn(price,k)||isRoad(k)||isCrop(k)||isWoodCrop(k)||['clayfield','wildclover','pasture'].includes(k))return 0;
 return Math.round(price[k]/4);
}
function plotRemovalRefund(tile){if(tile?.k===siteKind)return null;return tile?.k==='grass'&&tile.stump===true?0:removalRefund(tile?.k);}
function removalBlock(s,i){
 const tile=s.tiles[i], kind=tile?.k, refund=plotRemovalRefund(tile);
 if(kind===siteKind)return constructionCancelBlock(s,i);
 if(!Number.isInteger(i)||refund===null)return 'There is nothing to remove on this plot.';
 if(kind==='depot'&&s.trip)return 'Wait for the truck to return before removing the Trade Depot.';
 if(!Number.isSafeInteger(s.cash+refund))return 'The refund would exceed the cash limit.';
 if(activeVisitAt(s,i))return 'Wait for the worker to leave this building.';
 const usage=storageUsage(s,kind);
 if(usage){
  if(kind==='lumberyard'&&s.tiles.filter(t=>t.k===kind).length===1){
   if(s.stock.Lumber>0)return 'Sell or flush the Lumber before removing the last Lumber Yard.';
   if(deliveryReservation(s,kind))return 'Wait for the Lumber delivery before removing the last Lumber Yard.';
  }
  const reserved=kind==='silo'?harvestReservations(s):
   isForestryStorage(kind)?woodReservations(s)+deliveryReservation(s,kind):kind==='fuelstore'?refineryReservations(s):deliveryReservation(s,kind);
  if(usage.used+reserved>usage.capacity-storageLimits[kind])return 'Make more storage space before removing this building.';
 }
 return null;
}
function removeBuilding(s,i){
 if(removalBlock(s,i))return false;
 const tile=s.tiles[i], kind=tile.k;
 if(kind===siteKind)return cancelConstruction(s,i);
 // The new meadow is walkable. Keep field workers and their cargo in place,
 // but drop the interaction that would refer to a now-deleted crop or stump.
 for(const {worker:w} of farmWorkers(s))if(w.i===i&&w.visit)delete w.visit;
 s.cash+=plotRemovalRefund(tile);
 s.tiles[i]={k:'grass',p:0};
 if(kind==='house'&&!s.tiles.some(t=>t.k==='house')){
  // Even if the starter Farmer has not been assigned a home on the first tick yet.
  if(s.farmer.home===undefined)s.farmer.unstaffed=true;
 }
 if(kind==='mill'){
  if(s.firstFlourOrder===i)delete s.firstFlourOrder;
  removeMillerHome(s,i);
 }
 for(const [role,home] of Object.entries(staffHomes))if(kind===home)reconcileRole(s,role,false);
 return true;
}
// Input quantities are simplified demo recipes, not Classic observations.
const lumberRecipes={
 Lumber:{inputs:{Wood:2},output:'Lumber',storage:'warehouse',ticks:R.stations['Lumber Mill'].Lumber},
 'Oak Barrel':{inputs:{'Oak Wood':2},output:'Oak Barrel',storage:'warehouse',ticks:R.stations['Lumber Mill']['Oak Barrel']}
};
const windMillRecipes={
 // Flour retains its original direct delivery; Sugar and Salt wait for a Storehouse.
 Flour:{inputs:R.flourInputs,output:'Flour',ticks:R.stations['Wind Mill'].Flour,storage:null},
 Salt:{inputs:{Brine:3},output:'Salt',ticks:R.stations['Wind Mill'].Salt,storage:'store'},
 Sugar:{inputs:{Sugarcane:3},output:'Sugar',ticks:R.stations['Wind Mill'].Sugar,storage:'store'}
};
// Local range mask inspired by R2. Only Wind Mills emit/receive in this pass.
const windBlockSteps=[8,2];
function windMillPlacement(s,i){
 if(!Number.isInteger(i)||i<0||i>=N*N)return null;
 const x=i%N,y=Math.floor(i/N),blockers=[];
 for(let distance=1;distance<=windBlockSteps.length;distance++){
  for(let dy=-distance;dy<=distance;dy++){
   const yy=y+dy,dx=distance-Math.abs(dy);
   if(yy<0||yy>=N)continue;
   for(const xx of dx?[x-dx,x+dx]:[x]){
    const plot=yy*N+xx;
    if(xx>=0&&xx<N&&s.tiles[plot]?.k==='mill')blockers.push({plot,multiplier:windBlockSteps[distance-1]});
   }
  }
 }
 return {multiplier:blockers[0]?.multiplier??1,blockers};
}
function windMillTiming(s,i){
 const tile=s.tiles[i];
 if(tile?.k!=='mill'||!Object.hasOwn(windMillRecipes,tile.recipe))return null;
 const baseTicks=windMillRecipes[tile.recipe].ticks;
 // A paid batch without a snapshot comes from clear space or an older save.
 const ticks=tile.p>0?(tile.windTicks??baseTicks):baseTicks*windMillPlacement(s,i).multiplier;
 return {baseTicks,ticks,multiplier:ticks/baseTicks};
}
function validWindMill(tile){
 if(!Object.hasOwn(windMillRecipes,tile.recipe)||Object.hasOwn(tile,'nextRecipe')&&
    (typeof tile.nextRecipe!=='string'||!Object.hasOwn(windMillRecipes,tile.nextRecipe)||tile.nextRecipe===tile.recipe))return false;
 const base=windMillRecipes[tile.recipe].ticks,locked=tile.windTicks;
 return locked===undefined?tile.p<=base:
  tile.p>0&&tile.p<=locked&&windBlockSteps.some(step=>step*base===locked);
}
function setWindMillRecipe(s,i,product){
 const tile=s.tiles[i];
 if(!Number.isInteger(i)||tile?.k!=='mill'||typeof product!=='string'||!Object.hasOwn(windMillRecipes,product))return false;
 if(tile.p>0||millerAt(s,i)){
  if(product===tile.recipe)delete tile.nextRecipe;else tile.nextRecipe=product;
 }else{tile.recipe=product;delete tile.nextRecipe;}
 return true;
}
function setMillRecipe(s,i,product){return setRecipe(s,i,product,'lumbermill',lumberRecipes)}
function setWineryRecipe(s,i,product){return setRecipe(s,i,product,'winery',wineryRecipes)}
function setRecipe(s,i,product,kind,recipes){
 const tile=s.tiles[i];
 if(!Number.isInteger(i)||tile?.k!==kind||tile.p!==0||typeof product!=='string'||!Object.hasOwn(recipes,product))return false;
 tile.recipe=product;return true;
}
function wineBatch(output,vines){
 const [grapes]=R.fields[vines];
 return {inputs:{[grapes]:1,'Oak Barrel':1},output,storage:'store',ticks:R.stations.Winery[output]};
}
const wineryRecipes={
 Chardonnay:wineBatch('Chardonnay','Chardonnay Vines'),
 'Cabernet Sauvignon':wineBatch('Cabernet Sauvignon','Cabernet Vines'),
 'Pinot Noir':wineBatch('Pinot Noir','Pinot Noir Vines')
};
const defaultFabricRecipe='Cotton Yarn';
const fabricRecipes=Object.fromEntries([
 ['Cotton Yarn',{Cotton:3}],['Wool Yarn',{Wool:3}],['Uniforms',{'Cotton Yarn':1,'Wool Yarn':1,Energy:1}]
].map(([output,inputs])=>[output,{inputs,output,storage:'store',ticks:R.stations['Fabric Plant'][output]}]));
function setFabricRecipe(s,i,product){return setRecipe(s,i,product,'fabric',fabricRecipes)}
// Ingredients are local; R1 supplies base durations and the known sale payouts.
const defaultBakeryRecipe='Butter';
const bakeryRecipes=Object.fromEntries([
 ['Butter',{Milk:2,Salt:1}],['Dough',{Butter:1,Flour:2,Eggs:1}],['Baguette',{Dough:2,Butter:1,Wood:1}]
].map(([output,inputs])=>[output,{inputs,output,storage:'store',ticks:R.stations.Bakery[output]}]));
const bakeryGoods=Object.keys(bakeryRecipes);
function setBakeryRecipe(s,i,product){return setRecipe(s,i,product,'bakery',bakeryRecipes)}
// Like Bakery, Cakery uses local ingredients and Classic durations and payouts.
const defaultCakeryRecipe='Pumpkin Pie';
const cakeryRecipes=Object.fromEntries([
 [defaultCakeryRecipe,{Pumpkin:1,Flour:1}],['Batter',{Flour:2,Eggs:1,Butter:1}],['Cake',{Batter:2,Sugar:2,Energy:1}]
].map(([output,inputs])=>[output,{inputs,output,storage:'store',ticks:R.stations.Cakery[output]}]));
function setCakeryRecipe(s,i,product){return setRecipe(s,i,product,'cakery',cakeryRecipes)}
// Later crop timings; see the development rules ledger, not the Classic table.
const laterCrops={cocoa:['Cocoa',60],strawberry:['Strawberries',30]};
const irrigatedCrops={wheat:3,cocoa:5,strawberry:3};
function cropData(k){return k===orchardProfile.kind?[orchardProfile.good,orchardProfile.ticks]:laterCrops[k]??R.fields[names[k]?.[0]];}
const cropGoods=new Set(Object.keys(names).filter(isCrop).map(k=>cropData(k)[0]));
// Recipes use the later independent guides' base timings, not R1 trade data.
const defaultChocolateRecipe='Chocolate Bars';
const chocolateRecipes=Object.fromEntries([
 [defaultChocolateRecipe,{Cocoa:3,Sugar:2,Milk:1},90],
 ['Fancy Cake',{Cake:1,'Chocolate Bars':3,Strawberries:2},30],
 ['Decorative Cake',{Cake:1,'Chocolate Bars':1,'Candy Canes':2},60]
].map(([output,inputs,ticks])=>[output,{inputs,output,storage:'store',ticks}]));
function setChocolateRecipe(s,i,product){return setRecipe(s,i,product,'chocolate',chocolateRecipes)}
const defaultCandyRecipe='Candy Canes';
const coveredStrawberries='Chocolate Covered Strawberries';
const candyRecipes={
 // Keep the Classic timer and local Peppermint/Sugar recipe for existing towns.
 [defaultCandyRecipe]:{inputs:{Peppermint:1,Sugar:1},output:defaultCandyRecipe,storage:'store',ticks:R.stations['Candy Shop'][defaultCandyRecipe]},
 // Later recipe evidence in the development rules ledger; only the base duration is used.
 [coveredStrawberries]:{inputs:{Strawberries:6,'Chocolate Bars':2,Energy:2},output:coveredStrawberries,storage:'store',ticks:45}
};
function setCandyRecipe(s,i,product){return setRecipe(s,i,product,'candyshop',candyRecipes)}
const additiveStock=['Milk','Iron','Chromium','Limestone','Wool','Wool Yarn','Uniforms','Steel','Blue Steel',...bakeryGoods,'Batter','Cake','Jet Fuel','Cocoa','Strawberries',...Object.keys(chocolateRecipes),coveredStrawberries];
// Local amounts from the recipe preview; R1 supplies timing and trade values, not ingredients.
const defaultSteelRecipe='Steel';
const steelRecipes=Object.fromEntries([
 ['Steel',{Iron:5,Energy:10,'Water Drum':5}],['Blue Steel',{Steel:5,Energy:10,Uniforms:1}]
].map(([output,inputs])=>[output,{inputs,output,storage:'warehouse',ticks:R.stations['Steel Mill'][output]}]));
function setSteelRecipe(s,i,product){return setRecipe(s,i,product,'steelmill',steelRecipes)}
// Keep the existing local Iron recipe for all ores; R1 supplies only timing and trade values.
const defaultMineRecipe='Iron';
const mineRecipes=Object.fromEntries(['Iron','Chromium','Limestone'].map(output=>[output,{
 inputs:{Energy:1,'Water Drum':1},output,storage:'warehouse',ticks:R.stations['Iron Mine'][output]
}]));
// The later Shallow Mine guide supplies the 2× multiplier, not new Classic data.
const shallowMineRecipes=Object.fromEntries(Object.entries(mineRecipes).map(([output,batch])=>[output,{...batch,ticks:2*batch.ticks}]));
function isMine(kind){return kind==='ironmine'||kind==='shallowmine'}
function recipesForMine(kind){return kind==='shallowmine'?shallowMineRecipes:mineRecipes}
function setMineRecipe(s,i,product){
 const kind=s.tiles[i]?.k;
 return isMine(kind)&&setRecipe(s,i,product,kind,recipesForMine(kind));
}
const storeBatches={
 // Tutorial recipes; Feed's 10-tick timer is local, Eggs use Classic timing.
 feedmill:{inputs:{Wheat:1},output:'Feed',storage:'silo',ticks:10},
 coop:{inputs:{Feed:1},output:'Eggs',storage:'store',ticks:R.stations['Chicken Coop'].Eggs},
 // Tutorial inputs and placement; production times come from Classic.
 sandmine:{inputs:{},output:'Silica',storage:'warehouse',ticks:R.stations['Sand Mine'].Silica},
 glassfactory:{inputs:{Silica:1,Energy:1},output:'Wine Bottle',storage:'warehouse',ticks:R.stations['Glass Factory']['Wine Bottle']},
 // No inputs and 60 ticks are local tutorial parameters, not Classic production data.
 waterfacility:{inputs:{},output:'Water Drum',storage:'warehouse',ticks:60},
 // R1 supplies base durations; the workshop inputs are local gameplay parameters.
 powerplant:{inputs:{'Crude Oil':1},output:'Energy',storage:'warehouse',ticks:R.stations['Power Plant'].Energy},
 nuclearpower:{inputs:{'Water Drum':1},output:'Energy',storage:'warehouse',ticks:R.stations['Nuclear Power'].Energy},
 oilpump:{inputs:{},output:'Crude Oil',storage:'fuelstore',ticks:R.stations['Oil Pump']['Crude Oil']},
 turbine:{inputs:{},output:'Energy',storage:'warehouse',ticks:R.stations['Wind Turbine'].Energy},
 sheeppen:{inputs:{Feed:1},output:'Wool',storage:'store',ticks:R.stations['Sheep Pen'].Wool},
 // Prototype feed cost; Classic supplies the timer and sale payout only.
 milkbarn:{inputs:{Feed:1},output:'Milk',storage:'store',ticks:R.stations['Milk Barn'].Milk}
};
// Tutorial limits for town-wide pools, not Classic profile data.
const storageLimits=Object.freeze({silo:20,store:20,woodshed:10,lumberyard:20,warehouse:20,fuelstore:40});
function isForestryStorage(kind){return kind==='woodshed'||kind==='lumberyard';}
function forestryPlots(s){return s.tiles.flatMap(({k},i)=>isForestryStorage(k)?[i]:[]);}
function hasLumberYard(s){return s.tiles.some(t=>t.k==='lumberyard');}
function lumberOutputStorage(s,output){return output==='Lumber'&&hasLumberYard(s)?'lumberyard':'warehouse';}
function forestryStorageLabel(s){return hasLumberYard(s)?'the Wood Shed / Lumber Yard pool':'a Wood Shed';}
const storageGoods={silo:new Set(cropGoods),store:new Set(),woodshed:new Set(['Wood','Oak Wood']),warehouse:new Set(),fuelstore:new Set(['Petroleum','Jet Fuel'])};
for(const batch of [...Object.values(storeBatches),...Object.values(lumberRecipes),...Object.values(windMillRecipes),...Object.values(wineryRecipes),...Object.values(fabricRecipes),...Object.values(steelRecipes),...Object.values(mineRecipes),...Object.values(bakeryRecipes),...Object.values(cakeryRecipes),...Object.values(chocolateRecipes),...Object.values(candyRecipes)]){
 const kind=batch.storage===undefined?'store':batch.storage;
 if(Object.hasOwn(storageGoods,kind))storageGoods[kind].add(batch.output);
}
// Both forestry structures expose the same stock and capacity. Old saves keep
// every unit: building a yard moves existing Lumber into this pool without copying it.
const standardSiloGoods=new Set([...storageGoods.silo].filter(good=>good!==orchardProfile.good));
function goodsForStorage(s,kind){
 if(kind==='silo'&&s.mode!==orchardProfile.mode)return standardSiloGoods;
 if(isForestryStorage(kind))return hasLumberYard(s)?[...storageGoods.woodshed,'Lumber']:storageGoods.woodshed;
 return kind==='warehouse'&&hasLumberYard(s)?[...storageGoods.warehouse].filter(good=>good!=='Lumber'):storageGoods[kind];
}
function storageUsage(s,kind){
 if(!Object.hasOwn(storageLimits,kind))return null;
 const used=[...goodsForStorage(s,kind)].reduce((sum,good)=>sum+s.stock[good],0);
 const capacity=s.tiles.reduce((sum,tile)=>sum+(tile.k===kind||isForestryStorage(kind)&&isForestryStorage(tile.k)?storageLimits[tile.k]:0),0);
 return {used,capacity};
}
// Storage cards report delivered units, not worker cargo or reserved capacity.
function storageContents(s,kind){
 if(!Object.hasOwn(storageLimits,kind))return [];
 return [...goodsForStorage(s,kind)].filter(good=>s.stock[good]>0)
  .sort((a,b)=>a.localeCompare(b,'en-US')).map(good=>({good,count:s.stock[good]}));
}
function storageFlushPlan(s,i){
 const kind=Number.isInteger(i)?s.tiles[i]?.k:null;
 if(!Object.hasOwn(storageLimits,kind))return [];
 const reserved=millReservedInputs(s);
 return storageContents(s,kind).map(({good,count})=>({good,count:count-(reserved[good]??0)}))
  .filter(({count})=>count>0);
}
function flushStorage(s,i,reviewed){
 const plan=storageFlushPlan(s,i);
 if(!plan.length||!Array.isArray(reviewed)||plan.length!==reviewed.length||
  !plan.every(({good,count},j)=>good===reviewed[j]?.good&&count===reviewed[j]?.count))return false;
 for(const {good,count} of plan)s.stock[good]-=count;
 return true;
}
function storageBlock(s,kind,{reserveHarvest=true,reserveRefinery=true,reserveDelivery=true,reserveBuilder=true,worker=null}={}){
 if(kind===null)return null;
 const usage=storageUsage(s,kind), name=names[kind][0];
 if(!usage.capacity)return 'Build '+(kind==='fuelstore'?'Fuel Storage':'a '+name)+'.';
 if(usage.used>=usage.capacity)return name+' is full.';
 if(reserveDelivery&&usage.used+deliveryReservation(s,kind,worker)>=usage.capacity)return 'Last '+name+' slot is reserved for a delivery.';
 // A crop en route owns one slot, but does not count as stored until unloaded.
 if(kind==='silo'&&reserveHarvest&&usage.used+harvestReservations(s,worker)>=usage.capacity)return 'Last Silo slot is reserved for the farmer.';
 // Hold the Builder's pickup slot until its log is delivered or returned.
 if(isForestryStorage(kind)&&usage.used+woodReservations(s,worker,reserveBuilder)+
   (reserveDelivery?deliveryReservation(s,kind,worker):0)>=usage.capacity)return 'Last '+name+' slot is reserved for a forestry delivery.';
 // Oil cannot take the space a paid refinery output will need at delivery.
 if(kind==='fuelstore'&&reserveRefinery&&usage.used+refineryReservations(s)>=usage.capacity)return 'Fuel space reserved for refinery batches.';
 return null;
}
function batchStartBlock(s,kind,{inputs,output,storage}){
 // Pumpkin Pie has always paid up front even without a place to store it.
 if(kind!=='steelmill'&&kind!=='bakery'&&!(kind==='cakery'&&output!==defaultCakeryRecipe))return null;
 const {used,capacity}=storageUsage(s,storage),name=names[storage][0];
 if(!capacity)return 'Build a '+name+'.';
 // A conversion may free its own space. Don't pay if even that space would be insufficient.
 const consumed=Object.entries(inputs).reduce((sum,[good,n])=>sum+(storageGoods[storage].has(good)?n:0),0);
 if(used-consumed>=capacity)return name+' is full.';
 if(used-consumed+deliveryReservation(s,storage)>=capacity)return 'Last '+name+' slot is reserved for a delivery.';
 return null;
}
const craftMinute=60,craftHour=3600;
function enterStock(s,output){
 s.stock[output]++;
 if(!Object.hasOwn(steelRecipes,output))return;
 const stats=s.steelStats??={count:0,recent:[]};
 stats.count++;
 // Aggregate simultaneous deliveries and bound retention to one simulation hour.
 const recent=stats.recent;
 while(recent.length&&recent[0][0]<=s.t-craftHour)recent.shift();
 const last=recent.at(-1);
 if(last?.[0]===s.t)last[1]++;else recent.push([s.t,1]);
}
function steelCraftStats(s){
 const stats=s.steelStats;
 let minute=0,hour=0;
 for(const [t,n] of stats?.recent??[]){
  if(t>s.t-craftHour)hour+=n;
  if(t>s.t-craftMinute)minute+=n;
 }
 return {count:stats?.count??0,minute,hour};
}
// Local placement rule: the strongest placed reactor supplies up to 2 Energy per batch.
// This is an input discount, not stored power, a limited pool, or a paid batch.
function nuclearPowerSupply(s,i){
 if(!Number.isInteger(i)||i<0||i>=N*N)return {energy:0,source:null};
 const x=i%N,y=i/N|0;
 let energy=0,source=null;
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const distance=Math.abs(dx)+Math.abs(dy),a=x+dx,b=y+dy;
  if(!distance||distance>2||a<0||a>=N||b<0||b>=N)continue;
  const j=b*N+a;
  if(3-distance>energy&&s.tiles[j]?.k==='nuclearpower'){energy=3-distance;source=j;}
 }
 return {energy,source};
}
function batchWithNuclearPower(s,i,batch){
 if(!batch.inputs.Energy)return batch;
 const {energy}=nuclearPowerSupply(s,i);
 return energy?{...batch,inputs:{...batch.inputs,Energy:Math.max(0,batch.inputs.Energy-energy)}}:batch;
}
function runStoreBatch(s,plant,batch,waitForCourier=false,ticks=batch.ticks,prepaid=false,i){
 const {output,ticks:baseTicks,storage='store'}=batch;
 if(plant.p===0){
  if(!prepaid){
   const paid=batchWithNuclearPower(s,i,batch), costs=Object.entries(paid.inputs);
   if(costs.some(([k,n])=>s.stock[k]<n)||batchStartBlock(s,plant.k,paid))return;
   for(const [k,n] of costs)s.stock[k]-=n;
  }
  if(plant.k==='mill'&&ticks!==baseTicks)plant.windTicks=ticks;
 }
 if(plant.p<ticks)plant.p++;
 if(plant.p===ticks&&!waitForCourier&&!storageBlock(s,storage)){
  enterStock(s,output);
  plant.p=0;
  if(plant.windTicks!==undefined)delete plant.windTicks;
 }
}
function refineryDeliveryBlock(s,product){
 // Gasoline is shipment fuel, not part of the industrial stock pool.
 if(product==='Gasoline')return s.tiles.some(tile=>tile.k==='fuelstore')?null:'Build Fuel Storage.';
 return storageBlock(s,'fuelstore',{reserveRefinery:false});
}
function refineryReservations(s){
 return s.tiles.filter(tile=>tile.k==='refinery'&&tile.p>0&&storageGoods.fuelstore.has(tile.product)).length;
}
function refineryStartBlock(s,{output,inputs}){
 if(output!=='Jet Fuel')return null; // Preserve Petroleum and Gasoline starter/legacy behavior.
 const {capacity,used}=storageUsage(s,'fuelstore');
 if(!capacity)return 'Build Fuel Storage.';
 const afterPayment=used-inputs.Petroleum;
 if(afterPayment>=capacity)return 'Fuel Storage is full.';
 if(afterPayment+refineryReservations(s)>=capacity)return 'Fuel space reserved for refinery batches.';
 return null;
}
// Demo inputs. Only duration and trade values are taken from the January profile.
const refineryRecipes=Object.fromEntries([
 ['Petroleum',{'Crude Oil':1,Energy:1,'Water Drum':1}],['Gasoline',{Petroleum:1,Energy:1,'Water Drum':1}],
 ['Jet Fuel',{Petroleum:3,Energy:3,'Water Drum':2}]
].map(([output,inputs])=>[output,{inputs,output,ticks:R.stations.Refinery[output]}]));
const refineryModes=Object.keys(refineryRecipes);
const defaultRefineryRecipe='Petroleum';
function refineryRecipe(tile){return tile.recipe??defaultRefineryRecipe;}
function setRefineryMode(s,i,mode){
 const tile=s.tiles[i];
 if(!Number.isInteger(i)||tile?.k!=='refinery'||tile.p!==0||!refineryModes.includes(mode))return false;
 tile.recipe=mode;
 return true;
}
function refineryBatch(plant){
 // Saves without a recipe used legacy Auto. Finish their paid output, then default to Petroleum.
 const output=plant.p>0?plant.product:refineryRecipe(plant);
 return refineryRecipes[output];
}
function refine(s,plant,i){
 const batch=refineryBatch(plant), {output,ticks}=batch;
 if(plant.p===0){
  const costs=Object.entries(batchWithNuclearPower(s,i,batch).inputs);
  if(costs.some(([k,n])=>s.stock[k]<n)||refineryStartBlock(s,batch))return;
  for(const [k,n] of costs)s.stock[k]-=n;
  plant.product=output;
 }
 if(plant.p<ticks)plant.p++;
 if(plant.p===ticks&&!refineryDeliveryBlock(s,plant.product)){
  if(output==='Gasoline'){
   s.gas++;
   if(s.mode===firstBuild.mode)s.firstGasolineProduced=true;
  }else s.stock[output]++;
  plant.p=0;delete plant.product;
 }
}
function validRefinery(a){
 if(a.recipe!==undefined&&(typeof a.recipe!=='string'||!Object.hasOwn(refineryRecipes,a.recipe)))return false;
 if(a.p===0)return a.product==null;
 return typeof a.product==='string'&&Object.hasOwn(refineryRecipes,a.product)&&a.p<=refineryRecipes[a.product].ticks&&
  (a.recipe===undefined?a.product!=='Jet Fuel':a.recipe===a.product);
}
// A read-only view of the same recipes and reserved batches the simulator runs.
const selectableBatches={mill:windMillRecipes,winery:wineryRecipes};
function productionBatch(s,tile){
 if(tile.k==='fabric')return fabricRecipes[tile.recipe??defaultFabricRecipe];
 if(tile.k==='bakery')return bakeryRecipes[tile.recipe??defaultBakeryRecipe];
 if(tile.k==='cakery')return cakeryRecipes[tile.recipe??defaultCakeryRecipe];
 if(tile.k==='chocolate')return chocolateRecipes[tile.recipe??defaultChocolateRecipe];
 if(tile.k==='candyshop')return candyRecipes[tile.recipe??defaultCandyRecipe];
 if(tile.k==='steelmill')return steelRecipes[tile.recipe??defaultSteelRecipe];
 if(isMine(tile.k))return recipesForMine(tile.k)[tile.recipe??defaultMineRecipe];
 if(tile.k==='lumbermill'){
  const batch=lumberRecipes[tile.recipe];
  if(!batch)return null;
  const storage=lumberOutputStorage(s,batch.output);
  return storage===batch.storage?batch:{...batch,storage};
 }
 return tile.k==='refinery'?refineryBatch(tile):
  selectableBatches[tile.k]?.[tile.recipe]??storeBatches[tile.k];
}
// Read-only catalog views share the same tables as placement and production.
function guideCrop(k){
 if(!isCrop(k)&&!isWoodCrop(k))return null;
 const [output,ticks]=cropData(k);
 return {output,ticks,water:irrigatedCrops[k]??0,forestry:isWoodCrop(k)};
}
function guideBatches(k){
 const group=({mill:windMillRecipes,winery:wineryRecipes,lumbermill:lumberRecipes,fabric:fabricRecipes,
  bakery:bakeryRecipes,cakery:cakeryRecipes,chocolate:chocolateRecipes,candyshop:candyRecipes,
  steelmill:steelRecipes,refinery:refineryRecipes})[k];
 const batches=group?Object.values(group):isMine(k)?Object.values(recipesForMine(k)):
  Object.hasOwn(storeBatches,k)?[storeBatches[k]]:[];
 return batches.map(({inputs,output,ticks,storage})=>({inputs:{...inputs},output,ticks,storage:
  k==='refinery'?(output==='Gasoline'?null:'fuelstore'):storage}));
}
function productionStatus(s,i){
 const tile=s.tiles[i], batch=tile&&productionBatch(s,tile);
 if(!batch)return null;
 if(tile.k==='mill')return millingStatus(s,i,batch);
 const {inputs,output,ticks}=batch;
 const paid=tile.p===0?batchWithNuclearPower(s,i,batch):batch;
 const materials=Object.entries(inputs).map(([name,required])=>({name,required,
  count:tile.p>0?required:Math.min(required,s.stock[name]+required-paid.inputs[name])}));
 const lane=deliveryLane(batch);
 const finished=tile.p>=ticks, staffed=lane&&hasDeliveryHome(s,lane);
 const reportsBlock=isMine(tile.k)||['steelmill','milkbarn','refinery','oilpump','turbine','waterfacility','bakery','cakery','chocolate','candyshop','lumbermill'].includes(tile.k);
 const outputBlock=!finished?null:tile.k==='refinery'?refineryDeliveryBlock(s,output):
  staffed||reportsBlock?storageBlock(s,batch.storage):null;
 if(tile.k==='waterfacility'&&tile.drumWood!==undefined)materials.push({name:'Wood',required:1,count:tile.p>0?1:tile.drumWood});
 const missing=materials.some(({count,required})=>count<required);
 const blockedDoor=['milkbarn','lumbermill'].includes(tile.k)&&finished&&staffed&&!doorAccess(s,[i]).length;
 const block=reportsBlock&&finished?(outputBlock??(blockedDoor?names[tile.k][0]+' door blocked. Clear the entrance or rotate the building.':null)):
  tile.p===0&&!missing?(tile.k==='refinery'?refineryStartBlock(s,batch):batchStartBlock(s,tile.k,paid)):null;
 const pickup=finished&&staffed&&!outputBlock&&!blockedDoor;
 const phase=tile.p>=ticks?(pickup?'pickup':'storage'):tile.p>0?'working':missing?'idle':block?'storage':'ready';
 return {output,phase,materials,elapsed:tile.p,ticks,...(block?{block}:{})};
}
// Map-only status. A null value means a stopped plot; a worker ID lets the
// renderer wait for that resident's door animation to finish.
function farmIdlePlots(s){
 const idle=new Map();
 for(const {id,key,home,worker:w} of farmWorkers(s)){
  // Old staff saves may not have an assignment yet.
  const atAssignedHome=w.home===w.i||w.home===undefined&&w.id===undefined;
  // A Miller shares a production plot; the mill phase takes precedence.
  if(atAssignedHome&&!w.unstaffed&&!w.visit&&!w.delay&&key!=='miller'&&workerInside(s,w,home))idle.set(w.i,id);
 }
 for(const [i,tile] of s.tiles.entries()){
  const production=productionStatus(s,i);
  if(production){
   const {phase,block}=production;
   if(phase==='idle'||phase==='mill-idle'||phase==='storage'||phase==='mill-supply'&&block)idle.set(i,null);
  }else if(tile.k==='saltfield'?tile.ready&&saltFieldStatus(s,i).block:
   tile.k==='waterpump'?!waterPumpStatus(s,i).active:
   tile.k===siteKind?constructionStatus(s,i).block:
   Object.hasOwn(irrigatedCrops,tile.k)&&needsCropWater(s,i))idle.set(i,null);
 }
 return idle;
}
const pumpWaterUnits=2, pumpWaterRange=1;
function waterPumpStatus(s,i){
 return s.tiles[i]?.k==='waterpump'?{active:bordersPond(s,i),units:pumpWaterUnits,range:pumpWaterRange}:null;
}
function passivePumpWater(s,i){
 // Only inspect the surrounding ring; clamping belongs to the field, not the source.
 let sum=0;
 const x=i%N,y=i/N|0;
 for(let dy=-pumpWaterRange;dy<=pumpWaterRange;dy++)for(let dx=-pumpWaterRange;dx<=pumpWaterRange;dx++){
  const xx=x+dx,yy=y+dy;
  if((dx||dy)&&xx>=0&&xx<N&&yy>=0&&yy<N&&waterPumpStatus(s,yy*N+xx)?.active)sum+=pumpWaterUnits;
 }
 return sum;
}
function waterForCrop(s,i,required){
 const pond=water(s,i,required), pump=passivePumpWater(s,i), well=s.tiles[i].irrigation??0;
 return {pond,pump,well,total:Math.min(required,pond+pump+well)};
}
function wheatWater(s,i){return waterForCrop(s,i,irrigatedCrops.wheat).total;}
function wheatGrowTime(){return cropData('wheat')[1];}
// Only delivered buckets count. A worker carrying Water can still choose another field.
function irrigatedCropStatus(s,i){
 const tile=s.tiles[i],required=irrigatedCrops[tile?.k];
 if(!required)return null;
 const {pond,pump,well,total}=waterForCrop(s,i,required), ticks=cropData(tile.k)[1];
 return {pond,well,...(pump?{pump}:{}),total,required,missing:required-total,
  elapsed:tile.ready?ticks:Math.min(ticks,tile.p),ticks,
  phase:tile.ready?'harvest':total<required?'water':'growing'};
}
function wheatFieldStatus(s,i){return s.tiles[i]?.k==='wheat'?irrigatedCropStatus(s,i):null;}
function needsCropWater(s,i){
 const tile=s.tiles[i],required=irrigatedCrops[tile.k];
 return !!required&&!tile.ready&&waterForCrop(s,i,required).total<required;
}
function dryCropPlots(s){return s.tiles.flatMap((_,i)=>needsCropWater(s,i)?[i]:[]);}
function wheatMeshKey(s,i){const field=s.tiles[i];return field.ready?'wheat':field.p*2>=wheatGrowTime()?'wheatGrowing':'wheatYoung'}
// Local operating costs, separate from the historical Classic data.
const wageInterval=600;
const wageRates=Object.freeze({house:50,lumberjack:75,logger:100,workerhouse:100,rancherhouse:75,mill:100});
function payrollStatus(s){
 if(s.mode===firstBuild.mode||s.mode===millAtTheBend.mode)return null;
 let workers=0,cost=0;
 for(const tile of s.tiles){
  const rate=wageRates[tile.k];
  if(!rate)continue;
  workers++;cost+=rate;
 }
 return {workers,cost,remaining:wageInterval-s.t%wageInterval};
}
function tick(s){
 s.t++;
 const finishedMills=new Set();
 const staffed={industrial:hasDeliveryHome(s,'industrial'),rancher:hasDeliveryHome(s,'rancher')};
 s.tiles.forEach((a,i)=>{
  if(a.k===siteKind){const plan=constructionPlan(siteTarget(a));if(a.wood===plan.wood&&a.p<plan.ticks)a.p++;}
  else if(isCrop(a.k)||isWoodCrop(a.k)){
   if(a.k===orchardProfile.kind&&!orchardGrowing(s))return;
   const [,seconds]=cropData(a.k);
   if(needsCropWater(s,i))return;
   if(!a.ready&&++a.p>=seconds){a.ready=true;a.p=0;}
  }else if(a.k==='forest'&&a.stump){
   if(++a.p>=woodGrowthTime(a.k)){delete a.stump;a.p=0;}
  }else if(a.k==='refinery')refine(s,a,i);
  else if(a.k==='waterfacility'&&a.drumWood!==undefined){
   if(a.p===0){if(a.drumWood===0)return;a.drumWood=0;}
   runStoreBatch(s,a,storeBatches.waterfacility,staffed.industrial);
  }
  else{
   const batch=productionBatch(s,a);
   if(!batch)return;
   if(a.k==='mill'){
    if(a.p>0){
     runStoreBatch(s,a,batch,false,windMillTiming(s,i).ticks);
     if(a.p===0)finishedMills.add(i);
    }
   }else runStoreBatch(s,a,batch,staffed[deliveryLane(batch)],batch.ticks,false,i);
  }
 });
 for(const w of reconcileRole(s,'farmer'))farmhand(s,w);
 const sites=forestrySites(s), drumPlots=forestryDrumPlots(s);
 for(const role of forestryRoles)for(const w of reconcileRole(s,role))workForestry(s,w,role,sites,drumPlots);
 for(const role of Object.keys(deliveryRoles))for(const w of reconcileRole(s,role))workDelivery(s,role,w);
 if(s.mode===firstBuild.mode)for(const w of reconcileRole(s,'builder'))workBuilder(s,w);
 workMiller(s,finishedMills);
 settleShipment(s);
 if(s.t%wageInterval===0){
  const payroll=payrollStatus(s);
  if(payroll)s.cash=Math.max(0,s.cash-payroll.cost);
 }
}
// Local route choices, independent of World Map and Classic pricing.
const tradeRoutes=Object.freeze({
 market:Object.freeze({name:'Brookfield Market',seconds:24,fuel:1}),
 junction:Object.freeze({name:'Cedar Junction',seconds:12,fuel:2})
});
// This local building-price benchmark is not payroll or a spending restriction.
function cashReserveStatus(cash){
 const minimum=price.house;
 return {minimum,low:cash<minimum};
}
function tradeFuelStatus(gas){
 const routes=Object.values(tradeRoutes),affordable=routes.filter(route=>gas>=route.fuel);
 return {state:!affordable.length?'empty':affordable.length<routes.length?'limited':'ready',affordable};
}
function shipmentQuote(s,good){
 if(good===orchardProfile.good)return s.mode===orchardProfile.mode&&s.orchardCharter==='active'?orchardProfile.payout:null;
 return Object.hasOwn(R.sales,good)?R.sales[good]:null;
}
function isTradeGood(s,good){
 return typeof good==='string'&&Object.hasOwn(s.stock,good)&&Number.isSafeInteger(shipmentQuote(s,good)?.[0]);
}
function isEdgePlot(i){return i%N===0||i%N===N-1||i<N||i>=N*(N-1);}
function edgeDepot(s){return s.tiles.findIndex(({k},i)=>k==='depot'&&isEdgePlot(i));}
function shipmentBlock(s,good,route){
 if(s.trip)return 'The truck is already out.';
 if(edgeDepot(s)<0)return 'A Trade Depot on the map edge is required.';
 if(!isTradeGood(s,good))return 'Select a tradable good.';
 if(s.stock[good]<R.lot)return 'Collect '+R.lot+' '+good+' before shipping.';
 if(typeof route!=='string'||!Object.hasOwn(tradeRoutes,route))return 'Select a destination.';
 if(s.gas<tradeRoutes[route].fuel)return 'Not enough Gasoline for this route.';
 return null;
}
// Local, one-time shortage relief. SDK confirmation is the caller's responsibility.
function canClaimEmergencyFuel(s){
 return s.mode===firstBuild.mode&&s.firstFlourShipment===true&&s.emergencyFuelClaimed===undefined&&
  s.gas===0&&!s.trip&&s.stock.Flour>=R.lot&&edgeDepot(s)>=0;
}
function emergencyFuelCheckpoint(s,save){
 if(!canClaimEmergencyFuel(s))return false;
 const grant={gas:tradeRoutes.market.fuel,emergencyFuelClaimed:true};
 // Commit the fuel and receipt together before changing the live farm.
 if(save(JSON.stringify({...s,...grant}))!==true)return false;
 Object.assign(s,grant);
 return true;
}
function dispatchShipment(s,good,route){
 if(shipmentBlock(s,good,route))return false;
 if(good==='Flour')delete s.firstFlourOrder;
 s.stock[good]-=R.lot;
 s.gas-=tradeRoutes[route].fuel;
 s.trip={good,route,started:s.t};
 if(good===orchardProfile.good)for(const plot of s.tiles)if(plot.k===orchardProfile.kind){plot.p=0;delete plot.ready;}
 return true;
}
function shipmentStatus(s){
 const trip=s.trip;
 if(!trip)return null;
 const route=tradeRoutes[trip.route],elapsed=s.t-trip.started;
 return {...trip,...route,elapsed,remaining:route.seconds-elapsed};
}
function creditShipment(s,good){
 const [cash,stars]=shipmentQuote(s,good);
 s.cash+=cash;s.stars+=stars;s.shipments++;
}
function settleShipment(s){
 const trip=shipmentStatus(s);
 if(!trip||trip.remaining>0)return;
 delete s.trip;
 creditShipment(s,trip.good);
 if(trip.good==='Flour'){
  if(s.mode===firstBuild.mode)s.firstFlourShipment=true;
  if(s.mode===millAtTheBend.mode)s.millAtTheBendComplete=true;
 }
 if(s.mode===orchardProfile.mode){
  if(trip.good===orchardProfile.good)s.orchardCharter='fulfilled';
  if(s.orchardCharter==='locked'&&s.townLevel===3&&trip.good==='Blue Steel')s.orchardCharter='eligible';
 }
 if(isTownProgression(s)){
  const milestone=townMilestones[s.townLevel-1];
  if(milestone?.goods.includes(trip.good)&&s.stars>=milestone.stars)s.townLevel++;
 }
}
function validShipment(s){
 if(s.firstGasolineProduced!==undefined&&(s.firstGasolineProduced!==true||s.mode!==firstBuild.mode))return false;
 if(Object.hasOwn(s,'emergencyFuelClaimed')&&(s.emergencyFuelClaimed!==true||s.mode!==firstBuild.mode))return false;
 // A legacy shipment total (or cargo in transit) does not prove a Flour delivery.
 if(s.firstFlourShipment!==undefined&&
   (s.firstFlourShipment!==true||s.mode!==firstBuild.mode||s.shipments<1))return false;
 if(Object.hasOwn(s,'millAtTheBendComplete')&&
   (s.millAtTheBendComplete!==true||s.mode!==millAtTheBend.mode||s.shipments<1))return false;
 const trip=s.trip;
 if(trip===undefined)return true;
 return !!trip&&!Array.isArray(trip)&&isTradeGood(s,trip.good)&&typeof trip.route==='string'&&Object.hasOwn(tradeRoutes,trip.route)&&
  Number.isSafeInteger(trip.started)&&trip.started>=0&&trip.started<=s.t&&s.t-trip.started<tradeRoutes[trip.route].seconds&&edgeDepot(s)>=0;
}
// Immediate-sale helper for existing simulation fixtures; the playable depot dispatches timed trips.
function sell(s,k){if(k===orchardProfile.good||s.trip||!isTradeGood(s,k)||s.stock[k]<R.lot||s.gas<1)return false;s.stock[k]-=R.lot;s.gas--;creditShipment(s,k);return true;}
function isCrop(k){return k===orchardProfile.kind||k==='wheat'||k==='cotton'||k==='pumpkin'||k==='vines'||k==='cabernet'||k==='pinot'||k==='cane'||k==='mint'||k==='saltfield'||Object.hasOwn(laterCrops,k)}
function isWoodCrop(k){return k==='treefarm'||k==='oakfarm'}
// Natural Forest cooldown is a local rule; planted trees retain their Classic times.
function woodGrowthTime(k){return k==='forest'?60:cropData(k)[1];}
function treeRegrowth(tile){
 if(tile.k==='forest'?tile.stump:isWoodCrop(tile.k)&&tile.lastHarvest!==undefined&&!tile.ready){
  const progress=tile.p/woodGrowthTime(tile.k);
  return progress<.5?0: .45+(progress-.5)*.8;
 }
 return null;
}
// Relocate only the known starter layout, never replacing an occupied destination.
function moveStarterTradeToEdge(s){
 const {legacyDepot,legacyFuel,approach,depot,fuel,roads}=starterTrade;
 const {tiles}=s;
 if(tiles[legacyDepot].k!=='depot'||tiles[legacyFuel].k!=='fuelstore'||!isRoad(tiles[approach].k)||
    tiles.some((tile,i)=>tile.k==='depot'&&i!==legacyDepot)||
    [depot,fuel].some(i=>tiles[i].k!=='grass'||farmWorkers(s).some(({worker})=>worker.i===i||worker.visit?.from===i))||
    roads.some(i=>i!==legacyDepot&&!walkable(tiles[i].k)))return;
 tiles[depot]=tiles[legacyDepot];
 tiles[fuel]=tiles[legacyFuel];
 tiles[legacyFuel]={k:'grass',p:0};
 for(const i of roads)if(!isRoad(tiles[i].k))tiles[i]={k:'road',p:0};
}
// Upgrade the parsed save in place and return it; valid() checks the result.
function migrate(s){
 // This scenario has no legacy saves; leave its layout and objective exactly as saved.
 if(s?.mode===millAtTheBend.mode||s?.mode===orchardProfile.mode)return s;
 if(s?.v===1&&s.stock&&typeof s.stock==='object'&&typeof s.farmer?.load==='boolean'){
  if(!Object.hasOwn(s.stock,'Cotton'))s.stock.Cotton=0;
  s.farmer.load=s.farmer.load?'Wheat':null;
  s.v=2;
 }
 if(s?.v===2&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Cotton Yarn'))s.stock['Cotton Yarn']=0;
  s.v=3;
 }
 if(s?.v===3&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Pumpkin'))s.stock.Pumpkin=0;
  s.v=4;
 }
 if(s?.v===4&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Pumpkin Pie'))s.stock['Pumpkin Pie']=0;
  s.v=5;
 }
 if(s?.v===5&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Energy'))s.stock.Energy=0;
  s.v=6;
 }
 if(s?.v===6&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Crude Oil'))s.stock['Crude Oil']=0;
  s.v=7;
 }
 if(s?.v===7&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Water Drum'))s.stock['Water Drum']=0;
  s.v=8;
 }
 if(s?.v===8&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Petroleum'))s.stock.Petroleum=0;
  s.v=9;
 }
 if(s?.v===9&&s.stock&&typeof s.stock==='object'){
  if(!Object.hasOwn(s.stock,'Lumber'))s.stock.Lumber=0;
  s.v=10;
 }
 if(s?.v===10&&s.stock&&typeof s.stock==='object'&&Array.isArray(s.tiles)){
  for(const good of ['Oak Wood','Oak Barrel'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  for(const tile of s.tiles)if(tile?.k==='lumbermill')tile.recipe='Lumber';
  s.v=11;
 }
 if(s?.v===11&&s.stock&&typeof s.stock==='object'){
  for(const good of ['Chardonnay Grapes','Chardonnay'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  s.v=12;
 }
 if(s?.v===12&&s.stock&&typeof s.stock==='object'&&Array.isArray(s.tiles)){
  for(const good of ['Cabernet Grapes','Cabernet Sauvignon','Pinot Noir Grapes','Pinot Noir'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  for(const tile of s.tiles)if(tile?.k==='winery')tile.recipe='Chardonnay';
  s.v=13;
 }
 if(s?.v===13&&s.stock&&typeof s.stock==='object'){
  for(const good of ['Silica','Wine Bottle'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  s.v=14;
 }
 if(s?.v===14&&s.stock&&typeof s.stock==='object'&&Array.isArray(s.tiles)){
  for(const good of ['Sugarcane','Sugar'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  for(const tile of s.tiles)if(tile?.k==='mill')tile.recipe='Flour';
  s.v=15;
 }
 if(s?.v===15&&s.stock&&typeof s.stock==='object'){
  for(const good of ['Peppermint','Candy Canes'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  s.v=16;
 }
 if(s?.v===16&&s.stock&&typeof s.stock==='object'){
  for(const good of ['Brine','Salt'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  s.v=17;
 }
 if(s?.v===17&&s.stock&&typeof s.stock==='object'){
  for(const good of ['Feed','Eggs'])if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
  s.v=18;
 }
 if(s?.v===18&&valid(s,18)){
  s.v=SAVE_VERSION;
 }
 // Initialize only missing commodities; preserve existing stock and paid batches.
 if(s?.v===SAVE_VERSION&&s.stock&&typeof s.stock==='object'){
  if(Array.isArray(s.tiles)&&bakeryGoods.every(good=>!Object.hasOwn(s.stock,good))){
   // Legacy previews could not have paid for any work.
   for(const tile of s.tiles)if(tile?.k==='bakery'&&tile.recipe===undefined&&Number.isSafeInteger(tile.p)&&tile.p>0)tile.p=0;
  }
  if(Array.isArray(s.tiles))for(const tile of s.tiles){
   // These previews could not have accumulated progress before the stock keys existed.
   const good=Object.hasOwn(laterCrops,tile?.k)?cropData(tile.k)[0]:tile?.k==='chocolate'&&tile.recipe===undefined?defaultChocolateRecipe:null;
   if(good&&!Object.hasOwn(s.stock,good)&&Number.isSafeInteger(tile.p)&&tile.p>0)tile.p=0;
  }
  for(const good of additiveStock)if(!Object.hasOwn(s.stock,good))s.stock[good]=0;
 }
 if(s?.v===SAVE_VERSION&&s.tiles?.[starterTrade.legacyDepot]?.k==='depot'&&valid(s))moveStarterTradeToEdge(s);
 if(s?.v===SAVE_VERSION&&!s.doorRouting&&s.tiles?.[8*N+4]?.k==='lumberjack'&&s.tiles?.[9*N+4]?.k==='woodshed'&&isRoad(s.tiles?.[8*N+5]?.k)){
  // In the old starter plot the original front looks directly into its shed.
  s.tiles[8*N+4].turn??=3;s.doorRouting=true;
 }
 return s;
}
function validFabric(tile){
 const recipe=tile.recipe===undefined?defaultFabricRecipe:tile.recipe;
 return typeof recipe==='string'&&Object.hasOwn(fabricRecipes,recipe)&&tile.p<=fabricRecipes[recipe].ticks;
}
function validSteelStats(s){
 if(s.steelStats===undefined)return true; // Older saves have no recorded deliveries.
 const stats=s.steelStats;
 if(!stats||!Number.isSafeInteger(stats.count)||stats.count<0||!Array.isArray(stats.recent)||stats.recent.length>craftHour)return false;
 let previous=0,total=0;
 for(const entry of stats.recent){
  if(!Array.isArray(entry)||entry.length!==2)return false;
  const [t,n]=entry;
  if(!Number.isSafeInteger(t)||t<=previous||t>s.t||!Number.isSafeInteger(n)||n<1||n>stats.count-total)return false;
  previous=t;total+=n;
 }
 return true;
}
function validSteel(tile){
 const recipe=tile.recipe===undefined?defaultSteelRecipe:tile.recipe;
 return typeof recipe==='string'&&Object.hasOwn(steelRecipes,recipe)&&tile.p<=steelRecipes[recipe].ticks;
}
function validMine(tile){
 // Older Iron Mine batches resume as Iron; Shallow Mine previews default to Iron too.
 const recipe=tile.recipe===undefined?defaultMineRecipe:tile.recipe, recipes=recipesForMine(tile.k);
 return typeof recipe==='string'&&Object.hasOwn(recipes,recipe)&&tile.p<=recipes[recipe].ticks;
}
function validBakery(tile){
 const recipe=tile.recipe===undefined?defaultBakeryRecipe:tile.recipe;
 return typeof recipe==='string'&&Object.hasOwn(bakeryRecipes,recipe)&&tile.p<=bakeryRecipes[recipe].ticks;
}
function validCakery(tile){
 // In an older save, any paid Cakery batch is a pie; its progress needs no migration.
 const recipe=tile.recipe===undefined?defaultCakeryRecipe:tile.recipe;
 return typeof recipe==='string'&&Object.hasOwn(cakeryRecipes,recipe)&&tile.p<=cakeryRecipes[recipe].ticks;
}
function validChocolate(tile){
 // The old fixed recipe had no selector, so leave a paid legacy batch untouched.
 const recipe=tile.recipe===undefined?defaultChocolateRecipe:tile.recipe;
 return typeof recipe==='string'&&Object.hasOwn(chocolateRecipes,recipe)&&tile.p<=chocolateRecipes[recipe].ticks;
}
function validCandy(tile,version){
 // Before v19 Candy Canes was the only possible paid Candy Shop batch.
 const recipe=version<19||tile.recipe===undefined?defaultCandyRecipe:tile.recipe;
 return typeof recipe==='string'&&Object.hasOwn(candyRecipes,recipe)&&tile.p<=candyRecipes[recipe].ticks;
}
function valid(s,version=SAVE_VERSION){const num=n=>Number.isSafeInteger(n)&&n>=0;return s?.v===version&&validTownProgression(s)&&num(s.farmer?.i)&&s.farmer.i<N*N&&validWoodcutter(s)&&validDeliveryWorkers(s)&&validSteelStats(s)&&(s.farmer.load===null||s.farmer.load==='Water'||cropGoods.has(s.farmer.load))&&num(s.farmer.delay)&&[s.t,s.cash,s.stars,s.gas,s.shipments,...(version>=19?additiveStock.map(good=>s.stock?.[good]):[]),...['Wheat','Wood','Flour','Cotton','Cotton Yarn','Pumpkin','Pumpkin Pie','Energy','Crude Oil','Water Drum','Petroleum','Lumber','Oak Wood','Oak Barrel','Chardonnay Grapes','Chardonnay','Cabernet Grapes','Cabernet Sauvignon','Pinot Noir Grapes','Pinot Noir','Silica','Wine Bottle','Sugarcane','Sugar','Peppermint','Candy Canes','Brine','Salt','Feed','Eggs'].map(k=>s.stock?.[k])].every(num)&&Array.isArray(s.tiles)&&s.tiles.length===N*N&&s.tiles.every(a=>a&&Object.hasOwn(names,a.k)&&num(a.p)&&(a.turn===undefined||(rotatableBuildings.has(a.k)&&num(a.turn)&&a.turn<4))&&(!(isWoodCrop(a.k)||Object.hasOwn(laterCrops,a.k))||a.ready===undefined||typeof a.ready==='boolean')&&(version<19||!Object.hasOwn(laterCrops,a.k)||a.p<cropData(a.k)[1])&&validHarvestPlot(a,s.t)&&(a.irrigation===undefined||(Object.hasOwn(irrigatedCrops,a.k)&&num(a.irrigation)&&a.irrigation<=irrigatedCrops[a.k]))&&(a.k==='mill'?validWindMill(a):a.windTicks===undefined&&a.nextRecipe===undefined)&&(a.k!=='winery'||(typeof a.recipe==='string'&&Object.hasOwn(wineryRecipes,a.recipe)&&a.p<=wineryRecipes[a.recipe].ticks))&&(a.k!=='lumbermill'||(typeof a.recipe==='string'&&Object.hasOwn(lumberRecipes,a.recipe)&&a.p<=lumberRecipes[a.recipe].ticks))&&(a.k!=='fabric'||validFabric(a))&&(a.k!=='steelmill'||validSteel(a))&&(!isMine(a.k)||validMine(a))&&(version<19||a.k!=='bakery'||validBakery(a))&&(a.k!=='cakery'||validCakery(a))&&(a.k!=='refinery'||validRefinery(a))&&(a.drumWood===undefined||a.k==='waterfacility'&&[0,1].includes(a.drumWood)&&(a.p===0||a.drumWood===0))&&(version<19||a.k!=='chocolate'||validChocolate(a))&&(a.k!=='candyshop'||validCandy(a,version))&&(!Object.hasOwn(storeBatches,a.k)||a.p<=storeBatches[a.k].ticks))&&validConstruction(s)&&validFirstFlourOrder(s)&&validMiller(s)&&validFleet(s)&&validOrchard(s)&&validShipment(s);}
if(typeof module!=='undefined')module.exports={payrollStatus,orchardProfile,freshOrchardProgression,shipmentQuote,orchardPlacementCost,orchardGrowing,millAtTheBend,townProgression,townProgressionStatus,townLevelProgress,freshTownProgression,townBuildLevel,N,names,workerInside,price,fresh,constructionPlan,startConstruction,siteTarget,siteCost,firstBuild,freshFirstBuild,siteKind,constructionStatus,builderStatus,cancelConstruction,constructionCancelBlock,finishConstruction,tick,sell,tradeRoutes,tradeFuelStatus,cashReserveStatus,edgeDepot,shipmentBlock,dispatchShipment,shipmentStatus,near,water,wheatWater,waterPumpStatus,saltFieldStatus,irrigatedCropStatus,wheatFieldStatus,wheatGrowTime,wheatMeshKey,storageLimits,storageUsage,storageContents,storageFlushPlan,flushStorage,storageBlock,productionStatus,nuclearPowerSupply,farmIdlePlots,windMillPlacement,windMillTiming,windMillRecipePreview,millerWorkers,farmWorkers,workerPose,doorAccess,buildRequirements,guideCrop,guideBatches,requestMilling,canClaimEmergencyFuel,emergencyFuelCheckpoint,deliveryWorkerStatus,forestryWorkerStatus,farmerWorkerStatus,woodHarvestBlock,woodDeliveryBlock,setForestHarvest,woodGrowthTime,treeRegrowth,build,buildBlock,rotatableBuildings,rotateBlock,rotateBuilding,removalRefund,plotRemovalRefund,removalBlock,removeBuilding,setWindMillRecipe,setMillRecipe,setWineryRecipe,setFabricRecipe,bakeryRecipes,setBakeryRecipe,cakeryRecipes,setCakeryRecipe,defaultChocolateRecipe,chocolateRecipes,setChocolateRecipe,defaultCandyRecipe,candyRecipes,setCandyRecipe,setSteelRecipe,isMine,mineRecipes,defaultMineRecipe,setMineRecipe,setRefineryMode,refineryRecipe,steelCraftStats,migrate,valid};

// All workers share weighted Dijkstra; road steps cost 1, meadow steps cost 2.
function route(s,start,goals,canWalk=walkable,preference){
 if(!goals.length)return null;
 const targets=new Set(goals), dist={[start]:0}, prev={}, buckets=[[start]];
 let best=-1,score=Infinity;
 // Edge weights are 1 or 2. Drain integer-distance buckets instead of
 // sorting the whole frontier. Pop newest first on ties, like stable sort/pop.
 for(let cost=0;cost<buckets.length&&cost<score;){
  const bucket=buckets[cost];
  if(!bucket?.length){cost++;continue;}
  const i=bucket.pop();
  if(dist[i]!==cost)continue;
  if(targets.has(i)){
   const candidate=dist[i]+(preference?.get(i)??0);
   if(candidate<score){score=candidate;best=i;}
   if(!preference)break;
  }
  for(const j of neighbors(i)){
   if(!canWalk(s.tiles[j].k))continue;
   const distance=dist[i]+(isRoad(s.tiles[j].k)?1:2);
   if(distance<(dist[j]??Infinity)){dist[j]=distance;prev[j]=i;(buckets[distance]??=[]).push(j);}
  }
 }
 if(best<0)return null;
 const path=[];
 for(let v=best;v!==start;v=prev[v])path.push(v);
 return path.reverse();
}
const adjacentPlots=Array.from({length:N*N},(_,i)=>
 [i%N>0?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N].filter(j=>j>=0&&j<N*N));
function neighbors(i){return adjacentPlots[i]??[];}
function access(s,plots,canWalk=walkable){return [...new Set(plots.flatMap(neighbors).filter(i=>canWalk(s.tiles[i].k)))];}
// Authored mesh fronts face +Y. A clockwise quarter-turn moves +Y to -X.
// A threshold is the only access to a modeled door; unmodeled interactions (e.g. a well) use open sides.
const doorModels={house:[.009,.32],lumberjack:[0,.30],logger:[0,.32],workerhouse:[.003,.33],rancherhouse:[-.023,.21],
 builderhouse:[0,.31],mill:[0,.28],silo:[-.016,.325],store:[0,.33],woodshed:[-.047,.22],warehouse:[0,.30],
 lumbermill:[0,.30],coop:[0,.32],sheeppen:[0,.30],milkbarn:[0,.258]};
function doorSide(s,i){
 const dx=[0,-1,0,1][s.tiles[i].turn??0],dy=[1,0,-1,0][s.tiles[i].turn??0];
 const x=i%N+dx,y=(i/N|0)+dy;
 return x>=0&&x<N&&y>=0&&y<N?y*N+x:-1;
}
function doorStops(s,i,canWalk=walkable){
 return (Object.hasOwn(doorModels,s.tiles[i].k)?[doorSide(s,i)]:neighbors(i)).filter(j=>canWalk(s.tiles[j]?.k));
}
function doorAccess(s,plots,canWalk=walkable){return [...new Set(plots.flatMap(i=>doorStops(s,i,canWalk)))];}
function workerStepInside(s,w,plot,kind='door'){
 w.visit={from:w.i,kind};w.i=plot;w.delay=0;
}
function interactAtDoor(s,w,plots,action,canWalk=walkable){
 const plot=plots.find(i=>doorStops(s,i,canWalk).includes(w.i));
 if(plot===undefined)return false;
 if(Object.hasOwn(doorModels,s.tiles[plot].k))workerStepInside(s,w,plot);
 action(plot);return true;
}
function workerExitSide(s,w,canWalk){
 const side=w.visit?.from??doorSide(s,w.i);
 return neighbors(w.i).includes(side)&&canWalk(s.tiles[side]?.k)?side:undefined;
}
function workerExitStep(s,w,fast=false,canWalk=walkable){
 const side=workerExitSide(s,w,canWalk);
 if(side===undefined)return false;
 delete w.visit;stepWorker(s,w,side,fast);return true;
}
function validWorkerVisit(s,w,canWalk=walkable){
 const visit=w?.visit,tile=s.tiles?.[w?.i];
 if(!visit||!tile||w.delay!==0||!Number.isInteger(visit.from)||!neighbors(w.i).includes(visit.from)||!canWalk(s.tiles[visit.from]?.k))return false;
 if(visit.kind==='forest')return (tile.k==='forest'||tile.k==='grass')&&tile.stump===true&&w.load==='Wood';
 return visit.kind==='crop'?isCrop(tile.k)||isWoodCrop(tile.k):visit.kind==='door'&&Object.hasOwn(doorModels,tile.k)&&doorSide(s,w.i)===visit.from;
}
function workerPose(s,w,home){
 if(!w)return null;
 const {i}=w, k=s.tiles[i]?.k, inside=w.visit?.kind==='door'||workerInside(s,w,home);
 const x=i%N,y=i/N|0, model=inside&&doorModels[k];
 if(!model)return {x,y,inside};
 const [u,v]=model,t=s.tiles[i].turn??0;
 return {x:x+[u,-v,-u,v][t],y:y+[v,u,-v,-u][t],inside};
}
function activeVisitAt(s,i){return farmWorkers(s).some(({worker:w})=>w.i===i&&w.visit?.kind==='door');}
function stepWorker(s,worker,i,fast=false){worker.i=i;worker.delay=fast||isRoad(s.tiles[i].k)?0:1;}
function workerInside(s,w,kind){return !!w&&!w.load&&s.tiles?.[w.i]?.k===kind;}
function returnHome(s,w,kind,fast=false,canWalk=walkable){
 if(workerInside(s,w,kind))return;
 const homes=w.home!==undefined&&s.tiles[w.home]?.k===kind?[w.home]:w.home===undefined?builderStops(s,kind):[];
 const path=route(s,w.i,doorAccess(s,homes,canWalk),canWalk);
 if(path?.length)stepWorker(s,w,path[0],fast);
 else if(path){w.i=homes.find(i=>doorStops(s,i,canWalk).includes(w.i));w.delay=0;}
}
const forestryRoles=['woodcutter','logger'];
function roleWalkable(role){return forestryRoles.includes(role)?forestryWalkable:role==='farmer'?harvestWalkable:walkable;}
const staffHomes={farmer:'house',woodcutter:'lumberjack',logger:'logger',industrial:'workerhouse',rancher:'rancherhouse',builder:'builderhouse'};
const workerLabels={farmer:'farmer',woodcutter:'lumberjack',logger:'logger',industrial:'industrial worker',rancher:'rancher',builder:'builder',miller:'miller'};
function roleWorkers(s,key){return [s[key],...(s.crew?.[key]??[])].filter(Boolean);}
function farmWorkers(s){
 const workers=Object.entries(staffHomes).flatMap(([key,home])=>roleWorkers(s,key).filter(w=>!w.unstaffed||w.load||w.visit).map(w=>({id:w.id===undefined?key:key+':'+w.id,key,home,worker:w})));
 for(const w of millerWorkers(s))workers.push({id:w.home===undefined?'miller':'miller:'+w.home,key:'miller',home:'mill',worker:w});
 return workers;
}
function vacantWorkerHome(s,w,vacant,canWalk){
 return vacant.includes(w.i)?w.i:vacant.map(i=>({i,path:route(s,w.visit?.from??w.i,doorAccess(s,[i],canWalk),canWalk)})).filter(x=>x.path)
  .sort((a,b)=>a.path.reduce((sum,j)=>sum+(isRoad(s.tiles[j].k)?1:2),0)-b.path.reduce((sum,j)=>sum+(isRoad(s.tiles[j].k)?1:2),0))[0]?.i??vacant[0];
}
function reconcileRole(s,key,spawn=true){
 const kind=staffHomes[key];
 if(key==='builder'&&s.mode!==firstBuild.mode)return [];
 const homes=builderStops(s,kind), assigned=new Set(), workers=roleWorkers(s,key);
 // Reuse a legacy worker (including a carried load) instead of replacing it.
 for(const w of workers)if(homes.includes(w.home)&&!assigned.has(w.home))assigned.add(w.home);
 for(const w of workers){
  if(homes.includes(w.home))continue;
  const home=vacantWorkerHome(s,w,homes.filter(i=>!assigned.has(i)),roleWalkable(key));
  if(home===undefined){
   if(key==='farmer'&&w===s.farmer&&w.home!==undefined)w.unstaffed=true;
   delete w.home;
  }else{
   if(w.unstaffed&&!w.load&&!w.visit){w.i=home;w.delay=0;}
   w.home=home;delete w.unstaffed;assigned.add(home);
  }
 }
 if(spawn)for(const home of homes)if(!assigned.has(home)){
  const w={home,i:home,load:null,delay:0};
  if(!s[key])s[key]=w;else{
   s.crew??={};
   s.workerSerial=(s.workerSerial??0)+1;
   w.id=s.workerSerial;
   (s.crew[key]??=[]).push(w);
  }
  assigned.add(home);
 }
 if(key!=='farmer'&&s[key]&&s[key].home===undefined&&!s[key].load&&!s[key].visit)delete s[key];
 if(s.crew?.[key]){
  s.crew[key]=s.crew[key].filter(w=>w.home!==undefined||w.load||w.visit);
  if(!s.crew[key].length)delete s.crew[key];
  if(!Object.keys(s.crew).length)delete s.crew;
 }
 return roleWorkers(s,key);
}
function validFleet(s){
 if(s.workerSerial!==undefined&&(!Number.isSafeInteger(s.workerSerial)||s.workerSerial<1))return false;
 if(s.crew!==undefined&&(!s.crew||typeof s.crew!=='object'||Array.isArray(s.crew)||
  !Object.entries(s.crew).every(([role,list])=>Object.hasOwn(staffHomes,role)&&Array.isArray(list)&&list.length<=N*N&&list.every(w=>w&&typeof w==='object'&&!Array.isArray(w)))))return false;
 const ids=new Set(), homes=new Set();
 const crew=Object.entries(staffHomes).flatMap(([key,home])=>roleWorkers(s,key).map(worker=>({key,home,worker})));
 for(const {key,home,worker:w} of crew){
  if(w.unstaffed!==undefined&&(w!==s.farmer||w.unstaffed!==true||w.home!==undefined))return false;
  const canWalk=roleWalkable(key);
  if(w.visit!==undefined&&(!validWorkerVisit(s,w,canWalk)||(w.visit.kind==='forest'&&!forestryRoles.includes(key))))return false;
  if(key==='logger'&&w.delay!==0)return false;
  if(s.crew?.[key]?.includes(w)){
   if(!Number.isSafeInteger(w.id)||w.id<1||w.id>s.workerSerial||ids.has(w.id)||!Number.isInteger(w.i)||w.i<0||w.i>=N*N||![0,1].includes(w.delay)||
    !(canWalk(s.tiles[w.i]?.k)||workerInside(s,w,home)||validWorkerVisit(s,w,canWalk))||!validRoleLoad(key,w.load)||
    key==='builder'&&s.mode!==firstBuild.mode)return false;
   if(key==='builder'&&(w.returning!==undefined&&(w.returning!==true||w.load!=='Wood')||w.load==='Wood'&&!w.returning&&!s.tiles.some(t=>t.k===siteKind&&t.target===undefined&&t.wood<firstBuild.wood)))return false;
   ids.add(w.id);
  }else if(w.id!==undefined)return false;
  if(w.home!==undefined){
   if(!Number.isInteger(w.home)||s.tiles[w.home]?.k!==home||homes.has(w.home))return false;
   homes.add(w.home);
  }
 }
 return true;
}
function validRoleLoad(role,load){
 return load===null||typeof load==='string'&&(role==='farmer'?load==='Water'||storageGoods.silo.has(load):
  forestryRoles.includes(role)?storageGoods.woodshed.has(load):role==='builder'?load==='Wood':
  role==='rancher'?ranchCargo.has(load):storageGoods.warehouse.has(load));
}
function harvestReservations(s,exclude){return roleWorkers(s,'farmer').filter(w=>w!==exclude&&storageGoods.silo.has(w.load)).length;}
function woodReservations(s,exclude,includeBuilder=true){return [...forestryRoles,...(includeBuilder?['builder']:[])].flatMap(role=>roleWorkers(s,role)).filter(w=>w!==exclude&&w.load).length;}
function builderStops(s,kind){return s.tiles.flatMap(({k},i)=>k===kind?[i]:[]);}
function builderPickup(s,start,site,sheds){
 // The site and shed must share a component with this exact exit, not opposite sides of a house.
 return route(s,start,site)?route(s,start,sheds):null;
}
function constructionStatus(s,i){
 const tile=s.tiles[i];
 if(tile?.k!==siteKind)return null;
 const {wood,p}=tile,kind=siteTarget(tile),{wood:required,ticks}=constructionPlan(kind);
 const phase=p===ticks?'built':wood===required?'building':'supply';
 let block=null;
 if(phase==='supply'&&tile.target!==undefined){
  const targets=access(s,[i],forestryWalkable);
  const crews=forestryRoles.flatMap(role=>builderStops(s,staffHomes[role]));
  const carriers=forestryRoles.flatMap(role=>roleWorkers(s,role)).filter(w=>w.load==='Wood');
  const reachable=carriers.some(w=>route(s,w.visit?.from??w.i,targets,forestryWalkable));
  if(!reachable){
   if(!crews.length)block='Build a Lumberjack House or The Logger House.';
   else if(!doorAccess(s,crews,forestryWalkable).some(j=>route(s,j,targets,forestryWalkable)))block='No path to the construction site.';
  }
 }else if(phase==='supply'){
  const targets=access(s,[i]),homes=builderStops(s,'builderhouse');
  const plots=forestryPlots(s),sheds=doorAccess(s,plots);
  const job=j=>builderPickup(s,j,targets,sheds);
  const workers=roleWorkers(s,'builder');
  const delivering=workers.filter(w=>w.load&&!w.returning);
  const working=delivering.some(w=>route(s,w.visit?.from??w.i,targets))||
   workers.some(w=>!w.load&&(workerInside(s,w,'builderhouse')?workExit(s,w.i,job)!==undefined:job(w.visit?.from??w.i)));
  if(delivering.length)block=working?null:'No path to the construction site.';
  else if(workers.length&&workers.every(w=>w.returning))block='Waiting for the Builder to return Wood.';
  else if(!homes.length)block='Build a Builder House.';
  else if(!plots.length)block='Build a Wood Shed.';
  else if(!s.stock.Wood)block='Waiting for Wood in '+forestryStorageLabel(s)+'.';
  else if(!working&&!homes.some(h=>workExit(s,h,job)!==undefined))block=hasLumberYard(s)?'No path between the Builder, forestry storage and site.':'No path between the Builder, Wood Shed and site.';
 }
 return {output:names[kind][0],phase,block,materials:required?[{name:'Wood',count:wood,required}]:[],elapsed:p,ticks};
}
function builderStatus(s,i){
 const w=roleWorkers(s,'builder').find(w=>w.home===i)??(s.builder?.i===i?s.builder:null);
 if(workerInside(s,w,'builderhouse')&&w.i===i)return 'At home · Waiting for a reachable site.';
 if(w?.returning)return 'Returning Wood to '+forestryStorageLabel(s)+' when reachable.';
 if(w?.load)return 'Carrying Wood to the Wind Mill site.';
 return 'The Builder travels between '+forestryStorageLabel(s)+' and the Wind Mill site.';
}
function constructionCancelBlock(s,i){
 if(s.tiles[i]?.k!==siteKind)return 'This plot is not a construction site.';
 if(!Number.isSafeInteger(s.cash+siteCost(s,s.tiles[i])))return 'The refund would exceed the cash limit.';
 return null;
}
function cancelConstruction(s,i){
 if(constructionCancelBlock(s,i))return false;
 const tile=s.tiles[i];
 s.cash+=siteCost(s,tile);
 s.tiles[i]={k:tile.upgrade?'road':'grass',p:0,...(tile.clearedStump?{stump:true}:{})};
 if(tile.target===undefined)for(const w of roleWorkers(s,'builder'))if(w.load)w.returning=true;
 return true;
}
function finishConstruction(s,i){
 const tile=s.tiles[i];
 if(tile?.k!==siteKind)return false;
 const kind=siteTarget(tile),plan=constructionPlan(kind);
 if(tile.wood!==plan.wood||tile.p!==plan.ticks)return false;
 installBuilding(s,i,kind);
 if(kind==='waterfacility')s.tiles[i].drumWood=0;
 return true;
}
function validConstruction(s){
 if(!Array.isArray(s.tiles))return false;
 const sites=s.tiles.filter(t=>t?.k===siteKind),legacy=sites.filter(t=>t.target===undefined);
 for(const tile of sites){
  const k=siteTarget(tile),plan=constructionPlan(k);
  if(!plan||!Number.isInteger(tile.wood)||tile.wood<0||tile.wood>plan.wood||tile.p>plan.ticks||tile.p>0&&tile.wood!==plan.wood||
    tile.recipe!==undefined||tile.upgrade!==undefined&&(tile.upgrade!==true||k!=='paved')||tile.clearedStump!==undefined&&tile.clearedStump!==true)return false;
  if(k===orchardProfile.kind&&(s.mode!==orchardProfile.mode||!['eligible','active'].includes(s.orchardCharter)))return false;
  if(k==='depot'&&!isEdgePlot(s.tiles.indexOf(tile)))return false;
 }
 for(const unique of ['depot',orchardProfile.kind])if(sites.some(t=>siteTarget(t)===unique)&&s.tiles.filter(t=>t?.k===unique||t?.k===siteKind&&siteTarget(t)===unique).length>1)return false;
 if(s.mode!==firstBuild.mode)return !legacy.length&&s.builder===undefined;
 if(legacy.length>1)return false;
 const site=legacy[0],w=s.builder;
 if(site&&(!Number.isInteger(site.wood)||site.wood<0||site.wood>firstBuild.wood||
  !Number.isInteger(site.p)||site.p<0||site.p>firstBuild.ticks||site.p>0&&site.wood!==firstBuild.wood||site.recipe!==undefined))return false;
 if(w===undefined)return true;
 return !!w&&Number.isInteger(w.i)&&w.i>=0&&w.i<N*N&&[0,1].includes(w.delay)&&
  (walkable(s.tiles[w.i]?.k)||workerInside(s,w,'builderhouse')&&w.delay===0||validWorkerVisit(s,w))&&
  (w.load===null&&w.returning===undefined||w.load==='Wood'&&
   (w.returning===true||w.returning===undefined&&!!site&&site.wood<firstBuild.wood));
}
function workBuilder(s,w){
 if(w.visit){workerExitStep(s,w);return;}
 if(w.delay){w.delay--;return;}
 const site=s.tiles.findIndex(t=>t.k===siteKind&&t.target===undefined&&t.wood<firstBuild.wood);
 const sheds=forestryPlots(s),stops=doorAccess(s,sheds);
 if(w.load){
  const returning=w.returning||site<0;
  const path=route(s,w.i,returning?stops:access(s,[site]));
  if(!path)return;
  if(path.length)stepWorker(s,w,path[0]);
  else if(returning){
   if(storageBlock(s,'woodshed',{worker:w}))return;
   interactAtDoor(s,w,sheds,()=>{s.stock.Wood++;w.load=null;delete w.returning;});
  }else{s.tiles[site].wood++;w.load=null;}
  return;
 }
 const targets=site<0?[]:access(s,[site]);
 const carrying=roleWorkers(s,'builder').filter(other=>other.load&&!other.returning).length;
 const job=i=>w.home!==undefined&&site>=0&&s.stock.Wood>0&&s.tiles[site].wood+carrying<firstBuild.wood?builderPickup(s,i,targets,stops):null;
 if(workerInside(s,w,'builderhouse')){
  if(workExit(s,w.i,job)!==undefined)workerExitStep(s,w);
  return;
 }
 const path=job(w.i);
 if(!path){returnHome(s,w,'builderhouse');return;}
 if(path.length)stepWorker(s,w,path[0]);
 else interactAtDoor(s,w,sheds,()=>{s.stock.Wood--;w.load='Wood';});
}
// First Build keeps its shared Miller and single-unit trips.
const millSources={Wheat:'silo',Wood:'woodshed',Sugarcane:'silo',Brine:'silo'};
function usesMiller(s){return s.mode===undefined||s.mode===firstBuild.mode||isTownProgression(s)||s.mode===millAtTheBend.mode;}
function millerWorkers(s){
 return [s.miller,...(Array.isArray(s.millers)?s.millers:[])].filter(w=>w&&typeof w==='object');
}
function millerAt(s,i){return millerWorkers(s).find(w=>w.target===i);}
function removeMillerHome(s,i){
 if(s.miller&&(s.miller.home===i||s.miller.target===i||s.miller.home===undefined&&s.miller.i===i&&s.miller.target===undefined))delete s.miller;
 if(s.millers){
  s.millers=s.millers.filter(w=>w.home!==i);
  if(!s.millers.length)delete s.millers;
 }
}
function windMillRecipePreview(s,i,product){
 if(s.tiles[i]?.k!=='mill'||typeof product!=='string'||!Object.hasOwn(windMillRecipes,product))return null;
 const {inputs,ticks}=windMillRecipes[product],{multiplier}=windMillPlacement(s,i);
 return {output:product,ticks:ticks*multiplier,multiplier,materials:Object.entries(inputs).map(([name,required])=>({name,required,available:s.stock[name]}))};
}
function millingRequestBlock(s,i){
 if(!Number.isInteger(i)||s.tiles[i]?.k!=='mill')return 'Select a Wind Mill.';
 if(s.mode!==firstBuild.mode)return 'This Wind Mill starts batches automatically.';
 if(s.tiles[i].p>0)return 'Finish the current batch before starting another.';
 if(s.miller?.target===i)return 'The Miller is already supplying this batch.';
 if(s.miller?.target!==undefined)return 'The Miller is supplying another Wind Mill.';
 return null;
}
function validFirstFlourOrder(s){
 if(!Object.hasOwn(s,'firstFlourOrder'))return true;
 const i=s.firstFlourOrder;
 return s.mode===firstBuild.mode&&!s.firstFlourShipment&&Number.isInteger(i)&&s.tiles[i]?.k==='mill'&&s.tiles[i].recipe==='Flour';
}
function requestMilling(s,i,product){
 if(millingRequestBlock(s,i)||typeof product!=='string'||!Object.hasOwn(windMillRecipes,product))return false;
 const w=s.miller??={i,delay:0,load:null};
 s.tiles[i].recipe=product;
 w.target=i;
 w.delivered={};
 return true;
}
// Old v19 saves recorded only the ingredient name and had already withdrawn the full amount.
function millCargoCount(w,inputs){return w.load?(w.loadCount??inputs[w.load]):0;}
function millReservedInputs(s){
 const reserved={};
 // Don't open multiple automatic orders against the same units. Pickup still rechecks town stock.
 for(const w of millerWorkers(s)){
  if(w.target===undefined)continue;
  const {inputs}=windMillRecipes[s.tiles[w.target].recipe];
  for(const [good,amount] of Object.entries(inputs)){
   const remaining=amount-(w.delivered[good]??0)-(w.load===good?millCargoCount(w,inputs):0);
   if(remaining>0)reserved[good]=(reserved[good]??0)+remaining;
  }
 }
 return reserved;
}
function millSupplyPlan(s,w,reserved=null){
 const {target,delivered,load}=w, tile=s.tiles[target];
 const {inputs}=windMillRecipes[tile.recipe];
 const outstanding=Object.entries(inputs).filter(([good,amount])=>(delivered[good]??0)<amount);
 const inside=!w.visit&&workerInside(s,w,'mill');
 const from=w.visit?.from??w.i, plots=[target], targets=doorAccess(s,plots);
 if(load){
  if((delivered[load]??0)>=inputs[load]){
   const source=millSources[load], stops=isForestryStorage(source)?forestryPlots(s):builderStops(s,source);
   const path=route(s,from,doorAccess(s,stops));
   const block=storageBlock(s,source,{worker:w})??(path===null?'Miller has no path to return surplus to storage.':null);
   return block?{block}:{path,plots:stops,good:load,returning:true};
  }
  const path=route(s,from,targets);
  return path?{path,plots,good:load}:{block:'Miller has no path back to this Wind Mill door.'};
 }
 if(!outstanding.length)return {complete:true};
 const start=(inside?doorAccess(s,[w.i]):[from])[0];
 const reachesMill=start!==undefined&&route(s,start,targets)!==null;
 let first,block;
 for(const [good,amount] of outstanding){
  const minimum=reserved||s.mode!==firstBuild.mode?amount:1;
  const source=millSources[good], label=isForestryStorage(source)&&hasLumberYard(s)?'forestry storage':names[source][0];
  const plots=isForestryStorage(source)?forestryPlots(s):builderStops(s,source);
  let reason;
  if(!plots.length)reason='Build a '+label+' for '+good+'.';
  else if(s.stock[good]-(reserved?.[good]??0)<minimum)reason='Waiting for '+minimum+' '+good+' in '+label+'.';
  else{
   const stops=doorAccess(s,plots);
   const path=reachesMill?route(s,start,stops):null;
   if(path)first??={good,plots,path:inside?[start,...path]:path};
   else reason='No path between the Wind Mill and '+label+' door.';
  }
  if(reserved&&reason)return {block:reason}; // Auto-start only when the whole recipe is available and reachable.
  if(!reserved&&first)return first; // Manual orders can supply any ready ingredient first.
  block??=reason;
 }
 return first??{block};
}
function autoMillPlan(s,i,w,reserved){
 return millSupplyPlan(s,{...w,i:w?.i??i,target:i,delivered:{},load:null},reserved);
}
function millingStatus(s,i,{inputs,output,storage}){
 const tile=s.tiles[i], {ticks}=windMillTiming(s,i),elapsed=tile.p;
 const w=millerAt(s,i),manual=s.mode===firstBuild.mode;
 const materials=Object.entries(inputs).map(([name,required])=>({name,required,
  count:elapsed?required:w?(w.delivered[name]??0):manual?0:Math.min(required,s.stock[name])}));
 const status={output,ticks,materials,elapsed};
 if(elapsed>=ticks)return {...status,phase:'storage',block:storageBlock(s,storage)};
 if(elapsed)return {...status,phase:'working'};
 if(w){
  const plan=millSupplyPlan(s,w);
  return {...status,phase:'mill-supply',block:plan.block,carrying:w.load,nextInput:plan.good,supplied:!!plan.complete,...(plan.returning?{returning:true}:{})};
 }
 if(manual){
  const block=s.miller?.target!==undefined?'The Miller is supplying another Wind Mill.':autoMillPlan(s,i,s.miller,null).block;
  return {...status,phase:block?'idle':'ready',...(block?{block}:null)};
 }
 const resident=millerWorkers(s).find(w=>w.home===i);
 const block=autoMillPlan(s,i,resident,millReservedInputs(s)).block;
 return {...status,phase:block?'idle':'ready',...(block?{block}:null)};
}
function workMiller(s,finishedMills){
 if(!usesMiller(s))return;
 for(const [i,tile] of s.tiles.entries()){
  if(tile.k!=='mill'||!tile.nextRecipe||tile.p!==0||millerAt(s,i))continue;
  tile.recipe=tile.nextRecipe;delete tile.nextRecipe;
 }
 if(s.mode===firstBuild.mode){
  delete s.firstFlourOrder; // Only the old one-lot automation flag, never the active batch.
  if(s.miller?.target===undefined&&!s.miller?.visit){
   for(const [i,tile] of s.tiles.entries()){
    if(tile.k!=='mill'||finishedMills.has(i)||
       millingRequestBlock(s,i)||autoMillPlan(s,i,s.miller,null).block)continue;
    requestMilling(s,i,tile.recipe);
    break;
   }
  }
  if(s.miller)workMillSupply(s,s.miller);
  return;
 }
 const workers=millerWorkers(s), residents=new Map(workers.map(w=>[w.home,w]));
 for(const w of workers)workMillSupply(s,w);
 const reserved=millReservedInputs(s);
 for(const [i,tile] of s.tiles.entries()){
  const resident=residents.get(i);
  if(tile.k!=='mill'||tile.p!==0||finishedMills.has(i)||resident?.target!==undefined||resident?.visit||resident?.delay||autoMillPlan(s,i,resident,reserved).block)continue;
  let w=resident;
  if(!w){
   w={i,home:i,delay:0,load:null};
   if(!s.miller)s.miller=w;else(s.millers??=[]).push(w);
  }
  w.target=i;
  w.delivered={};
  for(const [good,amount] of Object.entries(windMillRecipes[tile.recipe].inputs))reserved[good]=(reserved[good]??0)+amount;
 }
}
function workMillSupply(s,w){
 if(w.visit){workerExitStep(s,w);return;}
 if(w.delay){w.delay--;return;}
 if(w.target===undefined){
  if(s.mode===firstBuild.mode&&!s.tiles.some(t=>t.k==='mill'))delete s.miller;
  else returnHome(s,w,'mill');
  return;
 }
 const plan=millSupplyPlan(s,w);
 if(plan.complete){
  const {target}=w,tile=s.tiles[target], batch=windMillRecipes[tile.recipe];
  runStoreBatch(s,tile,batch,false,windMillTiming(s,target).ticks,true);
  delete w.target;delete w.delivered;
 }else if(plan.path?.length){
  if(workerInside(s,w,'mill'))workerExitStep(s,w);else stepWorker(s,w,plan.path[0]);
 }else if(plan.path)interactAtDoor(s,w,plan.plots,()=>{
  if(w.load){
   const good=w.load, {inputs}=windMillRecipes[s.tiles[w.target].recipe];
   const count=w.delivered[good]??0, cargo=millCargoCount(w,inputs);
   // Only the unfilled part of the recipe can be unloaded at the mill.
   const unloaded=plan.returning?1:Math.min(cargo,inputs[good]-count);
   if(plan.returning)s.stock[good]++;
   else w.delivered[good]=count+unloaded;
   if(cargo>unloaded)w.loadCount=cargo-unloaded;
   else{w.load=null;delete w.loadCount;}
  }else{
   const single=s.mode===firstBuild.mode;
   s.stock[plan.good]-=single?1:windMillRecipes[s.tiles[w.target].recipe].inputs[plan.good];
   w.load=plan.good;
   if(single)w.loadCount=1;
  }
 });
}
function validMiller(s){
 const manual=s.mode===firstBuild.mode;
 if(s.miller===null||s.miller!==undefined&&typeof s.miller!=='object')return false;
 if(s.millers!==undefined&&(manual||!Array.isArray(s.millers)||s.millers.length>N*N))return false;
 const homes=new Set();
 return [...(s.miller===undefined?[]:[s.miller]),...(s.millers??[])].every(w=>{
  if(!w||!Number.isInteger(w.i)||w.i<0||w.i>=N*N||![0,1].includes(w.delay))return false;
  if(manual){if(w.home!==undefined)return false;}
  else{
   if(!Number.isInteger(w.home)||s.tiles[w.home]?.k!=='mill'||homes.has(w.home)||
    w.target!==undefined&&w.target!==w.home)return false;
   homes.add(w.home);
  }
  const kind=s.tiles[w.i].k;
  if(w.visit===undefined){
   if(!walkable(kind)&&!(kind==='mill'&&w.load===null&&w.delay===0&&(manual||w.i===w.home)))return false;
  }else if(!validWorkerVisit(s,w)||w.visit.kind!=='door'||w.target===undefined||
   !(w.i===w.target||w.load&&(kind===millSources[w.load]||w.load==='Wood'&&isForestryStorage(kind))||
    w.load===null&&Object.keys(w.delivered??{}).some(good=>kind===millSources[good]||good==='Wood'&&isForestryStorage(kind))))return false;
  if(w.target===undefined)return w.delivered===undefined&&w.load===null&&w.loadCount===undefined;
  const tile=s.tiles[w.target];
  if(!Number.isInteger(w.target)||tile?.k!=='mill'||tile.p!==0||!w.delivered||typeof w.delivered!=='object'||Array.isArray(w.delivered))return false;
  const inputs=windMillRecipes[tile.recipe].inputs;
  return Object.entries(w.delivered).every(([good,count])=>Object.hasOwn(inputs,good)&&Number.isInteger(count)&&count>0&&count<=inputs[good])&&
   (w.load===null?w.loadCount===undefined:typeof w.load==='string'&&Object.hasOwn(inputs,w.load)&&
    (w.loadCount===undefined?!Object.hasOwn(w.delivered,w.load):Number.isInteger(w.loadCount)&&w.loadCount>=1&&w.loadCount<=inputs[w.load]));
 });
}
function workExit(s,i,job,canWalk=walkable){
 // Consider each exit on its own; walls do not connect separate road networks.
 const exits=doorStops(s,i,canWalk).sort((a,b)=>Number(isRoad(s.tiles[b].k))-Number(isRoad(s.tiles[a].k)));
 return exits.find(job);
}
function harvestRoute(s,i,plots){return route(s,i,access(s,plots,harvestWalkable),harvestWalkable);}
function nextHarvest(s,i,plots,canWalk=harvestWalkable){
 // One route search over all approaches. Prefer short trips, but a plot that
 // hasn't been picked recently gains priority over a repeatedly harvested row.
 const falloff=24, entries=new Map();
 const oldest=plots.reduce((min,j)=>Math.min(min,s.tiles[j].lastHarvest??0),Infinity);
 for(const field of plots){
  const penalty=((s.tiles[field].lastHarvest??0)-oldest)/falloff;
  for(const side of neighbors(field))if(canWalk(s.tiles[side].k)&&
    (!entries.has(side)||penalty<entries.get(side).penalty))entries.set(side,{field,penalty});
 }
 const preference=new Map([...entries].map(([side,{penalty}])=>[side,penalty]));
 const path=route(s,i,[...entries.keys()],canWalk,preference);
 return path?{path,field:entries.get(path.at(-1)??i).field}:null;
}
function farmerSiloRoute(s,i,worker){
 const block=storageBlock(s,'silo',{worker});
 if(block)return {block};
 const plots=builderStops(s,'silo'), stops=doorAccess(s,plots,harvestWalkable);
 if(!stops.length)return {block:'Silo door blocked. Clear the entrance or rotate the Silo.'};
 const path=route(s,i,stops,harvestWalkable);
 return path?{plots,path}:{block:'No route to a Silo door.'};
}
// The inspector reads the same job choice as dispatch; only failed choices carry reasons.
function cropJob(s,i){
 const ripe=s.tiles.flatMap((a,j)=>isCrop(a.k)&&a.ready&&(a.k!==orchardProfile.kind||orchardGrowing(s))?[j]:[]);
 let harvestBlock;
 if(ripe.length){
  const silo=farmerSiloRoute(s,i);
  const job=silo.path?nextHarvest(s,i,ripe):null;
  if(job)return {job};
  harvestBlock=silo.block??'No route to a field ready to harvest.';
 }
 const dry=dryCropPlots(s);
 if(!dry.length)return {block:harvestBlock??'No fields need water or are ready to harvest.'};
 let waterBlock;
 if(!harvestRoute(s,i,dry))waterBlock='No route to a field that needs water.';
 else{
  const sources=s.tiles.flatMap(({k},j)=>k==='well'||k==='windpump'?[j]:[]);
  const stops=access(s,sources,harvestWalkable);
  const path=route(s,i,stops,harvestWalkable);
  if(path)return {job:{path,field:null}};
  waterBlock=!sources.length?'Build a Well or Wind Pump.':!stops.length?
   'Water source blocked. Clear an approach to a Well or Wind Pump.':'No route to a Well or Wind Pump.';
 }
 return {block:(harvestBlock?harvestBlock+' ':'')+waterBlock};
}
function farmerForCottage(s,plot){
 const workers=roleWorkers(s,'farmer'), resident=workers.find(w=>w.home===plot);
 if(resident)return resident;
 // A vacant cottage may inherit a legacy/outside Farmer instead of spawning at home.
 // Preview the assignment without altering the roster.
 const homes=builderStops(s,'house'), assigned=new Set(workers.map(w=>w.home));
 for(const w of workers){
  if(homes.includes(w.home))continue;
  const home=vacantWorkerHome(s,w,homes.filter(i=>!assigned.has(i)),harvestWalkable);
  if(home===plot)return w.unstaffed&&!w.load&&!w.visit?undefined:w;
  assigned.add(home);
 }
}
// Display-ready text for the selected Worker Cottage, or null for other plots.
function farmerWorkerStatus(s,plot){
 if(s.tiles[plot]?.k!=='house')return null;
 const w=farmerForCottage(s,plot), inside=!w||workerInside(s,w,'house');
 const cottageBlocked='Cottage door blocked. Clear the entrance or rotate the cottage.';
 const start=w?.visit?workerExitSide(s,w,harvestWalkable):inside?
  workerExitSide(s,w??{i:plot},harvestWalkable):w.i;
 if(start===undefined){
  const exit=w?.visit?'Exit blocked. Clear the worker’s way out.':cottageBlocked;
  return (w?.load?'Carrying '+w.load:inside?'At home':'Waiting')+' · '+exit;
 }
 if(w?.load==='Water')return 'Carrying Water · '+(nextHarvest(s,start,dryCropPlots(s))?
  'Watering a field.':'No reachable field needs water.');
 if(w?.load)return 'Carrying '+w.load+' · '+(farmerSiloRoute(s,start,w).block??'Delivering to a Silo.');
 const {job,block}=cropJob(s,start);
 if(job)return job.field===null?(inside?'At home · Ready to fetch water for a field.':'Walking to a Well or Wind Pump.'):
  (inside?'At home · Ready to harvest.':'Walking to a field to harvest.');
 if(inside)return 'At home · '+block;
 const homeStops=doorStops(s,plot,harvestWalkable);
 if(route(s,start,homeStops,harvestWalkable))return 'Heading home · '+block;
 return 'Waiting away from home · '+(homeStops.length?'No route home.':cottageBlocked)+' '+block;
}
function saltFieldStatus(s,i){
 const tile=s.tiles[i];
 if(tile?.k!=='saltfield')return null;
 const [output,ticks]=cropData(tile.k),phase=tile.ready?'harvest':'growing';
 const homes=builderStops(s,'house');
 const farmers=roleWorkers(s,'farmer').filter(w=>!w.unstaffed&&(w.home!==undefined||w.id===undefined));
 let block;
 if(!homes.length&&!farmers.length)block='Build a Worker Cottage.';
 else block=storageBlock(s,'silo');
 if(!block){
  const silos=doorAccess(s,builderStops(s,'silo'),harvestWalkable);
  const stops=access(s,[i],harvestWalkable);
  const reachable=j=>route(s,j,stops,harvestWalkable)&&route(s,j,silos,harvestWalkable);
  const starts=farmers.flatMap(w=>workerInside(s,w,'house')?
   doorStops(s,w.i,harvestWalkable):[w.visit?.from??w.i]);
  const vacant=homes.filter(h=>!farmers.some(w=>w.home===h||workerInside(s,w,'house')&&w.i===h));
  if(![...starts,...doorAccess(s,vacant,harvestWalkable)].some(reachable))
   block='No path between a Farmer, this field and a Silo door.';
 }
 return {output,ticks,elapsed:tile.ready?ticks:tile.p,phase,block:block??null,regrowing:tile.lastHarvest!==undefined};
}
function farmhand(s,w){
 if(w.visit){workerExitStep(s,w,false,harvestWalkable);return;}
 if(w.delay){w.delay--;return;}
 if(workerInside(s,w,'house')){
  if(workExit(s,w.i,i=>cropJob(s,i).job,harvestWalkable)!==undefined)workerExitStep(s,w,false,harvestWalkable);
  return;
 }
 if(w.load==='Water'){
  const dry=dryCropPlots(s);
  const job=nextHarvest(s,w.i,dry);
  if(job?.path.length){stepWorker(s,w,job.path[0]);return;}
  if(job){
   const {field}=job, tile=s.tiles[field];
   workerStepInside(s,w,field,'crop');
   tile.irrigation=(tile.irrigation??0)+1;
  }
  w.load=null;
  return;
 }
 if(w.load){
  const {path,plots}=farmerSiloRoute(s,w.i,w);
  if(path?.length)stepWorker(s,w,path[0]);
  else if(path)interactAtDoor(s,w,plots,()=>{s.stock[w.load]++;w.load=null;},harvestWalkable);
  return;
 }
 // Legacy worlds without original housing keep their old Farmer. Residents whose
 // homes were removed instead stop accepting jobs after delivering their last load.
 if(w.unstaffed||w.id!==undefined&&w.home===undefined)return;
 const {job}=cropJob(s,w.i);
 if(!job){returnHome(s,w,'house',false,harvestWalkable);return;}
 if(job.path.length){stepWorker(s,w,job.path[0]);return;}
 if(job.field===null){w.load='Water';return;}
 const tile=s.tiles[job.field];
 workerStepInside(s,w,job.field,'crop');
 tile.ready=false;tile.p=0;tile.lastHarvest=s.t;
 delete tile.irrigation;
 w.load=cropData(tile.k)[0];
}

function validWoodcutter(s){
 return forestryRoles.every(role=>{
  const w=s[role];
  return w===undefined||(!!w&&Number.isInteger(w.i)&&w.i>=0&&w.i<N*N&&(forestryWalkable(s.tiles?.[w.i]?.k)||workerInside(s,w,staffHomes[role])||validWorkerVisit(s,w,forestryWalkable))&&
   Number.isSafeInteger(w.delay)&&w.delay>=0&&validRoleLoad(role,w.load));
 });
}
function validHarvestPlot(tile,time){
 // Older saves can still contain permanent stumps on buildable meadow.
 const forest=tile.k==='forest', regrowing=forest&&tile.stump===true;
 return (tile.harvestMarked===undefined||forest&&!regrowing&&tile.harvestMarked===true)&&
  (tile.stump===undefined||tile.stump===true&&(tile.k==='grass'||regrowing&&tile.p<woodGrowthTime(tile.k)))&&
  (tile.lastHarvest===undefined||(forest||isWoodCrop(tile.k)||isCrop(tile.k))&&Number.isSafeInteger(tile.lastHarvest)&&tile.lastHarvest>0&&tile.lastHarvest<=time)&&
  (!regrowing||tile.lastHarvest!==undefined);
}
function setForestHarvest(s,i,marked){
 const tile=s.tiles[i];
 if(tile?.k!=='forest'||tile.stump||typeof marked!=='boolean')return false;
 if(marked)tile.harvestMarked=true;else delete tile.harvestMarked;
 return true;
}
function woodAccess(s,field,home){
 const ripe=[], marked=[];
 if(field===undefined){
  s.tiles.forEach((tile,i)=>{
   if(tile.k==='forest'&&!tile.stump)(tile.harvestMarked?marked:ripe).push(i);
   else if(isWoodCrop(tile.k)&&tile.ready)ripe.push(i);
  });
 }else ripe.push(field); // The inspector checks reachability for the selected plot.
 const plots=home===undefined?forestryRoles.flatMap(role=>builderStops(s,staffHomes[role])):[home];
 return {homes:doorAccess(s,plots,forestryWalkable),sheds:doorAccess(s,forestryPlots(s),forestryWalkable),marked,ripe};
}
function woodDeliveryRoute(s,start,sheds=doorAccess(s,forestryPlots(s),forestryWalkable)){
 return route(s,start,sheds,forestryWalkable);
}
// All three stops must share a walkable component; a building cannot connect opposite sides.
function woodPickup(s,start,{homes,sheds,marked,ripe}){
 if(!homes.length||!sheds.length||!(ripe.length||marked.length))return null;
 if(!woodDeliveryRoute(s,start,sheds)||!route(s,start,homes,forestryWalkable))return null;
 return nextHarvest(s,start,marked,forestryWalkable)??nextHarvest(s,start,ripe,forestryWalkable);
}
function forestryStorageKind(s){return hasLumberYard(s)?'lumberyard':'woodshed';}
function woodHarvestBlock(s,i){
 if(!s.tiles.some(tile=>forestryRoles.some(role=>staffHomes[role]===tile.k)))return 'Build a Lumberjack House or The Logger House.';
 const block=storageBlock(s,forestryStorageKind(s));
 if(block)return block;
 const job=woodAccess(s,i);
 return job.homes.some(home=>woodPickup(s,home,job))?null:'No path between a forestry worker’s home, this plot and '+forestryStorageLabel(s)+'.';
}
function woodDeliveryBlock(s,w=s.woodcutter){
 const block=storageBlock(s,forestryStorageKind(s),{worker:w});
 if(block)return block;
 const start=w?.visit?workerExitSide(s,w,forestryWalkable):w?.i;
 return start!==undefined&&woodDeliveryRoute(s,start)?null:'No path to '+forestryStorageLabel(s)+'.';
}
// Read the selected house without spawning workers or advancing the simulation.
function forestryWorkerStatus(s,role,plot){
 if(!forestryRoles.includes(role)||s.tiles[plot]?.k!==staffHomes[role])return null;
 const workers=roleWorkers(s,role);
 const w=workers.find(w=>w.home===plot)??workers.find(w=>w.home===undefined&&w.i===plot);
 // A carried load can finish without a route back to the house, and its own slot is reserved.
 if(w?.load)return 'Carrying '+w.load+' · '+(woodDeliveryBlock(s,w)??'Delivering to forestry storage.');
 const job=woodAccess(s,undefined,plot);
 if(!job.homes.length)return 'Door blocked · Clear the entrance or rotate the building.';
 const atHome=!w||w.i===plot;
 const start=atHome?job.homes[0]:w.visit?workerExitSide(s,w,forestryWalkable):w.i;
 if(start===undefined)return 'Exit blocked · Clear the way for the worker.';
 const block=storageBlock(s,forestryStorageKind(s),{worker:w});
 const waiting=block??(!job.marked.length&&!job.ripe.length?'No trees ready to harvest.':
  woodPickup(s,start,job)?null:'No route between home, a ready tree, and forestry storage.');
 if(atHome)return 'At home · '+(waiting??'Ready to harvest.');
 if(!waiting)return 'Walking to a tree to harvest.';
 return (route(s,start,job.homes,forestryWalkable)?'Heading home':'Waiting away from home')+' · '+waiting;
}
function forestrySites(s){
 return s.tiles.flatMap((tile,i)=>tile.k===siteKind&&tile.target!==undefined&&tile.wood<constructionPlan(tile.target).wood?[i]:[]);
}
function constructionDelivery(s,start,sites){
 const paths=new Map();
 for(const i of sites)for(const j of access(s,[i],forestryWalkable))if(!paths.has(j))paths.set(j,i);
 const path=route(s,start,[...paths.keys()],forestryWalkable);
 return path?{path,site:paths.get(path.at(-1)??start)}:null;
}
function forestryDrumPlots(s){return s.tiles.flatMap((tile,i)=>tile.k==='waterfacility'&&tile.p===0&&tile.drumWood===0?[i]:[]);}
function workForestry(s,w,role,sites,drumPlots){
 const kind=staffHomes[role], fast=role==='logger';
 if(w.visit){workerExitStep(s,w,fast,forestryWalkable);return;}
 if(w.delay){w.delay--;return;}
 const waitingSites=sites.filter(i=>s.tiles[i].wood<constructionPlan(s.tiles[i].target).wood);
 const waitingDrums=drumPlots.filter(i=>s.tiles[i].drumWood===0);
 if(w.load==='Wood'&&(waitingSites.length||waitingDrums.length)){
  const delivery=constructionDelivery(s,w.i,waitingSites)??constructionDelivery(s,w.i,waitingDrums);
  if(delivery){
   if(delivery.path.length)stepWorker(s,w,delivery.path[0],fast);
   else{const tile=s.tiles[delivery.site];if(tile.k===siteKind)tile.wood++;else tile.drumWood=1;w.load=null;}
   return;
  }
 }
 const blocked=storageBlock(s,forestryStorageKind(s),{worker:w});
 const job=woodAccess(s,undefined,w.home);
 // Workers can harvest directly for construction even without a free shed slot.
 const direct=start=>{
  const targets=[...waitingSites,...waitingDrums];
  if(!targets.length||!route(s,start,job.homes,forestryWalkable)||!constructionDelivery(s,start,targets))return null;
  return nextHarvest(s,start,job.marked,forestryWalkable)??nextHarvest(s,start,job.ripe.filter(i=>s.tiles[i].k!=='oakfarm'),forestryWalkable);
 };
 const choose=start=>(!blocked&&woodPickup(s,start,job))||direct(start);
 if(w.load){
  if(blocked)return;
  const path=woodDeliveryRoute(s,w.i,job.sheds);
  if(path?.length)stepWorker(s,w,path[0],fast);
  else if(path)interactAtDoor(s,w,forestryPlots(s),()=>{s.stock[w.load]++;w.load=null;},forestryWalkable);
  return;
 }
 if(w.home===undefined)return; // A removed home can finish a carried delivery, not start a new one.
 if(workerInside(s,w,kind)){
  if(workExit(s,w.i,choose,forestryWalkable)!==undefined)workerExitStep(s,w,fast,forestryWalkable);
  return;
 }
 const pickup=choose(w.i);
 if(!pickup){returnHome(s,w,kind,fast,forestryWalkable);return;}
 if(pickup.path.length){stepWorker(s,w,pickup.path[0],fast);return;}
 const {field}=pickup,tile=s.tiles[field];
 if(tile.k==='forest'){
  workerStepInside(s,w,field,'forest');
  s.tiles[field]={k:'forest',p:0,stump:true,lastHarvest:s.t};w.load='Wood';
  return;
 }
 workerStepInside(s,w,field,'crop');
 tile.ready=false;tile.p=0;tile.lastHarvest=s.t;
 w.load=cropData(tile.k)[0];
}

// Local, opt-in output hauling for an already active station. Supplying inputs,
// production times, and the historical data profile stay separate.
const ranchCargo=new Set(['Eggs','Wool','Milk']);
const deliveryRoles={
 industrial:{home:'workerhouse',storage:'warehouse'},
 rancher:{home:'rancherhouse',storage:'store'}
};
function deliveryLane(batch){
 return batch.storage==='warehouse'||batch.storage==='lumberyard'?'industrial':ranchCargo.has(batch.output)?'rancher':null;
}
function hasDeliveryHome(s,role){return s.tiles.some(({k})=>k===deliveryRoles[role].home);}
function deliveryReservation(s,storage,exclude){
 const role=storage==='store'?'rancher':storage==='warehouse'||isForestryStorage(storage)?'industrial':null;
 if(!role)return 0;
 return roleWorkers(s,role).filter(w=>w!==exclude&&w.load&&
  (role==='rancher'||(isForestryStorage(storage)?w.load==='Lumber'&&hasLumberYard(s):lumberOutputStorage(s,w.load)==='warehouse'))).length;
}
function validDeliveryWorkers(s){
 return Object.entries(deliveryRoles).every(([role,{home,storage}])=>{
  const w=s[role];
  if(w===undefined)return true; // Older v19 saves carry neither field.
  const kind=s.tiles?.[w?.i]?.k;
  return !!w&&Number.isInteger(w.i)&&w.i>=0&&w.i<N*N&&Number.isInteger(w.delay)&&w.delay>=0&&w.delay<=1&&
   (w.load===null||(role==='rancher'?ranchCargo.has(w.load):storageGoods[storage].has(w.load)))&&
   (walkable(kind)||(kind===home&&w.load===null&&w.delay===0)||validWorkerVisit(s,w));
 });
}
function readyDeliveryPlots(s,role){
 const readyByStorage=new Map();
 s.tiles.forEach((tile,i)=>{
  if(tile.p===0)return;
  const batch=productionBatch(s,tile);
  if(!batch||deliveryLane(batch)!==role||tile.p!==batch.ticks)return;
  if(!readyByStorage.has(batch.storage))readyByStorage.set(batch.storage,[]);
  readyByStorage.get(batch.storage).push(i);
 });
 return readyByStorage;
}
function deliveryStops(s,kind,plots){
 return {plots,targets:doorAccess(s,plots),destinations:doorAccess(s,builderStops(s,kind))};
}
function idleDeliveryStatus(s,role,w,exits){
 const ready=readyDeliveryPlots(s,role);
 if(!ready.size)return 'No output ready for pickup.';
 const blockers=new Set();
 for(const [kind,plots] of ready){
  const block=storageBlock(s,kind,{worker:w});
  if(block){blockers.add(block);continue;}
  const {targets,destinations}=deliveryStops(s,kind,plots);
  if(!targets.length){
   const producers=new Set(plots.map(i=>s.tiles[i].k));
   blockers.add(producers.size===1?names[s.tiles[plots[0]].k][0]+' pickup entrance blocked.':'Pickup entrances blocked.');
   continue;
  }
  // The pickup and its destination must be reachable from the same home exit.
  const pickupExits=exits.filter(i=>route(s,i,targets));
  if(!pickupExits.length){blockers.add('No route to a pickup.');continue;}
  if(pickupExits.some(i=>route(s,i,destinations)))return 'Ready to collect output.';
  blockers.add('No route to '+names[kind][0]+'.');
 }
 return blockers.size===1?[...blockers][0]:'Ready output, but no pickup can be delivered.';
}
function deliveryWorkerStatus(s,role,plot){
 const {home,storage}=deliveryRoles[role];
 const w=plot===undefined?s[role]:roleWorkers(s,role).find(w=>w.home===plot)??(s[role]?.i===plot?s[role]:null);
 const exits=doorAccess(s,plot===undefined?builderStops(s,home):[plot]);
 if(!exits.length)return 'Door blocked · Clear the entrance or rotate the building.';
 // The no-plot call is the town delivery summary, not a particular house card.
 if(!w||workerInside(s,w,home))return 'At home · '+(plot===undefined?'Waiting for a reachable batch.':idleDeliveryStatus(s,role,w,exits));
 if(!w.load)return 'Walking to a pickup or heading home.';
 const destination=role==='industrial'?lumberOutputStorage(s,w.load):storage;
 const block=storageBlock(s,destination,{worker:w});
 const stops=doorAccess(s,builderStops(s,destination));
 return 'Carrying '+w.load+' · '+(block??(route(s,w.visit?.from??w.i,stops)?'Delivering to '+names[destination][0]+'.':'No route to storage.'));
}
function workDelivery(s,role,w){
 const {home,storage}=deliveryRoles[role];
 if(w.visit){workerExitStep(s,w);return;}
 if(w.delay){w.delay--;return;}
 const destination=role==='industrial'?lumberOutputStorage(s,w.load):storage;
 if(w.load){
  const stores=storageBlock(s,destination,{worker:w})?[]:builderStops(s,destination);
  const path=route(s,w.i,doorAccess(s,stores));
  if(!path)return;
  if(path.length)stepWorker(s,w,path[0]);
  else interactAtDoor(s,w,stores,()=>{enterStock(s,w.load);w.load=null;});
  return;
 }
 const jobs=(w.home===undefined?[]:[...readyDeliveryPlots(s,role)])
  .filter(([kind])=>!storageBlock(s,kind,{worker:w})).map(([kind,plots])=>deliveryStops(s,kind,plots))
  .filter(job=>job.targets.length&&job.destinations.length);
 const jobFrom=i=>{
  if(!jobs.length||!route(s,i,doorAccess(s,[w.home])))return null;
  const reachable=jobs.filter(job=>route(s,i,job.destinations));
  const path=route(s,i,reachable.flatMap(job=>job.targets));
  if(!path)return null;
  const stop=path.at(-1)??i;
  return {path,plots:reachable.filter(job=>job.targets.includes(stop)).flatMap(job=>job.plots).sort((a,b)=>a-b)};
 };
 if(workerInside(s,w,home)){
  if(workExit(s,w.i,jobFrom)!==undefined)workerExitStep(s,w);
  return;
 }
 const job=jobFrom(w.i);
 if(!job){returnHome(s,w,home);return;}
 if(job.path.length){stepWorker(s,w,job.path[0]);return;}
 interactAtDoor(s,w,job.plots,i=>{const tile=s.tiles[i];w.load=productionBatch(s,tile).output;tile.p=0;});
}
