'use strict';

// Local catalogue only. Links never include search terms or account identifiers.
const suites={
  google:{
    gmail:['Gmail','mail.google.com/','logos/services/google-gmail.png'],
    sites:['Google Sites','sites.google.com/','logos/services/google-sites.png','Google Сайты'],
    drive:['Google Drive','drive.google.com/','logos/services/google-drive.png','Диск'],
    docs:['Google Docs','docs.google.com/document/','logos/services/google-docs.png','Документы'],
    store:['Chrome Web Store','chromewebstore.google.com/','logos/services/google-store.png','Магазин расширений'],
    youtube:['YouTube','www.youtube.com/','logos/services/google-youtube.png'],
    maps:['Google Maps','maps.google.com/','logos/services/google-maps.png','Карты'],
    calendar:['Google Calendar','calendar.google.com/','logos/services/google-calendar.png','Календарь'],
    photos:['Google Photos','photos.google.com/','logos/services/google-photos.png','Фото'],
    meet:['Google Meet','meet.google.com/','logos/services/google-meet.png'],
    sheets:['Google Sheets','docs.google.com/spreadsheets/','logos/services/google-sheets.png','Таблицы'],
    slides:['Google Slides','docs.google.com/presentation/','logos/services/google-slides.png','Презентации'],
    translate:['Google Translate','translate.google.com/','logos/services/google-translate.png','Переводчик'],
    keep:['Google Keep','keep.google.com/','logos/services/google-keep.png'],
    gemini:['Gemini','gemini.google.com/','logos/gemini.png']
  },
  apple:{
    icloud:['iCloud','www.icloud.com/','logos/services/apple-icloud.png'],
    music:['Apple Music','music.apple.com/','logos/applemusic.png'],
    tv:['Apple TV','tv.apple.com/','logos/services/apple-tv.png'],
    podcasts:['Apple Podcasts','podcasts.apple.com/','logos/services/apple-podcasts.png'],
    maps:['Apple Maps','maps.apple.com/','logos/services/apple-maps.png'],
    apps:['App Store','apps.apple.com/','logos/services/apple-apps.png'],
    account:['Apple Account','account.apple.com/','logos/services/apple-account.png']
  },
  yandex:{
    mail:['Yandex Mail','mail.yandex.ru/','logos/services/yandex-mail.svg','Почта'],
    disk:['Yandex Disk','disk.yandex.ru/','logos/services/yandex-disk.svg','Диск'],
    docs:['Yandex Documents','docs.yandex.ru/','logos/services/yandex-docs.png','Документы'],
    maps:['Yandex Maps','yandex.ru/maps/','logos/services/yandex-maps.svg','Карты'],
    calendar:['Yandex Calendar','calendar.yandex.ru/','logos/services/yandex-calendar.svg','Календарь'],
    music:['Yandex Music','music.yandex.ru/','logos/yamusic.png','Музыка'],
    translate:['Yandex Translate','translate.yandex.ru/','logos/services/yandex-translate.svg','Переводчик'],
    weather:['Yandex Weather','yandex.ru/pogoda/','logos/services/yandex-weather.svg','Погода'],
    kinopoisk:['Kinopoisk','www.kinopoisk.ru/','logos/kinopoisk.png','Кинопоиск'],
    market:['Yandex Market','market.yandex.ru/','logos/services/yandex-market.svg','Маркет'],
    alice:['Alice','alice.yandex.ru/','logos/services/yandex-alice.svg','Алиса']
  }
};
// Namespaced IDs keep providers with the same short name distinct.
suites.mixed=Object.fromEntries(Object.entries(suites).flatMap(([suite,catalog])=>
  Object.entries(catalog).map(([id,entry])=>[suite+'-'+id,entry])));
