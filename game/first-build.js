'use strict';

// Read-only objectives for the optional First Build scene. Farm actions stay in the regular UI.
const FarmFirstBuild=(()=>{
 const sim=typeof module==='undefined'?
  {N,firstBuild,siteKind,buildBlock,constructionStatus,productionStatus,refineryRecipe,shipmentStatus,shipmentBlock,tradeRoutes}:
  require('./sim.js');
 const classic=typeof module==='undefined'?Classic:require('../data/classic.js');

 const steps=9;
 const lot=classic.lot, number=n=>n.toLocaleString('en-US');
 function view(s,{t=(key,args={})=>key.replace(/\{(\w+)\}/g,(_,id)=>args[id]),reason=value=>value,name:buildingName=(_kind,english)=>english,number:fmt=number}={}){
  const {firstBuild,siteKind}=sim;
  if(s.mode!==firstBuild.mode)return null;
  if(s.firstFlourShipment)return fuelGuide(s,t,reason,buildingName);
  const trip=sim.shipmentStatus(s);
  if(trip?.good==='Flour')return {step:5,title:t('Wait for the truck'),copy:t('Your Flour is on the {route} run. The sale pays when the truck returns.',{route:t(trip.name)}),action:'trade',label:t('Track shipment')};
  if(s.stock.Flour>=lot){
   const block=sim.shipmentBlock(s,'Flour','market');
   return {step:4,title:t('Send the first load'),copy:reason(block)??t('You have a full load: {lot} Flour. Open the Trade Depot and select Sell on a route.',{lot:fmt(lot)}),tip:block?undefined:s.gas<sim.tradeRoutes.junction.fuel?
    t('Only {route} is within your fuel budget.',{route:t(sim.tradeRoutes.market.name)}):t('Brookfield Market saves fuel. Cedar Junction gets the truck back sooner. Both pay the same.'),
    action:'trade',label:t('Open Trade Depot')};
  }
  const activeSite=s.tiles.findIndex(({k,target})=>k===siteKind&&target===undefined);
  const mills=s.tiles.flatMap(({k},i)=>k==='mill'?[i]:[]);
  if(mills.length){
   const plot=mills.find(i=>(s.tiles[i].nextRecipe??s.tiles[i].recipe)==='Flour')??mills[0];
   const tile=s.tiles[plot], status=sim.productionStatus(s,plot);
   const selected=tile.nextRecipe??tile.recipe;
   const copy=selected!=='Flour'?t('Choose Flour in Craft. The mill switches after the current batch.'):
    reason(status.block)??t('The mill makes Flour automatically. The Miller brings Wheat and Wood one at a time.');
   return {step:3,title:t('Make Flour ({count}/{lot})',{count:fmt(s.stock.Flour),lot:fmt(lot)}),copy,
    tip:t('Farmers harvest ripe Wheat and deliver it to the Silo.'),action:'plot',label:t('View Wind Mill'),plot};
  }
  if(activeSite>=0){
   const status=sim.constructionStatus(s,activeSite), {count,required}=status.materials[0];
   const ready=status.phase==='built';
   const copy=ready?t('Construction is done. Select Open to start milling.'):reason(status.block)??
    (status.phase==='building'?t('All the Wood has arrived. Open becomes available when the timer runs out.'):t('The Builder brings Wood from the Wood Shed or Lumber Yard. Leave a path to the site.'));
   return {step:2,title:ready?t('Open the Wind Mill'):t('Build the mill ({count}/{total} Wood)',{count:fmt(count),total:fmt(required)}),copy,action:ready?'finish':'plot',label:t(ready?'Open Wind Mill':'View site'),plot:activeSite};
  }
  // Prefer the starter plot. If the player has changed it, suggest another currently legal site.
  const canBuild=(tile,i)=>tile.k==='grass'&&!sim.buildBlock(s,i,'mill');
  const plot=canBuild(s.tiles[firstBuild.plot],firstBuild.plot)?firstBuild.plot:s.tiles.findIndex(canBuild);
  return {step:1,title:t('Place a Wind Mill'),copy:plot<0?
   t('Check the Wind Mill card in Shop → Farm for what is blocking placement. The site needs empty meadow sharing a side with a road.'):
   t('Place the mill on the roadside plot. The Builder brings Wood before construction can start.'),
   ...(plot<0?{}:{action:'shop',label:t('Find Wind Mill in Shop'),plot})};
 }
 const fuelSuppliers=[['fuelstore','Industrial','Fuel Storage'],['warehouse','Industrial','Warehouse'],
  ['oilpump','Industrial','Oil Pump'],['turbine','Industrial','Wind Turbine'],['waterfacility','Industrial','Water Facility']];
 function fuelGuide(s,t,reason,buildingName){
  if(s.firstGasolineProduced)return {step:steps,title:t('First Gasoline delivered'),
   copy:t('Fuel is in the tank. Grow, sell, and refuel for the next trip.')};
  const exists=kind=>s.tiles.some(tile=>tile.k===kind);
  const adjacent=(i,kind)=>[i%sim.N>0?i-1:-1,i%sim.N<sim.N-1?i+1:-1,i-sim.N,i+sim.N].some(j=>s.tiles[j]?.k===kind);
  function pending(kind){
   const plot=s.tiles.findIndex(tile=>tile.k===sim.siteKind&&tile.target===kind);
   if(plot<0)return null;
   const status=sim.constructionStatus(s,plot),ready=status.phase==='built';
   const building=buildingName(kind,status.output);
   return {step:6,title:t('Build the fuel chain'),copy:reason(status.block)??(ready?t('Ready · Select Open to activate.',{building}):t('Building: {building}',{building})),
    action:ready?'finish':'plot',plot,label:ready?t('Open {building}',{building}):t('View site')};
  }
  function place(kind,group,name,copy){
   const active=pending(kind);if(active)return active;
   const eligible=s.tiles.flatMap((tile,i)=>{
    if(kind==='paved'&&!adjacent(i,'grass'))return [];
    if(kind==='refinery'&&(tile.k!=='grass'||!adjacent(i,'paved')))return [];
    if(kind!=='paved'&&tile.k!=='grass')return [];
    const block=sim.buildBlock(s,i,kind);
    return !block||block==='Not enough cash.'?[{i,block}]:[];
   });
   const plot=(kind==='paved'?eligible.find(({i})=>s.tiles[i].k==='road'):null)?.i??eligible[0]?.i;
   return {step:6,title:t('Build the fuel chain'),copy,tip:plot===undefined?t('Clear space for the next building.'):reason(eligible.find(({i})=>i===plot).block)??undefined,
    ...(plot===undefined?{}:{action:'shop',kind,group,plot,label:t('Find {building} in Shop',{building:buildingName(kind,name)})})};
  }
  const supplier=fuelSuppliers.find(([kind])=>!exists(kind));
  if(supplier){const [kind,group,name]=supplier;return place(kind,group,name,t('Use your Flour earnings to build: {building}.',{building:buildingName(kind,name)}));}
  if(!exists('refinery')){
   const pavement=s.tiles.some((tile,i)=>tile.k==='grass'&&adjacent(i,'paved'));
   if(!pavement)return place('paved','Terrain','Paved Road',t('Upgrade a road so the Refinery can sit next to pavement.'));
   return place('refinery','Industrial','Refinery',t('Build a Refinery beside the Paved Road.'));
  }
  const refineries=s.tiles.flatMap(({k},i)=>k==='refinery'?[i]:[]);
  const activeGasoline=refineries.find(i=>s.tiles[i].product==='Gasoline');
  const gasoline=activeGasoline??refineries.find(i=>sim.refineryRecipe(s.tiles[i])==='Gasoline');
  const gasStage=s.stock.Petroleum>0||activeGasoline!==undefined;
  const recipe=gasStage?'Gasoline':'Petroleum';
  const plot=(gasStage?gasoline:refineries.find(i=>sim.refineryRecipe(s.tiles[i])===recipe))??refineries.find(i=>s.tiles[i].p===0)??refineries[0];
  const status=sim.productionStatus(s,plot), selected=sim.refineryRecipe(s.tiles[plot]);
  const copy=gasStage?t('Choose Gasoline in Craft. It goes straight to the truck tank.'):
   t('Choose Petroleum in Craft. Wait for one unit to reach Fuel Storage.');
  return {step:gasStage?8:7,title:t(gasStage?'Make Gasoline':'Make Petroleum'),copy,
   tip:reason(status.block)??(selected!==recipe&&s.tiles[plot].product!==recipe&&s.tiles[plot].p>0?t('Wait for the current batch before changing recipes.'):undefined),
   action:'craft',plot,recipe,label:t('Open Refinery Craft')};
 }
 return {view,steps};
})();
if(typeof module!=='undefined')module.exports=FarmFirstBuild;
