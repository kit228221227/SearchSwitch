'use strict';

function cleanBookmarks(list){
  const out=[],seen=new Set();
  for(const entry of Array.isArray(list)?list:[]){
    if(!entry || typeof entry.id!=='string' || !assetId.test(entry.id) || seen.has(entry.id) ||
      typeof entry.name!=='string' || (entry.url!=='' && !validHttps(entry.url))) continue;
    const item={id:entry.id,name:entry.name.slice(0,160),url:entry.url,parent:typeof entry.parent==='string'?entry.parent:''};
    if(typeof entry.icon==='string' && entry.icon.length<=150000 &&
      /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(entry.icon))item.icon=entry.icon;
    if(typeof entry.siteIcon==='string' && entry.siteIcon.length<=150000 &&
      /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(entry.siteIcon)) item.siteIcon=entry.siteIcon;
    out.push(item);seen.add(item.id);
  }
  const folders=new Map(out.filter(b=>!b.url).map(b=>[b.id,b]));
  for(const item of out){
    let parent=item.parent;
    const path=new Set([item.id]);
    while(parent){
      if(path.has(parent) || !folders.has(parent)){item.parent='';break;}
      path.add(parent);parent=folders.get(parent).parent;
    }
  }
  return out;
}
let bookmarkDraft,draggedBookmark,bookmarkUndo,bookmarkClipboard;
const bookmarkChildren=id=>settings.bookmarks.filter(b=>b.parent===id);
const bookmarkById=id=>settings.bookmarks.find(b=>b.id===id);
function inBookmarkFolder(node,id){
  while(node){
    if(node.id===id) return true;
    node=bookmarkById(node.parent);
  }
  return false;
}
function changeBookmarks(change){
  bookmarkUndo=structuredClone(settings.bookmarks);
  change();
  $('bookmarkPopup').hidePopover();
  renderBookmarks();
  save();
}
function moveBookmark(item,parent,before){
  if(!item || item===before || inBookmarkFolder(bookmarkById(parent),item.id)) return;
  changeBookmarks(()=>{
    settings.bookmarks=settings.bookmarks.filter(b=>b!==item);
    item.parent=parent;
    if(before) settings.bookmarks.splice(settings.bookmarks.indexOf(before),0,item);
    else settings.bookmarks.push(item);
  });
}
function bookmarkTarget(node,parent,before){
  node.addEventListener('dragover',e=>{
    if(!draggedBookmark) return;
    e.preventDefault();e.stopPropagation();
    node.classList.add('receiving');
  });
  node.addEventListener('dragleave',()=>node.classList.remove('receiving'));
  node.addEventListener('drop',e=>{
    if(!draggedBookmark) return;
    e.stopPropagation();e.preventDefault();
    node.classList.remove('receiving');
    const onEdge=before && !before.url && e.clientX-node.getBoundingClientRect().left<18;
    moveBookmark(draggedBookmark,onEdge?before.parent:parent,onEdge||before?.url?before:null);
    draggedBookmark=null;
  });
}
function bookmarkTile(item){
  const node=el(item.url?'a':'button','bookmark-tile');
  node.title=item.name || item.url;
  if(item.url){
    node.href=item.url;
    node.rel='noreferrer noopener';
    const icon=el('span','bookmark-icon');
    styleShortcutMark(icon,{...item,name:item.name||new URL(item.url).hostname},false);
    node.append(icon);
  }else{
    node.append(el('span','bookmark-folder',''));
    node.addEventListener('click',()=>bookmarkMenu(node,item.id));
  }
  node.append(el('span','bookmark-title',item.name));
  node.setAttribute('aria-label',node.title);
  node.draggable=true;
  node.addEventListener('dragstart',e=>{
    draggedBookmark=item;
    e.dataTransfer.setData('application/x-searchswitch-bookmark',item.id);
    e.dataTransfer.effectAllowed='move';
  });
  node.addEventListener('dragend',()=>{draggedBookmark=null;});
  node.addEventListener('contextmenu',e=>{
    e.preventDefault();e.stopPropagation();bookmarkMenu(node,item.parent,item,e);
  });
  bookmarkTarget(node,item.url?item.parent:item.id,item);
  return node;
}
function applyBookmarkColor(color){
  const bar=$('bookmarkBar');
  bar.style.backgroundColor=color;
  if(color) bar.style.setProperty('--bar-ink',isLightColor(color)?'#000':'#fff');
  else bar.style.removeProperty('--bar-ink');
}
function renderBookmarkColor(){
  $('bookmarkColorControls').hidden=!settings.bookmarksEnabled;
  $('pickBarColor').hidden=typeof window.EyeDropper!=='function';
  $('bookmarkColor').value=settings.bookmarkColor || getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
  $('resetBarColor').disabled=!settings.bookmarkColor;
}
function saveBookmarkColor(color){
  settings.bookmarkColor=color;
  $('barColorError').textContent='';
  applyBookmarkColor(color);
  renderBookmarkColor();
  save();
}
function renderBookmarks(){
  applyBookmarkColor(settings.bookmarkColor);
  const bar=$('bookmarkBar');
  bar.hidden=!settings.bookmarksEnabled;
  if(bar.hidden) return;
  bar.replaceChildren();
  const more=el('button','bookmark-more','⋮');
  more.setAttribute('aria-label',t('Закладки'));
  more.addEventListener('click',()=>bookmarkMenu(more,''));
  bar.append(more);
  for(const item of bookmarkChildren('')){
    const tile=bookmarkTile(item);
    bar.insertBefore(tile,more);
    if(bar.scrollWidth>bar.clientWidth){
      tile.remove();more.textContent='»';break;
    }
  }
}
function editBookmark(item,parent,folder){
  $('bookmarkPopup').hidePopover();
  bookmarkDraft={item,folder};
  resetBookmarkPhoto(item?.icon||'',folder);
  $('bookmarkName').value=item?.name||'';
  $('bookmarkName').required=folder;
  $('bookmarkUrl').hidden=$('bookmarkUrl').disabled=folder;
  $('bookmarkUrl').value=item?.url||'';
  $('bookmarkUrl').setCustomValidity('');
  const choices=[['',t('Панель закладок')]];
  for(const b of settings.bookmarks){
    if(b.url || (item && inBookmarkFolder(b,item.id))) continue;
    const path=[b.name];
    for(let p=bookmarkById(b.parent);p;p=bookmarkById(p.parent))path.unshift(p.name);
    choices.push([b.id,path.join(' / ')]);
  }
  fillChoices('bookmarkParent',choices,parent);
  $('bookmarkEditor').showModal();
}
function bookmarkMenu(anchor,parent,item=null,event=null){
  const menu=$('bookmarkPopup'),rect=anchor.getBoundingClientRect();
  const owner=$('settings').open?$('settings'):document.body;
  if(menu.parentNode!==owner){menu.hidePopover();owner.append(menu);}
  menu.replaceChildren();
  function action(label,fn){
    const button=el('button','bookmark-command',label);
    button.addEventListener('click',fn);
    menu.append(button);
  }
  const folder=bookmarkById(parent);
  if(item){
    action('‹ '+(folder?.name||t('Закладки')),()=>bookmarkMenu(anchor,parent));
    if(item.url){
      if(globalThis.chrome?.windows?.create) action(t('В режиме инкогнито'),async()=>{
        try{
          if(!await isIncognitoAllowed()) throw Error();
          await chrome.windows.create({incognito:true,url:item.url});
          menu.hidePopover();
        } catch {alert(t('Включи «Разрешить в режиме инкогнито». Запрос не отправлен.'));}
      });
      action(t('В новой вкладке'),()=>{window.open(item.url,'_blank','noopener,noreferrer');menu.hidePopover();});
      action(t('В новом окне'),()=>{window.open(item.url,'_blank','popup,noopener,noreferrer');menu.hidePopover();});
      action(t('Копировать адрес'),()=>{navigator.clipboard.writeText(item.url);menu.hidePopover();});
    }else action(t('Открыть все'),()=>openBookmarkGroup(item.id));
    action(t('Изменить'),()=>editBookmark(item,parent,!item.url));
    action(t('Вырезать'),()=>{bookmarkClipboard=item.id;menu.hidePopover();});
    action(t('Удалить'),()=>{
      if(!item.url && bookmarkChildren(item.id).length && !confirm(t('Удалить')+' '+item.name+'?'))return;
      changeBookmarks(()=>settings.bookmarks=settings.bookmarks.filter(b=>!inBookmarkFolder(b,item.id)));
    });
  }else{
    if(folder) action('‹ '+folder.name,()=>bookmarkMenu(anchor,folder.parent));
    const list=el('div','bookmark-list');
    if(!parent && settings.bookmarks.length){
      const filter=el('input','bookmark-filter');
      filter.type='search';
      filter.placeholder=t('Закладки');
      filter.setAttribute('aria-label',t('Закладки'));
      filter.addEventListener('input',()=>{
        const q=filter.value.trim().toLowerCase();
        const results=q?settings.bookmarks.filter(b=>(b.name+' '+b.url).toLowerCase().includes(q)):bookmarkChildren('');
        list.replaceChildren(...results.map(bookmarkTile));
      });
      menu.append(filter);
    }
    for(const entry of bookmarkChildren(parent))list.append(bookmarkTile(entry));
    bookmarkTarget(list,parent);
    menu.append(list);
    action('+ '+t('Добавить закладку'),()=>editBookmark(null,parent,false));
    action('+ '+t('Создать папку'),()=>editBookmark(null,parent,true));
    if(bookmarkById(bookmarkClipboard))action(t('Вставить'),()=>moveBookmark(bookmarkById(bookmarkClipboard),parent));
    if(bookmarkChildren(parent).some(b=>b.url))action(t('Открыть все'),()=>openBookmarkGroup(parent));
    action(t('По имени'),()=>changeBookmarks(()=>{
      const sorted=bookmarkChildren(parent).sort((a,b)=>a.name.localeCompare(b.name,locale));
      let i=0;
      settings.bookmarks=settings.bookmarks.map(b=>b.parent===parent?sorted[i++]:b);
    }));
    if(bookmarkUndo)action(t('Отменить действие'),()=>{const previous=bookmarkUndo;changeBookmarks(()=>settings.bookmarks=previous);bookmarkUndo=null;});
  }
  if(!menu.matches(':popover-open'))menu.showPopover();
  menu.style.left=Math.max(5,Math.min(event?.clientX??rect.left,innerWidth-menu.offsetWidth-5))+'px';
  menu.style.top=Math.max(5,Math.min(event?.clientY??rect.bottom,innerHeight-menu.offsetHeight-5))+'px';
  menu.querySelector('button,a')?.focus({preventScroll:true});
}
function openBookmarkGroup(parent){
  const links=bookmarkChildren(parent).filter(b=>b.url);
  if(!links.length || (links.length>5 && !confirm(t('Открыть все')+' ('+links.length+')?')))return;
  for(const b of links)window.open(b.url,'_blank','noopener,noreferrer');
  $('bookmarkPopup').hidePopover();
}
function initBookmarks(){
  const bar=$('bookmarkBar');
  bookmarkTarget(bar,'');
  bar.addEventListener('contextmenu',event=>{event.preventDefault();bookmarkMenu(bar,'',null,event);});
  $('manageBookmarks').addEventListener('click',e=>bookmarkMenu(e.target,''));
  $('bookmarksEnabled').addEventListener('change',e=>{
    settings.bookmarksEnabled=e.target.checked;renderBookmarks();renderBookmarkColor();save();
  });
  $('bookmarkColor').addEventListener('input',e=>applyBookmarkColor(e.target.value));
  $('bookmarkColor').addEventListener('change',e=>saveBookmarkColor(e.target.value));
  $('resetBarColor').addEventListener('click',()=>saveBookmarkColor(''));
  $('pickBarColor').addEventListener('click',async()=>{
    $('barColorError').textContent='';
    try{
      const {sRGBHex}=await new window.EyeDropper().open();
      if(/^#[a-f0-9]{6}$/i.test(sRGBHex)) saveBookmarkColor(sRGBHex);
    }catch(error){
      if(error.name!=='AbortError') $('barColorError').textContent=t('Пипетка недоступна. Выберите цвет вручную.');
    }
  });
  window.addEventListener('resize',()=>{if(ready)renderBookmarks();});
  $('bookmarkPopup').addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT' && !['ArrowDown','ArrowUp'].includes(e.key)) return;
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    const nodes=[...$('bookmarkPopup').querySelectorAll('button,a')];
    const index=nodes.indexOf(document.activeElement);
    const next=e.key==='Home'?0:e.key==='End'?nodes.length-1:(index+(e.key==='ArrowDown'?1:-1)+nodes.length)%nodes.length;
    nodes[next]?.focus();
  });
  $('bookmarkUrl').addEventListener('input',e=>e.target.setCustomValidity(''));
  $('bookmarkForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const draft=bookmarkDraft,{item,folder}=draft;
    const url=folder?'':$('bookmarkUrl').value.trim(),name=$('bookmarkName').value.trim();
    const parent=$('bookmarkParent').value;
    if(folder && !name)return;
    if(!folder && !validHttps(url)){
      $('bookmarkUrl').setCustomValidity('HTTPS');
      $('bookmarkUrl').reportValidity();return;
    }
    const submit=e.target.querySelector('[type=submit]');
    submit.disabled=true;
    const siteIcon=bookmarkPhoto||folder||bundledShortcut(url)?'':item?.url===url&&item.siteIcon?item.siteIcon:await downloadSiteIcon(url);
    submit.disabled=false;
    if(!$('bookmarkEditor').open || draft!==bookmarkDraft || (item && !settings.bookmarks.includes(item)))return;
    changeBookmarks(()=>{
      const entry=item||{id:crypto.randomUUID()};
      Object.assign(entry,{name,url,parent});
      if(bookmarkPhoto)entry.icon=bookmarkPhoto;else delete entry.icon;
      if(siteIcon)entry.siteIcon=siteIcon;
      else delete entry.siteIcon;
      if(!item)settings.bookmarks.push(entry);
    });
    $('bookmarkEditor').close();
  });
}
