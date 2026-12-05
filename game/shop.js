'use strict';
const FarmShop=(()=>{
 const groups={
  Farm:'house wheat cane mint saltfield cotton pumpkin vines cabernet pinot treefarm oakfarm mill bakery cakery candyshop cocoa chocolate duckhouse strawberry tractor lumberjack windpump logger winery silo store well woodshed lumberyard',
  Ranch:'feedmill coop sheeppen trough rancherhouse milkbarn atv beehive beekeeper',
  Terrain:'road paved pasture clayfield wildclover',
  Industrial:'ironmine shallowmine boxingfacility forklift nuclearpower steelmill powerplant waterpump builderhouse workerhouse fabric refinery lumbermill turbine warehouse oilpump fuelstore waterfacility sandmine glassfactory',
  Trade:'depot freightpier tradepier'
 };
 const byKey=new Map(Object.entries(groups).flatMap(([group,list])=>list.split(' ').map(key=>[key,group])));
 const identityCopy={
  vines:["Farmers take Chardonnay Grapes to the Silo. The Winery pairs them with Oak Barrels.","Фермеры несут виноград Шардоне в элеватор. На винодельне к нему добавляют дубовые бочки."],
  cabernet:["Farmers take Cabernet Grapes to the Silo for Cabernet Sauvignon.","Фермеры несут виноград Каберне в элеватор. Из него делают Каберне Совиньон."],
  pinot:["Farmers take Pinot Noir Grapes to the Silo for Pinot Noir.","Фермеры несут виноград Пино Нуар в элеватор. Из него делают вино Пино Нуар."],
  oakfarm:["Harvest Oak Wood for the Lumber Mill’s Oak Barrel recipe.","Дубовая древесина нужна лесопилке для изготовления дубовых бочек."],
  lumbermill:["Mill Oak Wood into Oak Barrels for the Winery. Barrels go to the Warehouse.","Из дубовой древесины можно делать бочки для винодельни. Готовые бочки поступают на склад."],
  winery:["Pair grapes with Oak Barrels. Finished wine needs room in the Storehouse.","Для вина нужны виноград и дубовые бочки. Готовому вину нужно место в кладовой."],
  depot:["Send a full load to Brookfield Market or Cedar Junction. Both pay on return.","Отправьте полную партию на рынок Брукфилда или Кедровый перекрёсток. Оплата — по возвращении."],
 };
 const placeDepot=["Place a free Trade Depot on empty edge meadow to ship again.","Чтобы возобновить торговлю, бесплатно постройте торговый пункт на свободном лугу у края карты."];
 function cardCopy(key,{language='en',depotExists=false}={}){
  const copy=key==='depot'&&!depotExists?placeDepot:Object.hasOwn(identityCopy,key)?identityCopy[key]:null;
  return copy?.[language==='ru'?1:0]??null;
 }
 return {categories:Object.keys(groups),category:key=>byKey.get(key),keys:()=>[...byKey.keys()],cardCopy};
})();
if(typeof module!=='undefined')module.exports=FarmShop;
