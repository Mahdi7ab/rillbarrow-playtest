// Original low-poly Worker House for the rotating map. The shop keeps its fixed portrait.
(() => {
  'use strict';
  const points=[], faces=[];
  function polygon(poly,palette){
    const color=parseInt(palette,16), index=points.length/3;
    for(const vertex of poly)points.push(...vertex.map(v=>Math.round(v*16384)));
    for(let i=1;i<poly.length-1;i++){
      for(const id of [index,index+i,index+i+1])faces.push(id&255,id>>8);
      faces.push(color>>16,(color>>8)&255,color&255);
    }
  }
  function box(x0,y0,z0,x1,y1,z1,[front,side,top]){
    const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
    for(const [ids,color] of [[[0,1,5,4],side],[[1,2,6,5],side],[[2,3,7,6],front],[[3,0,4,7],front],[[4,5,6,7],top]])polygon(ids.map(i=>v[i]),color);
  }
  box(-.32,-.35,0,.32,.40,.05,['a39984','8f8978','c7ba9d']);
  box(-.25,-.28,.05,.25,.28,.52,['28919f','1e6e82','61acb3']);
  const left=[-.30,.41], peak=[0,1.05], right=[.30,.41];
  for(const [y,color] of [[-.31,'227081'],[.31,'429eaa']])polygon([left,peak,right].map(([x,z])=>[x,y,z]),color);
  for(const [[a,az],[b,bz],color] of [[left,peak,'424c54'],[peak,right,'303942']]){
    polygon([[a,-.35,az],[b,-.35,bz],[b,.35,bz],[a,.35,az]],color);
  }
  box(-.079,.311,.05,.085,.334,.36,['463b31','353232','647677']);
  box(-.018,.311,.46,.033,.337,.54,['a4d5ce','6598a0','e0ebc1']);
  box(.25,-.12,.20,.267,.04,.35,['a5d1c5','9dc6bd','cae2d0']);
  box(.115,-.182,.68,.209,-.064,.996,['a4644c','834b3d','553a34']);
  box(.104,-.192,.991,.22,-.052,1.032,['ba7f63','985e48','69564b']);
  const base64=bytes=>btoa(String.fromCharCode(...bytes));
  window.farmMeshData.workerhouse=[base64(points.flatMap(v=>[v&255,(v>>8)&255])),base64(faces)];
})();
