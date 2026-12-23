'use strict';

let openFolderId='',editingFolderId='',draggedShortcut=null;
let draggedFolder=null, outsideFolder=false, hoverTarget=null;
function homeItems(){
  const items=settings.shortcuts.filter(item=>!item.folder);
  for (const folder of settings.shortcutFolders) items.splice(folder.position ?? items.length,0,folder);
  return items;
}

function moveFolder(folder,target){
  const items=homeItems();
  const from=items.indexOf(folder),to=items.indexOf(target);
  if (from<0 || to<0 || from===to) return;
  items.splice(from,1);
  items.splice(to,0,folder);
  settings.shortcutFolders=items.filter((item,index)=>{
    if (!item.id) return false;
    item.position=index;
    return true;
  });
  commitShortcuts();
}

function endShortcutDrag(){
  draggedShortcut=draggedFolder=hoverTarget=null;
  outsideFolder=false;
  $('folderDialog').classList.remove('drag-out');
  document.querySelectorAll('.receiving,.drag-source').forEach(item=>item.classList.remove('receiving','drag-source'));
}

// Keep the modal and source mounted until drop. The browser marks the page
// behind a modal inert, so use visible tile bounds while crossing the backdrop.
function folderDragOutside(event){
  const dialog=$('folderDialog');
  if (!draggedShortcut || !dialog.open) return;
  const inside=node=>{
    const rect=node.getBoundingClientRect();
    return rect.width && event.clientX>=rect.left && event.clientX<=rect.right &&
      event.clientY>=rect.top && event.clientY<=rect.bottom;
  };
  if (!outsideFolder && (dialog.contains(event.target) && event.target!==dialog || inside(dialog))) return;
  outsideFolder=true;
  dialog.classList.add('drag-out');
  event.preventDefault();
  event.stopPropagation();
  event.dataTransfer.dropEffect='move';
  const list=$('settings').open ? $('shortcutList') : $('shortcuts');
  hoverTarget?.classList.remove('receiving');
  hoverTarget=[...list.querySelectorAll('[data-folder],[data-shortcut]')].find(inside);
  hoverTarget?.classList.add('receiving');
  if (event.type!=='drop') return;
  const {item,index}=draggedShortcut;
  const target=hoverTarget?.dataset.shortcut;
  const folder=hoverTarget?.dataset.folder || '';
  endShortcutDrag();
  dialog.close();
  if (settings.shortcuts[index]===item) moveShortcut(index,target===undefined?null:Number(target),folder);
}

function folderById(id){
  return settings.shortcutFolders.find(folder=>folder.id===id);
}

function moveShortcut(from,target,folderId){
  const items=settings.shortcuts;
  const item=items[from];
  if (!item || target===from) return;
  if (target!==null) {
    if (!items[target]) return;
    folderId=items[target].folder;
  } else if (item.folder===folderId) return;
  if (folderId && !folderById(folderId)) return;
  if (folderId) item.folder=folderId;
  else delete item.folder;
  if (target!==null) {
    items.splice(from,1);
    items.splice(target,0,item);
  }
  commitShortcuts();
}

