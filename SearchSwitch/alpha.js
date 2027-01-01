'use strict';
let bookmarkPhoto='',photoRevision=0,fontRevision=0,lastFont='',alphaFont;
const alphaOptions=['boldText','squareBar','clockScale','calendarScale','weatherScale','aodEnabled','aodTime','aodWidgets','aodLarge','aodDelay','aodSize','aodColor','adaptiveWidgets','aodMove'];
let idleTimer,sleepTimer,sleepVideo;
function visualFrame(callback){
  return $('sleepScreen').open ? -setTimeout(()=>callback(performance.now()),1000) : requestAnimationFrame(callback);
}
function cancelVisualFrame(id){
  if(id<0)clearTimeout(-id);else cancelAnimationFrame(id);
}
function checkIdle(){
  clearTimeout(idleTimer);
  if(!settings.aodEnabled||document.hidden||$('sleepScreen').open)return;
  idleTimer=setTimeout(()=>{
    if(document.querySelector('dialog[open],:popover-open')||layoutDraft)return checkIdle();
    startSleep();
  },settings.aodDelay*1000);
}
function sleepTick(){
  const time=$('sleepTime');
  time.textContent=timeLabel(new Date(),settings.timeFormat);
  const phase=Math.floor(Date.now()/60000);
  time.style.translate=sleepDraft?'none':(phase%9-4)+'px '+(phase%7-3)+'px';
}
function startSleep(){
  const panel=$('sleepScreen');
  if(panel.open||!settings.aodEnabled||document.hidden)return;
  document.documentElement.dataset.aod='on';

  sleepVideo=$('motionLayer').querySelector('video:not([hidden])');
  if(sleepVideo?.paused)sleepVideo=null;
  sleepVideo?.pause();
  $('sleepTime').hidden=!settings.aodTime;
  $('sleepTime').style.color=settings.aodColor;
  $('sleepTime').style.fontSize='min('+ (settings.aodLarge?settings.aodSize:36)+'px,20vw,32vh)';
  if(settings.aodWidgets)for(const id of ['weatherWidget','calendarWidget']){
    const node=$(id);
    if(!node.hidden)$('sleepWidgets').append(node);
  }
  panel.showModal();
  sleepTick();
  layoutSleep();
  sleepTimer=setInterval(sleepTick,1000);
}
function wakeSleep(){
  if(!$('sleepScreen').open)return;
  clearInterval(sleepTimer);
  for(const node of sleepItems()){
    node.classList.remove('sleepSelected');
    for(const prop of ['--sleep-scale','--sleep-x','--sleep-y'])node.style.removeProperty(prop);
  }
  $('sleepScreen').close();
  delete document.documentElement.dataset.aod;
  placeWidgets();
  sleepVideo?.play().catch(()=>{});
  checkIdle();
}
function resetBookmarkPhoto(icon,folder){
  photoRevision++;
  bookmarkPhoto=icon;
  $('bookmarkPhotoRow').hidden=folder;
  $('bookmarkPreview').hidden=$('bookmarkClear').hidden=!icon;
  if(icon)$('bookmarkPreview').src=icon;
  $('bookmarkPick').textContent=t('Выбрать значок');
  $('bookmarkForm').querySelector('[type=submit]').disabled=false;
}
function uploadTarget(button,input,handle){
  const node=$(button),file=$(input);
  node.onclick=()=>file.click();
  file.onchange=()=>{if(file.files[0])handle(file.files[0]);file.value='';};
  node.ondragover=e=>{e.preventDefault();node.classList.add('receiving');};
  node.ondragleave=()=>node.classList.remove('receiving');
  node.ondrop=e=>{e.preventDefault();e.stopPropagation();node.classList.remove('receiving');if(e.dataTransfer.files[0])handle(e.dataTransfer.files[0]);};
}
async function installFont(data){
  const rev=++fontRevision;
  const next=data?await new FontFace('UserFont',Uint8Array.fromBase64(data)).load():null;
  if(rev!==fontRevision)return false;
  if(alphaFont)document.fonts.delete(alphaFont);
  if(next)document.fonts.add(next);
  alphaFont=next;
  lastFont=data;
  document.documentElement.classList.toggle('custom-type',!!data);
  return true;
}
function syncFrames(){
  for(const button of $('frameCards').children){
    button.setAttribute('aria-pressed',String(button.value===$('accountFrame').value));
    renderAvatar(button.firstChild,'',frameValue(button.value),$('profileName').value);
  }
}
function syncAlpha(){
  const root=document.documentElement;
  root.classList.toggle('heavy',settings.boldText);
  root.classList.toggle('square',settings.squareBar);
  for(const key of alphaOptions){
    const node=$(key);
    if(node.type==='checkbox')node.checked=settings[key];else node.value=settings[key];
    if(node.type==='range')$(key+'Out').value=settings[key]+(key==='aodDelay'?' s':key==='aodSize'?' px':'%');
  }
  $('aodOptions').hidden=!settings.aodEnabled;
  $('aodMinutes').value=Number((settings.aodDelay/60).toFixed(3));
  $('fontStatus').textContent=settings.fontName;
  if(lastFont!==settings.fontData)installFont(settings.fontData).catch(()=>$('fontStatus').textContent=t('Ошибка шрифта'));
  for(const b of $('themeCards').children)b.setAttribute('aria-pressed',String(b.dataset.choice===root.dataset.theme));
  if(!settings.aodEnabled)wakeSleep();
  if(!idleTimer||!settings.aodEnabled)checkIdle();
  for(const button of $('frameCards').children)button.lastChild.textContent=Array.from($('accountFrame').options).find(o=>o.value===button.value).textContent;
}
function initAlpha(){
  initSleepEditor();
  addTicks();
  $('aodOptions').onclick=()=>showSettingsPage($('aodOptions'));
  for(const event of ['pointermove','pointerdown','wheel','touchstart'])window.addEventListener(event,e=>{
    if($('sleepScreen').open){
      if(!sleepDraft&&event==='pointermove'&&settings.aodMove&&(e.movementX||e.movementY))wakeSleep();
    }else checkIdle();
  },{passive:true,capture:true});
  $('settings').addEventListener('close',checkIdle);
  $('sleepScreen').onclick=()=>{if(!sleepDraft)wakeSleep();};
  $('sleepScreen').oncancel=e=>{e.preventDefault();sleepDraft?finishSleep(false):wakeSleep();};
  document.addEventListener('visibilitychange',checkIdle);
  window.addEventListener('keydown',e=>{
    if(!$('sleepScreen').open)return checkIdle();
    if(sleepDraft){
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finishSleep(false);}
      return;
    }
    e.preventDefault();e.stopImmediatePropagation();
    if(['Escape','Enter',' '].includes(e.key))wakeSleep();
  },true);
  window.addEventListener('resize',()=>{if(ready)placeWidgets();});
  for(const key of alphaOptions){
    const node=$(key);
    node.oninput=()=>{if(node.type==='range')$(key+'Out').value=node.value+(key==='aodDelay'?' s':key==='aodSize'?' px':'%');};
    node.onchange=()=>{
      settings[key]=node.type==='checkbox'?node.checked:node.type==='range'?Number(node.value):node.value;
      syncAlpha();checkIdle();placeWidgets();save();
    };
  }
  $('aodMinutes').onchange=e=>{
    settings.aodDelay=Math.min(600,Math.max(30,Math.round(Number(e.target.value)*60)));
    syncAlpha();checkIdle();save();
  };
  for(const button of $('themeCards').children)button.onclick=()=>{
    $('theme').value=button.dataset.choice;
    $('theme').dispatchEvent(new Event('change'));
  };
  for(const opt of $('accountFrame').options){
    const button=el('button');button.type='button';button.value=opt.value;
    button.append(el('span','accountPhoto'),el('small','',opt.textContent));
    button.onclick=()=>{$('accountFrame').value=opt.value;previewAvatar();};
    $('frameCards').append(button);
  }
  $('bookmarkClear').onclick=()=>resetBookmarkPhoto('',false);
  uploadTarget('bookmarkPick','bookmarkImage',async file=>{
    const rev=++photoRevision,submit=$('bookmarkForm').querySelector('[type=submit]');
    submit.disabled=true;
    try{
      if(file.size>10485760||!/^image\/(png|jpeg|webp|x-icon|vnd.microsoft.icon)$/.test(file.type))throw Error();
      const icon=await pngShortcut(file);
      if(rev===photoRevision)resetBookmarkPhoto(icon,false);
    }catch{if(rev===photoRevision){submit.disabled=false;$('bookmarkPick').textContent=t('Ошибка изображения');}}
  });
  uploadTarget('fontPick','fontUpload',async file=>{
    try{
      if(file.size>2097152||!/[.](ttf|otf|woff2?)$/i.test(file.name))throw Error();
      const data=await encodeBlob(file);
      if(!await installFont(data))return;
      settings.fontData=data;settings.fontName=file.name;syncAlpha();save();
    }catch{$('fontStatus').textContent=t('Ошибка шрифта')+' · TTF, OTF, WOFF, WOFF2 ≤ 2 MB';}
  });
  $('fontClear').onclick=()=>{settings.fontData=settings.fontName='';syncAlpha();save();};
  $('releaseOpen').onclick=()=>{
    const list=$('releaseList');
    list.replaceChildren();
    function edition(number,tone){
      const panel=el('section','edition '+tone);
      const heading=el('h4','');
      heading.append(el('span','','ALPHA'),document.createTextNode(number));
      panel.append(heading);
      list.append(panel);
      return panel;
    }
    const current=edition('2.0','ruby');
    for(const [icon,title,detail] of [
      ['≋','Атмосфера','Сочетайте снег, листопад, дождь и ураган.'],
      ['♧','Весенний лес','Установите количество, размер и скорость всех четырёх эффектов на максимум.'],
      ['⌕','GigaChat · DNS','Копируйте запрос для чата или ищите товары в DNS.'],
      ['◐','Интерфейс','Темы для поиска и виджетов, русские даты и защита логотипов от перетаскивания.'],
      ['◎','Рамки профиля','Выберите цвет переливания в профиле разработчика.']
    ]){
      const row=el('div','newsItem');
      row.append(el('b','',icon),el('span','',t(title)),el('small','',t(detail)));
      current.append(row);
    }
    const previous=edition('1.5','gold');
    const updates=[
      ['◷','Always On Display','Настройте часы и виджеты на чёрном экране.'],
      ['▦','Автоадаптация виджетов','Размеры подстраиваются под формат экрана.'],
      ['◐','Интерфейс','Обновлены группы настроек и форма строки поиска.'],
      ['☷','Отсечки на ползунках','Выбирайте значения по отметкам на шкале.'],
      ['文','Язык','Добавлены языки стран СНГ.']
    ];
    for(const [icon,title,detail] of updates){
      const row=el('div','newsItem');
      row.append(el('b','',icon),el('span','',t(title)),el('small','',t(detail)));
      previous.append(row);
    }
    const first=edition('1.0','spectrum');
    for(const [i,label] of ['Новый интерфейс','Always On Display','Гибкие виджеты','Свои шрифты','Значки закладок','Рамки профиля','Десять ярлыков','Облачное сохранение'].entries()){
      const row=el('div','newsItem');
      row.style.animationDelay=i*65+'ms';
      row.append(el('b','',['◐','◷','▦','Aa','★','◎','⠿','☁'][i]),el('span','',t(label)),el('small','',t('news'+i)));
      first.append(row);
    }
    showSettingsPage($('releaseOpen'));
  };
}
if(document.createTreeWalker)initAlpha();
