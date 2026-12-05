// Use classic scripts for both startup and deferred geometry, including file://.
// Screen anchor = projected center of the ground tile, in the caller's canvas units.
(() => {
  'use strict';
  const models = new Map(), frames = new Map();
  const deferred = new Set(window.farmDeferredMeshes), requested = new Map();
  const scriptBase = document.currentScript?.src;
  function requestModel(key) {
    if (!scriptBase || !deferred.has(key) || requested.has(key)) return;
    const script = document.createElement('script');
    const finish = () => {
      // A missing chunk or registration leaves the existing sprite fallback available.
      requested.set(key, 'settled');
      script.remove();
      window.dispatchEvent(new Event('farmmeshsettled'));
    };
    requested.set(key, 'pending');
    script.onload = script.onerror = finish;
    script.src = new URL('meshes/' + key + '.js', scriptBase).href;
    document.head.append(script);
  }
  window.farmMeshPending = key => requested.get(key) === 'pending';
  const elevation = 94.3/77;
  let pixelsPerHalf = 96;
  let projected = new Float64Array(0), depthBuffer = new Float64Array(0);
  window.setFarmMeshScale = physicalHalf => {
    // Raster close to the displayed pixel density. Keep high zoom at full detail.
    if (Number.isFinite(physicalHalf) && physicalHalf > 0) {
      pixelsPerHalf = physicalHalf <= 32 ? 48 : physicalHalf <= 56 ? 64 : 96;
    }
  };
  const fullTurn = 2*Math.PI, yawBuckets = 80, yawStep = fullTurn/yawBuckets;
  // Estimate RGBA canvas backing plus exact hit-mask bytes, with a second
  // cap for per-entry overhead. Neither limit counts transient raster buffers.
  const maxFrameBytes = 24*1024*1024, maxFrames = 384;
  let frameBytes = 0;
  function yawBucket(yaw) {
    // Nearest 4.5° heading (at most 2.25° off). Keep 45°/90° turns and
    // the 18° home view on bucket centers, and wrap both sides of zero.
    return (Math.round((yaw%fullTurn)/yawStep)+yawBuckets)%yawBuckets;
  }
  const frameId = (key,bucket) => key+':'+bucket+':'+pixelsPerHalf;
  function cachedFrame(key,yaw) {
    if(typeof key!=='string' || !Number.isFinite(yaw)) return undefined;
    return frames.get(frameId(key,yawBucket(yaw)));
  }
  function bytes(text) {
    const s = atob(text), b = new Uint8Array(s.length);
    for (let i=0; i<s.length; i++) b[i]=s.charCodeAt(i);
    return new DataView(b.buffer);
  }
  function model(key) {
    if (models.has(key)) return models.get(key);
    const data = window.farmMeshData;
    if (!data || !Object.hasOwn(data,key)) { requestModel(key); return null; }
    const verts=bytes(data[key][0]), faces=bytes(data[key][1]);
    const pos=new Float64Array(verts.byteLength/2);
    for (let i=0;i<pos.length;i++) pos[i]=verts.getInt16(i*2,true)/16384;
    const result={pos,faces}; models.set(key,result); return result;
  }
  function render({pos,faces},yaw) {
    const c=Math.cos(yaw), s=Math.sin(yaw);
    if (projected.length<pos.length) projected=new Float64Array(pos.length);
    const p=projected;
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(let i=0;i<pos.length;i+=3){
      const x=c*pos[i]-s*pos[i+1], y=s*pos[i]+c*pos[i+1], z=pos[i+2];
      const u=p[i]=(x-y)*pixelsPerHalf, v=p[i+1]=((x+y)/2-z*elevation)*pixelsPerHalf;
      p[i+2]=x+y+z/elevation;
      left=Math.min(left,u); right=Math.max(right,u); top=Math.min(top,v); bottom=Math.max(bottom,v);
    }
    left=Math.floor(left)-1; top=Math.floor(top)-1;
    const canvas=document.createElement('canvas'), w=canvas.width=Math.ceil(right)-left+1, h=canvas.height=Math.ceil(bottom)-top+1;
    const ctx=canvas.getContext('2d'), image=ctx.createImageData(w,h), rgba=image.data;
    if (depthBuffer.length<w*h) depthBuffer=new Float64Array(w*h);
    const depth=depthBuffer;
    depth.fill(-Infinity,0,w*h);
    for(let i=0;i<faces.byteLength;i+=9){
      const a=3*faces.getUint16(i,true), b=3*faces.getUint16(i+2,true), d=3*faces.getUint16(i+4,true);
      const ax=p[a]-left, ay=p[a+1]-top, bx=p[b]-left, by=p[b+1]-top, dx=p[d]-left, dy=p[d+1]-top;
      const ux=by-dy, uy=dx-bx, vx=dy-ay, vy=ax-dx;
      const det=ux*vy+uy*(ay-dy);
      if(Math.abs(det)<1e-8) continue;
      const x0=Math.ceil(Math.min(ax,bx,dx)-.5),x1=Math.floor(Math.max(ax,bx,dx)-.5);
      const y0=Math.ceil(Math.min(ay,by,dy)-.5),y1=Math.floor(Math.max(ay,by,dy)-.5);
      const red=faces.getUint8(i+6),green=faces.getUint8(i+7),blue=faces.getUint8(i+8);
      const za=p[a+2], zb=p[b+2], zd=p[d+2];
      for(let y=y0;y<=y1;y++){
        const py=y+.5-dy, uRow=uy*py, vRow=vy*py;
        // Hoist row terms without reordering the floating-point barycentric
        // sums or replacing division: either can change edge/depth ties.
        for(let x=x0,j=y*w+x0;x<=x1;x++,j++){
          const px=x+.5-dx;
          const u=(ux*px+uRow)/det;
          if(u<-1e-9) continue;
          const v=(vx*px+vRow)/det, t=1-u-v;
          if(v<-1e-9||t<-1e-9) continue;
          const z=u*za+v*zb+t*zd;
          if(z<depth[j]) continue;
          const k=j*4;
          depth[j]=z;rgba[k]=red;rgba[k+1]=green;rgba[k+2]=blue;rgba[k+3]=255;
        }
      }
    }
    ctx.putImageData(image,0,0);
    const mask=new Uint8Array(Math.ceil(w*h/8));
    for(let i=0;i<w*h;i++) if(rgba[i*4+3]) mask[i>>3]|=1<<(i&7);
    return {canvas,left,top,mask,bytes:rgba.byteLength+mask.byteLength};
  }
  function frameFor(key,yaw){
    const bucket=yawBucket(yaw), id=frameId(key,bucket);
    let frame=frames.get(id);
    if(frame) frames.delete(id);
    else {
      const m=model(key); if(!m) return false;
      frame=render(m,bucket*yawStep);
      // A single frame fits: packed coordinates are signed 16-bit / 16384.
      while(frames.size>=maxFrames || frameBytes+frame.bytes>maxFrameBytes){
        const oldest=frames.keys().next().value;
        frameBytes-=frames.get(oldest).bytes;
        frames.delete(oldest);
      }
      frameBytes+=frame.bytes;
    }
    frames.set(id,frame);
    return frame;
  }
  window.drawFarmMesh=function(cx,key,screenX,screenY,half,yaw=0){
    if(!cx || typeof cx.drawImage!=='function' || typeof key!=='string' || ![screenX,screenY,half,yaw].every(Number.isFinite) || half<=0) return false;
    const frame=frameFor(key,yaw);if(!frame)return false;
    const k=half/pixelsPerHalf,{canvas,left,top}=frame;
    cx.drawImage(canvas,screenX+left*k,screenY+top*k,canvas.width*k,canvas.height*k);return true;
  };
  window.farmMeshRoof=function(key,half,yaw=0){
    const frame=cachedFrame(key,yaw);
    return frame?frame.top*half/pixelsPerHalf:null;
  };
  window.hitFarmMesh=function(key,x,y,half,yaw=0){
    // Match the cached draw silhouette; never rasterize while picking.
    const frame=cachedFrame(key,yaw);if(!frame)return false;
    const {canvas,left,top,mask}=frame, k=pixelsPerHalf/half;
    const u=Math.floor(x*k-left), v=Math.floor(y*k-top);
    if(!(u>=0&&u<canvas.width&&v>=0&&v<canvas.height)) return false;
    const i=v*canvas.width+u;
    return (mask[i>>3]&(1<<(i&7)))!==0;
  };
})();