function shortcutDrag(node,index){
  node.draggable=true;
  node.dataset.shortcut=String(index);
  node.addEventListener('dragstart',event=>{
    draggedShortcut={index,item:settings.shortcuts[index]};
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('application/x-searchswitch-shortcut',String(index));
    node.classList.add('drag-source');
  });
  node.addEventListener('dragend',endShortcutDrag);
  node.addEventListener('keydown',event=>{
    if (!event.shiftKey || !['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const group=node.closest('#shortcutList,#shortcuts,#folderContents');
    const siblings=[...group.querySelectorAll('[data-shortcut]')].filter(sibling=>
      settings.shortcuts[sibling.dataset.shortcut].folder===settings.shortcuts[index].folder);
    const step=['ArrowLeft','ArrowUp'].includes(event.key)?-1:1;
    const next=siblings[siblings.indexOf(node)+step];
    if (!next) return;
    const target=Number(next.dataset.shortcut);
    moveShortcut(index,target);
    const moved=group.querySelector('[data-shortcut="'+target+'"]');
    (moved?.querySelector('button') || moved)?.focus();
  });
  shortcutTarget(node,index);
}

function folderTarget(node,folderId){
  node.dataset.folder=folderId;
  shortcutTarget(node,null,folderId);
}

function shortcutTarget(node,target,folderId){
  const destination=()=>target===null ? folderById(folderId) : settings.shortcuts[target];
  node.addEventListener('dragover',event=>{
    if (!draggedFolder || !destination() || destination().folder) return;
    event.preventDefault();
    event.dataTransfer.dropEffect='move';
    node.classList.toggle('receiving',draggedFolder!==destination());
  });
  node.addEventListener('drop',event=>{
    if (!draggedFolder) return;
    event.preventDefault();
    moveFolder(draggedFolder,destination());
    endShortcutDrag();
  });
  node.addEventListener('dragover',event=>{
    if (!draggedShortcut) return;
    event.preventDefault();
    event.dataTransfer.dropEffect='move';
    if (draggedShortcut.index!==target) node.classList.add('receiving');
  });
  node.addEventListener('dragleave',event=>{
    if (!node.contains(event.relatedTarget)) node.classList.remove('receiving');
  });
  node.addEventListener('drop',event=>{
    if (!draggedShortcut) return;
    event.preventDefault();
    node.classList.remove('receiving');
    const {index,item}=draggedShortcut;
    draggedShortcut=null;
    if (item===settings.shortcuts[index]) moveShortcut(index,target,folderId);
  });
}

function commitShortcuts(){
  save();
  renderShortcuts();
  renderShortcutRows();
}

let folderIcon='',folderRequest=0;
function previewFolderIcon(src){
  folderIcon=src;
  $('folderPreview').hidden=!src;
  if(src) $('folderPreview').src=src;
  else $('folderPreview').removeAttribute('src');
  $('resetFolderIcon').hidden=!src;
  $('folderError').textContent='';
}
function showFolderEditor(folder){
  folderRequest++;
  $('folderForm').querySelector('[type=submit]').disabled=false;
  previewFolderIcon(folder?.icon || '');
  editingFolderId=folder?.id || '';
  $('folderEditorTitle').textContent=folder?t('Изменить'):t('Создать папку');
  $('folderName').value=folder?.name || '';
  $('folderEditor').showModal();
  $('folderName').select();
}

function openShortcutFolder(folder){
  openFolderId=folder.id;
  $('folderDialog').showModal();
  renderOpenFolder();
}

function renderOpenFolder(){
  if (!$('folderDialog').open) return;
  const folder=folderById(openFolderId);
  if (!folder) { $('folderDialog').close(); return; }
  $('folderTitle').textContent=folder.name;
  const content=$('folderContents');
  content.replaceChildren();
  settings.shortcuts.forEach((item,index)=>{
    if (item.folder!==folder.id) return;
    const cell=el('div','folder-cell');
    const edit=el('button','folder-edit','✎');
    edit.type='button';
    edit.setAttribute('aria-label',t('Изменить')+' '+item.name);
    edit.addEventListener('click',()=>showShortcutDialog(index));
    const exit=el('button','folder-exit','↗');
    exit.type='button';
    exit.title=t('На главную');
    exit.setAttribute('aria-label',exit.title+' · '+item.name);
    exit.addEventListener('click',()=>moveShortcut(index,null,''));
    cell.append(shortcutLink(item,index),edit,exit);
    content.append(cell);
  });
  $('folderHint').hidden=!!content.childElementCount;
}

function folderButton(folder,compact=false){
  const button=el('button',compact?'folder-row':'shortcut folder-tile');
  button.type='button';
  const icon=el('span','folder-glyph');
  icon.setAttribute('aria-hidden','true');
  const children=settings.shortcuts.filter(item=>item.folder===folder.id).slice(0,9);
  if(folder.icon){
    const image=el('img','folder-cover');
    image.alt='';
    image.draggable=false;
    image.src=folder.icon;
    icon.className='folder-custom';
    icon.append(image);
  } else if(children.length){
    icon.className='folder-mosaic';
    for (const item of children){
      const tile=el('span','folder-mini');
      styleShortcutMark(tile,item,false);
      icon.append(tile);
    }
  }
  function editFolder(event){
    event.preventDefault();
    showFolderEditor(folder);
  }
  button.addEventListener('contextmenu',editFolder);
  button.append(icon,el('span','',folder.name));
  button.addEventListener('click',()=>openShortcutFolder(folder));
  button.draggable=true;
  button.addEventListener('dragstart',event=>{
    draggedFolder=folder;
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('application/x-searchswitch-folder',folder.id);
    button.classList.add('drag-source');
  });
  button.addEventListener('dragend',endShortcutDrag);
  button.addEventListener('keydown',event=>{
    if(event.key==='ContextMenu' || (event.shiftKey && event.key==='F10')) return editFolder(event);
    if (!event.shiftKey || !['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const items=homeItems();
    const step=['ArrowLeft','ArrowUp'].includes(event.key)?-1:1;
    const list=button.closest('#shortcutList,#shortcuts');
    moveFolder(folder,items[items.indexOf(folder)+step]);
    list.querySelector('[data-folder="'+folder.id+'"]')?.focus();
  });
  folderTarget(button,folder.id);
  return button;
}

function renderShortcutRows(){
  const list=$('shortcutList');
  list.replaceChildren();
  function appendRow(item,index){
    const folderId=item.folder;
    const row=el('div','entry'+(folderId?' folder-member':''));
    shortcutDrag(row,index);
    const mark=el('span','mark');
    styleShortcutMark(mark,item,false);
    const edit=el('button','',t('Изменить'));
    const remove=el('button','',t('Удалить'));
    edit.type=remove.type='button';
    edit.addEventListener('click',()=>showShortcutDialog(index));
    remove.addEventListener('click',()=>removeShortcut(index));
    row.append(mark,el('span','',item.name),edit,remove);
    list.append(row);
  }
  if (settings.shortcutFolders.length) {
    const home=el('div','folder-home',t('Главная'));
    folderTarget(home,'');
    list.append(home);
  }
  for (const item of homeItems()){
    if (!item.id) appendRow(item,settings.shortcuts.indexOf(item));
    else {
      const header=el('div','folder-header');
      const edit=el('button','folder-pencil',t('Изменить'));
      edit.type='button';
      edit.setAttribute('aria-label',t('Изменить')+' '+item.name);
      edit.addEventListener('click',()=>showFolderEditor(item));
      header.append(folderButton(item,true),edit);
      list.append(header);
      settings.shortcuts.forEach((child,index)=>{
        if (child.folder===item.id) appendRow(child,index);
      });
    }
  }
}

function initFolders(){
  document.addEventListener('dragover',folderDragOutside,true);
  document.addEventListener('drop',folderDragOutside,true);
  $('folderDialog').addEventListener('close',()=>{
    if (!$('folderDialog').open) {
      openFolderId='';
      $('folderContents').replaceChildren();
    }
  });
  $('newFolder').addEventListener('click',()=>showFolderEditor());
  $('folderAdd').addEventListener('click',()=>showShortcutDialog(-1,openFolderId));
  $('folderRename').addEventListener('click',()=>showFolderEditor(folderById(openFolderId)));
  $('folderRemove').addEventListener('click',()=>{
    settings.shortcutFolders=settings.shortcutFolders.filter(folder=>folder.id!==openFolderId);
    for(const item of settings.shortcuts) if(item.folder===openFolderId) delete item.folder;
    $('folderDialog').close();
    commitShortcuts();
  });
  $('pickFolderIcon').addEventListener('click',()=>$('folderFile').click());
  $('resetFolderIcon').addEventListener('click',()=>{
    folderRequest++;
    previewFolderIcon('');
    $('folderForm').querySelector('[type=submit]').disabled=false;
  });
  $('folderFile').addEventListener('change',async event=>{
    const file=event.target.files?.[0];
    if(!file) return;
    event.target.value='';
    const request=++folderRequest;
    const submit=$('folderForm').querySelector('[type=submit]');
    submit.disabled=true;
    try{
      if(file.size>10485760 || !/^image\/(png|jpeg|webp|gif|x-icon|vnd.microsoft.icon)$/.test(file.type)) throw Error();
      const src=await pngShortcut(file);
      if (request===folderRequest) previewFolderIcon(src);
    } catch {
      if(request===folderRequest) $('folderError').textContent=t('Не удалось прочитать файл. Выбери PNG, JPG, WEBP, GIF или ICO до 10 МБ.');
    } finally {if(request===folderRequest) submit.disabled=false;}
  });
  $('folderForm').addEventListener('submit',event=>{
    event.preventDefault();
    const name=$('folderName').value.trim();
    if (!name) return;
    const folder=editingFolderId?folderById(editingFolderId):{id:crypto.randomUUID()};
    if(!folder) return;
    folder.name=name;
    if(folderIcon) folder.icon=folderIcon;
    else delete folder.icon;
    if(!editingFolderId) settings.shortcutFolders.push(folder);
    $('folderEditor').close();
    commitShortcuts();
  });
}
