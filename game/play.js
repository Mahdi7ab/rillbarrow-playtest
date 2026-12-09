'use strict';
const $=q=>document.querySelector(q), cv=$('canvas'),cx=cv.getContext('2d');
const {t,good:goodLabel,number:fmt,reason:localReason}=FarmI18n;
const buildingLabel=key=>FarmI18n.name(key,names[key][0]);
const forestMode=false, preview=null;
const referenceMode=!!preview;
let manuallyPaused=referenceMode, pageBlurred=document.hasFocus?.()===false;
let adHold=false,hostHold=false,hostMute=false,pageSuspended=false;
// Selected by the build, never by URL parameters or an unrelated global SDK.
const portalId=$('meta[name="rillbarrow-platform"]')?.content;
const standalonePlay=!portalId&&!referenceMode;
const portalMain=portalId?$('main'):null;
// Local development controls must stay hidden even for release builds on loopback.
const devUrl=new URL(window.location.href);
const localDevelopment=!portalId&&!$('meta[name="rillbarrow-release"]')&&(devUrl.protocol==='file:'||
 ['localhost','127.0.0.1','[::1]'].includes(devUrl.hostname)&&devUrl.searchParams.get('dev')==='1');
let startingFarm=FarmStarts.requested(window.location.href,{development:localDevelopment&&!referenceMode,portal:portalId});
const orchardMode=startingFarm.mode===orchardProfile.mode;
let tutorialMode=startingFarm.mode===firstBuild.mode;
const workshopMode=!referenceMode&&startingFarm===FarmStarts.millAtTheBendPreview;
let farmSaveKey=startingFarm.key;
if(tutorialMode)document.body.classList.add('first-build-mode');
if(referenceMode)document.body.classList.add('reference-mode');
const adapter=createPortalAdapter(portalId,{onHostHold(hold){hostHold=hold;syncRunState();},
 onHostMute(mute){hostMute=mute;syncRunState();}});
let startingPlatform=!!adapter, interacted=!adapter;
const inBackground=()=>Boolean(document.hidden||pageBlurred||pageSuspended);
const AudioEngine=window.AudioContext||window.webkitAudioContext;
const audio=FarmAudio.create(()=>new AudioEngine());
const soundButton=$('#sound');
soundButton.hidden=!AudioEngine;
soundButton.onclick=e=>{
 if(!AudioEngine||!e.isTrusted)return;
 audio.setEnabled(!audio.enabled);
 soundButton.setAttribute('aria-pressed',String(audio.enabled));
 void audio.cue(e.isTrusted);
};
const platform=new PlatformManager({adapter,onAdHold(hold){adHold=hold;syncRunState();}});
FarmI18n.start(platform,window.location.href,document);
platform.notify('loadingStart');
const platformInit=platform.init();
let s=preview?preview.create():startingFarm.create(),sel=preview?.selected??startingFarm.plot,
 hover=-1,paused=manuallyPaused||inBackground()||startingPlatform,rate=1,half,ox,oy;
