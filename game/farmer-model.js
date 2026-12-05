// Original articulated geometry, in tile units. +Y is the Farmer's forward axis.
var FarmFarmerModel=(()=>{
 'use strict';
 const boots=['#533b2d','#70492e','#a17045'];
 const denim=['#245b59','#347878','#559487'];
 const pockets=['#347878','#478c81','#73a594'];
 const shirt=['#497446','#699a54','#9abd6c'];
 const skin=['#bd7f50','#e4a775','#f8c695'];
 const cap=['#96392e','#b94936','#dd6951'];
 const hair=['#563e34','#6c4b38','#845b3b'];
 const gold=['#bd8d49','#e1b251','#f6d884'];
 const metal=['#375f70','#4e8494','#95c1be'];
 const water=['#3c90be','#65bce0','#97e3ee'];
 const crate=['#86522d','#b77a43','#e4af63'];
 const logging={cap:['#9d7e56','#c5a475','#e4caa0'],shirt:['#7c342d','#a44737','#c96851'],denim:['#383e42','#55595d','#777d7d'],pockets:['#4b5053','#6a6e71','#82878a']};
 const logger={cap:['#394c38','#526c45','#77885c'],shirt:['#6d452c','#98643c','#c68c55'],denim:['#383e42','#55595d','#777d7d'],pockets:['#4b5053','#6a6e71','#82878a']};
 const sawShell=['#99532b','#df7334','#ffb54d'];
 const sawGrip=['#293438','#445359','#65767a'];
 const sawBar=['#687b86','#a1b3ba','#dee8e7'];
 const axeHead=['#4b6269','#82969a','#bfd4ca'];
 const steelIngot=['#56646e','#8497a4','#c4d2d7'];
 const blueSteelIngot=['#244e78','#487eaa','#9ac6e5'];
 const builder={shirt:['#714824','#936738','#ba8952'],denim:['#484e39','#656b4d','#8b9270']};
 const miller={cap:['#704856','#945a6a','#bf8490'],shirt:['#b79d67','#dbc28e','#f2dfb5'],denim:['#4d4a39','#69634d','#93886a'],pockets:['#5b5744','#7d745b','#a19677']};
 const industrial={shirt:['#2e455a','#3e5b70','#648094'],denim:['#293949','#3a4f62','#526e81']};
 const ranch={shirt:['#315b77','#477895','#80a8af'],denim:['#343e59','#485673','#697b97']};
 const helmet=['#be7525','#efad2e','#ffdc68'];
 const safety=['#bc442a','#ec652f','#ff9156'];
 const reflector=['#b5b4a1','#dedcc4','#fff4d0'];
 const felt=['#876438','#bc945c','#e4c28a'];
 const leather=['#6c4130','#a5633a','#c28c57'];
 const hoop=['#4a3b37','#645352','#8c7770'];
 const oak=['#8b4e2c','#bb7540','#df9f58'];
 const drum=['#235c87','#368ab4','#66b9d1'];
 const drumRim=['#426075','#608da5','#b4d7db'];
 const cell=['#5f7036','#8c9a42','#c2cd68'];
 const sack=['#8a7255','#b89c70','#dbbd8c'];
 const silica=['#aaa094','#cfc0ae','#f3e7d2'];
 const ironOre=['#495257','#747d82','#acb5ba'];
 const oxidizedOre=['#724735','#a56043','#b47b60'];
 const glass=['#185945','#2b8866','#75bb92'];
 const wicker=['#87512e','#ad6b3b','#d7a367'];
 const eggs=['#cfad86','#edcfaa','#fff0d3'];
 const milkCan=['#718b8a','#c3d4c8','#f1f3de'];
 const milkLid=['#385b65','#578493','#9dc6cb'];
 const fleece=['#b5a4ae','#ded1d3','#fff6e8'];
 const baleTie=['#63334d','#904361','#c27991'];
 const farmer={cap,shirt,denim,pockets};
 const cargo={
  Wheat:gold, Cotton:['#b8b2a1','#e4dfcd','#fff9de'], Pumpkin:['#ab4824','#df7c24','#ffa93b'],
  'Chardonnay Grapes':['#78983a','#adc34e','#d1dc77'], 'Cabernet Grapes':['#453356','#684479','#9678a2'],
  'Pinot Noir Grapes':['#6e3759','#a05072','#c77899'], Sugarcane:['#4b7f47','#73a04c','#a9c572'],
  Peppermint:['#2d774d','#4b9e65','#83c593'],
  Cocoa:['#7a452a','#a56338','#d59157'], Strawberries:['#a93e47','#d4595b','#f17e6f']
 };
 function paint(ctx,pose,project,axes,half,role='farmer'){
  const isMiller=role==='mill';
  const isBuilder=role==='builderhouse', isIndustrial=role==='workerhouse', isRancher=role==='rancherhouse';
  const palette=isBuilder?builder:isIndustrial?industrial:isRancher?ranch:isMiller?miller:role==='lumberjack'?logging:role==='logger'?logger:farmer;
  const {x,y,angle,stride,lift,work,load,cut}=pose;
  const powered=role==='logger', forestry=powered||role==='lumberjack';
  const cutting=forestry&&cut!==undefined;
  const thrust=cutting?Math.sin(cut*Math.PI*.5):0;
  const fx=Math.cos(angle),fy=Math.sin(angle),size=.52;
  function point(u,v,z){
   const gx=x+size*(fy*u+fx*v),gy=y+size*(-fx*u+fy*v);
   const [px,py]=project(gx,gy);
   return [px,py-z*size*half*1.12,(axes.b*(gx-x)+axes.d*(gy-y))/half+.446*z*size];
  }
  const faces=[];
  function face(points,color){
   const p=points.map(v=>point(...v));
   let area=0, depth=0;
   for(let i=0,j=1;i<p.length;i++,j++){
    const a=p[i],b=p[j===p.length?0:j];
    area+=a[0]*b[1]-a[1]*b[0];depth+=a[2];
   }
   if(area>1e-5)faces.push({p,color,depth:depth/p.length});
  }
  function ring(u,v,z,w,d,cut=0){
   const l=u-w/2,r=u+w/2,b=v-d/2,f=v+d/2;
   if(!cut)return [[l,b,z],[r,b,z],[r,f,z],[l,f,z]];
   return [[l+cut,b,z],[r-cut,b,z],[r,b+cut,z],[r,f-cut,z],[r-cut,f,z],[l+cut,f,z],[l,f-cut,z],[l,b+cut,z]];
  }
  function solid(bottom,top,palette,capTop=true){
   for(let j=0;j<bottom.length;j++){
    const next=(j+1)%bottom.length, mid=j/bottom.length;
    face([bottom[j],bottom[next],top[next],top[j]],palette[mid>=.25&&mid<.75?1:0]);
   }
   if(capTop)face(top,palette[2]);
  }
  function box(u,v,z,w,d,h,palette,cut=0){solid(ring(u,v,z,w,d,cut),ring(u,v,z+h,w,d,cut),palette);}
  function limb(u,low,high,w,d,palette,highU=u){solid(ring(u,low[0],low[1],w,d),ring(highU,high[0],high[1],w,d),palette);}
  function oval(u,v,z,w,d){
   return Array.from({length:8},(_,i)=>{
    const a=(i-3)*Math.PI/4;
    return [u+Math.cos(a)*w/2,v+Math.sin(a)*d/2,z];
   });
  }
  // Each ring's material colors the section immediately below it.
  function profile(u,v,z,sections){
   let previous;
   for(const [i,[height,w,d,material,forward=0]] of sections.entries()){
    const next=oval(u,v+forward,z+height,w,d);
    if(previous)solid(previous,next,material,i===sections.length-1);
    previous=next;
   }
  }
  function vest(waist,shoulders){
   if(isIndustrial||isBuilder){
    const layer=t=>waist.map((p,i)=>p.map((v,j)=>v+(shoulders[i][j]-v)*t));
    const low=layer(.24), high=layer(.45);
    solid(waist,low,safety,false);
    solid(low,high,reflector,false);
    solid(high,shoulders,safety,false);
   }else{
    for(let i=0;i<waist.length;i++){
     const j=(i+1)%waist.length;
     if(i!==4)face([waist[i],waist[j],shoulders[j],shoulders[i]],leather[i<2||i>5?0:1]);
    }
    // Split the front into two leather panels and the exposed wedge of shirt.
    const [right,left]=waist.slice(4,6),[topRight,topLeft]=shoulders.slice(4,6);
    const lowerRight=[.02,right[1],right[2]], lowerLeft=[-.02,left[1],left[2]];
    const upperRight=[.067,topRight[1],topRight[2]], upperLeft=[-.067,topLeft[1],topLeft[2]];
    face([right,lowerRight,upperRight,topRight],leather[1]);
    face([lowerRight,lowerLeft,upperLeft,upperRight],ranch.shirt[1]);
    face([lowerLeft,left,topLeft,upperLeft],leather[1]);
   }
   face(shoulders,palette.shirt[2]);
  }
  function industrialCargo(load,u,v,z){
   switch(load){
   case 'Lumber':
    // Stagger the ends of the stacked, squared boards.
    for(const [a,b,h] of [[-.037,-.016,0],[.037,.018,0],[-.037,.019,.048],[.037,-.011,.048]])
     box(u+a,v+b,z-.139+h,.072,.325,.045,oak,.004);
    for(const b of [-.076,.078])box(u,v+b,z-.142,.155,.029,.103,hoop,.007);
    break;
   case 'Oak Barrel':
    profile(u,v,z-.252,[[0,.127,.127],[.031,.176,.176,oak],[.059,.192,.192,hoop],[.104,.219,.219,oak],
     [.155,.192,.192,oak],[.183,.178,.178,hoop],[.209,.151,.151,oak]]);
    box(u+.025,v,z-.045,.042,.039,.015,hoop,.009);
    break;
   case 'Water Drum':
    profile(u,v,z-.257,[[0,.156,.156],[.024,.192,.192,drumRim],[.093,.183,.183,drum],
     [.122,.193,.193,drumRim],[.185,.183,.183,drum],[.211,.192,.192,drumRim],[.223,.154,.154,drum]]);
    box(u+.042,v+.021,z-.034,.049,.043,.027,drumRim,.012);
    break;
   case 'Energy':
    box(u,v,z-.218,.222,.134,.145,cell,.014);
    box(u,v,z-.213,.226,.139,.034,hoop,.014);
    box(u,v,z-.077,.222,.137,.03,hoop,.012);
    for(const a of [-.064,.064])box(u+a,v,z-.047,.044,.048,.036,reflector,.006);
    box(u,v+.071,z-.16,.091,.012,.057,reflector,.004);
    break;
   case 'Silica':
    profile(u,v,z-.211,[[0,.148,.137],[.041,.228,.187,sack],[.12,.204,.174,sack],[.143,.156,.137,wicker]]);
    for(const [a,b,w,h] of [[-.039,.021,.081,.044],[.033,.026,.067,.067],[.001,-.034,.095,.089]])
     profile(u+a,v+b,z-.078,[[0,w,w*.86],[h*.47,w,w*.86,silica],[h,w*.32,w*.35,silica]]);
    break;
   case 'Iron':
    // Uneven, fractured ore with rusty faces and broad metallic facets.
    for(const [a,b,w,d,h,tilt,lower] of [
     [.046,.021,.162,.178,.239,-.026,oxidizedOre],
     [-.052,.049,.119,.122,.152,.022,ironOre],
     [-.013,-.064,.119,.108,.182,.026,oxidizedOre]
    ]){
     const base=ring(u+a,v+b,z-.201,w*.64,d*.67,.016);
     const shoulder=ring(u+a,v+b,z-.201+h*.57,w,d,.031);
     const crest=ring(u+a+tilt,v+b-.013,z-.201+h,w*.49,d*.58,.011);
     solid(base,shoulder,lower,false);
     solid(shoulder,crest,ironOre);
    }
    break;
   case 'Steel':
   case 'Blue Steel':{
    const metal=load==='Steel'?steelIngot:blueSteelIngot;
    for(const [a,b,h] of [[-.058,0,0],[.058,0,0],[0,.008,.075]]){
     const base=ring(u+a,v+b,z-.195+h,.108,.226,.014);
     const top=ring(u+a,v+b,z-.127+h,.086,.2,.011);
     solid(base,top,metal);
    }
    break;
   }
   case 'Wine Bottle':
    profile(u,v,z-.265,[[0,.085,.085],[.025,.123,.123,glass],[.171,.123,.123,glass],
     [.208,.057,.057,glass],[.282,.057,.057,glass],[.288,.081,.081,glass],[.308,.081,.081,glass]]);
    break;
   default:return false;
   }
   return true;
  }
  function eggBasket(u,v,z){
   profile(u,v,z-.206,[[0,.152,.135],[.034,.185,.16,wicker],[.066,.202,.176,wicker],
    [.096,.231,.198,felt],[.109,.222,.19,wicker]]);
   for(const [a,b,h] of [[-.059,.018,.082],[.052,.036,.087],[.011,-.038,.095]])
    profile(u+a,v+b,z-.108,[[0,.043,.044],[.029,.073,.065,eggs],[h*.77,.053,.051,eggs],[h,.024,.022,eggs]]);
   // The bent handle spans the hand while leaving the eggs exposed.
   for(const s of [-1,1])limb(u+s*.101,[v,z-.109],[v,z+.007],.024,.026,wicker,u+s*.061);
   box(u,v,z+.003,.139,.028,.021,wicker,.006);
  }
  function milkPail(u,v,z){
   profile(u,v,z-.208,[[0,.121,.121],[.022,.155,.155,milkCan],[.108,.158,.158,milkCan],
    [.138,.104,.104,milkCan],[.155,.109,.109,milkLid],[.164,.100,.100,milkLid]]);
   for(const side of [-1,1])limb(u+side*.079,[v,z-.093],[v,z+.004],.020,.024,milkLid,u+side*.052);
   box(u,v,z+.003,.121,.024,.021,milkLid,.007);
  }
  function woolBale(u,v,z){
   // A compressed fleece bale with a plum binding and soft, uneven tufts.
   profile(u,v,z-.209,[[0,.208,.163],[.035,.281,.227,fleece],[.076,.289,.235,fleece],
    [.106,.287,.233,baleTie],[.143,.256,.208,fleece]]);
   for(const [a,b,w,d,h] of [[-.065,.033,.143,.126,.055],[.059,.045,.147,.108,.073],
    [-.038,-.049,.132,.113,.083],[.064,-.048,.119,.113,.046]])
    profile(u+a,v+b,z-.075,[[0,w*.84,d*.84],[h*.46,w,d,fleece],[h,w*.48,d*.56,fleece]]);
   // The short folded end of the binding meets the carrying hand.
   limb(u-.017,[v+.086,z-.11],[v-.01,z+.002],.038,.023,baleTie);
  }
  function forestryTool(u,v,z,powered,pitch){
   // Model the tools in hand space, so the blade, motor and grips orbit with the worker.
   const cos=Math.cos(pitch),sin=Math.sin(pitch);
   function part(x,y,h,w,d,height,colors,cut=0){
    const placed=ring(x,y,h,w,d,cut).map(([a,b,c])=>[u+a,v+b*cos-c*sin,z+b*sin+c*cos]);
    solid(placed,placed.map(([a,b,c])=>[a,b-height*sin,c+height*cos]),colors);
   }
   if(powered){
    part(0,.044,-.139,.166,.208,.122,sawShell,.022); // motor housing
    part(0,-.071,-.116,.081,.118,.049,sawGrip,.012); // battery
    part(0,-.047,-.053,.052,.045,.066,sawGrip,.008);
    part(0,.067,-.051,.174,.031,.042,sawGrip,.006); // wrap handle
    for(const side of [-1,1])part(side*.071,.067,-.115,.030,.031,.083,sawGrip,.005);
    part(0,.291,-.116,.046,.342,.074,sawGrip,.010); // chain border
    part(0,.277,-.108,.052,.290,.058,sawBar,.010);
   }else{
    part(0,.104,-.041,.034,.332,.038,oak,.008);
    part(0,.249,-.086,.066,.094,.128,axeHead,.013);
    part(0,.286,-.116,.068,.075,.105,axeHead,.013);
   }
  }
  function path(points){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();}
  ctx.save();
  ctx.globalAlpha*=pose.opacity??1;
  path(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return point(Math.cos(a)*.265,Math.sin(a)*.21,0);}));
  ctx.fillStyle='#394a333b';ctx.fill();
  const bob=.035*lift, bend=cutting?(powered?.095:.12)*thrust:.18*work,
   reach=cutting?(powered?.18:.12)*thrust:.15*work;
  for(const side of [-1,1]){
   const u=side*.09, swing=side*stride, footZ=swing>0?.11*lift:0, footY=.225*swing;
   const knee=[footY*.62+.035,.23+footZ*.4-bend*.17];
   box(u,footY+.026,footZ,.135,.205,.09,boots,.019);
   limb(u,[footY,footZ+.065],knee,.103,.106,palette.denim);
   limb(u,knee,[0,.44+bob-bend*.32],.127,.135,palette.denim);
  }
  box(0,.01,.355+bob-bend*.36,.285,.202,.167,palette.denim,.028);
  const waist=ring(0,.007,.47+bob-bend*.44,.262,.19,.027);
  const shoulders=ring(0,reach,.698+bob-bend,.318,.205,.037);
  if(isIndustrial||isBuilder||isRancher)vest(waist,shoulders);
  else if(isMiller){
   solid(waist,shoulders,palette.shirt);
   // A wrap apron flares toward the hem; the tie sits behind the shared rig.
   const drape=(v,z)=>[v+reach*.60,z+bob-bend*.62];
   const [hy,hz]=drape(.136,.365), [wy,wz]=drape(.119,.513), [by,bz]=drape(.124,.65);
   solid(ring(0,hy,hz,.277,.066,.013),ring(0,wy,wz,.221,.062,.010),palette.pockets,false);
   solid(ring(0,wy,wz,.221,.062,.010),ring(0,by,bz,.148,.037,.008),palette.pockets);
   box(0,-.091+reach*.44,wz-.016,.209,.028,.044,palette.pockets,.009);
  }else{
   solid(waist,shoulders,palette.shirt);
   box(0,.112+reach*.57,.465+bob-bend*.57,.221,.07,.155,palette.denim,.012);
   for(const u of [-.082,.082]){
    box(u,.116+reach*.76,.565+bob-bend*.79,.04,.055,.113,palette.denim);
    box(u,.147+reach*.65,.585+bob-bend*.78,.027,.02,.025,gold);
   }
   box(0,.15+reach*.58,.517+bob-bend*.63,.085,.033,.052,palette.pockets,.006);
  }
  const headY=reach*1.27, headZ=.743+bob-bend*1.09;
  box(0,reach,headZ-.084,.133,.124,.116,skin,.019);
  box(0,headY-.043,headZ-.02,.241,.15,.203,hair,.025);
  box(0,headY+.015,headZ,.224,.198,.177,skin,.033);
  for(const u of [-.111,.111])box(u,headY+.026,headZ+.042,.043,.063,.071,skin,.009);
  for(const u of [-.049,.049])box(u,headY+.115,headZ+.105,.025,.013,.028,hair);
  box(0,headY+.117,headZ+.062,.045,.038,.045,skin,.008);
  box(0,headY+.105,headZ+.026,.059,.022,.021,hair);
  if(isIndustrial||isBuilder){
   profile(0,headY+.017,headZ+.155,[[0,.349,.338,null,.024],[.024,.354,.342,helmet,.024],
    [.033,.31,.267,helmet],[.092,.271,.233,helmet],[.127,.174,.159,helmet]]);
   box(0,headY+.026,headZ+.269,.071,.165,.025,helmet,.014);
  }else if(isRancher){
   profile(0,headY+.015,headZ+.148,[[0,.402,.349],[.023,.463,.412,felt],[.038,.422,.373,felt],
    [.039,.251,.223,felt],[.066,.254,.231,leather],[.138,.202,.172,felt]]);
  }else if(isMiller){
   // A flour-dusted, soft work cap: a rolled band and broad, rounded crown.
   profile(0,headY+.005,headZ+.152,[[0,.265,.231],[.033,.273,.241,palette.cap],
    [.072,.340,.306,palette.cap,-.016],[.122,.284,.255,palette.cap,-.028],
    [.139,.197,.173,palette.cap,-.023]]);
  }else{
   box(0,headY+.018,headZ+.156,.278,.241,.092,palette.cap,.039);
   solid(ring(0,headY+.018,headZ+.245,.278,.241,.039),ring(0,headY+.01,headZ+.282,.206,.177,.029),palette.cap);
   box(0,headY+.131,headZ+.155,.268,.181,.027,palette.cap,.034);
   box(0,headY+.142,headZ+.2,.051,.016,.034,gold,.006);
  }
  for(const side of [-1,1]){
   const u=side*.195, swing=-side*stride;
   const carrying=!!load&&side===1;
   const bucket=carrying&&(load==='Water'||load==='Brine');
   const tool=forestry&&side===-1;
   const guiding=powered&&cutting&&side===1;
   const toolY=cutting?.11+.24*thrust:.105+swing*.045;
   const toolZ=cutting?(powered?.50-.15*thrust:.49+.23*Math.sin(Math.PI*cut)-.14*thrust):.38+bob;
   const grip=tool?(cutting&&powered?-.082:u-.048):guiding?.015:u+(bucket?.105:carrying?.035:0);
   const forearm=(grip+u)/2;
   const y=tool?toolY:guiding?toolY+.067:reach+(bucket?.29:carrying?.15:swing*.14)+work*.18;
   const z=tool||guiding?toolZ:.412+bob-bend*(carrying?1.18:.93)+(carrying?.045:Math.abs(swing)*.06);
   const elbow=[y*.56+reach*.44-.045,z+.11];
   limb(forearm,elbow,[reach,.686+bob-bend],.092,.106,palette.shirt,u);
   limb(grip,[y,z],elbow,.07,.078,skin,forearm);
   box(grip,y,z-.03,.083,.086,.073,skin,.014);
   if(tool){
    const pitch=cutting?(powered?.27-.46*thrust+Math.sin(cut*24)*.045:-.25+1.50*Math.sin(Math.PI*cut)-.66*thrust):powered?-.28:.80;
    forestryTool(grip,y,z,powered,pitch);
   }
   if(!carrying)continue;
   if(isIndustrial&&industrialCargo(load,grip+.042,y+.034,z))continue;
   if(isRancher&&load==='Eggs'){eggBasket(grip,y+.018,z);continue;}
   if(isRancher&&load==='Wool'){woolBale(grip+.017,y+.03,z);continue;}
   if(isRancher&&load==='Milk'){milkPail(grip,y+.018,z);continue;}
   if(bucket){
    const v=y+.023;
    solid(ring(grip,v,z-.229,.125,.13,.027),ring(grip,v,z-.095,.195,.19,.039),metal);
    box(grip,v,z-.101,.164,.158,.016,load==='Water'?water:gold,.029);
    // Squared carrying handle rises on both sides to meet the hand.
    for(const a of [-.068,.068])box(grip+a,v,z-.12,.022,.022,.126,metal);
    box(grip,v,z-.016,.158,.029,.029,metal);
   }else if(load==='Wood'||load==='Oak Wood'){
    const bark=load==='Wood'?'#9c633c':'#694a37', end=load==='Wood'?'#edbd80':'#c79565';
    box(grip,y+.05,z-.10,.144,.34,.135,[bark,end,bark],.022);
   }else{
    const palette=Object.hasOwn(cargo,load)?cargo[load]:gold;
    box(grip,y+.041,z-.161,.205,.18,.087,crate,.023);
    for(const [a,b,h] of [[-.058,.07,.099],[.049,.055,.092],[.002,.016,.144]]){
     const tall=['Wheat','Sugarcane','Peppermint'].includes(load);
     box(grip+a,y+b,z-.079,tall?.055:.10,tall?.062:.088,tall?h+.047:h*.7,palette,.018);
    }
   }
  }
  for(const {p,color} of faces.sort((a,b)=>a.depth-b.depth)){path(p);ctx.fillStyle=color;ctx.fill();}
  ctx.restore();
 }
 return {paint};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FarmFarmerModel;
