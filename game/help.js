'use strict';
(()=>{
 const $=selector=>document.querySelector(selector);
 const opener=$('#open-farm-help'), dialog=$('#farm-help'), profile=$('#farm-profile');
 const search=$('#farm-help-search'), picker=$('#farm-help-topic'), article=$('#farm-help-entry');
 const scroll=$('#farm-help-body'), back=$('#farm-help-back');
 const locale=FarmI18n, {t,good,number}=locale;
 const titleOf=item=>locale.name(item.key,item.title);
 let entries,byKey,catalogPending;
 function loadCatalog(){
  if(typeof FarmHelp!=='undefined')return Promise.resolve();
  if(!catalogPending)catalogPending=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='help-catalog.js';
   script.onload=()=>typeof FarmHelp==='undefined'?reject():resolve();
   script.onerror=reject;
   document.head.append(script);
  }).catch(()=>{catalogPending=null;throw new Error('Help catalog unavailable');});
  return catalogPending;
 }
 function refresh(){
  entries=FarmHelp.entries(s.mode,locale).sort((a,b)=>titleOf(a).localeCompare(titleOf(b),locale.language));
  byKey=new Map(entries.map(item=>[item.key,item]));
  if(dialog.open)render();
 }
 let key='wheat',history=[];
 function element(tag,text){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;}
 function list(tag,items){const list=element(tag);list.append(...items.map(text=>element('li',text)));return list;}
 function topicButton(item,label){
  const button=element('button',titleOf(item));button.type='button';
  if(label)button.setAttribute('aria-label',label);
  button.onclick=()=>{history.push({key,query:search.value});key=item.key;search.value='';render(true);};
  return button;
 }
 function render(focus=false){
  const results=FarmHelp.search(entries,search.value,locale);
  if(!results.some(item=>item.key===key))key=results[0]?.key;
  picker.replaceChildren(...results.map(item=>{const option=element('option',titleOf(item));option.value=item.key;return option;}));
  picker.disabled=!results.length;picker.value=key??'';
  $('#farm-help-empty').hidden=!!results.length;
  article.hidden=!results.length;back.hidden=!history.length;
  if(!key){article.replaceChildren();return;}
  const item=byKey.get(key), title=element('h3',titleOf(item));
  title.id='farm-help-entry-title';title.tabIndex=-1;
  article.replaceChildren(title,element('h4',t('How to build')),list('ol',item.buildSteps));
  if(item.work.length)article.append(element('h4',t('How it works')),list('ul',item.work));
  for(const section of item.sections??[]){
   article.append(element('h4',section.heading),list('ul',section.lines));
   if(section.links){
    const topics=element('div');topics.className='farm-help-sources';
    topics.append(...section.links.map(id=>topicButton(byKey.get(id))));
    article.append(topics);
   }
  }
  if(item.recipes.length){
   article.append(element('h4',t('Recipes')));
   const recipes=element('ul');recipes.className='farm-help-recipes';
   const query=search.value.trim().toLowerCase();
   const matches=batch=>query&&locale.matches(query,batch.output,good(batch.output));
   const batches=[...item.recipes].sort((a,b)=>Number(Boolean(matches(b)))-Number(Boolean(matches(a))));
   for(const batch of batches){
    const card=element('li'), inputs=Object.entries(batch.inputs);
    card.append(element('strong',good(batch.output)),element('small',t('{ticks} farm seconds',{ticks:number(batch.ticks)})+(key==='mill'?t(' at base speed'):'')),
     element('p',(inputs.length?t('Needs {inputs}',{inputs:inputs.map(([name,count])=>number(count)+' '+good(name)).join(' + ')}):t('No ingredients'))+' · '+t('Output: {destination}',{destination:FarmHelp.destination(key,batch,locale)})));
    const sources=inputs.flatMap(([good])=>FarmHelp.sources(entries,good).map(source=>[good,source])).filter(([,source])=>source.key!==key);
    if(sources.length){
     const topicButtons=element('div');topicButtons.className='farm-help-sources';
     for(const [good,source] of sources)topicButtons.append(topicButton(source,t('How to get {good}: {source}',{good:locale.good(good),source:titleOf(source)})));
     card.append(topicButtons);
    }
    recipes.append(card);
   }
   article.append(recipes);
  }
  scroll.scrollTop=0;
  if(focus)title.focus({preventScroll:true});
 }
 locale.onChange(()=>{if(entries)refresh();});
 opener.onclick=async()=>{
  if(opener.disabled||dialog.open)return;
  opener.disabled=true;
  const feedback=$('#profile-feedback');
  try{await loadCatalog();}
  catch{feedback.textContent=t('Farm Help could not load. Try again.');return;}
  finally{opener.disabled=false;}
  // The player may have closed the profile or opened another panel while loading.
  if(!profile.open||document.querySelector('dialog[open]'))return;
  feedback.textContent='';
  search.value='';history=[];refresh();render();opener.focus({preventScroll:true});dialog.showModal();
 };
 search.oninput=()=>render();
 picker.onchange=()=>{key=picker.value;render();};
 back.onclick=()=>{const previous=history.pop();if(!previous)return;key=previous.key;search.value=previous.query;render(true);};
 dialog.addEventListener('close',()=>{(profile.open?opener:profile.querySelector('summary')).focus({preventScroll:true});});
})();