let guidedPace=!!adapter&&tutorialMode&&!referenceMode;
if(guidedPace)rate=8;
let resumedFarm=!referenceMode&&!startingPlatform?FarmStarts.load(platform.load(farmSaveKey),startingFarm):null;
if(resumedFarm)s=resumedFarm;
const freshTour=standalonePlay&&tutorialMode&&FarmStarts.takeTour(window);
if(tutorialMode)sel=firstBuildSelection();
function firstBuildSelection(){
 const goal=FarmFirstBuild.view(s), depot=edgeDepot(s);
 return goal.plot??(goal.step>=4&&depot>=0?depot:firstBuild.plot);
}
function persist(){
 if(referenceMode)return;
 if(!platform.save(farmSaveKey,JSON.stringify(s))){
  if(!saveFailed)notifyFarm(t('Your browser could not save this farm. Changes may be lost when you leave.'));
  saveFailed=true;
 }else saveFailed=false;
}
const svgModels=new Set(['builderhouse','workerhouse','powerplant','waterpump','nuclearpower','steelmill','boxingfacility','forklift','ironmine','shallowmine','clayfield','wildclover','freightpier','tradepier',...(orchardMode?[orchardProfile.kind]:[])]);
const spriteKeys=new Set([...svgModels,'wheatYoung','wheatGrowing','woodshed','lumberyard','sheeppen','trough','rancherhouse','milkbarn','pasture','atv','beehive','beekeeper','mill','fabric','cakery','bakery','cocoa','chocolate','duckhouse','strawberry','tractor','lumberjack','windpump','logger','turbine','warehouse','sandmine','glassfactory','lumbermill','oakfarm','winery','vines','cabernet','pinot','refinery','waterfacility','oilpump','fuelstore','silo','store','house','well','pond','forest','treefarm','depot','rocks','feedmill','coop','saltfield','mint','candyshop','wheat','cane','cotton','pumpkin','sprout']);
const spriteImages=new Map();
function spriteSource(key){return spriteKeys.has(key)?'assets/'+key+(svgModels.has(key)?'.svg':'.webp'):undefined;}
function spriteImage(key){
 if(!spriteImages.has(key)){
  const src=spriteSource(key);
  if(!src)return;
  const image=new Image();
  spriteImages.set(key,image);
  image.onload=repaint;
  image.src=src;
 }
 return spriteImages.get(key);
}
const industrialProductionVerbs={powerplant:'Generating Energy',nuclearpower:'Generating Energy',waterfacility:'Filling a Water Drum'};
// Roof and hit bounds for industrial buildings still using fixed-angle art on the map.
const industrySpriteHit={
 ironmine:{roof:[70,12],body:[22,27,110,104],upper:[65,12,100,42]}
};
const homeView=preview?.view??{x:0,y:0,yaw:FarmCamera.homeYaw,zoom:1};
const camera={...homeView};let axes,frame=0,buildingHits=[],tickDue;
let workerMotion=FarmFarmerMotion.createFleet(), idlePlots=new Map();
function workerFrame(){
 return new Map(farmWorkers(s).map(({id,home,worker})=>{
  const pose=workerPose(s,worker,home);
  const forestry=home==='logger'||home==='lumberjack', visit=worker.visit?.kind;
  if(forestry&&(visit==='forest'||visit==='crop')&&s.tiles[worker.i].lastHarvest===s.t)pose.cutPlot=worker.i;
  return [id,{home,state:FarmFarmerMotion.snapshot(worker,pose)}];
 }));
}
function syncWorkerMotion(force=false){workerMotion.sync(workerFrame(),performance.now(),force);}
syncWorkerMotion();
const coarsePointer=window.matchMedia?.('(pointer: coarse)');
const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const farmNotice=$('#notice'), farmNoticeDuration=5000;
let farmNoticeTimer, farmNoticeMotion, saveFailed=false;
function clearFarmNotice(){
 if(farmNoticeTimer!==undefined)clearTimeout(farmNoticeTimer);
 farmNoticeTimer=undefined;
 farmNoticeMotion?.cancel();
 farmNoticeMotion=undefined;
 farmNotice.textContent='';
}
function notifyFarm(message){
 clearFarmNotice();
 farmNotice.textContent=message;
 if(!reducedMotion?.matches)farmNoticeMotion=farmNotice.animate?.([
  {opacity:0,translate:'0 6px'}, {opacity:1,translate:'0 0',offset:.04},
  {opacity:1,translate:'0 0',offset:.96}, {opacity:0,translate:'0 4px'},
 ],farmNoticeDuration);
 farmNoticeTimer=setTimeout(clearFarmNotice,farmNoticeDuration);
}
// Give workers small, stable walking lanes without moving a crop or door target.
function workerLane(id,{x,y,opacity=1}){
 const x0=Math.floor(x),y0=Math.floor(y);
 let weight=0;
 for(const tx of [x0,x0+1])for(const ty of [y0,y0+1]){
  if(tx>=0&&tx<N&&ty>=0&&ty<N&&isRoad(s.tiles[ty*N+tx].k))weight+=(1-Math.abs(x-tx))*(1-Math.abs(y-ty));
 }
 let hash=0;
 for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 return (hash%9-4)*.045*weight*opacity;
}
function repaint(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
window.addEventListener?.('farmmeshsettled',repaint);
function proj(x,y){return [ox+axes.a*x+axes.c*y,oy+axes.b*x+axes.d*y]}
function poly(points,color,stroke,ctx=cx){ctx.beginPath();for(let [x,y] of points)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function tile(x,y,col,border){poly([[x-.5,y-.5],[x+.5,y-.5],[x+.5,y+.5],[x-.5,y+.5]].map(p=>proj(...p)),col,border)}function random(a){let n=Math.sin(a*127.1+31.7)*43758.5453;return n-Math.floor(n)}
const roadDirections=[[1,0],[-1,0],[0,1],[0,-1]];
function onExitLane(x,y,i,margin=0){
 const exit=depotExit(i);
 if(!exit)return false;
 const [dx,dy]=exit,u=x-i%N,v=y-(i/N|0);
 return Math.abs(u*dy-v*dx)<=.5+margin&&u*dx+v*dy>=0&&u*dx+v*dy<=exitLength+margin;
}
function groundTransform(ctx=cx){ctx.save();ctx.transform(axes.a,axes.b,axes.c,axes.d,ox,oy)}
function groundRect(x,y,w,h,r,color,ctx=cx){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill()}
// Roads, banks and water are painted on the same rotated ground plane as the plots.
const exitLength=forestMode?11:referenceMode?7:4;
function depotExit(i){
 const x=i%N,y=i/N|0;
 return x===N-1?[1,0]:x===0?[-1,0]:y===N-1?[0,1]:y===0?[0,-1]:null;
}

// The original mesh has its cab on the negative X side.
function depotYaw(i,returning=false){
 const exit=depotExit(i);
 return camera.yaw+(exit?Math.atan2(-exit[1],-exit[0]):0)+(returning?Math.PI:0);
}
function forestRoadExit(){
 return false;
}
function drawRoads(cx){
 const road=k=>k==='road'||k==='paved';
 groundTransform(cx);
 // The pale exit is scenery only; begin at the depot so it also follows moved saves.
 for(const [i,t] of s.tiles.entries()){
  if(t.k!=='depot')continue;
  const x=i%N,y=i/N|0;
  const exit=depotExit(i);
  if(exit){
   const [dx,dy]=exit,far=exitLength;
   const surface=forestMode?'#898780':referenceMode?'#c3bab0':'#eee8cf';
   if(dx)groundRect(x+Math.min(-.46,dx*far),y-.43,far+.46,.86,.14,surface,cx);
   else groundRect(x-.43,y+Math.min(-.46,dy*far),.86,far+.46,.14,surface,cx);
  }
 }
 const layers=[['road',.38,'#d7ad79'],['paved',.40,forestMode?'#aaa89a':'#d7d0bc'],['road',.35,'#ffd397'],['paved',.34,'#797873']];
 for(const [kind,r,color] of layers){
  cx.fillStyle=color;cx.beginPath();
  for(const [i,t] of s.tiles.entries()){
   if(t.k!==kind&&t.k!=='depot')continue;
   const x=i%N,y=i/N|0, endpoint=t.k==='depot';
   if(endpoint&&kind!==(forestMode?'paved':'road'))continue;
   // At an edge, the shop-side lanes meet the pale apron without covering it.
   const exit=endpoint&&depotExit(i);
   if(!exit)cx.roundRect(x-r,y-r,r*2,r*2,r*.46);
   for(const [dx,dy] of roadDirections){
    const u=x+dx,v=y+dy, inside=u>=0&&u<N&&v>=0&&v<N;
    const next=inside?s.tiles[v*N+u].k:null;
    if(inside&&!(road(next)||next==='depot'))continue;
    if(!inside)continue;
    const length=next===kind||next==='depot'||endpoint ? .51 : .5;
    const start=exit&&exit[0]*dx+exit[1]*dy===-1 ? .44 : 0;
    if(dx)cx.rect(Math.min(x+dx*start,x+dx*length),y-r,length-start,r*2);
    else cx.rect(x-r,Math.min(y+dy*start,y+dy*length),r*2,length-start);
   }
  }
  cx.fill();
 }
 cx.restore();
}
const referenceGround=['#becf50','#c2d353','#bacc4c','#b6c74a','#c8d358'];
const forestGround=['#b5bd3c','#b6bf3d','#b3bc3c','#b7bf3e','#b8c03d'];
const meadowColors=['#c3d237','#c9d93a','#d2dd3d','#bed133','#d9df42'];
function drawGround(cx,w,h){
 groundTransform(cx);
 // Derive the visible ground bounds from the viewport, including rotated/panned views.
 const corners=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>FarmCamera.inverse(x,y,ox,oy,axes));
 const l=Math.floor(Math.min(...corners.map(p=>p[0]))/3)*3;
 const t=Math.floor(Math.min(...corners.map(p=>p[1]))/3)*3;
 const r=Math.max(...corners.map(p=>p[0])),b=Math.max(...corners.map(p=>p[1]));
 const palette=forestMode?forestGround:referenceMode?referenceGround:meadowColors;
 const grass=forestMode?'#aab333':referenceMode?'#ddd95d':'#acbf50';
 cx.fillStyle=grass;cx.fillRect(l,t,r-l+3,b-t+3);
 // Soft patches are anchored to the map, not the camera or the build grid.
 for(let y=t-3;y<b+3;y+=3)for(let x=l-3;x<r+3;x+=3){
  const seed=x+73*y,u=x+random(seed+34)*3,v=y+random(seed+61)*3;
  const radius=1.5+random(seed+7)*1.1;
  const shade=cx.createRadialGradient(u,v,0,u,v,radius);
  shade.addColorStop(0,forestMode?(random(seed)>.42?'#c3c63659':'#899b3159'):referenceMode?(random(seed)>.46?'#efe58155':'#baba4530'):(random(seed)>.46?'#c5d86b70':'#869c3654'));
  shade.addColorStop(1,grass+'00');
  cx.fillStyle=shade;cx.fillRect(u-radius,v-radius,radius*2,radius*2);
 }
 cx.fillStyle=palette[0];cx.fillRect(-.5,-.5,N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x;
  cx.fillStyle=palette[Math.floor(random(i+100)*palette.length)];cx.fillRect(x-.5,y-.5,1.008,1.008);
  if(s.tiles[i].k==='rocks'){
   // Small chips stay on the rock plot and rotate with the ground, not the sprite.
   const chips=[[-.31,-.27,.12],[.30,-.24,.088],[-.34,.19,.09],[.29,.31,.105],[.05,.36,.065]];
   for(const [u,v,size] of chips){
    groundRect(x+u,y+v+.026,size,size*.78,size*.24,'#858374',cx);
    groundRect(x+u,y+v,size,size*.78,size*.24,'#c4bcb0',cx);
   }
  }
  if(!['grass','forest','treefarm'].includes(s.tiles[i].k)||random(i+30)<.67)continue;
  for(let n=0;n<3;n++){
   const u=x+(random(i*17+n)-.5)*.57,v=y+(random(i*11+n+9)-.5)*.56;
   cx.fillStyle=n===2?'#e4e882':'#9db138';cx.fillRect(u,v,.035,.075);
  }
 }
 cx.restore();
}
const grassPads=new Set(['house','silo','store','mill','bakery','cakery','chocolate','duckhouse','tractor','lumberjack','logger','rancherhouse','beekeeper','coop','milkbarn']);
const stonePads=new Set(['fuelstore','warehouse','refinery','oilpump','waterfacility','fabric','glassfactory','sandmine']);
const forestStonePads=new Set(['steelmill','nuclearpower','powerplant','waterpump','lumbermill']);
function drawConstruction(i,tile){
 const x=i%N,y=i/N|0;
 groundTransform(cx);
 groundRect(x-.46,y-.46,.92,.92,.08,'#724c2b');
 groundRect(x-.42,y-.42,.84,.84,.06,'#e1aa60');
 groundRect(x-.35,y-.35,.7,.7,.04,'#95603a');
 for(let j=0;j<tile.wood;j++)groundRect(x-.27+j*(.54/Math.max(1,constructionPlan(siteTarget(tile)).wood)),y-.24,.075,.46,.014,'#f5d399');
 for(const dx of [-.39,.31])for(const dy of [-.39,.31])groundRect(x+dx,y+dy,.08,.08,.012,'#fff0bd');
 cx.restore();
 if(tile.p!==constructionPlan(siteTarget(tile)).ticks)return;
 const [u,v]=proj(x,y),size=Math.max(9,half*.32),top=v-size*1.6;
 cx.beginPath();cx.arc(u,top,size,0,Math.PI*2);cx.fillStyle='#377853';cx.fill();
 cx.lineWidth=2;cx.strokeStyle='#fff8df';cx.stroke();
 cx.beginPath();cx.moveTo(u-size*.47,top);cx.lineTo(u-size*.1,top+size*.35);cx.lineTo(u+size*.48,top-size*.36);cx.stroke();
 buildingHits.push({i,badge:{u,top,size}});
}
function drawBuildingPads(cx){
 groundTransform(cx);
 for(const [i,{k}] of s.tiles.entries()){
  const stone=stonePads.has(k)||(forestMode&&forestStonePads.has(k));
  if(!stone&&!grassPads.has(k))continue;
  const x=i%N,y=i/N|0;
  groundRect(x-.425,y-.397,.85,.85,.14,stone?'#92948a':'#95ac32',cx);
  groundRect(x-.425,y-.435,.85,.85,.14,stone?(forestMode?'#bbbab0':'#e9e9d8'):'#d9e844',cx);
 }
 cx.restore();
}
// Cut trees and decorative meadow stumps share the same renderer.
function drawStump(x,y,scale=1){
 const [u,v]=proj(x,y),w=half*.115*scale,h=half*.18*scale;
 cx.fillStyle='#75532d';cx.fillRect(u-w/2,v-h,w,h);
 cx.beginPath();cx.ellipse(u,v-h,w/2,w*.33,0,0,Math.PI*2);cx.fillStyle='#e2bf72';cx.fill();
}
// Decorative ridges stay outside the playable grid and away from the trade exit.
const borderRocks=[[-2.65,7.8,2.1],[-3.45,8.85,2.65],[-2.55,9.95,1.8],
 [6.8,-2.7,1.85],[8,-3.3,2.5],[9.3,-2.95,2.1]];
let outerScenery, outerDepot, outerRoad;
function collectOuterScenery(depot,roadExit){
 if(outerScenery&&outerDepot===depot&&outerRoad===roadExit)return outerScenery;
 outerDepot=depot;outerRoad=roadExit;
 const ridges=referenceMode?[]:borderRocks;
 const scenery=ridges.map(([x,y,size])=>({x,y,size}));
 for(let y=-4;y<N+4;y++)for(let x=-4;x<N+4;x++){
  if(x>=0&&x<N&&y>=0&&y<N)continue;
  // Keep the approach clear on whichever side the scene puts the depot.
  if((depot>=0&&onExitLane(x,y,depot,.55))||(!referenceMode&&x>=N&&y>=2&&y<=8))continue;
  if(forestMode&&((y<0&&x>=-2&&x<=N+2)||(roadExit&&x>=N&&Math.abs(y-4)<2)))continue;
  const seed=x+y*39+800,patch=random(Math.floor(x/3)+37*Math.floor(y/3)+400);
  if(patch<(referenceMode ? .81 : .63)||random(seed)<(forestMode ? .65 : .39))continue;
  // Offset only border trees; playable Forest still uses exact tile centers.
  const u=x+(random(seed+913)-.5)*.4,v=y+(random(seed+1739)-.5)*.4;
  const treeScale=forestMode ? .64+random(seed+2713)*.56 : referenceMode ? .82+random(seed+2713)*.68 : .8+random(seed+2713)*.29;
  if(ridges.some(([a,b,size])=>Math.hypot(u-a,v-b)<.51*size+.34))continue;
  scenery.push({x:u,y:v,treeScale});
 }
 return outerScenery=scenery;
}
// Flat-topped, staggered stones from the starter view. The footprint stays
// inside one plot, and only the faces visible at the current yaw are drawn.
function drawRockCluster(x,y,ctx=cx,project=proj,m=axes,scale=half){
 const stones=[[-.17,.02,.22,.15], [.095,-.10,.19,.13], [.08,.17,.155,.095]];
 const depth=([u,v])=>m.b*u+m.d*v;
 for(const [u,v,r,h] of stones.sort((a,b)=>depth(a)-depth(b))){
  const outline=[[-.92,-.52],[-.50,-.92],[.58,-.88],[.96,-.38],[.84,.63],[.15,.88],[-.68,.74]];
  const base=outline.map(([a,b])=>project(x+u+a*r,y+v+b*r));
  const cap=outline.map(([a,b])=>{const [px,py]=project(x+u+a*r*.82-.016,y+v+b*r*.82);return [px,py-h*scale]});
  for(let i=0;i<base.length;i++){
   const j=(i+1)%base.length;
   if(base[i][0]<=base[j][0])continue;
   poly([base[i],base[j],cap[j],cap[i]],i%2?'#8b8582':'#a29993',null,ctx);
  }
  poly(cap,'#c2b9ae',null,ctx);
 }
}
const terrainPortraits=new Map();
function terrainPortraitSource(key){
 if(terrainPortraits.has(key))return terrainPortraits.get(key);
 const canvas=document.createElement('canvas');canvas.width=144;canvas.height=120;
 const ctx=canvas.getContext('2d'),scale=72,m=FarmCamera.axes(scale,FarmCamera.homeYaw);
 if(key==='rocks')drawRockCluster(0,0,ctx,(x,y)=>[72+m.a*x+m.c*y,66+m.b*x+m.d*y],m,scale);
 else{
  ctx.setTransform(m.a,m.b,m.c,m.d,72,60);
  drawPond(0,0,ctx);
 }
 const src=canvas.toDataURL();terrainPortraits.set(key,src);return src;
}
function drawPond(x,y,ctx){
 groundRect(x-.48,y-.47,.96,.94,.22,'#95ad36',ctx);
 groundRect(x-.435,y-.42,.87,.84,.19,'#866238',ctx);
 groundRect(x-.395,y-.365,.79,.73,.155,'#468d93',ctx);
 groundRect(x-.345,y-.305,.69,.62,.135,'#69acb0',ctx);
 ctx.beginPath();ctx.ellipse(x+.10,y+.05,.12,.08,.23,.15,4.7);ctx.lineWidth=.024;ctx.strokeStyle='#a1d3cb';ctx.stroke();
}
function drawPonds(cx){
 groundTransform(cx);
 if(!referenceMode){
  for(const [i,tile] of s.tiles.entries())if(tile.k==='pond')drawPond(i%N,i/N|0,cx);
 }else{
  // Layer each shoreline as a union, joining only shared tile edges.
  const ponds=s.tiles.flatMap(({k},i)=>k==='pond'?[i]:[]);
  for(const [r,color] of [[.49,'#98a74b'],[.44,'#987948'],[.385,'#4e8799'],[.34,'#69a9b5']]){
   cx.beginPath();cx.fillStyle=color;
   for(const i of ponds){
    const x=i%N,y=i/N|0;
    cx.roundRect(x-r,y-r,2*r,2*r,r*.45);
    if(x<N-1&&s.tiles[i+1].k==='pond')cx.rect(x,y-r,1,2*r);
    if(y<N-1&&s.tiles[i+N].k==='pond')cx.rect(x-r,y,2*r,1);
   }
   cx.fill();
  }
  cx.strokeStyle='#b8dad4';cx.lineWidth=.024;
  for(const i of ponds){cx.beginPath();cx.ellipse(i%N+.06,(i/N|0)-.03,.12,.08,.23,.15,4.7);cx.stroke();}
 }
 cx.restore();
}
const plotOrder=Array.from({length:N*N},(_,i)=>i), plotDepth=new Float64Array(N*N);
let orderYaw;
const worldDepth=(x,y)=>axes.b*x+axes.d*y;
let groundCanvas,groundContext,groundView=[],groundKinds=[],groundReady=false;
function paintGround(ctx,width,height){
 drawGround(ctx,width,height);drawBuildingPads(ctx);drawPonds(ctx);drawRoads(ctx);
}
function drawGroundLayer(width,height,dpr){
 // One extra backing store, bounded independently of extreme desktop sizes.
 if(cv.width*cv.height>2_500_000){
  groundReady=false;groundView.length=0;groundCanvas=groundContext=undefined;
  paintGround(cx,width,height);return;
 }
 const sameView=groundView[0]===width&&groundView[1]===height&&groundView[2]===dpr&&
  groundView[3]===camera.yaw&&groundView[4]===half&&groundView[5]===ox&&groundView[6]===oy;
 const same=sameView&&s.tiles.every((tile,i)=>tile.k===groundKinds[i]);
 if(!same){
  groundView=[width,height,dpr,camera.yaw,half,ox,oy];
  for(let i=0;i<s.tiles.length;i++)groundKinds[i]=s.tiles[i].k;
  groundReady=false;
  // While orbiting/panning, avoid creating a layer that won't be reused.
  paintGround(cx,width,height);return;
 }
 if(!groundContext){
  groundCanvas=document.createElement('canvas');
  groundContext=groundCanvas.getContext?.('2d');
  if(!groundContext){paintGround(cx,width,height);return;}
 }
 if(!groundReady){
  groundCanvas.width=cv.width;groundCanvas.height=cv.height;
  groundContext.setTransform(dpr,0,0,dpr,0,0);
  paintGround(groundContext,width,height);
  groundReady=true;
 }
 cx.drawImage(groundCanvas,0,0,groundCanvas.width/dpr,groundCanvas.height/dpr);
}
function draw(){if(!cv.clientWidth)return;let r=cv.getBoundingClientRect(),D=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(r.width*D)||cv.height!==Math.round(r.height*D)){cv.width=Math.round(r.width*D);cv.height=Math.round(r.height*D)}cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,r.width,r.height);half=FarmCamera.fit(r.width,r.height,N,camera.yaw)*camera.zoom;
 const shortForest=forestMode&&r.height<=430&&r.width>r.height;
 const sceneScale=forestMode?(shortForest?.62:r.width<600?1:.67):referenceMode&&r.width>=600?.92:1;
 const compact=FarmCamera.compactView(r.width,r.height,!preview&&coarsePointer?.matches);
 const viewScale=sceneScale*FarmCamera.framingScale(compact);
 half*=viewScale;
 axes=FarmCamera.axes(half,camera.yaw);const mid=(N-1)/2;
 const pan=FarmCamera.panLimits(r.width,r.height,N,axes,compact);
 camera.x=Math.max(-pan.x,Math.min(pan.x,camera.x));camera.y=Math.max(-pan.y,Math.min(pan.y,camera.y));
 const previewPan=!forestMode&&referenceMode&&r.width>=1050?Math.min(r.width*.06,94):0;
 ox=r.width/2+previewPan+camera.x-mid*(axes.a+axes.c);
 oy=r.height/2+(forestMode?r.height*(shortForest?-.065:.06):referenceMode&&r.width>=900?-r.height*.026:7)+camera.y-mid*(axes.b+axes.d);
 if(orderYaw!==camera.yaw){
  orderYaw=camera.yaw;
  for(let i=0;i<plotDepth.length;i++)plotDepth[i]=worldDepth(i%N,i/N|0);
  plotOrder.sort((a,b)=>plotDepth[a]-plotDepth[b]||a-b);
 }
 // Keep the raster tier stable through an orbit; viewport, zoom and DPR
 // can change the tier, but the fitting variation at diagonal yaw cannot.
 window.setFarmMeshScale?.(FarmCamera.fit(r.width,r.height,N,0)*camera.zoom*viewScale*D);
 drawGroundLayer(r.width,r.height,D);
 if(hover>=0&&hover!==sel)tile(hover%N,hover/N|0,'#fff6b04d','#f9f4b8');
 if(sel>=0){
  const [u,v]=proj(sel%N,sel/N|0), points=[[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]].map(([x,y])=>[u+axes.a*x+axes.c*y,v+axes.b*x+axes.d*y]);
  cx.save();cx.lineJoin='round';
  cx.beginPath();for(const [x,y] of points)cx.lineTo(x,y);cx.closePath();
  cx.fillStyle='#82eef33a';cx.fill();cx.lineWidth=4;cx.strokeStyle='#e7ffd7';cx.stroke();cx.lineWidth=2;cx.strokeStyle='#179da8';cx.stroke();cx.restore();
 }
 buildingHits.length=0;
 // Interleave scenery with playable plots so orbiting preserves occlusion.
 const now=performance.now();
 const depotPlot=s.tiles.findIndex(({k})=>k==='depot');
 const scenery=collectOuterScenery(depotPlot,forestRoadExit()).slice();
 for(const prop of scenery)prop.depth=worldDepth(prop.x,prop.y);
 const {workers,moving,standingCuts}=workerMotion.sample(now);
 for(const {id,home,pose} of workers){
  if(pose.opacity===0)continue;
  const offset=pose.cut===undefined?workerLane(id,pose):0;
  const position=offset?{...pose,x:pose.x+offset,y:pose.y-offset}:pose;
  // At the tree center, paint the cutting pose over its exact-depth tree.
  scenery.push({worker:position,home,depth:worldDepth(position.x,position.y)+(pose.cut===undefined?0:1e-6)});
 }
 scenery.sort((a,b)=>a.depth-b.depth);
 let prop=0;
 function paintScenery({x,y,size,treeScale,worker,home,faces}){
  if(worker){FarmFarmerModel.paint(cx,worker,proj,axes,half,home);return;}
  if(size){drawRockCluster(0,0,cx,(u,v)=>proj(x+u*size,y+v*size),axes,half*size);return}
  const [u,v]=proj(x,y);window.drawFarmMesh(cx,'forest',u,v,half*treeScale,camera.yaw);
 }
 const trip=shipmentStatus(s), depot=trip?edgeDepot(s):-1;
 for(const i of plotOrder){
  const z=worldDepth(i%N,i/N|0);
  while(prop<scenery.length&&(scenery[prop].depth<z||(scenery[prop].worker&&scenery[prop].depth===z)))paintScenery(scenery[prop++]);
  // The cut has already settled in the sim; visually keep the tree until contact.
  const stillStanding=standingCuts?.has(i);
  const regrowth=stillStanding?null:treeRegrowth(s.tiles[i]);
  if(regrowth!==null){
   if(regrowth===0)drawStump(i%N,i/N|0,2.4);
   else{
    const [u,v]=proj(i%N,i/N|0);
    const key=s.tiles[i].k;
    if(!window.drawFarmMesh(cx,key,u,v,half*regrowth,camera.yaw)&&!window.farmMeshPending?.(key)){
     const im=spriteImage(key), scale=half*regrowth/77;
     if(im?.naturalWidth)cx.drawImage(im,u-96*scale,v-165*scale,192*scale,224*scale);
    }
   }
   continue;
  }
  if(!stillStanding&&s.tiles[i].stump)drawStump(i%N,i/N|0,2.4);
  if(depot===i)continue;
  let a=s.tiles[i];if(a.k===siteKind){drawConstruction(i,a);continue;}if(a.k==='pond')continue;if(a.k==='rocks'){drawRockCluster(i%N,i/N|0);continue;}let x=i%N,y=i/N|0,[u,v]=proj(x,y),key=(a.k==='mint'||a.k==='cane'||a.k==='cotton'||a.k==='pumpkin')?(a.ready?a.k:'sprout'):a.k==='wheat'?wheatMeshKey(s,i):a.k;const yaw=key==='depot'?depotYaw(i):camera.yaw+(a.turn??0)*Math.PI/2;if(window.drawFarmMesh(cx,key,u,v,half,yaw)){if(key!=='sprout')buildingHits.push({i,key,u,v,yaw});continue;}if(window.farmMeshPending?.(key))continue;const im=spriteImage(key);if(!im?.naturalWidth)continue;if(svgModels.has(key)){const terrain=key==='clayfield'||key==='wildclover';const size=half*(terrain?1.3:1.7);cx.drawImage(im,u-size/2,v-size*(terrain?.67:.894),size,size);if(Object.hasOwn(industrySpriteHit,key))buildingHits.push({i,key,u,v,size});continue;}let scale=half/77;if(!['mint','cane','pumpkin','cotton','wheat','sprout'].includes(key)){cx.fillStyle='#52694440';cx.beginPath();cx.ellipse(u+half*.12,v+half*.08,half*.53,half*.20,0,0,7);cx.fill()}cx.drawImage(im,u-96*scale,v-165*scale,192*scale,224*scale)}
 while(prop<scenery.length)paintScenery(scenery[prop++]);
 if(moving&&!document.hidden)repaint();
 if(trip&&depot>=0&&!reducedMotion?.matches){
  const windowSize=3, fraction=paused||rate!==1||!Number.isFinite(tickDue)?0:Math.min(.99,Math.max(0,1-(tickDue-performance.now())/1000));
  const elapsed=trip.elapsed+fraction, remaining=trip.remaining-fraction;
  if(elapsed<windowSize||remaining<=windowSize){
   const returning=remaining<=windowSize,[dx,dy]=depotExit(depot),distance=exitLength*Math.min(1,(returning?remaining:elapsed)/windowSize);
   const [u,v]=proj(depot%N+dx*distance,(depot/N|0)+dy*distance);
   window.drawFarmMesh(cx,'depot',u,v,half,depotYaw(depot,returning));
   if(!paused&&rate===1&&!document.hidden)repaint();
  }
 }
 positionBuildingStatus(r,drawIdleMarkers(workers,r));
}
function locate(e,pickBuilding=false){
 const r=cv.getBoundingClientRect(), px=e.clientX-r.left,py=e.clientY-r.top;
 if(pickBuilding){
  for(let n=buildingHits.length-1;n>=0;n--){
   const {i,key,u,v,yaw,size,badge}=buildingHits[n];
   if(badge){if(Math.hypot(px-badge.u,py-badge.top)<=badge.size)return i;continue;}
   if(size){
    // Express the pointer in the same 128-unit coordinate system as the SVG.
    const x=(px-u)*128/size+64,y=((py-v)/size+.894)*128;
    const {body,upper}=industrySpriteHit[key];
    if([body,upper].some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b))return i;
    continue;
   }
   if(Math.abs(px-u)<half*1.6&&Math.abs(py-v)<half*2.7&&window.hitFarmMesh(key,px-u,py-v,half,yaw))return i;
  }
 }
 const [x,y]=FarmCamera.inverse(px,py,ox,oy,axes).map(Math.round);
 return x>=0&&y>=0&&x<N&&y<N?y*N+x:-1;
}
const plotMenu=$('#plot-menu'), plotAction=$('#plot-menu-action'), plotRotate=$('#plot-menu-rotate'), plotRemove=$('#plot-menu-remove'), plotIdentity=$('#plot-menu-identity'), removeDialog=$('#remove-dialog');
const inspector=$('#plot-inspector');
const plotFlush=$('#plot-menu-flush'), flushDialog=$('#flush-dialog'), confirmFlush=$('#confirm-flush');
let flushTarget=null;
function flushReason(kind){
 return t(storageUsage(s,kind).used?'All stored goods are reserved for the Miller.':'No stored goods to flush.');
}
function renderFlushPlan(plan){
 flushTarget.plan=plan;
 $('#flush-items').replaceChildren(...plan.map(stockRow));
 confirmFlush.disabled=!plan.length;
}
plotFlush.onclick=()=>{
 const tile=s.tiles[sel], plan=storageFlushPlan(s,sel);
 if(!Object.hasOwn(storageLimits,tile.k))return;
 if(!plan.length){notifyFarm(flushReason(tile.k));return;}
 flushTarget={i:sel,tile,plan};
 $('#flush-copy').textContent=t('Discard the goods below from the town-wide {name} pool, not just this building. Goods in transit and stock committed to the Miller are kept.',{name:isForestryStorage(tile.k)&&hasLumberYard(s)?t('forestry'):buildingLabel(tile.k)})+(tile.k==='fuelstore'?t(' Gasoline is not affected.'):'');
 $('#flush-feedback').textContent='';
 renderFlushPlan(plan);
 flushDialog.showModal();
};
confirmFlush.onclick=()=>{
 const target=flushTarget;
 if(!target||target.i!==sel||s.tiles[sel]!==target.tile){
  $('#flush-feedback').textContent=t('The selection changed. Close this dialog and select the storage building again.');
  confirmFlush.disabled=true;
  return;
 }
 if(!flushStorage(s,target.i,target.plan)){
  const plan=storageFlushPlan(s,target.i);
  renderFlushPlan(plan);
  $('#flush-feedback').textContent=localReason(plan.length?'Stock changed. Review the updated quantities before confirming again.':flushReason(target.tile.k));
  return;
 }
 flushDialog.close();
 notifyFarm(t('Flushed available stock from {name}.',{name:buildingLabel(target.tile.k)}));
 persist();ui();draw();
};
flushDialog.addEventListener('close',()=>{
 flushTarget=null;
 if(!plotMenu.hidden&&!plotFlush.hidden)plotFlush.focus({preventScroll:true});
});
const finishSite=$('#plot-construction-finish'), cancelSite=$('#plot-construction-cancel'), constructionDialog=$('#construction-dialog');
let constructionTarget=null;
finishSite.onclick=()=>{
 const kind=siteTarget(s.tiles[sel]);
 if(!finishConstruction(s,sel))return;
 syncWorkerMotion();
 act(sel);(plotCraft.hidden?plotIdentity:plotCraft).focus({preventScroll:true});
 if(tutorialMode&&kind==='mill')clearFarmNotice();
 else notifyFarm(t('Opened: {building}',{building:buildingLabel(kind)}));
 persist();
};
cancelSite.onclick=()=>{
 if(constructionCancelBlock(s,sel))return;
 constructionTarget={i:sel,tile:s.tiles[sel]};
 $('#construction-copy').textContent=t('Refund: ${cash}. Delivered materials are not returned.',{cash:fmt(siteCost(s,s.tiles[sel]))});
 constructionDialog.showModal();
};
$('#confirm-construction-cancel').onclick=()=>{
 const target=constructionTarget;
 if(!target||target.i!==sel||s.tiles[sel]!==target.tile)return;
 const block=constructionCancelBlock(s,sel);
 if(block){$('#construction-copy').textContent=localReason(block);return;}
 if(!cancelConstruction(s,sel))return;
 syncWorkerMotion();
 constructionDialog.close();act(sel);plotAction.focus({preventScroll:true});
 notifyFarm(t('Construction canceled. Refunded ${cash}.',{cash:fmt(price.mill)}));
 persist();
};
constructionDialog.addEventListener('close',()=>{
 constructionTarget=null;
 if(!plotMenu.hidden&&!cancelSite.hidden)cancelSite.focus({preventScroll:true});
});
const plotCraft=$('#plot-menu-craft'), craftPanel=$('#plot-menu-recipes'), craftOptions=$('#plot-menu-recipe-options');
const millDetails=$('#plot-menu-mill-details'), craftHint=$('#plot-menu-recipe-hint');

