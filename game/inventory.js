'use strict';
const FarmInventory=(()=>{
 const icons={Pomegranate:'pomegranate',Gasoline:'fuel',Wheat:'wheat',Wood:'wood',Flour:'sack',Cotton:'cotton','Cotton Yarn':'yarn',Wool:'wool','Wool Yarn':'wool-yarn',Uniforms:'uniform',Pumpkin:'pumpkin','Pumpkin Pie':'pie',Batter:'batter',Cake:'cake',Energy:'energy','Crude Oil':'oil','Water Drum':'water',Petroleum:'fuel','Jet Fuel':'jet-fuel',Lumber:'planks','Oak Wood':'oak','Oak Barrel':'barrel','Chardonnay Grapes':'green-grapes','Cabernet Grapes':'grapes','Pinot Noir Grapes':'grapes',Chardonnay:'white-wine','Cabernet Sauvignon':'wine','Pinot Noir':'wine',Silica:'silica',Iron:'iron',Chromium:'chromium',Limestone:'limestone',Steel:'steel','Blue Steel':'blue-steel','Wine Bottle':'bottle',Sugarcane:'cane',Sugar:'sack',Peppermint:'mint','Candy Canes':'candy',Brine:'water',Salt:'salt',Feed:'feed',Eggs:'eggs',Milk:'milk',Butter:'butter',Dough:'dough',Baguette:'baguette',Cocoa:'cocoa',Strawberries:'strawberry','Chocolate Bars':'chocolate','Chocolate Covered Strawberries':'covered-strawberry','Fancy Cake':'fancy-cake','Decorative Cake':'decorative-cake'};
 const artwork={
 "pomegranate":["#bc4861","M9 7 8 3l4 2 4-2-1 4c4 1 6 4 5 8-1 4-4 6-8 6s-7-2-8-6c-1-4 1-7 5-8Z","M8 12q-1 3 2 5m1-8 2 1"],
 "crate":["#bb8249","M4 5h16v14H4z","M5 8h14M5 16h14M8 16l8-8"],
 "fuel":["#cb683c","M8 3h7v4l4 4v9H5V9l3-3z","M10 4h3m-4 8 6 5m0-5-6 5"],
 "jet-fuel":["#77b3bd","M6 5h12l2 3v11l-2 2H6l-2-2V8z","M4 8h16M4 18h16M8 5V3h4m-5 9 10 2m-5-3 2 3-2 2"],
 "wheat":["#d8a93f","M12 19c-6-2-8-4-7-8 4 0 6 2 7 6 1-4 3-6 7-6 1 4-1 6-7 8ZM12 14c-4-4-4-7 0-11 4 4 4 7 0 11Z","M12 13v8"],
 "wood":["#a96a3d","M6 9 16 4q5 1 5 6l-9 8q-5 3-8-2-2-4 2-7Z","M9 10c6 0 6 7 1 8m-2-5c2-1 3 2 1 3"],
 "oak":["#936147","M6 9 16 4q5 1 5 6l-9 8q-5 3-8-2-2-4 2-7Z","M9 10c6 0 6 7 1 8m-2-5c2-1 3 2 1 3"],
 "sack":["#e4c67f","M7 4h10l-2 4 4 6 1 5H4l1-5 4-6z","M9 8h6m-5 7h4"],
 "cotton":["#f6edd2","M12 6q5-4 7 2 5 5-1 8l-6 3-6-3q-6-3-1-8 2-6 7-2Z","M7 14l5 4 5-4m-5 4v3"],
 "wool":["#ece0ca","M4 16q-3-4 1-7 0-5 5-4 3-4 6 0 5-1 5 5 3 3 0 7l-4 2H7Z","m6 11 3-2 2 2m3 0 2-2 3 2M8 16q4-3 8 0"],
 "wool-yarn":["#a7acdc","M21 13a9 8 0 1 1-18 0 9 8 0 1 1 18 0Z","m6 8 11 11M5 14l12-7m-6 14 9-7"],
 "uniform":["#80a1b4","m9 4-6 4 2 6 3-2v8h8v-8l3 2 2-6-6-4-3 3Z","m9 4 3 6 3-6m-3 6v10m2-8h2"],
 "yarn":["#c17e98","M21 13a9 8 0 1 1-18 0 9 8 0 1 1 18 0Z","m6 8 11 11M5 14l12-7m-6 14 9-7"],
 "pumpkin":["#e4833a","M11 7q-8-3-8 6 0 6 9 6t9-6q0-9-9-6Z","M12 7l1-3m-4 5q-3 4 0 8m6-8q3 4 0 8"],
 "pie":["#dda751","M3 9h18l-3 10H6Z","m6 10 5 6m0-6 5 6m-7 0 5-6m0 6 5-6"],
 "batter":["#dfa950","M3 11q0-3 9-3t9 3q0 7-5 9H8q-5-2-5-9Z","M3 11q0 3 9 3t9-3M11 11l5-8h2M7 17l2 1"],
 "cake":["#e6a184","M3 10 14 5l7 5v8l-11 3-7-4Z","m3 10 7 4 11-4M10 14v7m-7-7 7 4 11-4m-9-5 2-1 2 1"],
 "energy":["#efbf48","m13 2-9 12h7l-1 8 10-13h-7z",""],
 "oil":["#72665c","M6 4h12v16H6z","M6 8h12m-12 8h12m-6-6q-5 4 0 4t0-4"],
 "water":["#73b5c3","M6 4h12v16H6z","M6 8h12m-12 8h12m-4-5c-5 0-4 3-8 3"],
 "planks":["#d5a367","M3 7l13-3 5 4v8L8 20l-5-4z","m3 7 5 4 13-3M8 11v9m-5-9 5 4 13-3"],
 "barrel":["#bd8c57","M6 4h12l2 8-2 8H6l-2-8z","M5 8h14M5 16h14m-7-8v8"],
 "green-grapes":["#a8b86b","M7 8h10l2 5-7 8-7-8z","M12 8V4l5-1M7 12h10m-7 4h4"],
 "grapes":["#a5779c","M7 8h10l2 5-7 8-7-8z","M12 8V4l5-1M7 12h10m-7 4h4"],
 "white-wine":["#e1c172","M9 3h6v6l3 5v7H6v-7l3-5Z","M9 6h6m-9 9h12"],
 "wine":["#995872","M9 3h6v6l3 5v7H6v-7l3-5Z","M9 6h6m-9 9h12"],
 "iron":["#b27b66","m3 16 2-7 6-4 5 2 4 5-1 6-7 2-6-1Z","m5 9 5 4 6-6m-6 6 2 7m-2-7 10-1"],
 "chromium":["#8baebb","m3 16 3-10 6-3 7 3 2 7-5 7H8Z","m6 6 3 6 3-9m-3 9 10-6m-10 6-1 8m1-8 7 8 5-7"],
 "limestone":["#ded0a7","m3 12 4-5 8-2 6 5-1 7-7 3-9-2Z","m3 12 9 2 9-4m-17 5 8 2 8-3"],
 "steel":["#a3b2b7","m3 13 4-5h10l4 5-1 5H4Z","M3 13h18m-15 2h12m-10-4h8"],
 "blue-steel":["#6da9d1","m3 13 4-5h10l4 5-1 5H4Z","M3 13h18m-15 2h12m-10-4h8"],
 "silica":["#c4bca3","m3 16 5-9 5 4 3-6 5 11-2 3H5Z","m8 7 1 8 4-4m3-6 1 11"],
 "bottle":["#81aa7b","M9 3h6v6l3 5v7H6v-7l3-5Z","M9 6h6m-6 9v3"],
 "cane":["#a9b866","M9 20H6l5-17h3Zm7 0h-3l5-15h3Z","m9 12 3 1m4-1 3 1"],
 "mint":["#71a67d","M12 19Q1 17 4 8q5 0 8 6 2-8 8-9 2 10-8 14Z","m12 19 5-10m-5 10-5-7"],
 "candy":["#ef9e86","M10 20H6V8q0-5 6-5t6 5v3h-4V8q0-1-2-1t-2 1Z","m7 11 3 2m-3 3 3 2m4-13 3 1"],
 "salt":["#daddd2","M5 11l4-7h6l4 7-2 8H7Z","m5 11 4 3 3-4 3 4 4-3m-7-1V5"],
 "feed":["#b8b069","M7 4h10l-2 4 4 6 1 5H4l1-5 4-6z","M9 8h6m-6 7h.01m3 0h.01m3 0h.01"],
 "milk":["#edf0da","M9 4h6v4l3 4v7q0 2-2 2H8q-2 0-2-2v-7l3-4z","M9 5h6M8 13h8m-8 4h8"],
 "butter":["#efca68","m3 11 5-5h11l2 4v6l-5 3H3z","m3 11 13 1 5-2m-5 2v7M8 9h6"],
 "dough":["#e6c799","M3 16q0-5 4-6 2-5 7-4 5 0 7 6 2 6-5 7H8q-5 0-5-3Z","M7 15q2-4 6-4m-2 5q2-3 5-2"],
 "baguette":["#d59a50","M4 13 15 4q4-3 6 1 2 3-2 7L8 21q-4 2-6-2-2-3 2-6Z","m6 12 4 2m0-5 4 2m0-5 4 2"],
 "cocoa":["#bc7444","M5 17Q2 8 15 4q6-1 5 5-2 12-13 12Z","M6 17 17 6m-9 13Q18 14 19 8"],
 "strawberry":["#df6262","M4 10q0-5 8-4 8-1 8 4 0 6-8 11-8-5-8-11Z","m12 7-3-4m3 4 4-4M7 11h.01m5-1h.01m5 1h.01m-7 3h.01m4 0h.01m-2 3h.01"],
 "chocolate":["#aa765a","m6 3 14 5-4 13-13-5Z","m5 8 13 5M4 12l13 5M13 6 9 18"],
 "covered-strawberry":["#dc7065","M4 9q0-5 8-3 8-2 8 3 0 7-8 12Q4 16 4 9Z","m9 3 3 4 4-4M7 9h.01m9 0h.01",["M4.6 12q2.4 1 4.4-1 2-1 4 1 3 2 6.4-1-1.6 5-7.4 10-6-4-7.4-9Z","#95614b"]],
 "fancy-cake":["#dfa083","M4 10l5-3 1-3q2-2 4 0l1 3 5 4v7l-10 3-6-4Z","m4 10 6 4 10-3m-10 3v7m-6-7 6 4 10-3M9 7l3 2 3-2"],
 "decorative-cake":["#cf91af","M10 6h4V3h-4Zm-5 3q0-2 7-2t7 2v3l2 2v5q0 2-9 2t-9-2v-5l2-2Z","M5 10q0 2 7 2t7-2M3 15q0 2 9 2t9-2m-13 3v1m8-1v1M12 3V2"],
 "eggs":["#f3d9ae","M12 15q0 5-5 5t-5-5q0-7 5-7t5 7Zm10-2q0 5-5 5t-5-5q0-8 5-8t5 8Z",""]
};
 const staples=['Gasoline','Wheat','Wood','Flour'];
 const number=new Intl.NumberFormat('en-US');
 function rows({stock,gas},includeEmpty=false){
  const rest=Object.keys(stock).filter(good=>!staples.includes(good)).sort((a,b)=>a.localeCompare(b,'en-US'));
  return [...staples,...rest].map(good=>({good,count:good==='Gasoline'?gas:stock[good],icon:Object.hasOwn(icons,good)?icons[good]:'crate'}))
   .filter(({count})=>Number.isSafeInteger(count)&&(includeEmpty||count>0));
 }
 function drawIcon(document,good){
  const icon=Object.hasOwn(icons,good)?icons[good]:'crate';
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const [fill,silhouette,detail,accent]=artwork[icon];
  for(const [d,color] of [[silhouette,fill],...(accent?[accent]:[]),[detail,'none']]){
   if(!d)continue;
   const shape=document.createElementNS(ns,'path');
   shape.setAttribute('d',d);
   shape.setAttribute('fill',color);
   svg.append(shape);
  }
  return svg;
 }
 function mount(document,readFarm,locale){
  const filter=document.querySelector('#inventory-filter');
  const list=document.querySelector('#inventory-items');
  const scroll=document.querySelector('#inventory-scroll');
  const empty=document.querySelector('#inventory-empty');
  let includeEmpty=false;
  const entries=new Map();
  function sync(){
   const stock=rows(readFarm(),true);
   const language=locale?.language;
   const filterLabel=locale?.t(includeEmpty?'Show goods in stock':'Show all goods');
   if(filterLabel&&filter.getAttribute('aria-label')!==filterLabel){filter.setAttribute('aria-label',filterLabel);filter.title=filterLabel;}
   let hasVisible=false;
   for(const {good,count} of stock){
    if(!entries.has(good)){
     const item=document.createElement('li'),svg=drawIcon(document,good);
     const label=document.createElement('span'),quantity=document.createElement('b');
     label.textContent=good;
     item.append(svg,label,quantity);
     list.append(item);
     entries.set(good,{item,label,quantity,count:null});
    }
    const entry=entries.get(good),visible=includeEmpty||count>0;
    if(entry.count!==count||entry.language!==language){
     entry.label.textContent=locale?.good(good)??good;
     entry.quantity.textContent=locale?.number(count)??number.format(count);
     entry.count=count;entry.language=language;
    }
    entry.item.hidden=!visible;
    hasVisible||=visible;
   }
   empty.hidden=hasVisible;
  }
  filter.addEventListener('click',()=>{
   includeEmpty=!includeEmpty;
   filter.setAttribute('aria-pressed',String(includeEmpty));
   scroll.scrollTop=0;
   sync();
  });
  return sync;
 }
 return {rows,drawIcon,mount};
})();
if(typeof module!=='undefined')module.exports=FarmInventory;
