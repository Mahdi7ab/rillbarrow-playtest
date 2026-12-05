// Original in-game geometry. The fixed shop portraits live in assets/.
(() => {
 'use strict';
 const mesh=(build)=>{
  const points=[], faces=[];
  const shade=(color,light)=>[16,8,0].map(bits=>Math.round((parseInt(color,16)>>bits&255)*light));
  function face(poly,color,light=1){
   const start=points.length/3, rgb=shade(color,light);
   for(const point of poly)points.push(...point.map(v=>Math.round(v*16384)));
   for(let j=1;j<poly.length-1;j++){
    for(const i of [start,start+j,start+j+1])faces.push(i&255,i>>8);
    faces.push(...rgb);
   }
  }
  // Layers have the same perimeter ordering. Use convex sections for fan caps.
  function shell(lower,upper,color){
   for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length;
    const dx=lower[j][0]-lower[i][0],dy=lower[j][1]-lower[i][1];
    const light=Math.hypot(dx,dy)? .79+.11*dx/Math.hypot(dx,dy)-.06*dy/Math.hypot(dx,dy):.86;
    face([lower[i],lower[j],upper[j],upper[i]],color,light);
   }
  }
  const corners=(x,y,w,d,z)=>[[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z]];
  function box(x,y,z,w,d,h,color){
   const a=corners(x,y,w,d,z), b=corners(x,y,w,d,z+h);
   shell(a,b,color);face(b,color);
  }
  function ring(x,y,r,z){return Array.from({length:12},(_,i)=>[x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),z]);}
  function drum(x,y,z,r,h,color,rTop=r){
   const a=ring(x,y,r,z),b=ring(x,y,rTop,z+h);
   shell(a,b,color);face(b,color);
  }
  function wheel(x,y,z,r,width,color){
   plate(ring(y,z,r,0).map(([v,h])=>[v,h]),x,width,color);
  }
  function stack(x,y,z,r,h,color,band){
   drum(x,y,z,r,h,color,r*.84);
   for(const f of [.36,.71])drum(x,y,z+h*f,r*(1.025-.16*f),h*.12,band);
   drum(x,y,z+h,r*.94,.025,color);
   drum(x,y,z+h+.025,r*.54,.003,'363034');
  }
  // Thick board in a vertical plane. Useful for the pump's diagonal steelwork.
  function plate(silhouette,x,width,color){
   const [a,b]=[-1,1].map(side=>silhouette.map(([y,z])=>[x+side*width/2,y,z]));
   face(a,color,.73);face(b,color,.88);shell(a,b,color);
  }
  function rock(x,y,z,w,d,h,color){
   const outline=[[-.42,-.50],[.35,-.49],[.50,-.19],[.48,.29],[.19,.50],[-.44,.42],[-.50,.07]];
   const section=(scale,dX,dY,height)=>outline.map(([u,v])=>[x+w*(u*scale+dX),y+d*(v*scale+dY),z+h*height]);
   const a=section(.94,0,0,0),b=section(1,0,0,.60),c=section(.68,.09,-.05,1);
   shell(a,b,color);shell(b,c,color);face(c,color);
  }
  build({box,drum,stack,plate,rock,wheel});
  const base64=bytes=>btoa(String.fromCharCode(...bytes));
  return [base64(points.flatMap(v=>[v&255,v>>8&255])),base64(faces)];
 };
 window.farmMeshData.shallowmine=mesh(({box,rock,wheel})=>{
  box(0,0,0,.84,.86,.042,'baa678');
  // Rock walls frame a recessed mine entrance on +Y, rather than a painted portal.
  rock(-.235,-.075,.042,.32,.50,.42,'897987');
  rock(.219,-.097,.042,.33,.57,.45,'a1949c');
  rock(.030,-.276,.042,.48,.21,.46,'80747f');
  rock(-.043,-.104,.316,.48,.48,.247,'b1a2a9');
  rock(.12,-.19,.50,.22,.21,.111,'a2969f');
  box(-.025,-.207,.042,.35,.038,.29,'302c34');
  for(const x of [-.189,.137])box(x,.145,.042,.07,.07,.293,'b88140');
  box(-.026,.144,.309,.44,.090,.078,'e0aa53');
  for(const y of [.15,.23,.31,.39])box(-.024,y,.046,.242,.024,.021,'8e6445');
  for(const x of [-.104,.05])box(x,.265,.068,.018,.31,.014,'54525b');
  box(-.024,.306,.105,.157,.147,.079,'a8683d');
  box(-.024,.306,.184,.131,.127,.013,'5c534e');
  for(const [x,y] of [[-.058,.28],[.014,.33]])rock(x,y,.192,.069,.061,.041,'8e838c');
  for(const x of [-.104,.05])for(const y of [.259,.351])wheel(x,y,.105,.026,.025,'47444c');
  rock(.28,.28,.044,.127,.12,.068,'a89aa2');rock(.22,.37,.041,.086,.084,.039,'998c96');
 });
 window.farmMeshData.oilpump=mesh(({box,drum,plate,wheel})=>{
  box(0,0,0,.62,.86,.048,'a59f89');
  box(0,0,.048,.36,.78,.046,'667a70');
  for(const x of [-.115,.115]){
   plate([[-.235,.091],[-.175,.091],[.028,.585],[-.032,.585]],x,.044,'52786b');
   plate([[-.021,.585],[.028,.585],[.224,.091],[.159,.091]],x,.044,'6d9080');
   box(x,-.004,.558,.073,.106,.085,'45695f');
  }
  box(0,0,.56,.30,.116,.060,'739487');
  plate([[-.32,.50],[.345,.652],[.345,.725],[-.32,.566]],0,.11,'cd7344');
  plate([[.30,.72],[.375,.735],[.432,.687],[.449,.553],[.404,.501],[.365,.539]],0,.153,'e6a14f');
  drum(0,.409,.143,.013,.412,'d1d1b3');
  drum(0,.409,.087,.060,.062,'596f68');
  box(0,-.257,.092,.218,.193,.173,'657971');
  box(.157,-.260,.051,.125,.192,.141,'ceb15f');
  box(.223,-.260,.11,.015,.066,.029,'514a3b');
  wheel(-.122,-.262,.226,.09,.046,'a9674a');
  plate([[-.277,.21],[-.254,.223],[-.207,.531],[-.230,.534]],-.139,.023,'d8af69');
  for(const y of [-.342,.278])box(-.255,y,.05,.024,.024,.171,'d9a14d');
  for(const z of [.143,.213])box(-.255,-.032,z,.023,.645,.021,'d9a14d');
 });
 window.farmMeshData.nuclearpower=mesh(({box,drum})=>{
  box(0,0,0,.92,.88,.045,'718789');
  box(-.16,.10,.045,.49,.43,.28,'526d77');
  box(-.16,.10,.325,.54,.48,.046,'b9c9c4');
  drum(-.16,.08,.371,.19,.15,'93afaf',.12);
  drum(-.16,.08,.521,.12,.08,'bfd2ca',.052);
  for(const [x,y,h] of [[.23,-.19,.74],[.24,.15,.61]]){
   drum(x,y,.045,.15,.19,'779598',.105);
   drum(x,y,.235,.105,h-.36,'93afb0',.095);
   drum(x,y,h-.125,.095,.125,'b7c9c6',.128);
   drum(x,y,h,.13,.025,'d3dcce');
   drum(x,y,h+.025,.094,.003,'334d54');
  }
  box(-.15,.331,.06,.18,.027,.207,'263e49');
  box(-.15,.348,.176,.144,.012,.034,'e1c277');
  box(-.25,-.239,.046,.26,.18,.092,'b09154');
 });
 window.farmMeshData.powerplant=mesh(({box,drum,stack})=>{
  box(0,0,0,.82,.79,.05,'a89b8c');
  stack(.251,-.238,.05,.073,.96,'bc6e51','ecd7ad');
  stack(.255,-.059,.05,.058,.69,'ad614a','e7cda6');
  box(-.107,.018,.05,.48,.53,.44,'be7756');
  box(-.107,.018,.48,.54,.58,.075,'435e63');
  for(const y of [-.135,-.015,.105,.225])box(-.107,y,.555,.537,.015,.011,'8faaa5');
  box(-.143,.286,.07,.226,.025,.296,'5f493e');
  box(-.143,.302,.084,.170,.012,.248,'9da69f');
  for(const z of [.142,.202,.262])box(-.143,.31,z,.169,.012,.011,'687573');
  for(const y of [-.13,.061,.201])box(.134,y,.30,.016,.105,.087,'efc079');
  box(.143,.15,.167,.176,.041,.035,'d7a455');
  drum(.22,.15,.052,.025,.138,'d7a455');
  box(.195,.238,.052,.164,.155,.091,'73685c');
  box(-.24,-.264,.124,.095,.023,.142,'8a624c');
 });
 window.farmMeshData.steelmill=mesh(({box,stack})=>{
  box(0,0,0,.86,.81,.053,'8a9b91');
  box(-.009,-.038,.052,.66,.59,.56,'5789c5');
  box(-.009,-.038,.61,.725,.646,.069,'435466');
  box(-.01,-.035,.681,.605,.535,.013,'596777');
  stack(-.211,.014,.683,.064,.30,'eee4ca','b64c3c');
  stack(-.078,-.163,.683,.06,.24,'eee4ca','b64c3c');
  box(.143,-.035,.69,.204,.221,.079,'889ba6');
  box(.143,-.035,.77,.13,.149,.006,'435566');
  box(.091,.260,.064,.252,.029,.371,'303b4f');
  box(.091,.278,.068,.176,.016,.327,'dbab4d');
  box(.091,.288,.235,.097,.012,.088,'b6dce1');
  box(.148,.292,.164,.022,.013,.019,'6f5338');
  box(.091,.318,.053,.27,.112,.026,'bac4b8');
  box(.323,-.086,.16,.026,.283,.325,'30435e');
  for(const z of [.204,.258,.312,.366,.42])box(.345,-.086,z,.026,.232,.023,'9aafbb');
  for(const x of [-.185,.14])box(x,-.337,.38,.111,.022,.085,'93acc6');
 });
})();