const buildingCard=$('#building-status'), buildingPin=$('#building-status-pin');
let removalTarget=null, craftOpen=false;
function setCraftOpen(open){
 craftOpen=open;
 if(!open){

  $('#plot-menu-craft-announcement').textContent='';
  plotCraft.removeAttribute('aria-describedby');
 }
 craftPanel.hidden=!open;
 plotCraft.setAttribute('aria-expanded',String(open));
}
function closePlotMenu(restoreFocus=false){
 const active=document.activeElement;
 const inside=active===inspector||inspector.contains?.(active)||plotMenu.contains?.(active)||buildingCard.contains?.(active);
 plotMenu.hidden=true;
 setPlotPortrait('#plot-menu-portrait');
 setCraftOpen(false);
 updateBuildingCard();
 setInspectorOpen(false);
 if(restoreFocus||inside)cv.focus({preventScroll:true});
}
function act(i){
 if(i<0){closePlotMenu();return;}
 if(sel!==i)setCraftOpen(false);
 sel=i;
 plotMenu.hidden=false;ui();draw();
}
function toggleForestHarvest(){
 const marked=!s.tiles[sel]?.harvestMarked;
 if(!setForestHarvest(s,sel,marked))return;
 persist();ui();draw();
}
function syncPrimaryPlotAction(kind){
 const icon={grass:'shop',road:'upgrade',depot:'trade',forest:'harvest'}[kind];
 if(!icon){plotAction.hidden=true;return;}
 plotAction.hidden=false;
 const label=t(icon[0].toUpperCase()+icon.slice(1));
 if($('#plot-menu-action-label').textContent!==label)$('#plot-menu-action-label').textContent=label;
 if(plotAction.dataset.action!==icon){
  plotAction.dataset.action=icon;
  for(const name of ['shop','upgrade','trade','harvest']){
   const art=$('#plot-icon-'+name);
   if(name===icon)art.removeAttribute('hidden');else art.setAttribute('hidden','');
  }
  plotAction.onclick=kind==='forest'?toggleForestHarvest:kind==='depot'?()=>openTrade(plotAction):()=>openShop(kind==='road'?'Terrain':tutorialMode?'Farm':undefined,plotAction);
 }
 if(kind==='forest'){
  plotAction.removeAttribute('aria-haspopup');
  plotAction.setAttribute('aria-label',t('Prioritize Forest harvest'));
  plotAction.setAttribute('aria-pressed',String(!!s.tiles[sel].harvestMarked));
  plotAction.setAttribute('aria-disabled',String(!!s.tiles[sel].stump));
 }else{
  plotAction.removeAttribute('aria-label');
  plotAction.removeAttribute('aria-pressed');
  plotAction.removeAttribute('aria-disabled');
  plotAction.setAttribute('aria-haspopup','dialog');
 }
}
function primaryPlotControl(){return !finishSite.hidden?finishSite:!cancelSite.hidden?cancelSite:!plotAction.hidden?plotAction:!plotCraft.hidden?plotCraft:!plotFlush.hidden?plotFlush:!plotRotate.hidden?plotRotate:plotIdentity;}
const closeInspector=$('#close-inspector');
function setInspectorOpen(open){
 inspector.hidden=!open;
 if(open)syncPlotPortraits(s.tiles[sel].k);
 else setPlotPortrait('#portrait');
 draw();
 plotIdentity.setAttribute('aria-expanded',String(open));
}
function dismissInspector(){setInspectorOpen(false);plotIdentity.focus({preventScroll:true});}
plotIdentity.onclick=()=>{
 if(!inspector.hidden){dismissInspector();return;}
 setInspectorOpen(true);
 inspector.focus({preventScroll:true});
};
closeInspector.onclick=dismissInspector;
plotCraft.onclick=()=>{
 if(!craftOpen&&tutorialMode&&s.tiles[sel].k==='mill')clearFarmNotice();
 setCraftOpen(!craftOpen);syncPlotMenu(s.tiles[sel].k);syncGuideTarget();draw();
 if(craftOpen){
  const choice=Array.from(craftOptions.children).find(b=>!b.disabled&&b.getAttribute('aria-pressed')==='true');
  choice?.focus?.({preventScroll:true});
 }
};
plotRotate.onclick=()=>{
 const block=rotateBlock(s,sel);
 if(block){notifyFarm(localReason(block));return;}
 if(!rotateBuilding(s,sel))return;
 syncWorkerMotion();
 notifyFarm(t('Rotated: {name}.',{name:buildingLabel(s.tiles[sel].k)}));
 persist();ui();draw();
};
function removalName(tile){return tile.k==='grass'&&tile.stump?t('Stump'):buildingLabel(tile.k);}
plotRemove.onclick=()=>{
 const kind=s.tiles[sel].k, block=removalBlock(s,sel);
 if(block){notifyFarm(localReason(block));return;}
 removalTarget={i:sel,tile:s.tiles[sel]};
 const refund=plotRemovalRefund(removalTarget.tile);
 const aftermath=kind==='depot'?' Shipping will pause until you place a new Trade Depot from Shop → Trade.':kind==='mill'?' Any unfinished batch and ingredients already picked up by its Miller will be lost.':kind==='grass'?'':' Any unfinished work on this plot will be lost.';
 $('#remove-copy').textContent=t('{name} on plot {x}, {y} will be replaced by meadow. ',{name:removalName(removalTarget.tile),x:fmt(sel%N+1),y:fmt((sel/N|0)+1)})+(refund?t('Refund: ${cash}.',{cash:fmt(refund)}):t('No refund.'))+t(aftermath);
 removeDialog.showModal();
};
$('#confirm-remove').onclick=()=>{
 const target=removalTarget;
 if(!target||target.i!==sel||s.tiles[sel]!==target.tile){
  $('#remove-copy').textContent=t('The selection has changed. Close this dialog and select the plot again.');
  return;
 }
 if(!removeBuilding(s,target.i)){$('#remove-copy').textContent=removalBlock(s,target.i);return;}
 syncWorkerMotion();
 removeDialog.close();
 closePlotMenu(true);
 notifyFarm(t('Removed: {name}.',{name:removalName(target.tile)}));
 persist();ui();draw();
};
removeDialog.addEventListener('close',()=>{removalTarget=null;if(!plotMenu.hidden&&!plotRemove.hidden)plotRemove.focus();});
$('#plot-menu-close').onclick=()=>closePlotMenu(true);
function dismissPlotOnEscape(e){if(e.key==='Escape'&&!plotMenu.hidden){e.preventDefault();closePlotMenu(true);}}
plotMenu.onkeydown=inspector.onkeydown=buildingCard.onkeydown=e=>{
 if(e.key==='Escape'&&!inspector.hidden){e.preventDefault();dismissInspector();}
 else if(e.key==='Escape'&&craftOpen){e.preventDefault();setCraftOpen(false);plotCraft.focus({preventScroll:true});draw();}
 else dismissPlotOnEscape(e);
};
let gesture=null,pinch=null;
const touches=new Map();
function cancelMapGesture(){
 if(!gesture&&!touches.size)return;
 const ids=touches.size?[...touches.keys()]:[gesture.id];
 touches.clear();gesture=null;pinch=null;
 cv.classList.remove('dragging');
 for(const id of ids)if(cv.hasPointerCapture?.(id))cv.releasePointerCapture(id);
}
function beginGesture(id,x,y,orbit=false,suppressTap=false){
 gesture={id,x,y,panX:camera.x,panY:camera.y,yaw:camera.yaw,orbit,moved:false,suppressTap};
}
function pinchFrame(ids){
 const a=touches.get(ids[0]),b=touches.get(ids[1]);
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
}
function rebaseTouchGesture(){
 const ids=[...touches.keys()].slice(0,2);
 gesture=null;pinch=null;
 cv.classList.toggle('dragging',ids.length===2);
 if(ids.length===2){
  pinch={ids,...pinchFrame(ids)};
  hover=-1;repaint();
 }else if(ids.length===1){
  const {x,y}=touches.get(ids[0]);
  // The surviving finger can pan from here, but this contact is no longer a tap.
  beginGesture(ids[0],x,y,false,true);
 }
}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{
 if(document.hidden||pageSuspended||adHold||hostHold||startingPlatform||leavingFarm)return;
 const {pointerId:id,clientX:x,clientY:y}=e;
 if(e.pointerType==='touch'||e.pointerType==='mouse'){
  const touch=e.pointerType==='touch';
  if(touch!==touchMapHint){touchMapHint=touch;syncMapHint();}
 }
 if(e.pointerType==='touch'){
  if(e.button!==0||touches.has(id)||(!touches.size&&(gesture||!e.isPrimary)))return;
  touches.set(id,{x,y});
  if(touches.size===1)beginGesture(id,x,y,e.shiftKey);
  else if(touches.size===2)rebaseTouchGesture();
 }else{
  if(gesture||pinch||!e.isPrimary||![0,2].includes(e.button))return;
  beginGesture(id,x,y,e.shiftKey||e.button===2);
 }
 cv.focus({preventScroll:true});
 cv.setPointerCapture(id);
};
cv.onpointermove=e=>{
 const {pointerId:id,clientX:x,clientY:y}=e;
 if(touches.has(id))touches.set(id,{x,y});
 if(pinch){
  if(!pinch.ids.includes(id))return;
  const next=pinchFrame(pinch.ids);
  if(pinch.distance>=1&&next.distance>=1){
   setCameraZoom(camera.zoom*next.distance/pinch.distance,pinch,next);
  }
  Object.assign(pinch,next);
  return;
 }
 if(!gesture){if(e.pointerType==='touch')return;const i=locate(e,true);if(hover!==i){hover=i;repaint()}return}
 const g=gesture;if(g.id!==id)return;const dx=x-g.x,dy=y-g.y;
 if(!g.moved&&Math.hypot(dx,dy)<5)return;
 if(!g.moved&&buildingCard.hidden)closePlotMenu();
 g.moved=true;cv.classList.add('dragging');hover=-1;
 if(g.orbit)camera.yaw=g.yaw+dx*.009;else{camera.x=g.panX+dx;camera.y=g.panY+dy}repaint();
};
function endGesture(e){
 const wasTouch=touches.delete(e.pointerId);
 if(pinch){
  if(wasTouch&&pinch.ids.includes(e.pointerId))rebaseTouchGesture();
  return;
 }
 if(gesture?.id!==e.pointerId)return;
 const g=gesture;gesture=null;cv.classList.remove('dragging');
 if(e.type==='pointerup'&&!g.suppressTap&&!g.orbit&&!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)act(locate(e,true));
}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=endGesture;
cv.onpointerleave=()=>{hover=-1;repaint()};
cv.onblur=cancelMapGesture;
cv.onkeydown=e=>{
 if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 if(e.key==='Escape'&&!plotMenu.hidden){e.preventDefault();closePlotMenu();return;}
 const next=FarmCamera.stepPlot(sel,N,e.key);
 if(next!==null){e.preventDefault();if(next!==sel)act(next);return;}
 if(e.key==='Enter'||e.key===' '){
  e.preventDefault();
  if(!e.repeat){act(sel);primaryPlotControl().focus({preventScroll:true});}
 }
};
function button(n,fn){let b=document.createElement('button');b.dataset.label=n;b.textContent=t(n);b.onclick=fn;return b}
const tradeGoods=[
 'Feed','Eggs','Milk','Butter','Dough','Brine','Salt','Peppermint','Candy Canes','Sugarcane','Sugar','Silica',...Object.keys(mineRecipes),'Wine Bottle','Steel',
 'Blue Steel','Cabernet Grapes','Cabernet Sauvignon','Pinot Noir Grapes','Pinot Noir','Chardonnay','Chardonnay Grapes','Oak Wood','Oak Barrel','Lumber','Petroleum','Jet Fuel','Water Drum',
 'Crude Oil','Energy','Wheat','Wood','Flour','Pumpkin','Pumpkin Pie','Batter','Cake','Cotton','Cotton Yarn','Wool','Wool Yarn','Uniforms',...(orchardMode?[orchardProfile.good]:[])
];
const tradeFullLots=$('#trade-full-lots'), tradeSearch=$('#trade-search');
let tradeGood=null, lastTradeReturn=null;
const tradeReturnCopy=({cash,stars})=>t('Truck returned with ${cash} and {stars} stars.',{cash:fmt(cash),stars:fmt(stars)});
tradeFullLots.onchange=tradeSearch.oninput=()=>syncTrade();
const tradeText=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
const tradePicks=tradeGoods.map(good=>{
 const pick=button('',()=>{tradeGood=good;syncTrade();});
 const label=document.createElement('span'), quantity=document.createElement('span');
 pick.type='button';pick.className='trade-pick';pick.dataset.good=good;pick.hidden=true;
 label.className='trade-pick-name';label.textContent=goodLabel(good);
 quantity.className='trade-pick-count';
 pick.append(FarmInventory.drawIcon(document,good),label,quantity);
 $('#stocks').append(pick);
 return {good,pick,quantity,label};
});
const tradeRouteQuote=route=>t('{time} s round trip · {fuel} Gasoline',{time:fmt(route.seconds),fuel:fmt(route.fuel)});
const tradeCards=Object.entries(tradeRoutes).map(([id,route])=>{
 const card=document.createElement('article');
 const svgNS='http://www.w3.org/2000/svg';
 const icon=document.createElementNS(svgNS,'svg'), mark=document.createElementNS(svgNS,'path');
 icon.setAttribute('class','trade-route-icon');
 icon.setAttribute('viewBox','0 0 24 24');
 icon.setAttribute('aria-hidden','true');
 mark.setAttribute('d',id==='market'?'M4 10v10h16V10M2 9l3-5h14l3 5v2H2Zm7 11v-5h6v5':'M5 21h14M12 21v-7m0 0L6 8m6 6 6-6M6 12V8h4m4 0h4v4');
 icon.append(mark);
 card.dataset.route=id;
 const info=document.createElement('div'), label=document.createElement('h4'), quote=document.createElement('p');
 const payout=document.createElement('div'), cash=document.createElement('strong'), stars=document.createElement('small');
 const action=button('Sell',()=>{
  const good=tradeGood;
  if(!good||!dispatchShipment(s,good,id)){syncTrade();return;}
  $('#trade-notice').textContent=t('Sent {count} {good} to {route}.',{count:fmt(R.lot),good:goodLabel(good),route:t(route.name)});
  persist();ui();draw();
  $('#trade-body').scrollTop=0;
  $('#trade-trip').focus({preventScroll:true});
 });
 const reason=document.createElement('p');
 card.className='trade-route-card';
 info.className='trade-route-info';label.textContent=t(route.name);
 quote.textContent=tradeRouteQuote(route);
 const details=document.createElement('div');details.append(label,quote);info.append(icon,details);
 payout.className='trade-payout';payout.id='trade-payout-'+id;payout.append(cash,stars);
 action.type='button';action.id='trade-sell-'+id;action.className='trade-sell';
 reason.className='trade-route-reason';reason.id='trade-reason-'+id;reason.hidden=true;
 action.setAttribute('aria-describedby',payout.id+' '+reason.id);
 card.append(info,payout,action,reason);$('#trade-routes').append(card);
 return {id,route,action,cash,stars,reason,label,quote};
});
function syncTrade(){
 const active=shipmentStatus(s),fuel=tradeFuelStatus(s.gas);
 const hudFuel=fuel.state==='empty'?t('No fuel · 0 Gasoline'):fuel.state==='limited'?t('Low fuel · {count} Gasoline',{count:fmt(s.gas)}):'';
 const hudWarning=$('#inventory-fuel');
 if(hudWarning.textContent!==hudFuel)hudWarning.textContent=hudFuel;
 const tripCard=$('#trade-trip');
 const moveTripFocus=!active&&trade.open&&document.activeElement===tripCard;
 tripCard.hidden=!active;
 if(moveTripFocus)$('#trade-title').focus({preventScroll:true});
 const eta=active?t('{time} s',{time:fmt(active.remaining)})+(paused?t(' · Paused'):''):'';
 $('#dock-trip').textContent=active?t('Truck away · {eta}',{eta}):'';
 $('#dock-trip').hidden=!active;
 if(active){
  $('#trade-trip-copy').textContent=fmt(R.lot)+' '+goodLabel(active.good)+' · '+t(active.name)+' · '+eta;
  const [cash,stars]=shipmentQuote(s,active.good);
  const payout=t('On return: ${cash} · {stars} stars',{cash:fmt(cash),stars:fmt(stars)});
  const tripPayout=$('#trade-trip-payout');
  if(tripPayout.textContent!==payout)tripPayout.textContent=payout;
  const progress=$('#trade-progress');progress.max=active.seconds;progress.value=active.elapsed;
 }
 if(!trade.open)return;
 tradeText($('#trade-cash'),'$'+fmt(s.cash));
 tradeText($('#trade-gas'),fmt(s.gas));
 const depotMessage=edgeDepot(s)<0?(s.tiles.some(t=>t.k==='depot')?'Remove the inland Trade Depot, then place one on edge meadow in Shop → Trade.':'No Trade Depot. Select empty meadow at the map edge and open Shop → Trade to place one for free.'):'';
 tradeText($('#trade-depot-warning'),t(depotMessage));
 const fuelMessage=fuel.state==='empty'?(isTownProgression(s)?
  'No fuel. Use Shop → Industrial: build a Refinery beside a Paved Road. Choose Craft → Petroleum, then Gasoline. Crude Oil: Oil Pump. Energy: Wind Turbine. Water Drums: Water Facility. Keep Fuel Storage and a Warehouse.':
  'No fuel. Produce Gasoline at a Refinery before dispatching again.'):
  fuel.state==='limited'?t('Low fuel. You only have enough Gasoline for {routes}.',{routes:fuel.affordable.map(route=>t(route.name)).join(FarmI18n.language==='ru'?' или ':' or ')}):'';
 tradeText($('#trade-fuel'),t(fuelMessage));
 const fullLots=Boolean(tradeFullLots.checked), search=(tradeSearch.value??'').trim().toLowerCase();
 let hasStock=false, hasMatch=false, first=null, firstFull=null, keepSelection=false, lostPickFocus=false;
 for(const {good,pick,quantity} of tradePicks){
  const count=s.stock[good], inStock=count>0, matches=inStock&&FarmI18n.matches(search,good,goodLabel(good));
  const visible=matches&&(!fullLots||count>=R.lot);
  lostPickFocus||=!visible&&document.activeElement===pick;
  pick.hidden=!visible;
  hasStock||=inStock;hasMatch||=matches;
  if(!visible)continue;
  first??=good;
  if(count>=R.lot)firstFull??=good;
  keepSelection||=tradeGood===good;
  tradeText(quantity,fmt(count));
  const label=t('{good}, {count} in stock',{good:goodLabel(good),count:fmt(count)});
  if(pick.getAttribute('aria-label')!==label)pick.setAttribute('aria-label',label);
 }
 if(!keepSelection)tradeGood=firstFull??first;
 for(const {good,pick} of tradePicks){
  const selected=String(good===tradeGood);
  if(pick.getAttribute('aria-pressed')!==selected)pick.setAttribute('aria-pressed',selected);
 }
 if(lostPickFocus)(tradePicks.find(({good})=>good===tradeGood)?.pick??tradeSearch).focus?.();
 const empty=$('#trade-empty');
 empty.hidden=Boolean(tradeGood);$('#trade-board').hidden=!tradeGood;
 if(!tradeGood){
  for(const {action} of tradeCards)action.disabled=true;
  tradeText(empty,t(!hasStock?'No sellable goods in stock. Harvest or craft goods to fill a shipment.':
   !hasMatch?'No matching goods in stock. Try a different search.':
   'No full lots. Uncheck Full lots only to see stock below {count} units.',{count:fmt(R.lot)}));
  return;
 }
 const cargoName=$('#trade-cargo-name'), count=s.stock[tradeGood];
 if(cargoName.textContent!==goodLabel(tradeGood)){
  cargoName.textContent=goodLabel(tradeGood);
  $('#trade-cargo-icon').replaceChildren(FarmInventory.drawIcon(document,tradeGood));
 }
 const load=$('#trade-load');load.max=R.lot;load.value=Math.min(count,R.lot);
 tradeText($('#trade-load-copy'),t('{count} in stock',{count:fmt(count)})+' · '+(count<R.lot?t('Need {count} more',{count:fmt(R.lot-count)}):t('{count} per shipment',{count:fmt(R.lot)})));
 const [price,points]=shipmentQuote(s,tradeGood);
 for(const {id,route,action,cash,stars,reason} of tradeCards){
  const block=shipmentBlock(s,tradeGood,id);
  action.disabled=Boolean(block);
  const label=t('Sell {count} {good} to {route}',{count:fmt(R.lot),good:goodLabel(tradeGood),route:t(route.name)});
  if(action.getAttribute('aria-label')!==label)action.setAttribute('aria-label',label);
  tradeText(cash,'$'+fmt(price));tradeText(stars,t('{count} stars',{count:fmt(points)}));
  const routeBlock=block&&count>=R.lot&&!active&&!depotMessage&&fuel.state==='limited'?block:'';
  reason.hidden=!routeBlock;tradeText(reason,localReason(routeBlock));
 }
}
const shop=$('#shop'), trade=$('#trade'), tools=$('#tools'), categories=$('#shop-categories');
let shopOpener=null;
let shopGroup='Farm', shopCards=[];
function openTrade(opener=$('#open-trade'),cargo){
 if(shop.open){shop.close();opener=shopOpener;}
 opener?.focus?.({preventScroll:true});
 tradeSearch.value='';
 if(cargo)tradeGood=cargo;
 $('#trade-notice').textContent=!s.trip&&lastTradeReturn?tradeReturnCopy(lastTradeReturn):'';
 trade.showModal();
 ui();
 $('#trade-body').scrollTop=0;
}
function openShop(group,opener=$('#open-shop')){shopOpener=opener;opener.focus?.({preventScroll:true});if(group)shopGroup=group;renderShop();shop.showModal();syncShop();syncGuideTarget();}
$('#open-shop').onclick=()=>openShop();
$('#open-trade').onclick=()=>openTrade();
for(const group of FarmShop.categories){
 const tab=button(group,()=>{shopGroup=group;renderShop();syncShop();syncGuideTarget()});
 tab.dataset.category=group;categories.append(tab);
}
function renderShop(){
 tools.replaceChildren();shopCards=[];
 tools.parentElement.scrollTop=0;
 for(const tab of categories.children)tab.setAttribute('aria-pressed',String(tab.dataset.category===shopGroup));
 const keys=Object.keys(price).filter(k=>FarmShop.category(k)===shopGroup);
 const depotShortcut=s.tiles.some(t=>t.k==='depot');
 if(shopGroup==='Trade')keys.push('depot');
 if(shopGroup==='Farm'&&orchardMode)keys.push(orchardProfile.kind);
 const label=buildingLabel;
 for(const key of keys.sort((a,b)=>label(a).localeCompare(label(b),FarmI18n.language))){
  const card=document.createElement('article');card.className='shop-card';
  const image=document.createElement('img');image.alt='';image.src=spriteSource(key)||'assets/'+key+'.svg';
  const title=document.createElement('h3');title.textContent=label(key);
  const detail=document.createElement('p');detail.className='card-detail';
  detail.id='placement-'+key;
  const shortcut=key==='depot'&&depotShortcut;
  const cost=key===orchardProfile.kind?orchardPlacementCost(s):price[key];
  const action=button(key==='depot'?(shortcut?'Open Trade Depot':'Place depot · Free'):'$'+fmt(cost),e=>{
   if(shortcut){openTrade();return;}
   if(!startConstruction(s,sel,key)){syncShop();return;}
   void audio.cue(e?.isTrusted);
   syncWorkerMotion();
   const fromPlotMenu=shopOpener===plotAction;
   shop.close();
   if(s.tiles[sel].k===siteKind){
    act(sel);plotIdentity.focus({preventScroll:true});
    notifyFarm(t('Site placed: {building}',{building:buildingLabel(key)}));
   }else{
    closePlotMenu(fromPlotMenu);notifyFarm(t('Built: {building}',{building:buildingLabel(key)}));ui();draw();
   }
   persist();
  });
  action.className='purchase';
  action.setAttribute('aria-describedby',detail.id);
  if(key!=='depot')action.setAttribute('aria-label',t(tutorialMode&&key==='mill'?'Start construction: {building} for ${cost}':'Build {building} for ${cost}',{building:buildingLabel(key),cost:fmt(cost)}));
  if(key!=='depot'){
   const coin=document.createElement('span');coin.className='coin';coin.setAttribute('aria-hidden','true');coin.textContent='$';
   const amount=document.createElement('span');amount.textContent=fmt(cost);action.replaceChildren(coin,amount);
  }
  card.append(title,image,detail,action);tools.append(card);shopCards.push({key,detail,action,shortcut,card});
 }
}
function syncShopProgression(){
 if(typeof townProgressionStatus!=='function')return;
 const progress=$('#shop-progression');
 if(!progress)return;
 const status=townProgressionStatus(s);
 progress.hidden=!status;
 if(!status)return;
 const level=$('#shop-town-level'), objective=$('#shop-town-objective'), label=t('Town Level {level}',{level:fmt(status.level)});
 if(level.textContent!==label)level.textContent=label;
 if(objective.textContent!==t(status.objective))objective.textContent=t(status.objective);
}
function syncShop(){
 if(!shop.open)return;
 syncShopProgression();
 const terrain=s.tiles[sel].k;
 const hint=t(terrain==='grass'?'':terrain==='road'?' · Open Terrain to upgrade this road.':' · Select an empty plot to build.');
 const balance='$'+fmt(s.cash);
 if($('#shop-balance').textContent!==balance)$('#shop-balance').textContent=balance;
 const text=t('Plot {x}, {y} · {terrain}',{x:fmt(sel%N+1),y:fmt((sel/N|0)+1),terrain:buildingLabel(terrain)})+hint;
 if($('#shop-plot').textContent!==text)$('#shop-plot').textContent=text;
 for(const {key,detail,action,shortcut} of shopCards){
  const blocked=shortcut?null:localReason(buildBlock(s,sel,key));
  const fieldCopy=FarmShop.cardCopy(key,{language:FarmI18n.language,depotExists:shortcut});
  const orchard=key===orchardProfile.kind;
  const cost=orchard?orchardPlacementCost(s):null;
  if(orchard){
   const amount=action.children[1];
   if(amount.textContent!==fmt(cost))amount.textContent=fmt(cost);
   const label=t('Build {building} for ${cost}',{building:buildingLabel(key),cost:fmt(cost)});
   if(action.getAttribute('aria-label')!==label)action.setAttribute('aria-label',label);
  }
  const text=orchard?[
   blocked,
   t('One shipment per farm: {count} fruit for ${cash} in-game cash.',{count:fmt(R.lot),cash:fmt(orchardProfile.payout[0])}),
   s.orchardCharter==='eligible'?t('Charter: ${cost} · Required reserve: ${reserve} · Cash after purchase: ${cash}',{cost:fmt(cost),reserve:fmt(orchardProfile.reserve),cash:fmt(s.cash-cost)}):null,
  ].filter(Boolean).join(' '):fieldCopy?(blocked??fieldCopy):
   key==='saltfield'?(blocked?blocked+' ':'')+t('Produces Brine in {time} s. Farmers need room in a reachable Silo. No water required.',{time:fmt(cropData(key)[1])}):key==='cakery'?
   t('Makes Pumpkin Pie, Batter or Cake.')+(blocked?' '+blocked:t(' Choose a recipe with Craft.')):
   key==='chocolate'?
   t('Makes Chocolate Bars, Fancy Cake or Decorative Cake for the Storehouse.')+(blocked?' '+blocked:t(' Choose a recipe with Craft.')):
   key==='candyshop'?
   t('Makes Candy Canes or Chocolate Covered Strawberries.')+(blocked?' '+blocked:t(' Choose a recipe with Craft.')):
   key==='ironmine'?t('Extracts Iron, Chromium or Limestone.')+(blocked?' '+blocked:t(' Choose a recipe with Craft.')):
   key==='shallowmine'?(blocked??t('Needs an adjacent paved road.'))+t(' No mountain needed. Cheaper than Iron Mine, but batches take twice as long.'):
   key==='nuclearpower'?(blocked?blocked+' ':'')+t('Supplies 2 Energy per batch across a shared edge, or 1 at distance 2.'):
   key==='waterpump'?(blocked??t('Build next to a Pond and a dirt or paved road.'))+t(' Waters nearby Wheat, Cocoa and Strawberries, including diagonals.'):
   key==='windpump'?(blocked?blocked+' ':'')+t('Farmers collect one bucket per trip for Wheat, Cocoa and Strawberries. No road needed.'):
   blocked||(key==='mill'?windMillShopHint():
   key==='bakery'?t('Active production · Makes Butter, Dough or Baguette.'):
   Object.hasOwn(laterCrops,key)?t('Needs {count} water. Farmers harvest {good} and deliver to the Silo.',{count:fmt(irrigatedCrops[key]),good:goodLabel(cropData(key)[0])}):
   Object.hasOwn(storageLimits,key)?t('Adds {count} storage slots.',{count:fmt(storageLimits[key])}):t('Ready to build'));
  const plan=shortcut?null:constructionPlan(key);
  const requirement=plan?(plan.wood?t('Build: {wood} Wood · {time}s',{wood:fmt(plan.wood),time:fmt(plan.ticks)}):t('Build: no materials · {time}s',{time:fmt(plan.ticks)})):'';
  const drum=key==='waterfacility'?t('Each Water Drum: 1 Wood · 60s'):'';
  const copy=[text,requirement,drum].filter(Boolean).join(' · ');
  if(detail.textContent!==copy)detail.textContent=copy;
  action.disabled=Boolean(blocked);
  action.closest('.shop-card').classList.toggle('unavailable',Boolean(blocked));
 }
}
function storageStatus(kind){
 const {used,capacity}=storageUsage(s,kind);
 const summary=t('{used} / {capacity} stored town-wide',{used:fmt(used),capacity:fmt(capacity)});
 const block=storageBlock(s,kind);
 if(used>capacity)return summary+t(' · Over capacity');
 if(used===capacity)return summary+t(' · Full');
 return summary+(block?t(' · Space reserved'):'');
}
function truckGasolineStock(){return t('Truck fuel: {count} Gasoline (separate)',{count:fmt(s.gas)});}
function syncStorageStock(kind){
 const panel=$('#inspector-storage'), detail=$('#industrial-stock');
 const storage=Object.hasOwn(storageLimits,kind);
 panel.hidden=!storage;
 if(storage){
  const list=$('#inspector-stock-items'), stock=storageContents(s,kind);
  syncStockRows(list,stock);
  list.hidden=!stock.length;
  $('#inspector-stock-empty').hidden=!!stock.length;
 }
 detail.hidden=kind!=='steelmill'&&kind!=='fuelstore';
 if(detail.hidden)return;
 const text=kind==='steelmill'?'Warehouse · '+storageStatus('warehouse'):truckGasolineStock();
 if(detail.textContent!==text)detail.textContent=text;
}
function awaitingStorage(ready,kind){
 if(productionStatus(s,sel)?.phase==='pickup')return ready+' Waiting for a worker to collect it.';
 const block=storageBlock(s,kind);
 return ready+(block?' '+block:'');
}
function harvestStatus(ready){
 // The farmer's own reservation is a temporary delivery, not a full silo.
 const block=storageBlock(s,'silo',{reserveHarvest:false});
 return ready+(block?' '+block:'');
}
function industrialProductionStatus(tile){
 const {output,inputs,ticks}=storeBatches[tile.k];
 if(tile.p>=ticks)return awaitingStorage(output+' is ready.','warehouse');
 const verb=industrialProductionVerbs[tile.k];
 if(tile.p||!Object.keys(inputs).length)return verb+': '+fmt(tile.p)+' of '+fmt(ticks)+' seconds.';
 return 'Each batch needs '+Object.entries(inputs).map(([name,n])=>fmt(n)+' '+name).join(' and ')+' from town stock.';
}
const refineryControls=$('#refinery-recipes');
for(const mode of refineryModes)refineryControls.append(button(mode,()=>{
 if(setRefineryMode(s,sel,mode)){persist();ui();draw();}
}));
function updateRefineryControls(tile){
 refineryControls.hidden=tile.k!=='refinery';
 if(refineryControls.hidden)return;
 for(const control of refineryControls.querySelectorAll('button')){
  control.disabled=tile.p>0;
  control.setAttribute('aria-pressed',String((tile.product??refineryRecipe(tile))===control.dataset.label));
 }
}
function refineryRecipeSummary({materials,ticks}){
 const inputs=materials.map(({name,required})=>fmt(required)+' '+(name==='Water Drum'&&required>1?'Water Drums':name));
 return inputs.join(' + ')+' · '+fmt(ticks)+' s';
}
function refineryStatus(tile){
 const batch=productionStatus(s,sel),{output,phase,block,elapsed,ticks,materials}=batch;
 const jetFuel=output==='Jet Fuel';
 const recipe=jetFuel?' Per batch: '+refineryRecipeSummary(batch)+'. Jet Fuel goes to Fuel Storage as cargo, not truck fuel.':'';
 if(phase==='storage')return (elapsed>=ticks?output+' is ready. '+(block??'Waiting for delivery.'):
  output+' batch not started. '+(block??'Waiting for space in Fuel Storage.'))+recipe;
 if(phase==='working')return 'Making '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.'+recipe;
 const supply={'Crude Oil':'Oil Pump',Petroleum:'Refinery set to Petroleum',Energy:'Wind Turbine','Water Drum':'Water Facility'};
 const missing=materials.filter(({count,required})=>count<required).map(({name})=>name+' ('+supply[name]+')');
 const mode=t('Recipe: {good}.',{good:goodLabel(refineryRecipe(tile))});
 const readiness=missing.length?'Missing: '+missing.join(', ')+'.':'Ready to make '+output+'.';
 return readiness+(jetFuel?recipe:' '+mode);
}
for(const product of ['Flour','Sugar','Salt'])$('#windmill-recipes').append(button(product,()=>{if(setWindMillRecipe(s,sel,product)){persist();ui();draw()}}));
function updateWindMillControls(tile){
 const group=$('#windmill-recipes');group.hidden=tile.k!=='mill';
 if(group.hidden)return;
 for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String((tile.nextRecipe??tile.recipe)===b.dataset.label));
}
function windMillShopHint(){
 const {multiplier}=windMillPlacement(s,sel);
 const ticks=R.stations['Wind Mill'].Flour*multiplier;
 const wind=t(multiplier>1?'Nearby mill slows Flour to {time} s per batch.':'Clear wind · Flour takes {time} s per batch.',{time:fmt(ticks)});
 return tutorialMode?t('Builder delivers {count} Wood. ',{count:fmt(firstBuild.wood)})+wind:wind;
}
function windMillStatus(tile){
 const {multiplier,blockers}=windMillPlacement(s,sel);
 const timing=windMillTiming(s,sel);
 const status=windMillBatchStatus(tile,timing);
 const next=tile.p>0&&multiplier!==timing.multiplier?' Next batch at this placement: '+fmt(timing.baseTicks*multiplier)+' seconds.':'';
 if(!blockers.length)return status+next;
 const {plot}=blockers[0],coords=fmt(plot%N+1)+', '+fmt((plot/N|0)+1);
 const others=blockers.length-1;
 return 'Nearby mill at plot '+coords+(others?' (+'+fmt(others)+' nearby)':'')+'. '+status+next;
}
function windMillBatchStatus(tile,{ticks,multiplier}){
 const product=tile.recipe||'Flour';
 const status=productionStatus(s,sel);
 if(tutorialMode||status.phase==='mill-supply'){
  const counts=status.phase==='mill-supply'?' · '+deliveredMaterials(status,', '):'';
  return millingPhaseText(status)+counts+(multiplier===1?'':' · Wind blocked: '+multiplier+'× duration');
 }
 if(product!=='Flour'&&tile.p>=ticks)return awaitingStorage(product+' is ready.','store');
 const batch=tile.p?t('Milling {good}: {elapsed} of {total} seconds.',{good:goodLabel(product),elapsed:fmt(tile.p),total:fmt(ticks)}):
  product==='Salt'?'Next batch: 3 Brine for 1 Salt. Brine in stock: '+fmt(s.stock.Brine)+'.':
  product==='Sugar'?'Next batch: 3 Sugarcane for 1 Sugar. Sugarcane in stock: '+fmt(s.stock.Sugarcane)+'.':t('Each batch takes 5 wheat and 3 wood.');
 const detail=status.phase==='idle'&&status.block?localReason(status.block)+' '+batch:batch;
 if(multiplier===1)return detail;
 return detail+' Wind blocked · '+multiplier+'× batch duration'+(tile.p?' (set at start).':' ('+fmt(ticks)+' seconds).');
}
function updateMillControls(tile){
 const group=$('#mill-recipes');group.hidden=tile.k!=='lumbermill';
 if(group.hidden)return;
 for(const b of group.querySelectorAll('button')){b.disabled=tile.p>0;b.setAttribute('aria-pressed',String((tile.recipe||'Lumber')===b.dataset.label));}
}
for(const product of ['Lumber','Oak Barrel'])$('#mill-recipes').append(button(product,()=>{if(setMillRecipe(s,sel,product)){persist();ui();draw()}}));
function lumberStatus(tile){
 const product=tile.recipe||'Lumber',duration=R.stations['Lumber Mill'][product],wood=product==='Lumber'?'Wood':'Oak Wood';
 if(tile.p>=duration){
  const status=productionStatus(s,sel);
  return status.block?product+' is ready. '+status.block:awaitingStorage(product+' is ready.',lumberOutputStorage(s,product));
 }
 if(tile.p)return 'Making '+product+': '+fmt(tile.p)+' of '+fmt(duration)+' seconds. Recipe changes are available between batches.';
 return 'Next batch: 2 '+wood+' for 1 '+product+'. '+wood+' in stock: '+fmt(s.stock[wood])+'.';
}
const wineGrapes={'Chardonnay':'Chardonnay Grapes','Cabernet Sauvignon':'Cabernet Grapes','Pinot Noir':'Pinot Noir Grapes'};
for(const wine of Object.keys(wineGrapes))$('#winery-recipes').append(button(wine,()=>{if(setWineryRecipe(s,sel,wine)){persist();ui();draw()}}));
function updateWineryControls(tile){
 const group=$('#winery-recipes');group.hidden=tile.k!=='winery';
 if(!group.hidden)for(const b of group.querySelectorAll('button')){b.disabled=tile.p>0;b.setAttribute('aria-pressed',String((tile.recipe||'Chardonnay')===b.dataset.label));}
}
function wineryStatus(tile){
 const product=tile.recipe||'Chardonnay',duration=R.stations.Winery[product],grapes=wineGrapes[product];
 if(tile.p>=duration)return awaitingStorage(product+' is ready.','store');
 if(tile.p)return 'Making '+product+': '+fmt(tile.p)+' of '+fmt(duration)+' seconds.';
 return 'Next batch: 1 unit of '+grapes+' and 1 Oak Barrel. Available: '+fmt(s.stock[grapes])+' grapes, '+fmt(s.stock['Oak Barrel'])+' barrels.';
}
function glassChainStatus(tile){
 const batch=storeBatches[tile.k];
 if(tile.p>=batch.ticks)return awaitingStorage(batch.output+' is ready.','warehouse');
 if(tile.k==='glassfactory'&&!tile.p)return 'Next bottle: 1 Silica and 1 Energy. In stock: '+fmt(s.stock.Silica)+' Silica, '+fmt(s.stock.Energy)+' Energy.';
 return (tile.k==='sandmine'?'Extracting Silica':'Making a Wine Bottle')+': '+fmt(tile.p)+' of '+fmt(batch.ticks)+' seconds.';
}
function poultryStatus(tile){
 const batch=storeBatches[tile.k],isMill=tile.k==='feedmill';
 if(tile.p>=batch.ticks)return awaitingStorage(isMill?'Feed is ready.':'Eggs are ready.',batch.storage);
 if(tile.p)return (isMill?'Grinding feed: ':'Producing eggs: ')+fmt(tile.p)+' of '+fmt(batch.ticks)+' seconds.';
 return isMill?'Next batch needs 1 Wheat. Wheat in stock: '+fmt(s.stock.Wheat)+'.':'The hens need 1 Feed per batch. Feed in stock: '+fmt(s.stock.Feed)+'.';
}
function oilStatus(tile){
 const duration=R.stations['Oil Pump']['Crude Oil'];
 if(tile.p>=duration)return awaitingStorage('Crude Oil is ready.','fuelstore');
 return 'Pumping Crude Oil: '+fmt(tile.p)+' of '+fmt(duration)+' seconds.';
}
function turbineStatus(tile){
 const duration=R.stations['Wind Turbine'].Energy;
 if(tile.p>=duration)return awaitingStorage('Energy is ready.','warehouse');
 return 'Generating Energy: '+fmt(tile.p)+' of '+fmt(duration)+' seconds.';
}
const bakeryControls=$('#bakery-recipes');
for(const output of Object.keys(bakeryRecipes))bakeryControls.append(button(output,()=>{
 if(setBakeryRecipe(s,sel,output)){persist();ui();draw();}
}));
function updateBakeryControls(tile){
 bakeryControls.hidden=tile.k!=='bakery';
 if(bakeryControls.hidden)return;
 for(const control of bakeryControls.querySelectorAll('button')){
  control.disabled=tile.p>0;
  control.setAttribute('aria-pressed',String((tile.recipe??'Butter')===control.dataset.label));
 }
}
function missingBatchMaterials(materials){
 const missing=materials.filter(({count,required})=>count<required)
  .map(({name,count,required})=>fmt(required-count)+' '+name);
 return missing.length?'Missing: '+missing.join(', ')+'.':'';
}
function bakeryStatus(){
 const {output,phase,block,elapsed,ticks,materials}=productionStatus(s,sel);
 if(phase==='working')return 'Making '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 if(phase==='storage')return (elapsed?output+' is ready.':'Cannot start '+output+'.')+' '+(block??'Waiting for Storehouse space.');
 const inputs=materials.map(({name,required})=>fmt(required)+' '+name).join(' + ');
 return [missingBatchMaterials(materials),block,'Next batch: '+inputs+' for 1 '+output+'.'].filter(Boolean).join(' ');
}
const cakeryControls=$('#cakery-recipes'), cakeryMaterials=$('#cakery-materials');
const cakeryLock=$('#cakery-recipe-hint');
const cakeryButtons=Object.keys(cakeryRecipes).map(output=>button(output,()=>{
 if((s.tiles[sel].recipe??'Pumpkin Pie')===output||!setCakeryRecipe(s,sel,output))return;
 if(craftOpen)$('#plot-menu-craft-announcement').textContent=t('Recipe selected: {good}.',{good:goodLabel(output)});
 persist();ui();draw();
}));
cakeryControls.append(...cakeryButtons);
function cakeryLockText(output){return output+' recipe locked until delivery.';}
function updateCakeryControls(tile){
 const selected=tile.k==='cakery';
 cakeryControls.hidden=cakeryMaterials.hidden=!selected;
 if(!selected)return;
 const {output,elapsed,materials}=productionStatus(s,sel);
 const locked=elapsed>0;
 for(const control of cakeryButtons){
  if(locked&&document.activeElement===control)inspector.focus({preventScroll:true});
  control.disabled=locked;
  control.setAttribute('aria-pressed',String(output===control.dataset.label));
 }
 cakeryLock.hidden=!locked;
 $('#cakery-lock-copy').textContent=locked?cakeryLockText(output):'';
 $('#cakery-material-copy').textContent=(locked?'Materials committed: ':'Materials available / needed: ')+
  materials.map(({name,count,required})=>name+' '+fmt(count)+' / '+fmt(required)).join(' · ');
}
function cakeryStatus(){
 const {output,phase,block,elapsed,ticks,materials}=productionStatus(s,sel);
 if(phase==='working')return 'Making '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 if(phase==='storage')return (elapsed?output+' is ready.':'Cannot start '+output+'.')+' '+(block??'Waiting for Storehouse space.');
 const readiness=missingBatchMaterials(materials)||'Ready to start.';
 return output+' · '+fmt(ticks)+' s per batch. '+readiness;
}
function sheepStatus(tile){
 const {ticks}=storeBatches.sheeppen;
 if(tile.p>=ticks)return awaitingStorage('Wool is ready.','store');
 if(tile.p)return 'Growing Wool: '+fmt(tile.p)+' of '+fmt(ticks)+' seconds.';
 return 'Each batch needs 1 Feed from the Silo. Feed in stock: '+fmt(s.stock.Feed)+'.';
}
function milkStatus(){
 const {output,phase,elapsed,ticks,materials,block}=productionStatus(s,sel);
 if(phase==='pickup')return 'Milk is ready. Waiting for a Rancher to collect it.';
 if(phase==='storage')return 'Milk is ready. '+(block??'Waiting for Storehouse space.');
 if(phase==='working')return 'Collecting '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 return 'Next batch needs '+fmt(materials[0].required)+' Feed from the Silo. Feed in stock: '+fmt(s.stock.Feed)+'.';
}
const fabricControls=$('#fabric-recipes');
for(const output of Object.keys(fabricRecipes))fabricControls.append(button(output,()=>{
 if(setFabricRecipe(s,sel,output)){persist();ui();draw();}
}));
function updateFabricControls(tile){
 fabricControls.hidden=tile.k!=='fabric';
 if(fabricControls.hidden)return;
 for(const control of fabricControls.querySelectorAll('button')){
  control.disabled=tile.p>0;
  control.setAttribute('aria-pressed',String((tile.recipe??defaultFabricRecipe)===control.dataset.label));
 }
}
function fabricStatus(tile){
 const {output,inputs,ticks}=productionBatch(s,tile);
 if(tile.p>=ticks)return awaitingStorage(output+' is ready.','store');
 if(tile.p)return 'Making '+output+': '+fmt(tile.p)+' of '+fmt(ticks)+' seconds.';
 return 'Next batch: '+Object.entries(inputs).map(([name,n])=>fmt(n)+' '+name).join(' + ')+' for 1 '+output+'.';
}
const mineControls=$('#mine-recipes'), mineLegend=$('#mine-recipe-legend'), mineLock=$('#mine-recipe-hint');
const mineButtons=Object.keys(mineRecipes).map(output=>button(output,()=>{
 if((s.tiles[sel].recipe??defaultMineRecipe)===output||!setMineRecipe(s,sel,output))return;
 if(craftOpen)$('#plot-menu-craft-announcement').textContent=t('Recipe selected: {good}.',{good:goodLabel(output)});
 persist();ui();draw();
}));
mineControls.append(...mineButtons);
function mineLockText({output,phase}){
 return output+' recipe locked until '+(phase==='pickup'?'pickup.':'the batch clears the mine.');
}
function updateMineControls(tile){
 mineControls.hidden=!isMine(tile.k);
 if(mineControls.hidden)return;
 mineLegend.textContent=names[tile.k][0]+' recipe';
 const locked=tile.p>0, output=tile.recipe??defaultMineRecipe;
 for(const control of mineButtons){
  if(locked&&document.activeElement===control)inspector.focus({preventScroll:true});
  control.disabled=locked;
  control.setAttribute('aria-pressed',String(output===control.dataset.label));
 }
 mineLock.hidden=!locked;
 $('#mine-lock-copy').textContent=locked?mineLockText(productionStatus(s,sel)):'';
}
function mineBatchInputs({materials}){
 return materials.map(({name,required})=>fmt(required)+' '+name).join(' + ');
}
function mineStatus(){
 const status=productionStatus(s,sel);
 const {output,phase,block,elapsed,ticks,materials}=status;
 if(phase==='working')return 'Extracting '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 if(phase==='pickup')return output+' is ready. Waiting for an Industrial Worker to collect it.';
 const batch='Next batch: 1 '+output+' · '+fmt(ticks)+' s · '+mineBatchInputs(status)+'.';
 if(phase==='storage')return elapsed>0?output+' is ready. '+(block??'Waiting for delivery to the Warehouse.'):
  'Cannot start '+output+'. '+(block??'Waiting for Warehouse space.')+' '+batch;
 return (phase==='idle'?missingBatchMaterials(materials)+' ':'Ready to extract. ')+batch;
}
const steelControls=$('#steel-recipes'), steelCourier=$('#steel-courier');
for(const output of Object.keys(steelRecipes))steelControls.append(button(output,()=>{
 if(setSteelRecipe(s,sel,output)){persist();ui();draw();}
}));
function updateSteelControls(tile){
 steelControls.hidden=tile.k!=='steelmill';
 steelCourier.hidden=steelControls.hidden||!Object.hasOwn(steelRecipes,s.industrial?.load);
 if(!steelCourier.hidden)steelCourier.textContent='Town delivery · '+deliveryWorkerStatus(s,'industrial');
 if(steelControls.hidden)return;
 for(const control of steelControls.querySelectorAll('button')){
  control.disabled=tile.p>0;
  control.setAttribute('aria-pressed',String((tile.recipe??defaultSteelRecipe)===control.dataset.label));
 }
}
function steelStatus(){
 const {output,phase,block,materials,elapsed,ticks}=productionStatus(s,sel);
 if(phase==='pickup')return output+' is ready. Waiting for an Industrial Worker to collect it.';
 if(phase==='working')return 'Making '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 if(phase==='storage')return (elapsed?output+' is ready.':'Cannot start '+output+'.')+' '+(block??'Waiting for Warehouse space.');
 const inputs=materials.map(({name,required})=>fmt(required)+' '+name).join(' + ');
 return (phase==='idle'?'Waiting for materials. ':'')+'Next batch: '+inputs+' for 1 '+output+'.';
}
function saltGrowthText({phase,elapsed,ticks,regrowing,block}){
 const reason=block==='Silo is full.'?'Silo full. Sell or flush stock, or build another Silo.':block;
 const status=phase==='harvest'?'Brine ready · '+(reason??'Awaiting Farmer pickup.'):
  (regrowing?'Preparing next harvest':'Evaporating brine')+' · '+fmt(ticks-elapsed)+' s remaining';
 return phase==='growing'&&reason?status+' · '+reason:status;
}
function orchardStatus(tile){
 if(s.orchardCharter==='fulfilled')return t('Charter fulfilled. This orchard no longer grows fruit.');
 if(s.trip?.good===orchardProfile.good)return t('Orchard shipment in transit. No more fruit will grow.');
 if(!orchardGrowing(s))return t('Charter quota reached. Ship the fruit from the Trade Depot.');
 if(tile.ready)return t('Pomegranate ready. A Farmer needs a reachable Silo with space.');
 return t('Pomegranate ripening: {elapsed} / {total} s.',{elapsed:fmt(tile.p),total:fmt(orchardProfile.ticks)});
}
function fieldStatus(tile){
 const [good,duration]=R.fields[names[tile.k][0]];
 return tile.ready?harvestStatus(good+' is ready to harvest.'):'Growing '+good.toLowerCase()+': '+fmt(tile.p)+' of '+fmt(duration)+' seconds.';
}
function forestHarvestStatus(tile,i){
 if(tile.k==='grass')return 'Old stump · You can build here.';
 if(tile.stump)return 'Cut · Ready again in '+fmt(woodGrowthTime(tile.k)-tile.p)+' s.';
 return (tile.harvestMarked?'Marked for harvest. ':'Harvested automatically. ')+(woodHarvestBlock(s,i)??'Yields one Wood per trip.');
}
function woodFieldStatus(tile,i){
 const [good,duration]=R.fields[names[tile.k][0]];
 if(!tile.ready)return (tile.lastHarvest===undefined?'Growing ':'Regrowing ')+good.toLowerCase()+' · '+fmt(tile.p)+' / '+fmt(duration)+' s';
 const block=woodHarvestBlock(s,i);
 return good+' ready · '+(block?.startsWith('No path')?'No route to haul it.':block||'Awaiting pickup.');
}
const homeRoles={house:'farmer',lumberjack:'woodcutter',logger:'logger',workerhouse:'industrial',rancherhouse:'rancher',builderhouse:'builder'};
function homeWorkerStatus(kind){
 const key=homeRoles[kind];
 if(key==='builder'&&!tutorialMode)return 'Static model · This building does not add a worker yet.';
 if(key==='industrial'||key==='rancher')return deliveryWorkerStatus(s,key,sel);
 if(key==='woodcutter'||key==='logger')return forestryWorkerStatus(s,key,sel);
 if(key==='farmer')return farmerWorkerStatus(s,sel);
 const doorNote=!doorAccess(s,[sel],roleWalkable(key)).length?'Door blocked · Clear the entrance or rotate the building. ':'';
 return doorNote+builderStatus(s,sel);
}
const inlineRecipeGroups={candyshop:'#candy-recipes',chocolate:'#chocolate-recipes',mill:'#windmill-recipes',lumbermill:'#mill-recipes',winery:'#winery-recipes',bakery:'#bakery-recipes',cakery:'#cakery-recipes',fabric:'#fabric-recipes',steelmill:'#steel-recipes',refinery:'#refinery-recipes'};
let inlineRecipeKind=null;
const plotCharacterArt=new Map([
 ['depot','driver'],['house','worker'],['builderhouse','builder'],
 ['workerhouse','industrial'],['rancherhouse','rancher'],['lumberjack','lumberjack'],['logger','logger'],['mill','miller'],['winery','winemaker'],
]);
function setPlotPortrait(selector,src){
 const image=$(selector);
 image.hidden=!src;
 if(src){if(image.getAttribute('src')!==src)image.setAttribute('src',src);}
 else if(image.getAttribute('src')!==null)image.removeAttribute('src');
}
function syncPlotPortraits(kind){
 const character=plotCharacterArt.get(kind);
 const art=character?'assets/'+character+'-avatar.svg':(kind==='rocks'||kind==='pond')?terrainPortraitSource(kind):
  spriteSource(kind===siteKind?siteTarget(s.tiles[sel]):kind==='wheat'?wheatMeshKey(s,sel):kind);
 if(!inspector.hidden)setPlotPortrait('#portrait',art);
 setPlotPortrait('#plot-menu-portrait',art);
 if(art)$('#plot-menu-land').setAttribute('hidden','');else $('#plot-menu-land').removeAttribute('hidden');
}
function syncPlotMenu(kind){
 if(plotMenu.hidden)return;
 syncPrimaryPlotAction(kind);
 const name=kind===siteKind?t('{building} site',{building:buildingLabel(siteTarget(s.tiles[sel]))}):buildingLabel(kind), heading=$('#plot-menu-name');
 const storage=Object.hasOwn(storageLimits,kind);
 plotFlush.hidden=!storage;
 if(storage){
  const reason=storageFlushPlan(s,sel).length?'':flushReason(kind);
  plotFlush.setAttribute('aria-disabled',String(Boolean(reason)));
  plotFlush.setAttribute('aria-label',t('Flush {name} shared stock',{name})+(reason?t(', unavailable: {reason}',{reason}):''));
  plotFlush.title=reason;
 }
 const site=kind===siteKind;
 finishSite.hidden=!site||s.tiles[sel].p!==constructionPlan(siteTarget(s.tiles[sel])).ticks;
 if(!finishSite.hidden)finishSite.setAttribute('aria-label',t('Open {building}',{building:buildingLabel(siteTarget(s.tiles[sel]))}));
 cancelSite.hidden=!site;
 const cancelBlock=site?constructionCancelBlock(s,sel):null;
 cancelSite.disabled=!!cancelBlock;
 cancelSite.title=cancelBlock??'';
 if(heading.textContent!==name){heading.textContent=name;plotIdentity.setAttribute('aria-label',t('Details for {name}',{name}));}
 syncPlotPortraits(kind);
 plotRotate.hidden=!rotatableBuildings.has(kind);
 const rotateReason=plotRotate.hidden?null:localReason(rotateBlock(s,sel));
 plotRotate.setAttribute('aria-disabled',String(!!rotateReason));
 plotRotate.setAttribute('aria-label',t('Rotate {name}',{name})+(rotateReason?t(', unavailable: {reason}',{reason:rotateReason}):''));
 plotRotate.title=rotateReason??'';
 const refund=plotRemovalRefund(s.tiles[sel]);
 plotRemove.hidden=refund===null||site; // Sites have their own cancellation and full refund.
 const block=plotRemove.hidden?null:localReason(removalBlock(s,sel));
 plotRemove.setAttribute('aria-label',t('Remove {name}',{name:removalName(s.tiles[sel])})+(block?t(', unavailable: {reason}',{reason:block}):refund?t(' for a ${cash} refund',{cash:fmt(refund)}):t(', no refund')));
 plotRemove.setAttribute('aria-disabled',String(!!block));
 plotRemove.title=block??'';
 $('#plot-menu-quote').hidden=!refund;
 if(refund)$('#plot-menu-refund').textContent=fmt(refund);
 const mining=isMine(kind);
 const selector=mining?'#mine-recipes':inlineRecipeGroups[kind];
 plotCraft.hidden=!selector;
 if(plotCraft.hidden){setCraftOpen(false);inlineRecipeKind=null;return;}
 if(!craftOpen)return;
 const source=[...$(selector).querySelectorAll('button')];
 craftPanel.setAttribute('aria-label',t(kind==='candyshop'?'Candy Shop recipe':'Production recipe'));
 millDetails.hidden=kind!=='mill';
 if(kind==='mill'){syncMillingControls(source);return;}
 const hint=craftHint, locked=source.every(b=>b.disabled);
 const mine=mining?productionStatus(s,sel):null;
 const refinery=kind==='refinery'?productionStatus(s,sel):null;
 const chocolate=kind==='chocolate'?productionStatus(s,sel):null;
 const candy=kind==='candyshop'?productionStatus(s,sel):null;
 hint.hidden=!locked&&!mine&&!chocolate&&!candy&&kind!=='refinery';
 const copy=candy?candyCraftHint(candy):chocolate?chocolateCraftHint(chocolate):mine?(locked?mineLockText(mine):fmt(mine.ticks)+' s per batch · '+mineBatchInputs(mine)):
  refinery?.output==='Jet Fuel'?refineryRecipeSummary(refinery)+'. Not truck fuel.'+(locked?' Recipe locked until delivery.':''):
  locked?(kind==='cakery'?cakeryLockText(productionStatus(s,sel).output):kind==='bakery'?(s.tiles[sel].recipe??'Butter')+' recipe locked until delivery.':'Finish the current batch to change recipes.'):
  kind==='refinery'?t('Choose what this refinery makes. It repeats that recipe until you change it.'):'';
 if(hint.textContent!==copy)hint.textContent=copy;
 if(candy||chocolate)plotCraft.setAttribute('aria-describedby','plot-menu-recipe-hint');
 if(inlineRecipeKind!==kind){
  craftOptions.replaceChildren(...source.map(recipe=>button(recipe.dataset.label,()=>recipe.click())));
  craftPanel.dataset.recipeKind=kind;
  inlineRecipeKind=kind;
 }
 source.forEach((recipe,i)=>{
  const control=craftOptions.children[i];
  if(recipe.disabled&&document.activeElement===control)plotCraft.focus({preventScroll:true});
  control.disabled=recipe.disabled;
  control.setAttribute('aria-pressed',recipe.getAttribute('aria-pressed'));
 });
}
function syncMillingControls(source){
 const tile=s.tiles[sel],status=productionStatus(s,sel),active=['working','storage','mill-supply'].includes(status.phase);
 if(inlineRecipeKind!=='mill'){
  craftOptions.replaceChildren(...source.map(recipe=>button(recipe.dataset.label,()=>recipe.click())));
  craftPanel.dataset.recipeKind='mill';
  inlineRecipeKind='mill';
 }
 source.forEach((recipe,i)=>craftOptions.children[i].setAttribute('aria-pressed',recipe.getAttribute('aria-pressed')));
 $('#plot-menu-recipe-duration').textContent='1 '+goodLabel(status.output)+' · '+t('{time} s',{time:fmt(status.ticks)});
 $('#plot-menu-recipe-inputs').textContent=active?deliveredMaterials(status):
  status.materials.map(({name,required})=>fmt(required)+' '+goodLabel(name)).join(' + ');
 craftHint.hidden=false;
 const queued=tile.nextRecipe?t('Next batch: {good}',{good:goodLabel(tile.nextRecipe)}):'';
 craftHint.textContent=[millingPhaseText(status),queued].filter(Boolean).join(' · ');
}
function deliveredMaterials({materials},separator=' · '){
 return t('Delivered: ')+materials.map(({name,count,required})=>goodLabel(name)+' '+fmt(count)+' / '+fmt(required)).join(separator);
}
function millingPhaseText({phase,elapsed,ticks,carrying,nextInput,supplied,block,returning}){
 if(phase==='idle'||phase==='ready')return localReason(block)??t('Starts automatically');
 if(phase==='mill-supply'){
  if(block)return localReason(block)+(carrying?' '+t('Miller carrying {good}',{good:goodLabel(carrying)})+'.':'');
  if(returning)return t('Miller returning surplus {good}',{good:goodLabel(carrying)});
  if(supplied)return t('All materials delivered · Starting shortly');
  return t(carrying?'Miller carrying {good}':'Miller collecting {good}',{good:goodLabel(carrying??nextInput)});
 }
 if(phase==='storage')return t('Ready · ')+localReason(block??'Waiting for storage');
 return t('Milling · {time} s remaining',{time:fmt(ticks-elapsed)});
}
function stockRow({good,count}){
 const row=document.createElement('li'), label=document.createElement('span'), quantity=document.createElement('b');
 label.textContent=goodLabel(good);
 quantity.textContent=fmt(count);
 row.append(FarmInventory.drawIcon(document,good),label,quantity);
 return row;
}
function syncStockRows(list,stock){
 const key=JSON.stringify(stock);
 if(list.dataset.stock===key)return;
 list.dataset.stock=key;
 list.replaceChildren(...stock.map(stockRow));
}
function updateStorageCard(kind){
 const {used,capacity}=storageUsage(s,kind), stock=storageContents(s,kind);
 buildingCard.dataset.phase='stock';
 buildingCard.removeAttribute('data-milling');
 $('#building-product').textContent=buildingLabel(kind);
 const capacityLabel=$('#building-capacity');
 capacityLabel.textContent=fmt(used)+' / '+fmt(capacity);
 capacityLabel.setAttribute('aria-label',storageStatus(kind));
 $('#building-idle').hidden=$('#building-wind').hidden=$('#building-progress').hidden=$('#building-materials').hidden=$('#building-phase').hidden=true;
 const list=$('#building-stock-items');
 syncStockRows(list,stock);
 if(list.dataset.plot!==String(sel)){list.dataset.plot=String(sel);list.scrollTop=0;}
 list.tabIndex=stock.length>3?0:-1;
 if(document.activeElement===list&&!stock.length)plotIdentity.focus({preventScroll:true});
 list.hidden=!stock.length;
 $('#building-stock-empty').hidden=!!stock.length;
 const fuel=$('#building-stock-fuel');
 fuel.hidden=kind!=='fuelstore';
 if(!fuel.hidden)fuel.textContent=truckGasolineStock();
}
function updateIrrigatedCropCard(status,kind){
 const {pond,pump=0,well,total,required,elapsed,ticks,phase}=status;
 buildingCard.dataset.phase='field-'+phase;
 buildingCard.removeAttribute('data-milling');
 $('#building-product').textContent=buildingLabel(kind);
 $('#building-capacity').hidden=false;
 $('#building-capacity').textContent=fmt(total)+' / '+fmt(required)+' '+goodLabel('Water');
 $('#building-capacity').removeAttribute('aria-label');
 $('#building-idle').hidden=$('#building-wind').hidden=true;
 const materials=$('#building-materials');
 materials.hidden=false;
 materials.setAttribute('aria-label',t('Water sources for this field'));
 const sources=[{name:'From ponds',count:pond}];
 if(pump>0)sources.push({name:'From Water Pumps',count:pump});
 sources.push({name:'Delivered buckets',count:well});
 updateMaterialRows(sources);
 $('#building-phase').textContent=cropGrowthText(status);
 const progress=$('#building-progress');
 progress.hidden=false;
 progress.setAttribute('aria-label',cropData(kind)[0]+' growth');
 progress.max=ticks;progress.value=elapsed;
 plotIdentity.setAttribute('aria-describedby','building-capacity building-materials building-phase');
}
function updateMaterialRows(rows){
 const materials=$('#building-materials');
 const key=JSON.stringify(rows);
 if(materials.dataset.batch===key)return;
 materials.dataset.batch=key;
 materials.replaceChildren(...rows.map(({name,count,required})=>{
  const row=document.createElement('div'), label=document.createElement('dt'), value=document.createElement('dd');
  label.textContent=t(name);
  value.textContent=required===undefined?fmt(count):fmt(count)+' / '+fmt(required);
  row.dataset.supplied=String(required===undefined||count>=required);
  row.append(label,value);return row;
 }));
}
function updateBuildingCard(){
 const kind=s.tiles[sel].k, storage=!plotMenu.hidden&&Object.hasOwn(storageLimits,kind);
 $('#building-stock').hidden=$('#building-capacity').hidden=!storage;
 if(storage){
  buildingCard.hidden=false;
  plotIdentity.removeAttribute('aria-describedby');
  updateStorageCard(kind);
  return;
 }
 $('#building-phase').hidden=false;
 const tile=s.tiles[sel];
 if(!plotMenu.hidden&&(kind==='forest'||tile.stump||isWoodCrop(kind))){
  buildingCard.hidden=false;
  buildingCard.dataset.phase='field-forest';
  buildingCard.removeAttribute('data-milling');
  $('#building-product').textContent=kind==='grass'?'Cleared woodland':names[kind][0];
  $('#building-phase').textContent=$('#status').textContent;
  $('#building-idle').hidden=$('#building-wind').hidden=$('#building-materials').hidden=true;
  const progress=$('#building-progress');
  progress.hidden=!(kind==='forest'&&tile.stump||isWoodCrop(kind)&&!tile.ready);
  if(!progress.hidden){progress.max=woodGrowthTime(kind);progress.value=tile.p;progress.setAttribute('aria-label',names[kind][0]+' growth');}
  plotIdentity.setAttribute('aria-describedby','building-phase');
  return;
 }
 if(!plotMenu.hidden&&kind==='saltfield'){
  const field=saltFieldStatus(s,sel), progress=$('#building-progress');
  buildingCard.hidden=false;
  buildingCard.dataset.phase='field-'+field.phase;
  buildingCard.removeAttribute('data-milling');
  $('#building-product').textContent=goodLabel(field.output);
  $('#building-idle').hidden=$('#building-wind').hidden=$('#building-materials').hidden=true;
  $('#building-phase').textContent=$('#status').textContent;
  progress.hidden=false;
  progress.max=field.ticks;progress.value=field.elapsed;
  progress.setAttribute('aria-label','Brine evaporation progress');
  plotIdentity.setAttribute('aria-describedby','building-phase');
  return;
 }
 const field=plotMenu.hidden?null:irrigatedCropStatus(s,sel);
 if(field){
  buildingCard.hidden=false;
  updateIrrigatedCropCard(field,kind);
  return;
 }
 const status=plotMenu.hidden?null:constructionStatus(s,sel)??productionStatus(s,sel);
 buildingCard.hidden=!status;
 if(!status)buildingPin.hidden=true;
 if(!status){plotIdentity.removeAttribute('aria-describedby');return;}
 const wind=$('#building-wind'),timing=windMillTiming(s,sel);
 wind.hidden=!timing||timing.multiplier===1||status.elapsed===status.ticks;
 if(!wind.hidden)wind.textContent='Wind blocked · '+timing.multiplier+'× longer';
 const energy=status.materials.find(row=>row.name==='Energy');
 const supply=energy&&nuclearPowerSupply(s,sel);
 if(kind==='nuclearpower'||supply?.energy){
  wind.hidden=false;
  wind.textContent=kind==='nuclearpower'?'Local power · 2 Energy at distance 1, 1 at distance 2':
   'Nuclear Power at '+fmt(supply.source%N+1)+', '+fmt((supply.source/N|0)+1)+' · up to '+
   fmt(Math.min(supply.energy,energy.required))+' Energy per batch'+(status.elapsed>0?' (next batch)':'');
 }
 plotIdentity.setAttribute('aria-describedby','building-product building-materials building-phase'+(wind.hidden?'':' building-wind'));
 const progress=$('#building-progress'), materials=$('#building-materials');
 const {phase,elapsed,block}=status;
 const mining=isMine(kind), site=kind===siteKind, physicalSupply=kind==='mill'&&(tutorialMode||phase==='mill-supply'), drumSupply=kind==='waterfacility'&&s.tiles[sel].drumWood!==undefined;

 materials.setAttribute('aria-label',t(site?'Materials delivered to this site':physicalSupply?'Materials delivered to the Wind Mill':drumSupply?'Delivered Wood':elapsed>0?'Materials committed to this batch':'Town stock available for this batch'));
 buildingCard.dataset.phase=phase;
 buildingCard.dataset.milling=String(physicalSupply);
 $('#building-product').textContent=site?buildingLabel(siteTarget(s.tiles[sel])):goodLabel(status.output);
 $('#building-idle').hidden=phase!=='idle'&&phase!=='mill-idle';
 materials.hidden=!status.materials.length;
 updateMaterialRows(status.materials);
 $('#building-phase').textContent=site?constructionPhaseText(status):physicalSupply?millingPhaseText(status):phase==='idle'?(drumSupply?t('Waiting for Wood from a lumberjack.'):block??(mining||kind==='bakery'||kind==='cakery'||kind==='chocolate'||kind==='candyshop'?missingBatchMaterials(status.materials):'Idle · Waiting for materials')):
  phase==='storage'?(elapsed>=status.ticks?'Complete · ':kind==='refinery'?'Not started · ':'')+(block??'Waiting for storage'):
  phase==='pickup'?'Complete · Waiting for pickup':phase==='working'?(mining?'Extracting':'In production')+' · '+fmt(elapsed)+' / '+fmt(status.ticks)+' s':
  mining?'Ready to extract · '+fmt(status.ticks)+' s':'Ready for next batch';
 progress.hidden=site?phase!=='building':elapsed===0||!['working','storage','pickup'].includes(phase);
 progress.setAttribute('aria-label',t(site?'Construction progress':'Batch progress'));
 if(!progress.hidden){progress.max=status.ticks;progress.value=elapsed;}
}
function constructionPhaseText({phase,elapsed,ticks,block}){
 if(phase==='built')return t('Ready · Select Open to activate.');
 if(phase==='building')return t('Building · {time}s remaining',{time:fmt(ticks-elapsed)});
 return localReason(block??(s.tiles[sel].target===undefined?'Builder delivering Wood':'Forestry crew delivering Wood'));
}
function plotRoof(i){
 const tile=s.tiles[i], [center,ground]=proj(i%N,i/N|0);
 const yaw=camera.yaw+(tile.turn??0)*Math.PI/2, sprite=industrySpriteHit[tile.k];
 const x=center+(sprite?(sprite.roof[0]/128-.5)*half*1.7:0);
 const growth=treeRegrowth(tile), key=tile.k==='wheat'?wheatMeshKey(s,i):tile.k;
 let top;
 if(growth!==null)top=growth===0?-half*.43:window.farmMeshRoof(key,half*growth,yaw)??-half*.5;
 else if(tile.k===siteKind)top=tile.p===constructionPlan(siteTarget(tile)).ticks?-Math.max(9,half*.32)*2.6:-half*.24;
 else if(sprite)top=(sprite.roof[1]/128-.894)*half*1.7;
 else top=window.farmMeshRoof(key,half,yaw)??-half*1.35;
 return {x,roof:ground+top,ground};
}
function idleMarkerSize(){return Math.max(10,Math.min(16,half*.48));}
function drawIdleMarkers(workers,{width,height}){
 if(!idlePlots.size)return false;
 let selectedIdle=false;
 const visibleWorkers=new Set(workers.filter(({pose})=>pose.opacity!==0).map(({id})=>id));
 const size=idleMarkerSize();
 cx.save();
 cx.lineJoin=cx.lineCap='round';
 for(const [i,resident] of idlePlots){
  if(visibleWorkers.has(resident))continue;
  const {x,roof}=plotRoof(i), y=roof-4;
  if(x+size<0||x-size>width||y<0||y-size>height)continue;
  // Three hand-drawn z strokes, ordered small to large like a rising sleep cue.
  cx.beginPath();
  for(const [dx,dy,w] of [[-.85,0,.39],[-.35,-.24,.47],[.25,-.53,.61]]){
   const u=x+dx*size,v=y+dy*size,d=w*size;
   cx.moveTo(u,v-d);cx.lineTo(u+d,v-d);cx.lineTo(u,v);cx.lineTo(u+d,v);
  }
  cx.strokeStyle='#234b40';cx.lineWidth=size*.23;cx.stroke();
  cx.strokeStyle='#fff7dc';cx.lineWidth=size*.115;cx.stroke();
  if(i===sel)selectedIdle=true;
 }
 cx.restore();
 return selectedIdle;
}
function positionBuildingStatus(map,hasIdleMarker){
 if(buildingCard.hidden)return;
 const {x,roof,ground}=plotRoof(sel),tile=s.tiles[sel];
 const markerTop=hasIdleMarker?roof-4-idleMarkerSize()*1.27:roof;
 const gap=roof-markerTop+9;
 const {width,height}=map, w=buildingCard.offsetWidth,h=buildingCard.offsetHeight;
 const obstacle=selector=>{
  const node=$(selector);
  if(node.hidden)return null;
  const {left,top,right,bottom}=node.getBoundingClientRect();
  return {left:left-map.left,top:top-map.top,right:right-map.left,bottom:bottom-map.top};
 };
 const score=obstacle('.hud-right');
 const plotObstacle=obstacle('#plot-menu');
 const obstacles=[score,plotObstacle,...['.hud-left','#dev-controls','.dock','#plot-inspector'].map(obstacle)].filter(Boolean);
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const centered=clamp(x-w/2,6,width-w-6), side=clamp(roof-h*.5,6,height-h-6);
 const canFit=(left,top)=>left>=6&&top>=6&&left+w<=width-6&&top+h<=height-6&&
  obstacles.every(b=>left+w+5<=b.left||left-5>=b.right||top+h+5<=b.top||top-5>=b.bottom);
 const compactMill=tutorialMode&&tile.k==='mill';
 const position=x>6&&x<width-6&&roof>1&&ground<=height&&[
  [centered,roof-h-gap,'above'],[x+20,side,'right'],[x-w-20,side,'left'],[centered,ground+13,'below'],
  // On short landscape, the score HUD can occupy the space above the roof.
  [x+20,Math.max(side,(score?.bottom??0)+6),'right'],
  [centered,6,'above'],[x-10,6,'right'],[x-w+10,6,'left'],
  ...(compactMill?[
   [width-w-6,Math.max(6,(score?.bottom??0)+6),'right'],
   [width-w-6,roof-h-gap,'above'],
   [width-w-6,(plotObstacle?.top??height)-h-6,'above']
  ]:[])
 ].find(([left,top])=>canFit(left,top));
 if(!position&&document.activeElement===$('#building-stock-items'))plotIdentity.focus({preventScroll:true});
 buildingCard.classList.toggle('map-status-offscreen',!position);
 buildingPin.hidden=!position;
 if(!position)return;
 const [left,top,placement]=position;
 const pinX=placement==='right'?left:placement==='left'?left+w:clamp(x,left+10,left+w-10);
 const pinY=placement==='above'?top+h:placement==='below'?top:clamp(roof,top+8,top+h-8);
 const pinBase=placement==='below'?ground+4:placement==='above'?markerTop:roof;
 const dx=x-pinX,dy=pinBase-pinY;
 const geometry=[left,top,pinX,pinY,dx,dy].map(Math.round).join(',');
 if(buildingCard.dataset.position===geometry)return;
 buildingCard.dataset.position=geometry;
 buildingCard.style.left=Math.round(left)+'px';buildingCard.style.top=Math.round(top)+'px';
 buildingPin.style.left=Math.round(pinX)+'px';buildingPin.style.top=Math.round(pinY)+'px';
 buildingPin.style.width=Math.hypot(dx,dy)+'px';buildingPin.style.rotate=Math.atan2(dy,dx)+'rad';
}
function cropGrowthText({phase,elapsed,ticks,missing}){
 if(phase==='harvest')return harvestStatus('Ready to harvest.');
 const growth=fmt(elapsed)+' / '+t('{time} s',{time:fmt(ticks)});
 if(phase==='water')return t('Growth paused at {growth}. Needs {count} more water.',{growth,count:fmt(missing)});
 return t('Growing · {growth}',{growth});
}
function irrigatedCropSummary(i){
 const field=irrigatedCropStatus(s,i);
 const {pond,pump=0,well,total,required}=field;
 const sources=[t('{count} from ponds',{count:fmt(pond)})];
 if(pump>0)sources.push(t('{count} from Water Pumps',{count:fmt(pump)}));
 sources.push(t('{count} delivered by farmers',{count:fmt(well)}));
 return cropGrowthText(field)+' '+goodLabel('Water')+': '+fmt(total)+' / '+fmt(required)+' ('+sources.join(', ')+').';
}
const chocolateControls=$('#chocolate-recipes'), chocolateLock=$('#chocolate-recipe-hint');
const chocolateButtons=Object.keys(chocolateRecipes).map(output=>button(output,()=>{
 if((s.tiles[sel]?.recipe??defaultChocolateRecipe)===output||!setChocolateRecipe(s,sel,output))return;
 if(craftOpen)$('#plot-menu-craft-announcement').textContent=t('Recipe selected: {good}.',{good:goodLabel(output)});
 persist();ui();draw();
}));
chocolateControls.append(...chocolateButtons);
function chocolateLockText(output){return output+' recipe locked until delivery.';}
function chocolateCraftHint({output,phase,elapsed,ticks,block}){
 if(elapsed>0)return chocolateLockText(output)+(phase==='storage'?' '+(block??'Waiting for Storehouse space.'):'');
 return fmt(ticks)+' s per batch · Delivers to Storehouse';
}
function updateChocolateControls(tile){
 chocolateControls.hidden=tile.k!=='chocolate';
 if(chocolateControls.hidden)return;
 const {output,elapsed}=productionStatus(s,sel), locked=elapsed>0;
 for(const control of chocolateButtons){
  if(locked&&document.activeElement===control)inspector.focus({preventScroll:true});
  control.disabled=locked;
  control.setAttribute('aria-pressed',String(output===control.dataset.label));
 }
 chocolateLock.hidden=!locked;
 $('#chocolate-lock-copy').textContent=locked?chocolateLockText(output):'';
}
function chocolateStatus(i){
 const {output,phase,elapsed,ticks,materials,block}=productionStatus(s,i);
 if(phase==='storage')return output+(output===defaultChocolateRecipe?' are ready. ':' is ready. ')+(block??'Waiting for Storehouse space.');
 if(phase==='working')return 'Making '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 const inputs=materials.map(({name,required})=>fmt(required)+' '+name).join(' + ');
 return output+' · '+fmt(ticks)+' s per batch. Needs '+inputs+'. '+(block??(missingBatchMaterials(materials)||'Ready to start.'));
}
const candyControls=$('#candy-recipes'), candyHint=$('#candy-recipe-hint');
const candyButtons=Object.keys(candyRecipes).map(output=>button(output,()=>{
 if((s.tiles[sel]?.recipe??defaultCandyRecipe)===output||!setCandyRecipe(s,sel,output))return;
 if(craftOpen)$('#plot-menu-craft-announcement').textContent=t('Recipe selected: {good}.',{good:goodLabel(output)});
 persist();ui();draw();
}));
candyControls.append(...candyButtons);
function candyCraftHint({phase,elapsed,ticks,materials,block}){
 if(elapsed>0)return 'Recipe locked until delivery.'+(phase==='storage'&&block?' '+block:'');
 return fmt(ticks)+' s per batch · '+(block??(missingBatchMaterials(materials)||'Ready to start.'));
}
function updateCandyControls(tile){
 candyControls.hidden=tile.k!=='candyshop';
 if(candyControls.hidden)return;
 const status=productionStatus(s,sel), locked=status.elapsed>0;
 const copy=candyCraftHint(status)+(locked?'':' Delivers to Storehouse.');
 if(candyHint.textContent!==copy)candyHint.textContent=copy;
 for(const control of candyButtons){
  if(locked&&document.activeElement===control)candyControls.focus({preventScroll:true});
  control.disabled=locked;
  control.setAttribute('aria-pressed',String(status.output===control.dataset.label));
 }
}
function candyStatus(i){
 const {output,phase,elapsed,ticks,materials,block}=productionStatus(s,i);
 if(phase==='storage'&&elapsed>=ticks)return output+' are ready.'+(block?' '+block:'');
 if(phase==='working')return 'Making '+output+': '+fmt(elapsed)+' of '+fmt(ticks)+' seconds.';
 const inputs=candyInputList.format(materials.map(({name,required})=>fmt(required)+' '+name));
 return 'Next batch: '+inputs+'. In stock: '+
  materials.map(({name})=>fmt(s.stock[name])+' '+name).join(', ')+'.';
}
const candyInputList=new Intl.ListFormat('en-US');
function waterPumpNote(i){
 const {active,units,range}=waterPumpStatus(s,i);
 if(!active)return 'Inactive · Needs a Pond that shares an edge with this plot.';
 return 'Active · Adds '+fmt(units)+' water to Wheat, Cocoa and Strawberries within '+fmt(range)+' tile, including diagonals. Does not make Water Drums.';
}
const inventoryHud=FarmInventory.mount(document,()=>s,FarmI18n);
const scoreOpener=$('#open-score'), scoreDialog=$('#score-dialog');
const craftStats=$('#craft-stats'), showCraftStats=$('#show-craft-stats');
const craftStatsFields={count:$('#craft-count'),minute:$('#craft-minute'),hour:$('#craft-hour')};
function syncCraftStats(){
 if(craftStats.hidden)return;
 const stats=steelCraftStats(s);
 for(const [key,field] of Object.entries(craftStatsFields)){
  const value=fmt(stats[key]);
  if(field.textContent!==value)field.textContent=value;
 }
}
function setCraftStatsVisible(visible){
 craftStats.hidden=!visible;
 showCraftStats.checked=visible;
 syncCraftStats();draw();
}
showCraftStats.onchange=()=>setCraftStatsVisible(showCraftStats.checked);
$('#close-craft-stats').onclick=()=>{
 setCraftStatsVisible(false);
 scoreOpener.focus({preventScroll:true});
};
const townScore={label:$('#score-town-level'),badge:$('#score-level'),number:$('#score-level-number'),ring:$('#score-ring-fill'),description:$('#score-level-description'),
 panel:$('#score-town'),title:$('#score-town-title'),stars:$('#score-town-stars'),goal:$('#score-town-goal')};
