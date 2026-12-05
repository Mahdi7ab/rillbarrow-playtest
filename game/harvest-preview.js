'use strict';
(() => {
 let controls, available=false;

 function bindControls(){
  const profile=document.querySelector('#farm-profile');
  const summary=document.querySelector('#farm-profile > summary');
  const opener=document.querySelector('#open-harvest-preview');
  const dialog=document.querySelector('#harvest-preview');
  const art=document.querySelector('#harvest-preview-art');
  const unavailable=document.querySelector('#harvest-preview-art-unavailable');
  if(!profile||!summary||!opener||typeof dialog?.showModal!=='function'||!art||!unavailable)return;

  let artRequested=false;
  art.addEventListener('error',()=>{
   art.hidden=true;
   unavailable.hidden=false;
  });
  opener.addEventListener('click',()=>{
   if(!available||!profile.open||dialog.open)return;
   opener.focus?.({preventScroll:true});
   dialog.showModal();
   if(!artRequested){
    artRequested=true;
    art.hidden=false;
    art.setAttribute('src','assets/harvest-style-concept.svg');
   }
  });
  dialog.addEventListener('close',()=>{
   if(!dialog.open)(available&&profile.open?opener:summary).focus?.({preventScroll:true});
  });
  return {summary,opener,dialog};
 }

 window.FarmHarvestPreview=Object.freeze({
  sync({enabled,level}){
   const next=enabled===true&&level>=2;
   if(next===available)return;
   controls??=bindControls();
   if(!controls)return;
   const {summary,opener,dialog}=controls;
   available=next;
   if(!available&&document.activeElement===opener)summary.focus?.({preventScroll:true});
   opener.hidden=!available;
   if(!available&&dialog.open)dialog.close();
  }
 });
})();