const dashboardDefaults={
  extraServices:[],
  servicesEnabled:true,suite:'google',hideCity:false,blurCity:false,blurUrls:false,
  weatherSide:'center',clockPosition:null,weatherPosition:null,calendarPosition:null
};
for(const [suite,catalog] of Object.entries(suites)){
  dashboardDefaults[suite+'Order']=Object.keys(catalog);
  dashboardDefaults[suite+'Hidden']=Object.keys(catalog).slice(6);
}
function sanitizeDashboard(data,old){
  if (!Object.hasOwn(suites,data.suite)) data.suite='google';
  if (!['left','right','center'].includes(data.weatherSide)) data.weatherSide='center';
  const idsSeen=new Set();
  for (const item of Array.isArray(old.extraServices)?old.extraServices:[]) {
    if (!item || typeof item.id!=='string' || !/^user-[a-f0-9-]{36}$/.test(item.id) ||
        idsSeen.has(item.id) || typeof item.name!=='string' || !item.name.trim() || !validHttps(item.url)) continue;
    idsSeen.add(item.id);
    const clean={id:item.id,name:item.name.slice(0,30),url:item.url};
    if (typeof item.icon==='string' && item.icon.length<=150000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.icon)) clean.icon=item.icon;
    data.extraServices.push(clean);
  }
  for (const suite of Object.keys(suites)){
    const ids=Object.keys(suites[suite]);
    if (suite==='mixed') ids.push(...idsSeen);
    for(const suffix of ['Order','Hidden']){
      const key=suite+suffix;
      if (!Array.isArray(old[key])) {
        if (suffix==='Order') data[key]=ids;
        continue;
      }
      const clean=old[key].filter(id=>ids.includes(id));
      data[key]=[...new Set(suffix==='Order'?[...clean,...ids]:clean)];
    }
  }
  for(const key of ['clockPosition','weatherPosition','calendarPosition']){
    const p=old[key];
    if (p && [p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)) data[key]={x:p.x,y:p.y};
  }
}
function serviceName(entry){return locale==='ru' && entry[3] || entry[0];}
function serviceBadge(entry){
  if (!entry[2]) return el('span','app-tile app-letter',entry[0][0].toUpperCase());
  const icon=el('img','app-tile');
  icon.draggable=false;
  icon.src=entry[2];
  icon.alt='';
  icon.setAttribute('aria-hidden','true');
  return icon;
}
function renderServices(edit=false){
  const {suite}=settings;
  const order=settings[suite+'Order'],hidden=settings[suite+'Hidden'];
  const grid=$('serviceGrid'),rows=$('serviceRows');
  $('servicesOpen').hidden=!settings.servicesEnabled;
  grid.replaceChildren();
  $('addService').hidden=suite!=='mixed';
  if (edit) rows.replaceChildren();
  const extra=new Map(settings.extraServices.map(item=>[item.id,item]));
  order.forEach((id,index)=>{
    const own=suite==='mixed' && extra.get(id);
    const entry=own?[own.name,own.url,own.icon]:suites[suite][id];
    const name=suite==='mixed'?entry[0]:serviceName(entry);
    if (!hidden.includes(id)){
      const link=el('a');
      link.href=own?own.url:'https://'+entry[1];
      enableServiceDrag(link,id,index);
      link.rel='noopener noreferrer';
      link.append(serviceBadge(entry),el('span','',name));
      grid.append(link);
    }
    if (!edit) return;
    const row=el('div','visibility-row');
    addGrip(row,id,index,name,moveService);
    const input=el('input','switch');
    input.type='checkbox';
    input.checked=!hidden.includes(id);
    input.setAttribute('aria-label',name);
    input.setAttribute('role','switch');
    input.addEventListener('change',()=>{
      settings[suite+'Hidden']=input.checked?settings[suite+'Hidden'].filter(key=>key!==id):[...settings[suite+'Hidden'],id];
      save();
      renderServices();
    });
    row.append(serviceBadge(entry),el('span','visibility-name',name),input);
    if (own) {
      const editButton=el('button','quiet','✎'),remove=el('button','quiet','×');
      editButton.setAttribute('aria-label',t('Изменить')+' '+name);
      remove.setAttribute('aria-label',t('Удалить')+' '+name);
      editButton.addEventListener('click',()=>showServiceDialog(own));
      remove.addEventListener('click',()=>{
        settings.extraServices=settings.extraServices.filter(item=>item.id!==id);
        settings.mixedOrder=settings.mixedOrder.filter(key=>key!==id);
        settings.mixedHidden=settings.mixedHidden.filter(key=>key!==id);
        save();
        renderServices(true);
      });
      row.append(editButton,remove);
    }
    rows.append(row);
  });
}
let draggedService='';
function enableServiceDrag(link,id,index){
  link.draggable=true;
  link.dataset.service=id;
  link.addEventListener('dragstart',event=>{
    draggedService=id;
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('application/x-searchswitch-service',id);
  });
  link.addEventListener('dragover',event=>{
    if (!draggedService) return;
    event.preventDefault();
    link.classList.add('order-target');
  });
  link.addEventListener('dragleave',()=>link.classList.remove('order-target'));
  link.addEventListener('dragend',()=>{draggedService='';});
  link.addEventListener('drop',event=>{
    if (!draggedService) return;
    event.preventDefault();
    link.classList.remove('order-target');
    moveService(draggedService,index,true);
    draggedService='';
  });
  link.addEventListener('keydown',event=>{
    if (!event.shiftKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const visible=settings[settings.suite+'Order'].filter(key=>!settings[settings.suite+'Hidden'].includes(key));
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[event.key];
    moveService(id,settings[settings.suite+'Order'].indexOf(visible[visible.indexOf(id)+step]),true);
  });
}
function moveService(id,target,fromPanel=false){
  const key=settings.suite+'Order',order=[...settings[key]],from=order.indexOf(id);
  if (from<0||target<0||target>=order.length||target===from) return;
  order.splice(from,1);
  order.splice(target,0,id);
  settings[key]=order;
  save();
  renderServices(true);
  if (fromPanel) [...$('serviceGrid').children].find(item=>item.dataset.service===id)?.focus();
  else $('serviceRows').children[target].querySelector('button').focus();
}
function updatePrivacy(){
  document.documentElement.dataset.blurCity=String(settings.blurCity);
  document.documentElement.dataset.blurUrls=String(settings.blurUrls);
  $('weatherLocationForm').hidden=settings.autoAddress;
  $('editCity').hidden=!settings.autoAddress;
  $('weatherCity').textContent=settings.hideCity?t('Погода'):forecastLocation()?.city || t('Город')+' ↗';
  $('editCity').textContent=t('Город')+' · '+(!settings.blurCity && settings.city || t('Основные'))+' ↗';
  $('privacyCity').checked=$('hideCity').checked=settings.hideCity;
}
function dashboardSettings(){
  for (const key of ['servicesEnabled','blurCity','blurUrls']) $(key).checked=settings[key];
  $('suite').value=settings.suite;
  $('weatherSide').value=settings.weatherSide;
  updatePrivacy();
  renderServices(true);
}
function openSection(id){
  openSettings();
  showSettingsPage(document.querySelector('[aria-controls="'+id+'Page"]'));
}
function initDashboard(){
  for (const key of ['servicesEnabled','suite','blurUrls','blurCity','hideCity','privacyCity','weatherSide']){
    $(key).addEventListener('change',({target})=>{
      settings[key==='privacyCity'?'hideCity':key]=target.type==='checkbox'?target.checked:target.value;
      if (key==='weatherSide') {
        settings.weatherPosition=null;
        placeWidgets();
      }
      updatePrivacy();
      if (key==='suite'||key==='servicesEnabled') renderServices(true);
      save();
    });
  }
  $('addService').addEventListener('click',()=>showServiceDialog());
  $('configureServices').addEventListener('click',()=>{
    $('servicesPanel').hidePopover();
    openSection('services');
  });
  $('resetServices').addEventListener('click',()=>{
    for(const suffix of ['Order','Hidden']){
      const key=settings.suite+suffix;
      settings[key]=[...dashboardDefaults[key]];
    }
    if (settings.suite==='mixed') settings.mixedOrder.unshift(...settings.extraServices.map(item=>item.id));
    renderServices(true);
    save();
  });
  initLayout();
}

const widgetKeys=['clock','weather','calendar'];
let layoutDraft=null,dragWidget=null;
function placeWidgets(){
  if(document.documentElement.dataset.aod==='on')return;
  const layout=layoutDraft || settings;
  for (const key of widgetKeys){
    const node=$(key+'Widget'),point=layout[key+'Position'];
    const side=key==='weather' && !point ? settings.weatherSide : 'center';
    const parent=point ? $('floatingWidgets') : key==='calendar' ? $('calendarCenter') : key==='clock' ?
      $(settings.cornerClock?'clockCorner':'clockCenter') : $(side==='center'?'weatherCenter':'searchArea');
    if (node.parentNode!==parent) parent.append(node);
    node.dataset.side=side;
    const ratio=innerWidth/Math.max(1,innerHeight);
    const proportions=Math.min(ratio/(16/9),(16/9)/ratio);
    const fit=settings.adaptiveWidgets?Math.max(.65,Math.min(1,Math.pow(proportions,.28),innerWidth/520,innerHeight/720)):1;
    const scale=settings[key+'Scale']/100*fit;
    node.style.zoom=String(Math.min(scale,(innerWidth-24)/Math.max(1,node.offsetWidth), (innerHeight-40)/Math.max(1,node.offsetHeight)));
    node.style.left=point?point.x*100+'%':'';
    node.style.top=point?point.y*100+'%':'';
    node.style.transform=point?'translate('+(-100*point.x)+'%,'+(-100*point.y)+'%)':'';
  }
}
function shiftWidget(key,left,top){
  const node=$(key+'Widget');
  if (!layoutDraft[key+'Position']) {
    layoutDraft[key+'Position']={x:0,y:0};
    placeWidgets();
  }
  const space=$('floatingWidgets');
  const ratio=(n,total)=>Math.max(0,Math.min(1,n/Math.max(1,total)));
  layoutDraft[key+'Position']={
    x:ratio(left-space.offsetLeft,space.clientWidth-node.getBoundingClientRect().width),
    y:ratio(top-space.offsetTop,space.clientHeight-node.getBoundingClientRect().height)
  };
  placeWidgets();
}
function finishLayout(commit){
  if (!layoutDraft) return;
  if (commit) {
    Object.assign(settings,layoutDraft);
    save();
  }
  layoutDraft=dragWidget=null;
  $('layoutTools').hidden=true;
  document.documentElement.dataset.arrange='false';
  setLayoutControls(false);
  placeWidgets();
  openSection('widgets');
  $('editLayout').focus();
}
function setLayoutControls(editing){
  for(const control of document.querySelectorAll('#brandLink,#servicesOpen,#settingsOpen,#searchForm,#shortcuts,#weatherWidget button,#weatherWidget a')) control.inert=editing;
  for(const key of widgetKeys) {
    const node=$(key+'Widget');
    if (editing) node.tabIndex=0;
    else node.removeAttribute('tabindex');
  }
}
function initLayout(){
  $('editLayout').addEventListener('click',()=>{
    layoutDraft={clockPosition:settings.clockPosition,weatherPosition:settings.weatherPosition,calendarPosition:settings.calendarPosition};
    $('settings').close();
    window.scrollTo(0,0);
    document.documentElement.dataset.arrange='true';
    $('layoutTools').hidden=false;
    setLayoutControls(true);
    $(widgetKeys.find(key=>settings[key+'Enabled'])+'Widget').focus();
  });
  $('saveLayout').addEventListener('click',()=>finishLayout(true));
  $('cancelLayout').addEventListener('click',()=>finishLayout(false));
  $('resetLayout').addEventListener('click',()=>{
    layoutDraft={clockPosition:null,weatherPosition:null,calendarPosition:null};
    placeWidgets();
  });
  for (const key of widgetKeys){
    const node=$(key+'Widget');
    node.addEventListener('pointerdown',event=>{
      if (!layoutDraft || event.button!==0) return;
      event.preventDefault();
      const bounds=node.getBoundingClientRect();
      node.focus({preventScroll:true});
      dragWidget={key,id:event.pointerId,x:event.clientX-bounds.left,y:event.clientY-bounds.top};
    });
    node.addEventListener('keydown',event=>{
      if (!layoutDraft) return;
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if (!delta) return;
      event.preventDefault();
      const rect=node.getBoundingClientRect(),step=event.shiftKey?1:10;
      shiftWidget(key,rect.left+step*delta[0],rect.top+step*delta[1]);
      node.focus({preventScroll:true});
    });
  }
  window.addEventListener('pointermove',event=>{
    if (dragWidget && dragWidget.id===event.pointerId && layoutDraft)
      shiftWidget(dragWidget.key,event.clientX-dragWidget.x,event.clientY-dragWidget.y);
  });
  for(const type of ['pointerup','pointercancel','blur']) window.addEventListener(type,()=>{dragWidget=null;});
}