function syncTownScore(){
 const progress=referenceMode?null:townLevelProgress(s);
 townScore.label.hidden=townScore.badge.hidden=townScore.description.hidden=townScore.panel.hidden=!progress;
 if(!progress)return;
 const title=t('Town Level {level}',{level:fmt(progress.level)});
 const stars=progress.missingStars?t('{count} more stars',{count:fmt(progress.missingStars)}):'';
 const goal=t(progress.objective);
 const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
 set(townScore.label,t('Town Lv. {level}',{level:fmt(progress.level)}));
 set(townScore.number,fmt(progress.level));
 const dash=progress.percent+' 100';
 if(townScore.ring.getAttribute('stroke-dasharray')!==dash)townScore.ring.setAttribute('stroke-dasharray',dash);
 set(townScore.description,[title,stars,goal].filter(Boolean).join(' · '));
 if(scoreDialog.open){
  set(townScore.title,title);
  townScore.stars.hidden=!stars;
  set(townScore.stars,stars);
  set(townScore.goal,goal);
 }
}
function syncScore(){
 syncTownScore();
 const stars=fmt(s.stars), label=$('#stars');
 if(label.textContent!==stars)label.textContent=stars;
 if(scoreDialog.open){
  const total=$('#score-stars'), shipments=$('#score-shipments'), count=fmt(s.shipments);
  if(total.textContent!==stars)total.textContent=stars;
  if(shipments.textContent!==count)shipments.textContent=count;
 }
}
scoreOpener.onclick=()=>{scoreOpener.focus({preventScroll:true});showCraftStats.checked=!craftStats.hidden;scoreDialog.showModal();syncScore();};
scoreDialog.addEventListener('close',()=>scoreOpener.focus({preventScroll:true}));
const guide=$('#first-build-guide'), guideAction=$('#guide-action'), guideOpener=$('#open-first-build-guide');
let guideActive=false, introShown=false;
function openFirstBuildGuide(){
 if(!tutorialMode||guide.open||adHold||hostHold)return;
 guideActive=true;
 syncFirstBuildGuide();
 guide.showModal();
 syncGuideTarget();
}
if(tutorialMode){
 guide.hidden=guideOpener.hidden=false;
 guideOpener.onclick=openFirstBuildGuide;
 const dismissGuide=()=>{
  guideActive=false;
  guide.close();
  syncGuideTarget();
 };
 $('#guide-close').onclick=$('#guide-later').onclick=dismissGuide;
 guide.addEventListener('cancel',event=>{event.preventDefault();dismissGuide();});
 guide.addEventListener('close',()=>{
  if(!document.activeElement||document.activeElement===document.body)guideOpener.focus({preventScroll:true});
 });
 for(const dialog of [shop,trade])dialog.addEventListener('close',syncGuideTarget);
 guideAction.onclick=()=>{
  const goal=FarmFirstBuild.view(s);
  guide.close();
  syncGuideTarget();
  if(goal.action==='trade'){
   openTrade(guideOpener,'Flour');
   if(s.trip)$('#trade-trip').focus({preventScroll:true});
   return;
  }
  if(goal.plot===undefined)return;
  act(goal.plot);
  if(goal.action==='shop'){
   openShop(goal.group??'Farm',guideOpener);
   const item=shopCards.find(({key})=>key===(goal.kind??'mill'));
   item?.card.scrollIntoView?.({block:'nearest'});
   if(!item?.action.disabled)item?.action.focus?.({preventScroll:true});
  }else if(goal.action==='finish'){
   finishSite.click();
   guideOpener.focus({preventScroll:true});
  }else if(goal.action==='craft'||goal.action==='plot'&&s.tiles[sel].k==='mill'){
   if(!craftOpen)plotCraft.click();
   if(goal.recipe){
    const choice=[...craftOptions.children].find(button=>button.dataset.label===goal.recipe);
    if(!choice?.disabled)choice?.focus?.({preventScroll:true});
   }
  }else primaryPlotControl().focus({preventScroll:true});
 };
}
let guideTarget;
function syncGuideTarget(){
 let next;
 if(tutorialMode&&guideActive){
  const goal=FarmFirstBuild.view(s);
  if(shop.open){
   if(goal.action==='shop'&&sel===goal.plot)next=shopCards.find(card=>card.key===(goal.kind??'mill'))?.action;
  }else if(trade.open){
   if(goal.step===4&&tradeGood==='Flour')next=tradeCards.find(({action})=>!action.disabled)?.action;
  }else if(goal.action==='craft'&&!guide.open&&craftOpen&&sel===goal.plot){
   next=[...craftOptions.children].find(button=>button.dataset.label===goal.recipe&&button.getAttribute('aria-pressed')!=='true');
  }else if(['shop','finish','plot','trade','craft'].includes(goal.action)&&goal.step!==5){
   next=guide.open?guideAction:guideOpener;
  }
  if(next?.disabled||next?.hidden)next=undefined;
 }
 if(next===guideTarget)return;
 guideTarget?.removeAttribute('data-guide-target');
 next?.setAttribute('data-guide-target','');
 guideTarget=next;
}
function syncFirstBuildGuide(){
 if(!tutorialMode)return;
 const {step,title,copy,tip,action,label}=FarmFirstBuild.view(s,FarmI18n);
 // Do not re-announce the same objective on every farm tick.
 for(const [id,text] of [['guide-progress',t('Step {step} of {total}',{step,total:FarmFirstBuild.steps})],['guide-title',title],['guide-copy',copy],['guide-tip',tip??''],['guide-action',label??'']]){
  const node=$('#'+id);if(node.textContent!==text)node.textContent=text;
 }
 $('#guide-tip').hidden=!tip;
 if(!action&&document.activeElement===guideAction)$('#guide-later').focus({preventScroll:true});
 guideAction.hidden=!action;
}
function syncProfileCash(){
 const cashLabel=$('#profile-cash'),warning=$('#cash-warning'),help=$('#cash-warning-help');
 const {low,minimum}=cashReserveStatus(s.cash),show=low&&!referenceMode;
 $('#cash').textContent=fmt(s.cash);
 const payrollLine=$('#hud-payroll');
 const payroll=referenceMode?null:payrollStatus(s);
 payrollLine.hidden=!payroll?.workers;
 if(payroll?.workers){
  const remaining=fmt(Math.floor(payroll.remaining/60))+':'+String(payroll.remaining%60).padStart(2,'0');
  const cost='$'+fmt(payroll.cost);
  const detail=FarmI18n.language==='ru'?'Зарплата: '+cost+' через '+remaining:'Next payroll: '+cost+' in '+remaining;
  const payrollCost=$('#hud-payroll-cost'),description=$('#hud-payroll-description');
  const progress=$('#hud-payroll-progress'),elapsed=wageInterval-payroll.remaining;
  if(progress.max!==wageInterval)progress.max=wageInterval;
  if(progress.value!==elapsed)progress.value=elapsed;
  if(payrollCost.textContent!==cost)payrollCost.textContent=cost;
  if(description.textContent!==detail)description.textContent=detail;
 }
 const message=show?t('Low cash'):'';
 if(warning.textContent!==message){
  warning.textContent=message;
  if(show)cashLabel.setAttribute('data-low','');else cashLabel.removeAttribute('data-low');
 }
 help.hidden=!show;
 if(show){
  const detail=t('You have less than the ${min} needed for a Worker Cottage. Trade Depot sales pay when the truck returns.',{min:fmt(minimum)});
  if(help.textContent!==detail)help.textContent=detail;
 }
}
function syncWorkshopObjective(){
 if(!workshopMode)return;
 const copy=$('#score-mode-copy');
 const objective=s.millAtTheBendComplete?'First Flour shipment settled. Keep shaping the town or start over to try another route.':'Send 10 Flour from the Trade Depot and wait for the truck to return.';
 if(copy.textContent!==t(objective))copy.textContent=t(objective);
}
function ui(){
 syncWorkshopObjective();
 idlePlots=farmIdlePlots(s);
 inventoryHud();syncScore();syncCraftStats();syncFirstBuildGuide();syncProfileCash();let a=s.tiles[sel],k=a.k;updateWindMillControls(a);updateMillControls(a);updateWineryControls(a);updateBakeryControls(a);updateCakeryControls(a);updateChocolateControls(a);updateCandyControls(a);updateFabricControls(a);updateMineControls(a);updateSteelControls(a);updateRefineryControls(a);$('#selname').textContent=buildingLabel(k);$('#eng').textContent=t('{kind} · Plot {x}, {y}',{kind:t(names[k][1]),x:fmt(sel%N+1),y:fmt((sel/N|0)+1)});$('#status').textContent=localReason(isMine(k)?mineStatus():Object.hasOwn(industrialProductionVerbs,k)?industrialProductionStatus(a):k==='waterpump'?waterPumpNote(sel):k==='steelmill'?steelStatus():k==='boxingfacility'?'Static model · Packing is not active yet.':k==='forklift'?'Static model · Cargo transport is not active yet.':Object.hasOwn(homeRoles,k)?homeWorkerStatus(k):k==='clayfield'?'Static terrain · Clay collection is not active yet.':k==='wildclover'?'Static terrain · Clover has no gameplay effects yet.':(k==='tradepier'||k==='freightpier')?'Static model · Water shipments are not active yet.':k===siteKind?constructionPhaseText(constructionStatus(s,sel)):k===orchardProfile.kind?orchardStatus(a):svgModels.has(k)?'Static model · This building does not add a worker yet.':k==='depot'?(s.trip?'Truck in transit. Open Trade Depot for its ETA.':'The truck is parked here. Open Trade Depot to plan a shipment.'):(k==='feedmill'||k==='coop')?poultryStatus(a):k==='sheeppen'?sheepStatus(a):k==='trough'?'Model preview · Feed deliveries are not active yet.':k==='milkbarn'?milkStatus():k==='atv'?'Model preview · The ATV is parked; ranch work is not active yet.':k==='beehive'?'Model preview · Pollination and honey production are not active yet.':k==='beekeeper'?'Model preview · Beekeepers are not active yet.':k==='pasture'?'Model preview · Grazing is not active yet.':k==='saltfield'?saltGrowthText(saltFieldStatus(s,sel)):k==='candyshop'?candyStatus(sel):(k==='sandmine'||k==='glassfactory')?glassChainStatus(a):k==='winery'?wineryStatus(a):k==='lumbermill'?lumberStatus(a):k==='refinery'?refineryStatus(a):k==='oilpump'?oilStatus(a):Object.hasOwn(storageLimits,k)?storageStatus(k):k==='turbine'?turbineStatus(a):k==='tractor'?'Model preview · Tractor harvesting is not active yet.':k==='windpump'?'Farmers collect one bucket per trip for Wheat, Cocoa and Strawberries, just like at a Well. No passive irrigation.':k==='duckhouse'?'Model preview · This cottage does not add a worker yet.':k==='chocolate'?chocolateStatus(sel):k==='bakery'?bakeryStatus():k==='cakery'?cakeryStatus():k==='fabric'?fabricStatus(a):k==='mill'?windMillStatus(a):Object.hasOwn(irrigatedCrops,k)?irrigatedCropSummary(sel):k==='forest'||a.stump?forestHarvestStatus(a,sel):k==='well'?'Farmers collect water here for Wheat, Cocoa and Strawberries.':(k==='mint'||k==='cane'||k==='cabernet'||k==='pinot'||k==='vines'||k==='cotton'||k==='pumpkin')?fieldStatus(a):isWoodCrop(k)?woodFieldStatus(a,sel):'');syncStorageStock(k);syncPlotMenu(k);updateBuildingCard();syncShop();syncTrade();syncGuideTarget();$('#clock').textContent=fmt(Math.floor(s.t/60))+':'+String(s.t%60).padStart(2,'0').toLocaleString('en-US')}
