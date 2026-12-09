'use strict';
(() => {
 const {t,date,reason}=FarmI18n;
 const profile=document.querySelector('#farm-profile');
 const trigger=profile.querySelector('summary');
 const form=document.querySelector('#profile-form');
 const input=document.querySelector('#profile-input');
 const label=document.querySelector('#profile-name');
 const feedback=document.querySelector('#profile-feedback');
 const {nameKey:key,maxBytes,snapshot,decode,restore}=FarmSaves;
 const saves=document.querySelector('#profile-saves');
 const saveSlot=document.querySelector('#save-slot');
 const saveFeedback=document.querySelector('#save-feedback');
 const loadButton=document.querySelector('#load-game');
 const importButton=document.querySelector('#import-game');
 const fileInput=document.querySelector('#import-file');
 const dialog=document.querySelector('#load-dialog');
 const loadCopy=document.querySelector('#load-copy');
 const preview=document.body.classList.contains('reference-mode');
 const checkpointKey=()=>farmSaveKey+'.manual';
 const idleFeedback=()=>localDevelopment?t(preview?'Only for this preview.':'Stored on this browser only.'):'';
 document.querySelector('.profile-shortcuts').hidden=!localDevelopment;
 const standaloneNewGame=document.querySelector('#standalone-new-game');
 if(standaloneNewGame)standaloneNewGame.hidden=!(standalonePlay&&!localDevelopment);
 FarmI18n.onChange(()=>{feedback.textContent=idleFeedback();});
 const defaultName=label.textContent;
 let name=defaultName;
 function showName(){
  label.textContent=input.value=name;
  label.hidden=name===defaultName;
  trigger.setAttribute('aria-describedby', (label.hidden?'':'profile-name ')+'profile-location profile-cash');
 }
 try {
  const saved=preview?null:localStorage.getItem(key)?.trim();
  if(saved&&saved.length<=input.maxLength)name=saved;
 }catch{}
 showName();
 feedback.textContent=idleFeedback();
 function resetEditor(){
  input.value=name;
  input.setCustomValidity('');
  feedback.textContent=idleFeedback();
 }
 trigger.addEventListener('click',()=>{if(profile.open)resetEditor();});
 input.addEventListener('input',()=>input.setCustomValidity(''));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const next=input.value.trim();
  if(!next||next.length>input.maxLength){
   input.setCustomValidity(t(next?'Use 32 characters or fewer.':'Enter a display name.'));
   input.reportValidity();
   return;
  }
  try{if(!preview)localStorage.setItem(key,next);}
  catch{feedback.textContent=t('This browser could not save your name.');return;}
  name=next;
  showName();
  feedback.textContent=t(preview?'Display name updated for this preview.':'Display name saved.');
 });
 function close(restoreFocus=false){
  resetEditor();
  profile.open=false;
  if(restoreFocus)trigger.focus();
 }
 profile.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&profile.open){event.preventDefault();close(true);}
 });
 function dismissOutside(event){
  if(profile.open&&!dialog.open&&!event.target.closest?.('dialog[open]')&&!profile.contains(event.target))close();
 }
 document.addEventListener('pointerdown',dismissOutside);
 document.addEventListener('focusin',dismissOutside);
 saves.hidden=preview||!localDevelopment;
 document.querySelector('#preview-save-note').hidden=!preview;
 if(preview)return;
 let pending=null, loadOpener=null;
 function saveMessage(text,error=false){
  saveFeedback.textContent=reason(text);
  saveFeedback.toggleAttribute('data-error',error);
 }
 function timestamp(checkpoint){
  return date(checkpoint.savedAt);
 }
 function refreshSlot(){
  loadButton.disabled=true;
  try{
   const raw=platform.load(checkpointKey());
   if(raw===null){saveSlot.textContent=t('No manual save yet.');return;}
   saveSlot.textContent=t('Saved {date}',{date:timestamp(decode(raw,startingFarm.mode))});
   loadButton.disabled=false;
  }catch{saveSlot.textContent=t('Manual save unavailable. Save again or import a backup.');}
 }
 function askToLoad(checkpoint,opener){
  pending=checkpoint;
  loadOpener=opener;
  loadCopy.textContent=t('Load “{name}” from {date}? This replaces the current farm and the display name. Changes made since that save will be lost.',{name:checkpoint.name,date:timestamp(checkpoint)});
  dialog.showModal();
 }
 document.querySelector('#save-game').addEventListener('click',()=>{
  try{if(!platform.save(checkpointKey(),snapshot(s,name)))throw new Error('Local save failed');}
  catch{saveMessage('Could not save in this browser. Try Export file instead.',true);return;}
  refreshSlot();
  saveMessage('Manual save updated. Autosave will not overwrite it.');
 });
 loadButton.addEventListener('click',()=>{
  try{askToLoad(decode(platform.load(checkpointKey()),startingFarm.mode),loadButton);}
  catch{refreshSlot();saveMessage('Could not read the manual save. Try importing a backup.',true);}
 });
 document.querySelector('#export-game').addEventListener('click',()=>{
  try{
   const data=snapshot(s,name);
   const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
   const anchor=document.createElement('a');
   anchor.href=url;
   anchor.download='rillbarrow-'+startingFarm.id+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
   document.body.append(anchor);
   try{anchor.click();}finally{anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),30_000);}
   saveMessage('Download started. Keep the file to restore this farm later.');
  }catch{saveMessage('Could not export this farm.',true);}
 });
 importButton.addEventListener('click',()=>fileInput.click());
 fileInput.addEventListener('change',async()=>{
  const file=fileInput.files[0];
  fileInput.value='';
  if(!file)return;
  if(file.size>maxBytes){saveMessage('This save file is too large.',true);return;}
  let checkpoint;
  try{checkpoint=decode(await file.text(),startingFarm.mode);}
  catch(error){saveMessage(error instanceof Error&&/^(?:This save file is too large\.|This save file uses an unsupported format version\.|This is not a valid Rillbarrow save file\.|Open (?:First Build|Town Progression|AnariStudio Orchard|The Mill at the Bend|the regular farm) to load this save\.)$/.test(error.message)?error.message:'Could not read this file.',true);return;}
  if(!dialog.open){profile.open=true;askToLoad(checkpoint,importButton);}
 });
 document.querySelector('#confirm-load').addEventListener('click',()=>{
  if(!pending)return;
  // An older manual save or import cannot reopen a used offer in the active slot.
  const checkpoint=s.emergencyFuelClaimed&&!pending.farm.emergencyFuelClaimed?
   {...pending,farm:{...pending.farm,emergencyFuelClaimed:true}}:pending;
  try{platform.restoreCheckpoint(restore,farmSaveKey,checkpoint);}
  catch{dialog.close();saveMessage('Could not restore the farm in this browser. The current farm was not changed.',true);return;}
  label.textContent=name=pending.name;
  resetEditor();
  restoreFarm(checkpoint.farm);
  dialog.close();
  saveMessage('Farm loaded. Autosave will continue from here.');
 });
 dialog.addEventListener('close',()=>{
  pending=null;
  (profile.open&&loadOpener&&!loadOpener.disabled?loadOpener:trigger).focus({preventScroll:true});
  loadOpener=null;
 });
 profile.addEventListener('toggle',()=>{if(profile.open)refreshSlot();});
 window.addEventListener('storage',event=>{if(event.key===checkpointKey()||event.key===null)refreshSlot();});
 FarmI18n.onChange(refreshSlot);
 refreshSlot();
})();
