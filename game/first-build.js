'use strict';

// Read-only objectives for the optional First Build scene. Farm actions stay in the regular UI.
const FarmFirstBuild=(()=>{
 const sim=typeof module==='undefined'?
  {firstBuild,siteKind,buildBlock,constructionStatus,productionStatus,shipmentStatus,shipmentBlock,millingRequestBlock,tradeRoutes}:
  require('./sim.js');
 const classic=typeof module==='undefined'?Classic:require('../data/classic.js');

 const lot=classic.lot, number=n=>n.toLocaleString('en-US');
 function view(s,{t=(key,args={})=>key.replace(/\{(\w+)\}/g,(_,id)=>args[id]),reason=value=>value,number:fmt=number}={}){
  const {firstBuild,siteKind}=sim;
  if(s.mode!==firstBuild.mode)return null;
  if(s.firstFlourShipment){
   const [cash,stars]=classic.sales.Flour;
   return {step:5,title:t('First Flour sale complete'),copy:t('The truck is back. Your first Flour load earned ${cash} and {stars} stars.',{cash:fmt(cash),stars:fmt(stars)})};
  }
  const trip=sim.shipmentStatus(s);
  if(trip?.good==='Flour')return {step:5,title:t('Wait for the truck'),copy:t('Your Flour is on the {route} run. The sale pays when the truck returns.',{route:t(trip.name)}),action:'trade',label:t('Track shipment')};
  if(s.stock.Flour>=lot){
   const block=sim.shipmentBlock(s,'Flour','market');
   return {step:4,title:t('Send the first load'),copy:reason(block)??t('You have a full load: {lot} Flour. Open the Trade Depot and select Sell on a route.',{lot:fmt(lot)}),tip:block?undefined:s.gas<sim.tradeRoutes.junction.fuel?
    t('Only {route} is within your fuel budget.',{route:t(sim.tradeRoutes.market.name)}):t('Brookfield Market saves fuel. Cedar Junction gets the truck back sooner. Both pay the same.'),
    action:'trade',label:t('Open Trade Depot')};
  }
  const activeSite=s.tiles.findIndex(({k})=>k===siteKind);
  const mills=s.tiles.flatMap(({k},i)=>k==='mill'?[i]:[]);
  if(mills.length){
   const flourMill=mills.find(i=>s.tiles[i].recipe==='Flour'&&(s.tiles[i].p>0||s.miller?.target===i));
   const plot=s.firstFlourOrder??flourMill??s.miller?.target??mills.find(i=>s.tiles[i].p===0)??mills[0];
   const status=sim.productionStatus(s,plot);
   const canOrder=!sim.millingRequestBlock(s,plot);
   let copy=t('Order enough Flour for one load. The Miller collects Wheat and Wood for each batch.');
   if(status.output==='Flour'&&status.phase==='mill-supply'){
    copy=reason(status.block)??t('The Miller brings Wheat from the Silo and Wood from the Wood Shed or Lumber Yard.');
   }else if(status.output==='Flour'&&status.phase==='working'){
    copy=s.firstFlourOrder===plot?t('The mill is grinding. This order makes only as much Flour as you need for a full load.'):t('The mill is grinding. When this batch finishes, you can order the rest of the load.');
   }else if(s.miller?.target!==undefined||status.phase!=='mill-idle'){
    copy=reason(status.block)??t('Let the current order finish, then choose Flour in Craft.');
   }
   const order=s.firstFlourOrder===plot;
   return {step:3,title:t('Make Flour ({count}/{lot})',{count:fmt(s.stock.Flour),lot:fmt(lot)}),copy,tip:order?t('Stopping the order cancels future batches, not a batch already underway.'):t('Farmers harvest ripe Wheat and deliver it to the Silo.'),
    action:order?'stop-flour':canOrder?'order-flour':'plot',label:t(order?'Stop after this batch':canOrder?'Mill one shipment':'View Wind Mill'),plot};
  }
  if(activeSite>=0){
   const status=sim.constructionStatus(s,activeSite), {count,required}=status.materials[0];
   const ready=status.phase==='built';
   const copy=ready?t('Construction is done. Select Finish Wind Mill before you can order Flour.'):reason(status.block)??
    (status.phase==='building'?t('All the Wood has arrived. Finish becomes available when the timer runs out.'):t('The Builder brings Wood from the Wood Shed or Lumber Yard. Leave a path to the site.'));
   return {step:2,title:ready?t('Finish the Wind Mill'):t('Build the mill ({count}/{total} Wood)',{count:fmt(count),total:fmt(required)}),copy,action:ready?'finish':'plot',label:t(ready?'Finish Wind Mill':'View site'),plot:activeSite};
  }
  // Prefer the starter plot. If the player has changed it, suggest another currently legal site.
  const canBuild=(tile,i)=>tile.k==='grass'&&!sim.buildBlock(s,i,'mill');
  const plot=canBuild(s.tiles[firstBuild.plot],firstBuild.plot)?firstBuild.plot:s.tiles.findIndex(canBuild);
  return {step:1,title:t('Place a Wind Mill'),copy:plot<0?
   t('Check the Wind Mill card in Shop → Farm for what is blocking placement. The site needs empty meadow sharing a side with a road.'):
   t('Place the mill on the roadside plot. The Builder brings Wood before construction can start.'),
   ...(plot<0?{}:{action:'shop',label:t('Find Wind Mill in Shop'),plot})};
 }
 return {view};
})();
if(typeof module!=='undefined')module.exports=FarmFirstBuild;