function syncModeCopy(){
 $('#tutorial-link').href=FarmStarts.url(window.location.href,FarmStarts.presets.find(preset=>preset.mode===firstBuild.mode),{portal:portalId});
 if(tutorialMode){
 $('#profile-location').textContent=t('First Build');
 $('#map-title').textContent=t('First Build tutorial');
 $('#score-mode').textContent=t('First Build tutorial');
 $('#score-mode-copy').textContent=t('Use the First Build guide to place a Wind Mill, make Flour and send your first shipment. Close it if you prefer to explore on your own.');
 $('#score-note').textContent=t('This tutorial has its own browser save. Your regular farm is not changed.');
 $('#tutorial-link').href=FarmStarts.url(window.location.href,FarmStarts.presets[0],{portal:portalId});
 $('#tutorial-link').textContent=t('Return to the regular farm');
}else if(startingFarm!==FarmStarts.presets[0]){
 $('#profile-location').textContent=t(startingFarm.title);
 $('#map-title').textContent=t(startingFarm.title);
 $('#score-mode').textContent=t(startingFarm.title);
 $('#score-mode-copy').textContent=t(startingFarm.detail);
 $('#score-note').textContent=t('This start has its own browser save. Open New game in the farm profile to switch starts.');
}else if(portalId==='crazygames'){
 $('#profile-location').textContent=t('Brookfield Flats');
 $('#map-title').textContent=t('Brookfield Flats');
 $('#score-mode').textContent=t('Solo farm');
 $('#score-mode-copy').textContent=t('Ship goods for cash and stars.');
 $('#score-note').textContent=t('Sell goods at the Trade Depot to earn stars and cash. Your score stays with this farm.');
 $('#tutorial-link').textContent=t('Open First Build tutorial');
}
}
syncModeCopy();
function syncPause(){$('#pause').textContent=t(manuallyPaused?'Resume':'Pause');}
let nextTick,waitBeforeTick=1000,leavingFarm=false;
function syncRunState(){
 const inactive=inBackground()||leavingFarm||adHold||hostHold||startingPlatform;
 if(portalMain)portalMain.inert=startingPlatform||adHold||hostHold;
 trade.inert=adHold||hostHold;
 audio.setHeld(inactive||hostMute);
 if(inactive)cancelMapGesture();
 const hold=manuallyPaused||inactive||!interacted;
 if(hold!==paused){
  paused=hold;
  const now=performance.now();
  if(paused){
   workerMotion.pause(now);
   waitBeforeTick=Number.isFinite(tickDue)?Math.max(0,tickDue-now):1000;
   clearTimeout(nextTick);
  }else{
   workerMotion.resume(now);
   scheduleTick(waitBeforeTick);
  }
 }
 platform.notify(paused||!interacted?'gameplayStop':'gameplayStart');
 syncPause();syncTrade();draw();
}
const devControls=$('#dev-controls');
if(devControls)devControls.inert=devControls.hidden=!localDevelopment;
$('#pause').onclick=()=>{manuallyPaused=!manuallyPaused;syncRunState();};
function syncSpeed(){
 if(guidedPace&&s.firstFlourShipment){guidedPace=false;rate=1;}
 $('#speed').textContent=rate+'×';
 $('#speed').setAttribute('aria-label',t('Farm speed {rate}×. Change speed',{rate}));
}
$('#speed').onclick=()=>{guidedPace=false;rate=rate===1?4:rate===4?12:1;syncSpeed();};
syncSpeed();
syncPause();
const viewResize=new ResizeObserver(draw);
for(const target of [cv,$('.hud-left'),$('.hud-right')])viewResize.observe(target);
if(referenceMode||tutorialMode||startingFarm!==FarmStarts.presets[0])act(sel);else{ui();draw();}
reducedMotion?.addEventListener?.('change',()=>{syncWorkerMotion(true);draw();});
document.addEventListener?.('visibilitychange',syncRunState);
window.addEventListener?.('blur',()=>{pageBlurred=true;syncRunState();});
window.addEventListener?.('focus',()=>{pageBlurred=false;syncRunState();});
window.addEventListener?.('pagehide',()=>{pageSuspended=true;syncRunState();void platform.flushCloud();});
window.addEventListener?.('pageshow',()=>{pageSuspended=false;pageBlurred=document.hasFocus?.()===false;syncRunState();});
function scheduleTick(delay=1000){
 tickDue=performance.now()+delay;
 nextTick=setTimeout(advanceFarm,delay);
}
function advanceFarm(){
 if(paused)return;
 // A timer already queued when the tab was hidden must not advance the farm.
 if(inBackground()||leavingFarm||adHold||hostHold||startingPlatform){syncRunState();return;}
 scheduleTick();
 const activeShipment=s.trip, activeQuote=activeShipment&&shipmentQuote(s,activeShipment.good);
 const frames=[workerFrame()], start=performance.now();
 for(let j=0;j<rate;j++){
  tick(s);
  frames.push(workerFrame());
 }
 workerMotion.record(frames,start,reducedMotion?.matches||document.hidden);
 if(activeShipment&&!s.trip){
  syncSpeed();
  const [cash,stars]=activeQuote;
  lastTradeReturn={cash,stars};
  $('#trade-notice').textContent=tradeReturnCopy(lastTradeReturn);
  notifyFarm($('#trade-notice').textContent);
 }
 persist();ui();draw();
}
audio.setHeld(inBackground()||leavingFarm||startingPlatform);
FarmI18n.onChange(()=>{
 syncModeCopy();syncPause();syncSpeed();syncZoomCopy();syncMapHint();syncFullscreen();
 for(const tab of categories.children)tab.textContent=t(tab.dataset.category);
 for(const control of document.querySelectorAll?.('fieldset button')??[]){
  if(control.dataset.label)control.textContent=t(control.dataset.label);
 }
 for(const {good,label} of tradePicks)label.textContent=goodLabel(good);
 for(const {route,label,quote,action} of tradeCards){label.textContent=t(route.name);quote.textContent=tradeRouteQuote(route);action.textContent=t('Sell');}
 if(shop.open)renderShop();
 ui();
});
const loadingScreen=$('#farm-loading');
function loadingProgress(value, message){
 if(!loadingScreen)return;
 $('#loading-meter').value=value;
 $('#loading-percent').textContent=value+'%';
 $('#loading-phase').textContent=t(message);
}
function revealFarm(){
 if(!loadingScreen)return;
 loadingProgress(100,'Farm ready');
 loadingScreen.hidden=true;
 $('main').inert=adHold||hostHold;
 if(tutorialMode&&(!resumedFarm||freshTour)&&!introShown&&FarmFirstBuild.view(s).step===1&&!adHold&&!hostHold){
  introShown=true;
  openFirstBuildGuide();
 }
}
if(loadingScreen){
 loadingScreen.setAttribute('data-started','');
 loadingProgress(55,adapter?'Connecting to the portal…':'Opening the farm…');
}
if(!adapter){
 if(loadingScreen)document.addEventListener?.('DOMContentLoaded',revealFarm,{once:true});
 platform.notify('loadingFinished');
 if(!paused){scheduleTick();platform.notify('gameplayStart');}
}else{
 portalMain.inert=true;
 const firstInput=e=>{
  if(!e.isTrusted||startingPlatform||adHold||hostHold||!(portalMain.contains(e.target)||guide.contains(e.target)))return;
  interacted=true;
  document.removeEventListener('keydown',firstInput);
  document.removeEventListener('pointerdown',firstInput);
  syncRunState();
 };
 document.addEventListener('keydown',firstInput);
 document.addEventListener('pointerdown',firstInput);
 void finishPlatformBoot();
 async function finishPlatformBoot(){
  try{
   if(!await platformInit)interacted=true;
   FarmI18n.start(platform,window.location.href,document);
   loadingProgress(80,'Loading farm data…');
   if(!referenceMode){
    await platform.hydrate(FarmSaves.cloudSlots(FarmStarts.presets,FarmStarts.load));
    if(portalId==='crazygames'){
     const {preset,farm}=FarmStarts.resumeEntry(window.location.href,portalId,key=>platform.load(key));
     if(preset!==startingFarm){
      startingFarm=preset;
      farmSaveKey=preset.key;
      tutorialMode=false;
      guidedPace=false;
      rate=1;
      sel=preset.plot;
      guide.hidden=guideOpener.hidden=true;
      document.body.classList.remove('first-build-mode');
      syncModeCopy();
     }
     if(farm){resumedFarm=farm;restoreFarm(farm);}
    }else{
     const saved=FarmStarts.load(platform.load(farmSaveKey),startingFarm);
     if(saved){resumedFarm=saved;restoreFarm(saved);}
    }
   }
  }catch{ /* Local play remains available if an optional host feature fails. */ }
  finally{
   startingPlatform=false;
   revealFarm();
   portalMain.inert=adHold||hostHold;
   platform.notify('loadingFinished');
   syncRunState();
  }
 }
}


