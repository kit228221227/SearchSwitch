'use strict';

function validHttps(raw) {
  if (typeof raw !== 'string' || raw.length > 8192 || !/^https:\/\/[^/\\?#\s]/i.test(raw) || /[\\\u0000-\u001f]/.test(raw)) return false;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

function validTemplate(raw) {
  if (typeof raw !== 'string') return false;
  const match = /^https:\/\/([^/?#]+)([^#]*)/i.exec(raw);
  return !!match && !match[1].includes('%s') && match[2].includes('%s') &&
    validHttps(raw.replaceAll('%s', 'test'));
}

function searchUrl(engine, query) {
  if(engine.id==='gigachat') return 'https://giga.chat/';
  if (!validTemplate(engine.url)) throw Error('Invalid template');
  const result = engine.url.replaceAll('%s', () => encodeURIComponent(query));
  const destination = new URL(result);
  if (destination.origin !== new URL(engine.url.replaceAll('%s', 'test')).origin ||
      destination.username || destination.password) throw Error('Invalid destination');
  return result;
}

function sanitize(old) {
  if (!old || typeof old !== 'object' || Array.isArray(old) ||
      (old.searchSettingsVersion ?? 1) > 8) throw Error('Unknown settings');
  const data = structuredClone(defaults);
  for (const key of Object.keys(data)) {
    if (typeof old[key] === typeof data[key] && typeof data[key] !== 'object') data[key] = old[key];
  }
  for(const [key,min,max] of [['clockScale',50,175],['weatherScale',50,175],['calendarScale',50,175],['aodDelay',30,600],['aodSize',32,260]]){
    if(!Number.isFinite(data[key])||data[key]<min||data[key]>max)data[key]=defaults[key];
  }
  if(!/^#[a-f0-9]{6}$/i.test(data.aodColor))data.aodColor=defaults.aodColor;
  if(data.fontData.length>2800000||!/^[A-Za-z0-9+/]+=*$/.test(data.fontData))data.fontData=data.fontName='';
  data.fontName=data.fontName.slice(0,120);
  for(const id of ['sleepTime','weatherWidget','calendarWidget']){
    const point=old.sleepLayout?.[id];
    if(point && [point.x,point.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&
      Number.isFinite(point.scale)&&point.scale>=.5&&point.scale<=2)
      data.sleepLayout[id]={x:point.x,y:point.y,scale:point.scale};
  }
  if (!data.developerUnlocked) data.developerMode=false;
  if (Array.isArray(old.settingsOrder)) {
    data.settingsOrder=[...new Set(old.settingsOrder.filter(id=>sectionIds.includes(id)))];
  }
  if (!/^#[a-f0-9]{6}$/i.test(data.bookmarkColor)) data.bookmarkColor='';
  if (!/^#[a-f0-9]{6}$/i.test(data.accentColor)) data.accentColor='';
  if (!/^#[a-f0-9]{6}$/i.test(data.quoteColor)) data.quoteColor='';
  if (!Number.isInteger(data.snowCount) || data.snowCount < 1 || data.snowCount > 150) data.snowCount = defaults.snowCount;
  if (!Number.isInteger(data.snowSize) || data.snowSize < 50 || data.snowSize > 300 || data.snowSize % 10) data.snowSize = defaults.snowSize;
  for (const key of ['lightStart','darkStart']) {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(data[key])) data[key] = defaults[key];
  }
  if (data.lightStart === data.darkStart) {
    data.lightStart = defaults.lightStart;
    data.darkStart = defaults.darkStart;
  }
  for (const [key,min,max] of [['leafCount',1,150],['leafSize',50,300],['leafSpeed',25,400],
    ['gustCount',1,150],['gustSize',50,300],['gustSpeed',25,400],['rainCount',1,150],['rainSize',50,300],['rainSpeed',25,800],['strikeInterval',5,120],
    ['snowSpeed',25,400],['volume',0,100],['rate',50,200]]) {
    if (!Number.isInteger(data[key]) || data[key]<min || data[key]>max) data[key] = defaults[key];
  }
  if (!/^audio-[a-f0-9-]{36}$/.test(data.audioId)) data.audioId = '';
  if (!['drift','orbit','bells','sleigh','upload'].includes(data.track) || (data.track==='upload' && !data.audioId)) data.track=defaults.track;
  if (!['system','light','dark','oled','schedule'].includes(data.theme)) data.theme = 'system';
  if (!['default','custom','random','off'].includes(data.captionMode)) data.captionMode = 'default';
  data.captionText = data.captionText.slice(0,100);
  if (!['brand','active','winter','uploaded',...builtin.map(item=>item.id)].includes(data.favicon)) data.favicon = 'brand';
  if (data.uploadedIcon.length > 150000 || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data.uploadedIcon)) data.uploadedIcon = '';
  if (data.favicon === 'uploaded' && !data.uploadedIcon) data.favicon = 'brand';
  if (!/^[a-f0-9-]{36}$/.test(data.mediaId)) data.mediaId = '';
  const hidden = Array.isArray(old.hiddenEngines) ? old.hiddenEngines : defaults.hiddenEngines;
  data.hiddenEngines = [...new Set([...hidden.filter(id => typeof id === 'string'),
    ...((old.searchSettingsVersion ?? 1) < 2 ? optionalEngines : []),
    ...((old.searchSettingsVersion ?? 1) < 3 ? ['kinopoisk'] : []),
    ...((old.searchSettingsVersion ?? 1) < 4 ? musicServices : []),
    ...((old.searchSettingsVersion ?? 1) < 5 ? ['steam'] : []),
    ...((old.searchSettingsVersion ?? 1) < 6 ? ['vkmusic'] : []),
    ...((old.searchSettingsVersion ?? 1) < 7 ? ['deepseek'] : []),
    ...((old.searchSettingsVersion ?? 1) < 8 ? ['gigachat','dns'] : [])])];
  data.searchSettingsVersion = 8;
  sanitizeCalendar(data,old);
  sanitizeLibrary(data,old);
  data.bookmarks=cleanBookmarks(old.bookmarks);
  if (data.rememberQueries && Array.isArray(old.recentQueries))
    data.recentQueries=[...new Set(old.recentQueries.filter(q=>typeof q==='string' && q.trim() && q.length<=256))].slice(0,20);
  if (Array.isArray(old.wishDates))
    data.wishDates=[...new Set(old.wishDates.filter(n=>Number.isInteger(n) && n>=1 && n<=31))].slice(0,7);
  if (data.customWallpaper.length > 4500000 ||
      !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.customWallpaper)) {
    data.customWallpaper = data.customWallpaperName = '';
  }
  const folders=new Set();
  for (const folder of Array.isArray(old.shortcutFolders)?old.shortcutFolders:[]) {
    if (!folder || typeof folder.id!=='string' || !/^[a-f0-9-]{36}$/.test(folder.id) ||
        folders.has(folder.id) || typeof folder.name!=='string' || !folder.name.trim()) continue;
    folders.add(folder.id);
    const entry={id:folder.id,name:folder.name.slice(0,30)};
    if (Number.isSafeInteger(folder.position) && folder.position>=0) entry.position=folder.position;
    if (typeof folder.icon==='string' && folder.icon.length<=150000 &&
        /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(folder.icon)) entry.icon=folder.icon;
    data.shortcutFolders.push(entry);
  }
  const ids = new Set(builtin.map(item => item.id));
  for (const key of ['custom','shortcuts']) {
    if (!Array.isArray(old[key])) continue;
    const custom = key === 'custom';
    data[key] = [];
    for (const item of old[key]) {
      if (!item || typeof item.name !== 'string' || !item.name.trim()) continue;
      if (custom) {
        if (typeof item.id !== 'string' || !/^custom-[\w-]{1,100}$/.test(item.id) ||
            ids.has(item.id) || !validTemplate(item.url)) continue;
        ids.add(item.id);
      } else if (!validHttps(item.url)) continue;
      const clean = {name:item.name.slice(0,30), url:item.url};
      if (custom) clean.id = item.id;
      if (typeof item.mark === 'string') clean.mark = item.mark.slice(0,4);
      if (typeof item.color === 'string' && /^#[\da-f]{6}$/i.test(item.color)) clean.color = item.color;
      if (typeof item.icon === 'string' && item.icon.length <= 150000 &&
          /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.icon)) clean.icon = item.icon;
      if (!custom && !clean.icon && typeof item.siteIcon === 'string' && item.siteIcon.length <= 150000 &&
          /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.siteIcon)) clean.siteIcon = item.siteIcon;
      if (!custom) {
        if (typeof item.gifId==='string' && clean.icon && /^shortcut-[a-f0-9-]{36}$/.test(item.gifId)) clean.gifId=item.gifId;
        if (item.shape==='square') clean.shape='square';
        if (folders.has(item.folder)) clean.folder=item.folder;
      }
      data[key].push(clean);
      if (data[key].length === (custom ? 30 : 12)) break;
    }
  }
  if (Array.isArray(old.providerOrder)) {
    data.providerOrder = [...new Set(old.providerOrder.filter(id => id !== 'browser' && ids.has(id)))];
  }
  sanitizeWidgets(data,old);
  sanitizeDashboard(data,old);
  return data;
}

const wallpaperKey = 'wallpaperImage';
let snapshot, pending = Promise.resolve(), ready = false;
function same(a,b){
  if(a===b) return true;
  if(!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length && keys.every(key=>Object.hasOwn(b,key) && same(a[key],b[key]));
}

async function load() {
  const record = storage ? await storage.get(['settings',wallpaperKey]) :
    JSON.parse(localStorage.getItem('searchswitch') ?? '{}');
  const raw=record.settings===undefined ? {} : record.settings;
  if(raw?.wallpaperExternal && typeof record[wallpaperKey]==='string') raw.customWallpaper=record[wallpaperKey];
  return sanitize(raw);
}

function reportStorage(message) {
  for (const node of document.querySelectorAll('.storage-warning')) {
    node.hidden = !message;
    node.querySelector('span').textContent = message;
  }
}

function save() {
  if (!ready) return;
  checkForestAward();
  const before = snapshot;
  const next = structuredClone(settings);
  const keys = Object.keys(next).filter(key => !same(next[key], before[key]));
  if (!keys.length) return;
  snapshot = next;
  pending = pending.then(() => navigator.locks.request('searchswitch-settings', async () => {
    if (!ready) return;
    const currentData = await load();
    for (const key of keys) {
      if (!same(currentData[key], before[key]) && !same(currentData[key], next[key])) {
        throw Error('Concurrent edit: '+key);
      }
      currentData[key] = next[key];
    }
    const record = {settings:currentData};
    if (!currentData.wallpaperExternal || keys.includes('customWallpaper')) {
      record[wallpaperKey] = currentData.customWallpaper;
    }
    currentData.wallpaperExternal = true;
    delete currentData.customWallpaper;
    if (storage) await storage.set(record);
    else {
      record[wallpaperKey] ??= next.customWallpaper;
      localStorage.setItem('searchswitch',JSON.stringify(record));
    }
    if (document.createTreeWalker && keys.some(k=>k!=='recentQueries')){
      try {scheduleBackup();} catch(e){accountError(e);}
    }
    if (keys.includes('shortcuts')) {
      const retained=new Set(next.shortcuts.map(item=>item.gifId));
      for(const {gifId} of before.shortcuts) if (gifId && !retained.has(gifId))
        await mediaStore('delete',gifId).catch(console.warn);
    }
    if (keys.includes('audioId') && before.audioId && before.audioId !== next.audioId) {
      await mediaStore('delete',before.audioId).catch(console.warn);
    }
    if(keys.includes('mediaId') || keys.includes('gallery')){
      const retained=new Set(mediaRefs(next).map(([item,key])=>item[key]));
      for(const [item,key] of mediaRefs(before)){
        if((key==='mediaId'||key==='poster') && !retained.has(item[key]))
          await mediaStore('delete',item[key]).catch(console.warn);
      }
    }
  })).catch(storageFailure);
  return pending;
}

function storageFailure(error) {
  console.error(error);
  ready = false;
  reportStorage(t('Ошибка хранилища или конфликт вкладок. Изменения могут быть не сохранены. Загрузите сохранённые настройки заново.'));
}

async function resetPreferences(){
  await pending;
  if (!ready) throw Error('Storage unavailable');
  await navigator.locks.request('searchswitch-settings',async()=>{
    const old=await load();
    const clean=structuredClone(defaults);
    clean.newYearAward=old.newYearAward;
    clean.forestAward=old.forestAward;
    const record={settings:clean,[wallpaperKey]:''};
    if(storage) await storage.set(record);
    else localStorage.setItem('searchswitch',JSON.stringify(record));
    try {localStorage.removeItem(cacheName);} catch {}
    for(const [item,key] of mediaRefs(old)) await mediaStore('delete',item[key]).catch(console.warn);
  });
}
function initReset(){
  const dialog=$('resetDialog'),button=$('confirmReset');
  let deadline=0,timer;
  function stop(){
    clearTimeout(timer);
    deadline=0;
    button.disabled=true;
  }
  function tick(){
    const remaining=Math.ceil((deadline-performance.now())/1000);
    button.disabled=remaining>0;
    $('resetTime').textContent=remaining>0?'('+remaining+')':'';
    if(remaining>0) timer=setTimeout(tick,100);
  }
  $('openReset').addEventListener('click',()=>{
    stop();
    deadline=performance.now()+10000;
    tick();
    dialog.showModal();
  });
  dialog.addEventListener('close',()=>{if(!dialog.open)stop();});
  button.addEventListener('click',async()=>{
    if(!dialog.open || !deadline || performance.now()<deadline || button.disabled) return;
    stop();
    try {await resetPreferences();location.reload();}
    catch(error){dialog.close();storageFailure(error);}
  });
}
