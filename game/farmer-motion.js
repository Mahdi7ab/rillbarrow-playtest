// Replay observed worker states without changing the town or its save.
var FarmFarmerMotion=(()=>{
 'use strict';
 const restingAngle=Math.PI/2, cycle=Math.PI*2, cutContact=.62;
 const clamp=t=>Math.max(0,Math.min(1,t));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t);
 function snapshot(worker,pose){
  if(!worker||!pose)return null;
  const {x,y,inside,cutPlot}=pose, {load,delay,work=0}=worker;
  return {x,y,inside,load,delay,work,...(cutPlot===undefined?{}:{cutPlot})};
 }
 function create(state=null){
  let settled=state, angle=restingAngle, clips=[], heldAt=null;
  function record(states,start,instant=false){
   // A grass step spends two ticks in transit; keep its second half across a batch boundary.
   clips=instant?[]:clips.filter(c=>c.end>start&&c.move&&states[0]?.delay&&c.to.x===states[0].x&&c.to.y===states[0].y);
   const slot=1000/(states.length-1);
   const continued=clips[0];
   if(continued){
    const progress=clamp((start-continued.begin)/(continued.end-continued.begin));
    continued.end=start+slot;
    continued.begin=start-progress*slot/(1-progress);
   }
   for(let j=1;j<states.length;j++){
    const from=states[j-1],to=states[j];
    // Door coordinates are fractional, but each endpoint still belongs to its plot.
    const adjacent=!!(from&&to&&Math.abs(Math.round(to.x)-Math.round(from.x))+Math.abs(Math.round(to.y)-Math.round(from.y))===1);
    const move=adjacent&&!(from.inside&&to.inside);
    const facing=move?Math.atan2(to.y-from.y,to.x-from.x):angle;
    const action=!!(from&&to&&from.load!==to.load);
    const cutPlot=action&&!from.load?to.cutPlot:undefined;
    const work=!!(from&&to&&from.work!==to.work);
    const jump=!from||!to||(!move&&(from.x!==to.x||from.y!==to.y||from.inside!==to.inside));
    if(!instant&&(move||(from!==to&&jump)||action||work)){
     const begin=start+(j-1)*slot;
     // A harvest or watering step reaches the crop center before the action changes cargo.
     if(move&&action&&!from.inside&&!to.inside){
      const arrival=begin+slot*(cutPlot===undefined?.7:.56), atCenter={...to,load:from.load,work:from.work};
      clips.push({from,to:atCenter,angle,facing,move,action:false,begin,end:arrival},
       {from:atCenter,to,angle:facing,facing,move:false,action,cutPlot,begin:arrival,end:begin+slot});
     }else{
      // Zero-length clips hold the previous pose until the tick of a spawn, removal or jump.
      clips.push({from,to,angle,facing,move,action,cutPlot,begin,end:begin+(move?slot*(to.delay?2:1):jump?0:slot*.82)});
     }
    }
    settled=to;
    angle=facing;
   }
  }
  function rest(state,facing){
   if(!state||state.inside)return null;
   const {x,y,load,work}=state;
   return {x,y,load,angle:facing,stride:0,lift:0,work,active:false};
  }
  function sample(now){
   const held=heldAt!==null;
   if(held)now=heldAt;
   const clip=clips.find(({end})=>now<end);
   if(!clip)return rest(settled,angle);
   const {from,to,move,action,cutPlot,begin,end}=clip;
   if(now<begin)return rest(from,clip.angle);
   const t=clamp((now-begin)/(end-begin));
   const turn=clip.facing-clip.angle;
   const angleDelta=Math.atan2(Math.sin(turn),Math.cos(turn));
   const stride=move?Math.sin(cycle*t):0;
   const door=move&&(from.inside!==to.inside);
   // Fade just short of the authored threshold. Change cargo out of sight on a door visit.
   const approach=from.inside?1-t:t;
   const opacity=door?1-ease(clamp((approach-.72)/.28)):1;
   const cutting=cutPlot!==undefined&&t<cutContact;
   return {
    x:mix(from.x,to.x,t),y:mix(from.y,to.y,t),
    load:action&&!door&&t>=(cutPlot===undefined?.5:cutContact)?to.load:from.load,
    angle:clip.angle+angleDelta*ease(clamp(t*4)),
    stride,
    lift:stride**2,
    work:Math.max(mix(from.work,to.work,t),action&&!door?Math.sin(Math.PI*t)**2:0),
    ...(cutting?{cut:t/cutContact}:{}),
    ...(door?{opacity}:{}),active:!held
   };
  }
  function pause(now){if(heldAt===null)heldAt=now;}
  function resume(now){
   if(heldAt===null)return;
   const elapsed=now-heldAt;
   for(const clip of clips){clip.begin+=elapsed;clip.end+=elapsed;}
   heldAt=null;
  }
  function holdTrees(now,plots){
   // Even a later tick in a fast-play batch must not show its stump early.
   const time=heldAt??now;
   for(const c of clips)if(c.cutPlot!==undefined&&time<c.begin+(c.end-c.begin)*cutContact)plots.add(c.cutPlot);
  }
  return {record,sample,pause,resume,holdTrees,pending:now=>heldAt===null&&now<(clips.at(-1)?.end??-Infinity),settle(){clips=[];}};
 }
 const equal=(a,b)=>a===b||!!(a&&b&&a.x===b.x&&a.y===b.y&&a.inside===b.inside&&a.load===b.load&&a.delay===b.delay&&a.work===b.work&&a.cutPlot===b.cutPlot);
 function createFleet(){
  const tracks=new Map();
  let pausedAt=null;
  function ensure(id,home,state){
   if(!tracks.has(id)){
    const track=create(state);
    if(pausedAt!==null)track.pause(pausedAt);
    tracks.set(id,{home,state,track});
   }
   return tracks.get(id);
  }
  function sync(frame,now,force=false){
   for(const id of tracks.keys())if(!frame.has(id))tracks.delete(id);
   for(const [id,{home,state}] of frame){
    const entry=ensure(id,home,state);
    if(force||!equal(state,entry.state))entry.track.record([state,state],now,true);
    Object.assign(entry,{home,state});
   }
  }
  function record(frames,now,instant=false){
   const seen=new Map();
   for(const frame of frames)for(const [id,{home}] of frame)seen.set(id,home);
   for(const id of tracks.keys())if(!seen.has(id))tracks.delete(id);
   for(const [id,home] of seen){
    const states=frames.map(frame=>frame.get(id)?.state??null);
    const entry=ensure(id,home,states[0]), state=states.at(-1);
    entry.track.record(states,now,instant);
    Object.assign(entry,{home,state});
   }
  }
  function sample(now){
   const workers=[], standingCuts=new Set();
   let moving=false;
   for(const [id,{home,state,track}] of tracks){
    const pose=track.sample(now), pending=track.pending(now);
    if(pose)workers.push({id,home,pose});
    track.holdTrees(now,standingCuts);
    moving ||= pending;
    if(!state&&!pending&&pausedAt===null)tracks.delete(id);
   }
   return {workers,moving,...(standingCuts.size?{standingCuts}:{})};
  }
  return {sync,record,sample,pause(now){pausedAt=now;for(const {track} of tracks.values())track.pause(now);},
   resume(now){for(const {track} of tracks.values())track.resume(now);pausedAt=null;}};
 }
 return {create,snapshot,createFleet};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FarmFarmerMotion;