function navigateToStart(preset,{restart=false}={}){
 // Do not let an old in-memory tick overwrite the reset while leaving.
 leavingFarm=true;
 syncRunState();
 void platform.flushCloud();
 const target=FarmStarts.url(window.location.href,preset,{portal:portalId});
 if(standalonePlay)FarmStarts.queueTour(window,restart&&preset.mode===firstBuild.mode);
 if(target===window.location.href)window.location.reload();else window.location.replace(target);
}

function restoreFarm(farm){
 // The caller has validated the snapshot and persisted it before replacing live state.
 closePlotMenu();
 tradeGood=null;
 lastTradeReturn=null;
 $('#trade-notice').textContent='';
 clearFarmNotice();
 saveFailed=false;
 s=farm;
 syncSpeed();
 hover=-1;
 workerMotion=FarmFarmerMotion.createFleet();
 if(paused)workerMotion.pause(performance.now());
 syncWorkerMotion(true);
 if(tutorialMode)act(firstBuildSelection());else{ui();draw();}
}

let touchMapHint=!!coarsePointer?.matches;
function syncMapHint(){
 $('#map-hint').textContent=t(touchMapHint?'Drag · Pinch to zoom':'Drag to pan · Shift-drag to rotate');
}
coarsePointer?.addEventListener?.('change',event=>{touchMapHint=event.matches;syncMapHint();repaint();});
syncMapHint();

