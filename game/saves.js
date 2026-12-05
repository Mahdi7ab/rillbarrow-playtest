'use strict';

// A portable checkpoint envelope, separate from the simulation's save schema.
const FarmSaves=(()=>{
 const sim=typeof module==='undefined'?{valid,migrate,firstBuild,townProgression,orchardProfile,millAtTheBend}:require('./sim.js');
 const format='rillbarrow-checkpoint', version=1, maxBytes=1024*1024;
 const nameKey='rillbarrow.profile.name';
 function validName(name){return typeof name==='string'&&name.trim()===name&&name.length>0&&name.length<=32;}
 function snapshot(farm,name,now=Date.now()){
  if(!validName(name)||!sim.valid(farm))throw new Error('This farm could not be saved.');
  const text=JSON.stringify({format,version,savedAt:new Date(now).toISOString(),name,farm});
  enforceSize(text);
  return text;
 }
 function enforceSize(text){
  if(text.length>maxBytes||new TextEncoder().encode(text).length>maxBytes)throw new Error('This save file is too large.');
 }
 function decode(text,mode){
  const invalid=()=>new Error('This is not a valid Rillbarrow save file.');
  if(typeof text!=='string')throw invalid();
  enforceSize(text);
  let data;
  try{data=JSON.parse(text);}catch{throw invalid();}
  if(data?.format!==format)throw invalid();
  if(data.version!==version)throw new Error('This save file uses an unsupported format version.');
  if(!validName(data.name)||typeof data.savedAt!=='string'||!Number.isFinite(Date.parse(data.savedAt)))throw invalid();
  let farm=data.farm;
  try{
   if(!sim.valid(farm))farm=sim.migrate(farm);
   if(!sim.valid(farm))throw invalid();
  }catch{throw invalid();}
  if(farm.mode!==mode){
   const location=farm.mode===sim.firstBuild.mode?'First Build':
    farm.mode===sim.townProgression.mode?'Town Progression':
    farm.mode===sim.orchardProfile.mode?'AnariStudio Orchard':
    farm.mode===sim.millAtTheBend.mode?'The Mill at the Bend':'the regular farm';
   throw new Error('Open '+location+' to load this save.');
  }
  return {farm,name:data.name,savedAt:data.savedAt};
 }
 function restore(storage,farmKey,{name,farm}){
  const json=JSON.stringify(farm), previousName=storage.getItem(nameKey);
  storage.setItem(nameKey,name);
  try{storage.setItem(farmKey,json);}catch(error){
   if(previousName===null)storage.removeItem(nameKey);else storage.setItem(nameKey,previousName);
   throw error;
  }
 }
 // Explicit allowlist; never sync profile identity, study data or entitlements.
 function cloudSlots(presets,load){
  const checked=fn=>raw=>{
   if(typeof raw!=='string')return false;
   try{enforceSize(raw);return !!fn(raw);}catch{return false;}
  };
  return Object.fromEntries(presets.flatMap(preset=>[
   [preset.key,checked(raw=>load(raw,preset))],
   [preset.key+'.manual',checked(raw=>decode(raw,preset.mode))],
  ]));
 }
 return {snapshot,decode,restore,cloudSlots,nameKey,maxBytes};
})();
if(typeof module!=='undefined')module.exports=FarmSaves;
