'use strict';

const assetId=/^[a-f0-9-]{36}$/;
function sanitizeLibrary(data,old){
  const albums=new Set(),used=new Set();
  for(const item of Array.isArray(old.albums)?old.albums:[]){
    if(!item || typeof item.id!=='string' || !assetId.test(item.id) || albums.has(item.id) || typeof item.name!=='string') continue;
    albums.add(item.id);
    data.albums.push({id:item.id,name:item.name.slice(0,60)});
  }
  if(!albums.has(data.activeUpload)) data.activeUpload='';
  for(const item of Array.isArray(old.gallery)?old.gallery:[]){
    if(!item || typeof item.poster!=='string' || !/^poster-[a-f0-9-]{36}$/.test(item.poster) || used.has(item.poster)) continue;
    used.add(item.poster);
    data.gallery.push({poster:item.poster,name:String(item.name||'').slice(0,255),
      album:albums.has(item.album)?item.album:'',mediaId:typeof item.mediaId==='string' && assetId.test(item.mediaId)?item.mediaId:''});
  }
}

// Current upload stays in the original slot, so pre-library upgrades need no media rewrite.
async function archiveUpload(){
  if(!settings.customWallpaper) return;
  const poster='poster-'+crypto.randomUUID();
  const blob=new Blob([Uint8Array.fromBase64(settings.customWallpaper.split(',')[1])],{type:'image/jpeg'});
  await mediaStore('put',poster,blob);
  settings.gallery.unshift({poster,mediaId:settings.mediaId,album:settings.activeUpload,name:settings.customWallpaperName});
}
let selectingUpload=false;
async function selectUpload(item){
  if(selectingUpload || $('wallpaperFile').disabled) return;
  selectingUpload=true;
  try{
    if(item){
      const file=await mediaStore('get',item.poster);
      const data='data:image/jpeg;base64,'+await encodeBlob(file);
      if(!settings.gallery.includes(item)) return;
      await archiveUpload();
      settings.gallery=settings.gallery.filter(x=>x!==item);
      settings.activeUpload=item.album;
      settings.customWallpaperName=item.name;
      settings.customWallpaper=data;
      settings.mediaId=item.mediaId;
    }
    settings.wallpaper='custom';
    await save();
    if(ready){applyWallpaper();renderWallpaperGrid();updateWallpaperStatus();}
  }catch{ $('wallpaperError').textContent=t('Ошибка сохранения'); }
  finally{selectingUpload=false;}
}
function libraryButton(label,action){
  const button=el('button','secondary',label);
  button.type='button';
  button.addEventListener('click',action);
  return button;
}
function moveUpload(key,id){
  if(id && !settings.albums.some(a=>a.id===id)) return;
  if(key==='current') settings.activeUpload=id;
  else {
    const item=settings.gallery.find(x=>x.poster===key);
    if(!item) return;
    item.album=id;
  }
  save();
  renderAlbums();
}
function renderAlbums(){
  const root=$('albums');
  root.replaceChildren();
  if(!settings.customWallpaper && !settings.gallery.length && !settings.albums.length) return;
  const groups=[{id:'',name:t('Главная')},...settings.albums];
  for(const group of groups){
    const box=el('section','album');
    const header=el('div','album-head');
    header.append(el('strong','',(group.id?'📁 ':'')+group.name));
    if(group.id){
      header.append(libraryButton(t('Изменить'),()=>{
        const name=prompt(t('Название'),group.name)?.trim();
        if(name){group.name=name.slice(0,60);save();renderAlbums();}
      }),libraryButton(t('Удалить'),()=>{
        settings.albums=settings.albums.filter(a=>a!==group);
        for(const item of settings.gallery) if(item.album===group.id) item.album='';
        if(settings.activeUpload===group.id) settings.activeUpload='';
        save();renderAlbums();
      }));
    }
    box.append(header);
    const type='application/x-searchswitch-wallpaper';
    box.addEventListener('dragover',event=>{
      if(!event.dataTransfer.types.includes(type)) return;
      event.preventDefault();
      box.classList.add('receiving');
    });
    box.addEventListener('dragleave',event=>{if(!box.contains(event.relatedTarget))box.classList.remove('receiving');});
    box.addEventListener('drop',event=>{
      const key=event.dataTransfer.getData(type);
      if(key){event.preventDefault();moveUpload(key,group.id);}
    });
    const add=(key,name,item)=>{
      const row=el('div','upload-row');
      row.draggable=true;
      row.addEventListener('dragstart',e=>e.dataTransfer.setData(type,key));
      const pick=libraryButton(name||t('Свой файл'),()=>selectUpload(item));
      const image=el('img');
      image.alt='';image.draggable=false;
      if(!item) image.src=settings.customWallpaper;
      else mediaStore('get',key).then(blob=>{
        if(!blob || !image.isConnected) return;
        const url=URL.createObjectURL(blob);
        image.onload=image.onerror=()=>URL.revokeObjectURL(url);
        image.src=url;
      }).catch(console.warn);
      pick.prepend(image);
      row.append(pick);
      if(groups.length>1){
        const select=el('select');
        select.setAttribute('aria-label',t('Папка')+' · '+name);
        for(const a of groups) select.append(new Option(a.name,a.id));
        select.value=group.id;
        const move=libraryButton('→',()=>moveUpload(key,select.value));
        move.title=t('Переместить');
        move.setAttribute('aria-label',move.title+' '+name);
        row.append(select,move);
      }
      row.append(libraryButton('×',()=>{
        if(!confirm(t('Удалить')+' · '+name+'?')) return;
        if(!item) $('clearCustomWallpaper').click();
        else {settings.gallery=settings.gallery.filter(x=>x!==item);save();renderAlbums();}
      }));
      row.lastChild.setAttribute('aria-label',t('Удалить')+' '+name);
      box.append(row);
    };
    if(settings.customWallpaper && settings.activeUpload===group.id) add('current',settings.customWallpaperName,null);
    for(const item of settings.gallery) if(item.album===group.id) add(item.poster,item.name,item);
    root.append(box);
  }
}
function initLibrary(){
  $('createAlbum').addEventListener('click',()=>{
    const name=prompt(t('Название'))?.trim();
    if(!name) return;
    settings.albums.push({id:crypto.randomUUID(),name:name.slice(0,60)});
    save();renderAlbums();
  });
}