// Fullscreen the document so dialogs, the loading screen and safe areas stay in scope.
const fullscreen=$('#fullscreen'), fullscreenRoot=document.documentElement;
function syncFullscreen(){
 if(!fullscreen)return;
 const active=document.fullscreenElement===fullscreenRoot&&!!fullscreenRoot;
 fullscreen.hidden=!active&&(!document.fullscreenEnabled||typeof fullscreenRoot?.requestFullscreen!=='function'||typeof document.exitFullscreen!=='function');
 fullscreen.setAttribute('aria-pressed',String(active));
 fullscreen.title=t(active?'Exit fullscreen':'Fullscreen');
}
if(fullscreen)fullscreen.onclick=async()=>{
 if(fullscreen.hidden)return;
 try{
  if(document.fullscreenElement===fullscreenRoot)await document.exitFullscreen();
  else await fullscreenRoot.requestFullscreen();
 }catch{
  notifyFarm(t('Could not switch fullscreen.'));
 }finally{syncFullscreen();}
};
if(fullscreen)document.addEventListener('fullscreenchange',syncFullscreen);
syncFullscreen();

const minZoom=1,maxZoom=3;
function syncZoomCopy(){const on=camera.zoom>minZoom,button=$('#zoom'),label=t(on?'Zoom out':'Zoom in');button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',label);button.title=label;}
function syncCamera(){syncZoomCopy();hover=-1;draw()}
function setCameraZoom(value,from,to=from){
 const zoom=Math.max(minZoom,Math.min(maxZoom,value));
 if(from&&cv.clientWidth&&cv.clientHeight){
  const r=cv.getBoundingClientRect();
  const m=FarmCamera.zoomAnchor(camera,zoom,ox+r.left,oy+r.top,from,to);
  camera.x=m.x;camera.y=m.y;
 }
 if(zoom!==camera.zoom){camera.zoom=zoom;syncCamera();}
 else if(from!==to)draw();
}
cv.addEventListener('wheel',e=>{
 if(document.activeElement!==cv||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!e.cancelable)return;
 const mode=e.deltaMode,dy=e.deltaY;
 if(!Number.isFinite(dy)||dy===0)return;
 const pixels=dy*(mode===1?16:mode===2?cv.clientHeight:1);
 e.preventDefault();
 const point=Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)?{x:e.clientX,y:e.clientY}:null;
 setCameraZoom(camera.zoom-pixels*.002,point);
},{passive:false});
$('#zoom').onclick=()=>{camera.zoom=camera.zoom>minZoom?minZoom:maxZoom;syncCamera()};
$('#rotate').onclick=()=>{camera.yaw+=Math.PI/4;syncCamera()};
$('#home').onclick=()=>{closePlotMenu();Object.assign(camera,homeView);syncCamera()};
