'use strict';
const $ = (id) => document.getElementById(id);

const imageLogoPaths = {
  browser: 'logos/chrome.png',
  gigachat:'logos/gigachat.png',
  dns:'logos/dns.ico',
  deepseek:'logos/deepseek.ico',
  vkmusic:'logos/vkmusic.ico',
  steam:'logos/steam.ico',
  spotify:'logos/spotify.png',
  applemusic:'logos/applemusic.png',
  yamusic:'logos/yamusic.png',
  kinopoisk: 'logos/kinopoisk.png',
  google: 'logos/google.png',
  yandex: 'logos/yandex.png',
  duck: 'logos/duck.png',
  brave: 'logos/brave.png',
  perplexity: 'logos/perplexity.png',
  gemini: 'logos/gemini.png',
  grok: 'logos/grok.png',
  claude: 'logos/claude.png',
  yahoo: 'logos/yahoo.png',
  chatgpt: 'logos/chatgpt.svg',
  youtube: 'logos/youtube.svg',
  wikipedia: 'logos/wikipedia.svg',
  ozon: 'logos/ozon.svg'
};

const vectorLogos = {
  bing: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#008373"/><path d="M17 10v21.5L28.3 38 37 33.8v-8.6l-10.3 4.6v-9.2l-6-2.8V12L17 10Z" fill="#fff"/></svg>`
};

const builtin = [
  {id:'browser',name:'Chrome',mark:'⌕'},
  {id:'google',name:'Google',color:'#4285f4',url:'https://www.google.com/search?q=%s'},
  {id:'yandex',get name(){return t('Яндекс')},color:'#FC3F1D',url:'https://ya.ru/search/?text=%s'},
  {id:'duck',name:'DuckDuckGo',color:'#DE5833',url:'https://duckduckgo.com/?q=%s'},
  {id:'bing',name:'Bing',color:'#008373',url:'https://www.bing.com/search?q=%s'},
  {id:'brave',name:'Brave Search',color:'#FB542B',url:'https://search.brave.com/search?q=%s'},
  {id:'perplexity',name:'Perplexity',color:'#168B91',url:'https://www.perplexity.ai/search?q=%s'},
  {id:'gigachat',name:'GigaChat',mark:'G',color:'#385afa',url:'https://giga.chat/'},
  {id:'dns',name:'DNS',mark:'DNS',color:'#fc8507',url:'https://www.dns-shop.ru/search/?q=%s'},
  {id:'deepseek',name:'DeepSeek',mark:'DS',color:'#4d6bfe',url:'https://chat.deepseek.com/?q=%s&search=1&autosend=1'},
  {id:'chatgpt',name:'ChatGPT',color:'#10A37F',url:'https://chatgpt.com/?q=%s'},
  {id:'gemini',name:'Gemini',color:'#4F46E5',url:'https://gemini.google.com/app?q=%s'},
  {id:'grok',name:'Grok',color:'#111827',url:'https://grok.com/?q=%s'},
  {id:'claude',name:'Claude',color:'#C46A4A',url:'https://claude.ai/new?q=%s'},
  {id:'yahoo',name:'Yahoo',color:'#720E9E',url:'https://search.yahoo.com/search?p=%s'},
  {id:'youtube',name:'YouTube',color:'#ff0033',url:'https://www.youtube.com/results?search_query=%s'},
  {id:'wikipedia',get name(){return t('Википедия')},color:'#777777',url:'https://ru.wikipedia.org/w/index.php?search=%s'},
  {id:'steam',name:'Steam',color:'#214d71',url:'https://store.steampowered.com/search/?term=%s'},
  {id:'vkmusic',name:'VK Music',mark:'VK',color:'#0077ff',url:'https://vk.com/audio?section=search&q=%s'},
  {id:'spotify',name:'Spotify',color:'#1db954',url:'https://open.spotify.com/search/%s'},
  {id:'applemusic',name:'Apple Music',color:'#fa233b',url:'https://music.apple.com/us/search?term=%s'},
  {id:'yamusic',get name(){return t('Яндекс Музыка')},color:'#f9ba00',url:'https://music.yandex.ru/search?text=%s'},
  {id:'kinopoisk',get name(){return t('Кинопоиск')},url:'https://www.kinopoisk.ru/index.php?kp_query=%s'},
  {id:'ozon',name:'Ozon',color:'#005bff',url:'https://www.ozon.ru/search/?text=%s'}
];

const wallpapers = [
  ...moonEditions,
  {id:'newYear',award:'newYearAward',get name(){return t('Новый год 2026')},file:'wallpapers/newYear.svg'},
  {id:'forest',award:'forestAward',get name(){return t('Весенний лес')},file:'wallpapers/forest.svg'},
  {id:'prism', regional:true, get name(){return t('Призма')}, file:'wallpapers/prism.svg'},
  {id:'rainbow', regional:true, get name(){return t('Радуга')}, file:'wallpapers/rainbow.svg'},
  {id:'none', get name(){return t('Без обоев')}, file:''},
  {id:'winter', get name(){return t('Полярная ночь')}, file:'wallpapers/winter.svg'},
  {id:'solstice', get name(){return t('Зимнее солнце')}, file:'wallpapers/solstice.svg'},
  {id:'aurora', get name(){return t('Северное сияние')}, file:'wallpapers/aurora.svg'},
  {id:'dunes', get name(){return t('Пески')}, file:'wallpapers/dunes.svg'},
  {id:'grid', get name(){return t('Геосетка')}, file:'wallpapers/grid.svg'},
  {id:'dawn', get name(){return t('Рассвет')}, file:'wallpapers/dawn.svg'}
];

const musicServices = ['vkmusic','spotify','applemusic','yamusic'];
const optionalEngines = ['gigachat','dns','deepseek','steam',...musicServices,'claude','youtube','wikipedia','ozon','kinopoisk'];
const defaults = {
  ...widgetDefaults,
  ...dashboardDefaults,
  searchSettingsVersion: 8,
  bookmarksEnabled:false, bookmarks:[], albums:[], gallery:[], activeUpload:'',
  calendarEvents:[], calendarWeekdays:[1,2,3,4,5,6,0],
  suggest:true, rememberQueries:false, recentQueries:[],
  wishDates:[], treeEnabled:true, newYearAward:false, forestAward:false,
  language:'',
  theme:'system', boldText:false,squareBar:false,fontData:'',fontName:'',
  clockScale:100,weatherScale:100,calendarScale:100,
  aodEnabled:false,aodDelay:120,aodWidgets:false,aodTime:true,adaptiveWidgets:true,sleepLayout:{},
  aodLarge:true,aodSize:120,aodColor:'#ffffff',aodMove:false,
  accentColor:'', quoteColor:'', bookmarkColor:'',
  lightStart:'07:00',
  darkStart:'18:00',
  iceEnabled:true,
  blizzard:false,
  developerUnlocked:false,
  developerMode:false,
  settingsOrder:[],
  leafEnabled:false,leafCount:36,leafSize:100,leafSpeed:100,
  gustEnabled:false,gustCount:24,gustSize:100,gustSpeed:150,
  rainEnabled:false,
  rainWind:false,
  rainCount:90,
  rainSize:100,
  rainSpeed:200,
  thunder:false,
  thunderSound:true,
  strikeInterval:10,
  snowSpeed:100,
  musicEnabled:false,
  visualizer:true,
  track:'drift',
  audioId:'',
  audioName:'',
  volume:25,
  rate:100,
  snowEnabled:true,
  snowAccumulation:true,
  snowCount:36,
  snowSize:100,
  captionMode:'default',
  captionText:'',
  favicon:'brand',
  uploadedIcon:'',
  mediaId:'',
  providerOrder:[],
  wallpaper:'aurora',
  customWallpaper:'',
  customWallpaperName:'',
  wallpaperExternal:false,
  defaultEngine:'browser',
  lastEngine:'browser',
  remember:true,
  showShortcuts:true,
  showShortcutAdd:true,
  showHints:true,
  animations:true,
  transparency:true,
  hiddenEngines:[...optionalEngines],
  custom:[],
  shortcutFolders:[],
  shortcuts:[]
};

let settings = structuredClone(defaults);
let active = 'browser';
let privateSearch = false;
let submitting = false;
let menuCloseTimer = 0;

const media = matchMedia('(prefers-color-scheme: dark)');
const storage = globalThis.chrome?.storage?.local;
const engines = () => [...builtin, ...settings.custom];
const visibleEngines = () => engines().filter((e) => !settings.hiddenEngines.includes(e.id));
const current = () => visibleEngines().find((e) => e.id === active) || visibleEngines()[0];

function el(tag, cls, text){
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function normalizeSettings(){
  const ids = new Set(engines().map((e) => e.id));
  settings.hiddenEngines = Array.isArray(settings.hiddenEngines) ? [...new Set(settings.hiddenEngines.filter((id) => id !== 'browser' && ids.has(id)))] : [];
  if (!visibleEngines().length) settings.hiddenEngines = [];
  const visible = visibleEngines();
  if (!visible.some((e) => e.id === settings.defaultEngine)) settings.defaultEngine = visible[0].id;
  if (!visible.some((e) => e.id === settings.lastEngine)) settings.lastEngine = settings.defaultEngine;
  if (!visible.some((e) => e.id === active)) active = 'browser';
  const wallpaperIds = new Set(wallpapers.filter(availableWallpaper).map((w) => w.id));
  if (settings.wallpaper !== 'custom' && !wallpaperIds.has(settings.wallpaper)) settings.wallpaper = defaults.wallpaper;
  if (settings.wallpaper === 'custom' && !settings.customWallpaper) settings.wallpaper = defaults.wallpaper;
}

function isLightColor(color){
  const [r,g,b]=color.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255)
    .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b>.179;
}
function applyAccent(color) {
  const root=document.documentElement;
  root.dataset.customAccent=color?'on':'off';
  if (!color) {
    for (const prop of ['--accent','--accent-bg','--choice','--on-choice']) root.style.removeProperty(prop);
    return;
  }
  const light=isLightColor(color);
  const dark=root.dataset.theme!=='light';
  root.style.setProperty('--choice',color);
  root.style.setProperty('--on-choice',light?'#101010':'white');
  root.style.setProperty('--accent',light===dark?color:'color-mix(in srgb,'+color+' 45%,var(--fg))');
  root.style.setProperty('--accent-bg','color-mix(in srgb,'+color+' 16%,var(--surface))');
}
let themeTimer;
function scheduledTheme(clock,start,end) {
  const day = start <= end ? clock >= start && clock < end : clock >= start || clock < end;
  return day ? 'light' : 'dark';
}
document.addEventListener('visibilitychange',()=>{ if (!document.hidden) applyTheme(); });
function applyTheme(){
  const now = new Date();
  const clock = [now.getHours(),now.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':');
  const scheduled = settings.theme === 'schedule';
  $('scheduleFields').hidden = !scheduled;
  document.documentElement.dataset.theme = scheduled ? scheduledTheme(clock,settings.lightStart,settings.darkStart) :
    settings.theme === 'system' ? (media.matches ? 'dark' : 'light') : settings.theme;
  applyAccent(settings.accentColor);
  if(document.createTreeWalker && typeof syncAlpha==="function")syncAlpha();
  if ($('settings').open) renderBookmarkColor();
  clearTimeout(themeTimer);
  if (scheduled) themeTimer = setTimeout(applyTheme,60000-now.getSeconds()*1000-now.getMilliseconds());
}

function applyAnimations(){
  renderRain();
  paintLandscape();
  document.documentElement.dataset.animations = settings.animations ? 'on' : 'off';
}

function applyTransparency(){
  document.documentElement.dataset.transparency = settings.transparency ? "on" : "off";
}

function wallpaperValue(id){
  if (id === 'custom' && settings.customWallpaper) return `url(${JSON.stringify(settings.customWallpaper)})`;
  const item = wallpapers.find((w) => w.id === id);
  return item && item.file ? `url("${item.file}")` : 'none';
}

function applyWallpaper(){
  const bg = $('pageBackground');
  const hasWallpaper = settings.wallpaper === 'custom' ? Boolean(settings.customWallpaper) : settings.wallpaper !== 'none';
  syncMotion();
  syncLandscape();
  bg.style.backgroundImage = wallpaperValue(settings.wallpaper);
  updateQuoteContrast();
  document.documentElement.dataset.hasWallpaper = hasWallpaper ? 'yes' : 'no';
}

function markFor(engine, cls='mark'){
  const span = el('span', cls);
  const localIcon = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(engine.icon || '') ? engine.icon : imageLogoPaths[engine.id];
  if (localIcon) {
    span.classList.add('logo-mark');
    const img = document.createElement('img');
    img.src = localIcon;
    img.alt = '';
    img.className = 'brand-icon';
    span.append(img);
    return span;
  }
  if (vectorLogos[engine.id]) {
    span.classList.add('logo-mark');
    span.innerHTML = vectorLogos[engine.id];
    return span;
  }
  span.textContent = engine.mark || engine.name.slice(0,1).toUpperCase();
  span.style.color = engine.color || '';
  return span;
}

function renderHero(engine){
  const hero = $('heroVisual');
  hero.replaceChildren();
  if (engine.id === 'google') {
    const h1 = el('h1', 'hero-wordmark google-wordmark');
    const colors = ['gblue','gred','gyellow','gblue','ggreen','gred'];
    [...engine.name].forEach((letter, index) => h1.append(el('span', colors[index] || '', letter)));
    hero.append(h1);
    return;
  }
  const wrap = el('div', 'hero-brand');
  wrap.append(markFor(engine, 'mark hero-mark'));
  wrap.append(el('h1', engine.name.length > 11 ? 'hero-title compact' : 'hero-title', engine.name));
  hero.append(wrap);
}

function renderEngine(){
  const engine = current();
  active = engine.id;
  renderHero(engine);
  updateTabIcon();
  $('engineName').textContent = engine.name;
  const oldMark = $('engineMark');
  const newMark = markFor(engine);
  newMark.id = 'engineMark';
  oldMark.replaceWith(newMark);
  $('query').placeholder = engine.id === 'browser' ? t('Поиск через Chrome') : t('Поиск в ') + engine.name;
  renderMenu();
}

function renderMenu(){
  const list = $('engineList');
  list.replaceChildren();
  for (const engine of sortedProviders(visibleEngines())) {
    const button = el('button', 'engine-option');
    button.type = 'button';
    button.dataset.engine = engine.id;
    if (engine.id === 'browser') button.title = t('Поиск по умолчанию в Chrome');
    button.setAttribute('aria-pressed', String(engine.id === active));
    button.append(markFor(engine), el('span', 'engine-option-name', engine.name));
    const check = el('span', 'check');
    check.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.2 4.2L19 6.5"/></svg>';
    button.append(check);
    button.addEventListener('click', () => selectEngine(engine.id));
    list.append(button);
  }
}

function selectEngine(id){
  if (!visibleEngines().some((e) => e.id === id)) return;
  active = id;
  if (settings.remember && settings.lastEngine !== id) { settings.lastEngine = id; save(); }
  renderEngine();
  closeMenu();
  $('query').focus();
}

// The menu is a direct child of body, independent of animated main content.
function positionMenu(){
  const menu = $('engineMenu');
  if (menu.hidden) return;
  const anchor = $('searchForm').getBoundingClientRect();
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  const margin = 10, gap = 8;
  const below = Math.max(0, vh - anchor.bottom - gap - margin);
  const above = Math.max(0, anchor.top - gap - margin);
  const desired = Math.min(560, menu.scrollHeight + 2);
  const useAbove = below < desired && above > below;
  let available = useAbove ? above : below;
  const fallback = available < Math.min(160, vh - 2*margin);
  if (fallback) available = vh - 2*margin;
  const width = Math.min(320, vw - 2*margin);
  menu.style.width = `${Math.max(1,width)}px`;
  menu.style.left = `${Math.max(margin, Math.min(anchor.right - width, vw - width - margin))}px`;
  menu.style.maxHeight = `${Math.max(1,Math.min(560,available))}px`;
  menu.style.top = `${fallback ? margin : useAbove ? Math.max(margin, anchor.top - gap - menu.offsetHeight) : anchor.bottom + gap}px`;
}
function openMenu(){
  hideOptions();
  clearTimeout(menuCloseTimer);
  const menu = $('engineMenu');
  menu.hidden = false;
  menu.inert = false;
  menu.scrollTop = 0;
  positionMenu();
  menu.classList.add('open');
  $('engineToggle').setAttribute('aria-expanded', 'true');
  focusProvider(0);
}
function closeMenu(focusToggle=false){
  const menu = $('engineMenu');
  if (menu.hidden) return;
  $('engineToggle').setAttribute('aria-expanded', 'false');
  menu.classList.remove('open');
  menu.inert = true;
  clearTimeout(menuCloseTimer);
  if (settings.animations && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    menuCloseTimer = setTimeout(() => { menu.hidden = true; }, 150);
  } else menu.hidden = true;
  if (focusToggle) $('engineToggle').focus({preventScroll:true});
}
function toggleMenu(){
  $('engineToggle').getAttribute('aria-expanded') === 'true' ? closeMenu(true) : openMenu();
}
window.addEventListener('resize', positionMenu);
window.addEventListener('scroll', positionMenu, {passive:true});

function updatePrivate(){
  $('incognito').checked = privateSearch;
  $('privateMark').hidden = !privateSearch;
  $('searchForm').classList.toggle('private-active', privateSearch);
}

function isIncognitoAllowed(){
  return new Promise((resolve) => {
    if (!chrome?.extension?.isAllowedIncognitoAccess) return resolve(false);
    chrome.extension.isAllowedIncognitoAccess((allowed) => resolve(Boolean(allowed)));
  });
}

function bundledShortcut(raw){
  if (!validHttps(raw)) return '';
  const host = new URL(raw).hostname.replace(/^www\./, '');
  if (['youtube.com','m.youtube.com','youtu.be'].includes(host)) return imageLogoPaths.youtube;
  if (host === 'ozon.ru') return imageLogoPaths.ozon;
  return '';
}

function shortcutIcon(item){
  if (/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.icon || '')) return item.icon;
  if (!validHttps(item.url)) return '';
  const site = new URL(item.url);
  if (bundledShortcut(item.url)) return bundledShortcut(item.url);
  if (/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.siteIcon || '')) return item.siteIcon;
  if (!globalThis.chrome?.runtime?.getURL) return '';
  const icon = new URL(chrome.runtime.getURL('/_favicon/'));
  icon.searchParams.set('pageUrl', site.origin + '/');
  icon.searchParams.set('size', '64');
  return icon.href;
}

function styleShortcutMark(node,item,animate=true){
  node.dataset.shape=item.shape || 'circle';
  node.style.color=item.color || '';
  node.textContent=item.mark || item.name.slice(0,1).toUpperCase();
  const src=shortcutIcon(item);
  if (!src) return;
  const img=document.createElement('img');
  img.alt='';
  img.className='brand-icon';
  img.draggable=false;
  img.addEventListener('load',()=>{
    node.classList.add('logo-mark');
    node.replaceChildren(img);
  });
  img.src=src;
  if (animate && (item.gifId || item.gifFile) && settings.animations && !reducedMotion.matches)
    displayShortcutGif(node,img,item);
}

async function displayShortcutGif(node,img,item){
  try {
    const file=item.gifFile || await mediaStore('get',item.gifId);
    if (!file || file.type!=='image/gif' || file.size>10485760 || (!item.gifFile && !node.isConnected)) return;
    const url=URL.createObjectURL(file);
    const release=()=>URL.revokeObjectURL(url);
    img.addEventListener('load',release,{once:true});
    img.addEventListener('error',()=>{release();img.src=item.icon;},{once:true});
    img.src=url;
  } catch { /* The PNG preview remains available when media storage is unavailable. */ }
}

const actions = $('shortcutActions');
let actionIndex = -1;
function openShortcutActions(event, link, index){
  event.preventDefault();
  closeMenu();
  actionIndex = index;
  const rect = link.getBoundingClientRect();
  const mouse = event.type === 'contextmenu' && event.button === 2;
  link.focus({preventScroll:true});
  const owner=$('folderDialog').open ? $('folderDialog') : document.body;
  if (actions.parentNode!==owner) owner.append(actions);
  actions.showPopover();
  actions.style.left = Math.max(4, Math.min(mouse ? event.clientX : rect.left, innerWidth-actions.offsetWidth-4)) + 'px';
  actions.style.top = Math.max(4, Math.min(mouse ? event.clientY : rect.bottom, innerHeight-actions.offsetHeight-4)) + 'px';
  $('editShortcut').focus({preventScroll:true});
}
actions.addEventListener('keydown', event => {
  if (['ArrowDown','ArrowUp'].includes(event.key)) {
    event.preventDefault();
    (document.activeElement === $('editShortcut') ? $('deleteShortcut') : $('editShortcut')).focus();
  }
});
actions.addEventListener('focusout', event => {
  if (event.relatedTarget && !actions.contains(event.relatedTarget)) actions.hidePopover();
});
$('editShortcut').addEventListener('click', () => {
  actions.hidePopover();
  showShortcutDialog(actionIndex);
});
function removeShortcut(index){
  settings.shortcuts.splice(index, 1);
  save();
  renderShortcuts();
  renderSettings();
}
$('deleteShortcut').addEventListener('click', () => {
  actions.hidePopover();
  removeShortcut(actionIndex);
  focusShortcut(actionIndex);
});
function focusShortcut(index){
  const inFolder=$('folderDialog').open;
  const container=inFolder?$('folderContents'):$('shortcuts');
  (container.querySelector('[data-shortcut="'+index+'"]') || container.querySelector('.shortcut') ||
    $(inFolder?'folderAdd':'query')).focus();
}

function shortcutLink(shortcut,index){
  const link = el('a', 'shortcut');
  link.href = shortcut.url;
  link.addEventListener('contextmenu', event => openShortcutActions(event, link, index));
  link.addEventListener('keydown', event => {
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) openShortcutActions(event, link, index);
  });
  const mark = el('span', 'shortcut-icon');
  styleShortcutMark(mark, shortcut);
  link.append(mark, el('span', '', shortcut.name));
  shortcutDrag(link,index);
  return link;
}

function renderShortcuts(){
  if (actions.hidePopover) actions.hidePopover();
  endShortcutDrag();
  const wrap = $('shortcuts');
  wrap.replaceChildren();
  wrap.hidden = !settings.showShortcuts;
  for (const item of homeItems()) {
    wrap.append(item.id ? folderButton(item) : shortcutLink(item,settings.shortcuts.indexOf(item)));
  }
  renderOpenFolder();
  if (!settings.showShortcutAdd) return;
  const add = el('button', 'shortcut shortcut-add');
  add.type = 'button';
  add.append(el('span', 'shortcut-icon', '+'), el('span', '', t('Добавить')));
  add.addEventListener('click', () => showShortcutDialog());
  wrap.append(add);
  const create=el('button','shortcut shortcut-new-folder');
  create.type='button';
  create.append(el('span','folder-glyph','+'),el('span','',t('Создать папку')));
  create.addEventListener('click',()=>showFolderEditor());
  wrap.append(create);
}

function entry(name, onRemove){
  const row = el('div', 'entry');
  const button = el('button', '', t('Удалить'));
  button.type = 'button';
  button.addEventListener('click', onRemove);
  row.append(el('span', '', name), button);
  return row;
}

function sortedProviders(items) {
  const preferred = settings.remember ? settings.lastEngine : settings.defaultEngine;
  const order = settings.providerOrder.length ? settings.providerOrder : [preferred];
  const rank = item => item.id === 'browser' ? -1 :
    order.includes(item.id) ? order.indexOf(item.id) : order.length;
  return [...items].sort((a,b) => rank(a)-rank(b));
}

function moveProvider(id, target) {
  const ids = sortedProviders(engines()).slice(1).map(item=>item.id);
  const from = ids.indexOf(id);
  if (from < 0 || target < 0 || target >= ids.length || target === from) return;
  ids.splice(from,1);
  ids.splice(target,0,id);
  settings.providerOrder = ids;
  save();
  renderMenu();
  renderVisibility();
  $('visibilityList').children[target+1].querySelector('button').focus({preventScroll:true});
}

let draggingId = '';
function addGrip(row,id,index,name=engines().find(e=>e.id===id).name,move=moveProvider) {
  const grip = el('button','order-grip','⠿');
  grip.type = 'button';
  grip.draggable = true;
  grip.setAttribute('aria-label', t('Переместить') + ' ' + name);
  grip.title = t('Перетаскивай или нажимай ↑ и ↓');
  grip.addEventListener('keydown',event => {
    if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    move(id,index+(event.key==='ArrowDown'?1:-1));
  });
  grip.addEventListener('dragstart',event => {
    draggingId = id;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain',id);
  });
  grip.addEventListener('dragend',()=>{ draggingId = ''; });
  row.addEventListener('dragover',event => {
    if (!draggingId) return;
    event.preventDefault();
    row.classList.add('order-target');
  });
  row.addEventListener('dragleave',()=>row.classList.remove('order-target'));
  row.addEventListener('drop',event => {
    event.preventDefault();
    row.classList.remove('order-target');
    move(draggingId,index);
    draggingId = '';
  });
  row.append(grip);
}

$('resetOrder').addEventListener('click', () => {
  settings.providerOrder = [];
  save();
  renderVisibility();
  renderMenu();
});

function renderVisibility(){
  const list = $('visibilityList');
  list.replaceChildren();
  const count = visibleEngines().length;
  const manual = !!settings.providerOrder.length;
  $('resetOrder').hidden = !manual;
  $('remember').disabled = $('defaultEngine').disabled = manual;
  for (const [position,engine] of sortedProviders(engines()).entries()) {
    const row = el('div', 'visibility-row');
    if (position) addGrip(row,engine.id,position-1);
    else row.append(el('span','order-pin','•'));
    const name = el('span', 'visibility-name', engine.name);
    const input = el('input', 'switch');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.setAttribute('aria-label', engine.name);
    input.checked = !settings.hiddenEngines.includes(engine.id);
    input.disabled = engine.id === 'browser' || (input.checked && count === 1);
    input.dataset.provider = engine.id;
    if (input.disabled) row.title = t('Хотя бы один поисковик должен быть включён');
    input.addEventListener('change', () => {
      if (!input.checked && visibleEngines().length === 1) {
        input.checked = true;
        return;
      }
      settings.hiddenEngines = input.checked ? settings.hiddenEngines.filter((id) => id !== engine.id) : [...settings.hiddenEngines, engine.id];
      normalizeSettings();
      save();
      renderEngine();
      renderSettings();
      [...list.querySelectorAll('input')].find(item => item.dataset.provider === engine.id)?.focus();
    });
    const label = el('label','provider-label');
    label.append(markFor(engine), name, input);
    row.append(label);
    list.append(row);
  }
}

function renderWallpaperGrid(){
  renderAlbums();
  const grid = $('wallpaperGrid');
  grid.replaceChildren();
  for (const wallpaper of wallpapers.filter(availableWallpaper)) {
    const button = el('button', 'wallpaper-card' + (settings.wallpaper === wallpaper.id ? ' active' : ''));
    button.type = 'button';
    button.dataset.wallpaper = wallpaper.id;
    const preview = el('span', 'wallpaper-preview');
    if (wallpaper.file) preview.style.backgroundImage = `url("${wallpaper.file}")`;
    else preview.classList.add('no-wallpaper');
    const title = el('span', 'wallpaper-title', wallpaper.name);
    button.append(preview, title);
    if (wallpaper.moon!==undefined){
      button.append(el('span','limited premium',wallpaper.moon+'/10'));
      preview.style.backgroundColor=wallpaper.tint;
    }
    if (wallpaper.award) button.append(el('span','limited','Limited'));
    button.addEventListener('click', () => {
      if (wallpaper.id==='forest' && !settings.weatherEnabled && !confirm(t('Использовать город погоды для прогноза Open-Meteo на обоях?'))) return;
      settings.wallpaper = wallpaper.id;
      save();
      applyWallpaper();
      renderWallpaperGrid();
      updateWallpaperStatus();
    });
    grid.append(button);
  }

  const customButton = el('button', 'wallpaper-card wallpaper-card-custom' + (settings.wallpaper === 'custom' ? ' active' : ''));
  customButton.type = 'button';
  const customPreview = el('span', 'wallpaper-preview');
  if (settings.customWallpaper) customPreview.style.backgroundImage = `url(${JSON.stringify(settings.customWallpaper)})`;
  else customPreview.classList.add('wallpaper-upload-placeholder');
  const customTitle = el('span', 'wallpaper-title', settings.customWallpaper ? t('Свой файл') : t('Загрузить файл'));
  customButton.append(customPreview, customTitle);
  customButton.addEventListener('click', () => {
    if (settings.customWallpaper) {
      settings.wallpaper = 'custom';
      save();
      applyWallpaper();
      renderWallpaperGrid();
      updateWallpaperStatus();
    } else {
      $('wallpaperFile').click();
    }
  });
  grid.append(customButton);
}

function updateWallpaperStatus(){
  const status = $('wallpaperStatus');
  const clearButton = $('clearCustomWallpaper');
  const activeLabel = settings.wallpaper === 'custom'
    ? (settings.customWallpaperName ? `${t('Выбран файл')}: ${settings.customWallpaperName}.` : t('Сейчас выбран свой файл.'))
    : `${t('Выбрано')}: ${wallpapers.find((w) => w.id === settings.wallpaper)?.name || t('Без обоев')}.`;
  status.textContent = settings.customWallpaper ? `${activeLabel} ${t('Свой фон загружен.')}` : activeLabel;
  clearButton.disabled = !settings.customWallpaper;
}

async function compressImageFile(file){
  const blobUrl = URL.createObjectURL(file);
  try {
    const video = file.type.startsWith("video/");
    const img = video ? await readVideo(blobUrl) : await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = blobUrl;
    });
    const w = video ? img.videoWidth : img.naturalWidth;
    const h = video ? img.videoHeight : img.naturalHeight;
    if (!w || !h || w*h > (video || file.type === 'image/gif' ? 9000000 : 40000000)) throw Error('Too many pixels');
    const scale = Math.min(1,1920/w,1080/h);
    const width = Math.max(1, Math.round(w*scale));
    const height = Math.max(1, Math.round(h*scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    for (const quality of [0.9,0.82,0.74,0.66,0.58,0.5]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (!blob || blob.size > 3374900) continue;
      return await new Promise((resolve,reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    }
    throw Error('Wallpaper too large');
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

async function handleWallpaperFile(file){
  if(selectingUpload || $('wallpaperFile').disabled) return;
  $('wallpaperError').textContent = '';
  if (!file) return;
  const video = ['video/mp4','video/webm'].includes(file.type);
  if (!ready || file.size > (video ? 50 : 10) * 1024 * 1024 ||
      (!video && !/^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type))) {
    $('wallpaperError').textContent = t('Изображения и GIF до 10 МБ, видео MP4 или WebM до 50 МБ.');
    $('wallpaperFile').value = '';
    return;
  }
  $('uploadWallpaperButton').disabled = $('wallpaperFile').disabled = true;
  try {
    const data = await compressImageFile(file);
    const key = video || file.type === 'image/gif' ? crypto.randomUUID() : '';
    if (key) await mediaStore('put',key,file);
    await archiveUpload();
    settings.activeUpload='';
    settings.mediaId = key;
    settings.customWallpaper = data;
    settings.customWallpaperName = file.name;
    settings.wallpaper = 'custom';
    await save();
    if (!ready && key) await mediaStore('delete',key);
    applyWallpaper();
    renderWallpaperGrid();
    updateWallpaperStatus();
  } catch (err) {
    console.error(err);
    $('wallpaperError').textContent = t('Не удалось обработать файл. Попробуй другое изображение.');
  } finally {
    $('uploadWallpaperButton').disabled = $('wallpaperFile').disabled = false;
    $('wallpaperFile').value = '';
  }
}

const settingsDialog = $('settings');
const sectionsById=new Map([...document.querySelectorAll('#settingsIndex .section-heading')]
  .map(node=>[node.getAttribute('aria-controls') || 'support',node]));
const sectionIds=[...sectionsById.keys()];
let versionPresses=0, editingOrder=false, draggedSection=null;

function orderedSections(){
  return [...new Set([...settings.settingsOrder,...sectionIds])];
}

function renderOrderControls(){
  $('developerRow').hidden=!settings.developerUnlocked;
  $('developerMode').checked=settings.developerMode;
  if (!settings.developerMode) editingOrder=false;
  $('editOrder').hidden=!settings.developerMode;
  $('editOrder').textContent=editingOrder?'✓':'✎';
  $('editOrder').setAttribute('aria-pressed',String(editingOrder));
  $('resetSectionOrder').hidden=!editingOrder;
  const list=$('settingsIndex');
  list.classList.toggle('editing-order',editingOrder);
  const ids=orderedSections();
  ids.forEach((id,index)=>{
    const row=sectionsById.get(id);
    row.draggable=editingOrder;
    if (list.children[index]!==row) list.insertBefore(row,list.children[index]);
  });
}

$('version').addEventListener('click',()=>{
  if (settings.developerUnlocked || ++versionPresses<5) return;
  settings.developerUnlocked=settings.developerMode=true;
  renderOrderControls();
  save();
  $('editOrder').focus();
});
$('developerMode').addEventListener('change',()=>{
  settings.developerMode=settings.developerUnlocked && $('developerMode').checked;
  renderOrderControls();
  save();
});
$('editOrder').addEventListener('click',()=>{
  if (!settings.developerMode) return;
  editingOrder=!editingOrder;
  renderOrderControls();
});
$('resetSectionOrder').addEventListener('click',()=>{
  if (!editingOrder) return;
  settings.settingsOrder=[];
  renderOrderControls();
  save();
});
function moveSection(from,to){
  if (!editingOrder || !from || from===to) return;
  const ids=orderedSections();
  const target=ids.indexOf(to);
  if (target<0) return;
  ids.splice(ids.indexOf(from),1);
  ids.splice(target,0,from);
  settings.settingsOrder=ids;
  renderOrderControls();
  sectionsById.get(from).focus({preventScroll:true});
  save();
}
for (const [id,row] of sectionsById){
  row.addEventListener('click',event=>{
    if (editingOrder) { event.preventDefault(); event.stopImmediatePropagation(); }
  });
  row.addEventListener('dragstart',event=>{
    if (!editingOrder) return;
    draggedSection=id;
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('application/x-searchswitch-section',id);
  });
  row.addEventListener('dragover',event=>{
    if (!draggedSection) return;
    event.preventDefault();
    row.classList.toggle('receiving',draggedSection!==id);
  });
  row.addEventListener('dragleave',()=>row.classList.remove('receiving'));
  row.addEventListener('drop',event=>{
    if (!draggedSection) return;
    event.preventDefault();
    row.classList.remove('receiving');
    moveSection(draggedSection,id);
    draggedSection=null;
  });
  row.addEventListener('dragend',()=>{
    draggedSection=null;
    for (const section of sectionsById.values()) section.classList.remove('receiving');
  });
  row.addEventListener('keydown',event=>{
    if (!editingOrder || !['ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const ids=orderedSections();
    moveSection(id,ids[ids.indexOf(id)+(event.key==='ArrowUp'?-1:1)]);
    row.scrollIntoView({block:'nearest'});
  });
}
settingsDialog.addEventListener('close',()=>{
  if (settingsDialog.open) return;
  editingOrder=false;
  versionPresses=0;
  draggedSection=null;
});

function renderSettings(){
  if(document.createTreeWalker){accountBadge();syncAlpha();}
  $('bookmarksEnabled').checked=settings.bookmarksEnabled;
  renderBookmarkColor();
  renderExtras();
  renderOrderControls();
  renderWidgetSettings();
  dashboardSettings();
  for (const key of ['lightStart','darkStart','snowSpeed']) $(key).value = settings[key];
  for (const key of ['iceEnabled','blizzard','snowAccumulation','visualizer']) $(key).checked = settings[key];
  renderMusicControls();
  $('quoteColor').value = settings.quoteColor || '#808080';
  $('accentColor').value = settings.accentColor || '#287ee6';
  $('language').value = locale;
  $('snowEnabled').checked = settings.snowEnabled;
  renderSnowControls();
  $('captionMode').value = settings.captionMode;
  $('captionText').value = settings.captionText;
  $('favicon').value = settings.favicon;
  renderIconControls();
  $('theme').value = settings.theme;
  $('remember').checked = settings.remember;
  $('showShortcutAdd').checked = settings.showShortcutAdd;
  $('showShortcuts').checked = settings.showShortcuts;
  $('showHints').checked = settings.showHints;
  $('animations').checked = settings.animations;
  $('transparency').checked = settings.transparency;

  const select = $('defaultEngine');
  select.replaceChildren();
  for (const engine of visibleEngines()) {
    const option = el('option', '', engine.name);
    option.value = engine.id;
    select.append(option);
  }
  select.value = settings.defaultEngine;

  renderWallpaperGrid();
  updateWallpaperStatus();
  renderVisibility();

  const custom = $('customList');
  custom.replaceChildren();
  for (const engine of settings.custom) {
    const row = entry(engine.name, () => {
      settings.custom = settings.custom.filter((item) => item.id !== engine.id);
      normalizeSettings();
      save();
      renderEngine();
      renderSettings();
    });
    row.prepend(markFor(engine));
    custom.append(row);
  }

  renderShortcutRows();
}

let activePage = null;
let settingsScroll = 0;


function showSettingsIndex(restoreFocus = true) {
  if (!activePage) return;
  const {page,button,parent} = activePage;
  if(parent && restoreFocus){
    page.hidden=true;
    activePage=parent;
    parent.page.hidden=false;
    settingsDialog.setAttribute('aria-labelledby',parent.page.id+'Title');
    button.focus({preventScroll:true});
    return;
  }
  activePage = null;
  page.hidden = true;
  $('accountOpen').hidden=false;
  $('settingsIndex').hidden = false;
  $('settingsTitle').hidden = false;
  $('settingsBack').hidden = true;
  settingsDialog.setAttribute('aria-labelledby','settingsTitle');
  if (restoreFocus) {
    button.focus({preventScroll:true});
    $('settingsIndex').scrollTop = settingsScroll;
  }
}

function showSettingsPage(button) {
  const page = $(button.getAttribute('aria-controls'));
  settingsScroll = $('settingsIndex').scrollTop;
  const parent=button.id==='aodOptions'?activePage:null;
  if(parent)parent.page.hidden=true;
  activePage = {page,button,parent};
  $('accountOpen').hidden=true;
  $('settingsIndex').hidden = true;
  $('settingsTitle').hidden = true;
  $('settingsBack').hidden = false;
  page.hidden = false;
  page.scrollTop = 0;
  settingsDialog.setAttribute('aria-labelledby',page.id+'Title');
  $('settingsBack').focus({preventScroll:true});
}

document.querySelectorAll('#settingsIndex .prefs').forEach(button=>{
  button.addEventListener('click',()=>showSettingsPage(button));
});
$('settingsBack').addEventListener('click',()=>showSettingsIndex());
settingsDialog.addEventListener('cancel',event=>{
  if (!activePage) return;
  event.preventDefault();
  showSettingsIndex();
});
settingsDialog.addEventListener('close',()=>{ if(!settingsDialog.open) showSettingsIndex(false); });

function openSettings(){
  showSettingsIndex(false);
  closeMenu();
  renderSettings();
  settingsDialog.showModal();
  $('settingsIndex').scrollTop = 0;
}

let editingShortcut=null,editingService=null;
function showServiceDialog(item=null){
  showShortcutDialog(-1,'',{item});
}
function showShortcutDialog(index=-1,folderId='',service=null){
  editingService=service;
  const item=service?service.item:settings.shortcuts[index];
  editingShortcut=!service && item ? {index,item} : null;
  $('shortcutTitle').textContent=item?t('Изменить'):service?t('Добавить сервис'):t('Новый ярлык');
  $('shortcutOptions').hidden=!!service;
  $('shortcutName').setAttribute('aria-label',service?t('Название'):t('Название ярлыка'));
  $('shortcutIconLabel').textContent=service?t('Свой значок'):t('Иконка ярлыка');
  $('shortcutForm').inert = false;
  $('shortcutForm').reset();
  $('shortcutShape').value=item?.shape || 'circle';
  fillChoices('shortcutFolder',[['',t('Главная')],...settings.shortcutFolders.map(folder=>[folder.id,folder.name])],item?.folder || folderId);
  if (item) {
    $('shortcutName').value = item.name;
    $('shortcutUrl').value = item.url;
  }
  resetShortcutIcon(item?.icon,item?.gifId);
  $('shortcutError').textContent = '';
  $('shortcutDialog').showModal();
}

$('engineToggle').addEventListener('click', toggleMenu);
$('incognito').addEventListener('change', (event) => {
  privateSearch = event.target.checked;
  $('searchError').textContent = '';
  updatePrivate();
});
$('settingsOpen').addEventListener('click', openSettings);
$('manageEngines').addEventListener('click', () => {
  openSettings();
  showSettingsPage($('visibilityHeading'));
});
$('openChromeThemes').addEventListener('click', () => window.open('https://chromewebstore.google.com/category/themes', '_blank', 'noopener'));
$('uploadWallpaperButton').addEventListener('click', () => $('wallpaperFile').click());
$('wallpaperFile').addEventListener('change', (event) => handleWallpaperFile(event.target.files?.[0] || null));
$('clearCustomWallpaper').addEventListener('click', () => {
  settings.activeUpload='';
  settings.mediaId = '';
  settings.customWallpaper = '';
  settings.customWallpaperName = '';
  if (settings.wallpaper === 'custom') settings.wallpaper = defaults.wallpaper;
  save();
  applyWallpaper();
  renderSettings();
});
$('theme').addEventListener('change', (event) => {
  settings.theme = event.target.value;
  applyTheme();
  save();
});
$('remember').addEventListener('change', (event) => {
  settings.remember = event.target.checked;
  if (settings.remember) settings.lastEngine = active;
  save();
  renderEngine();
});
$('showHints').addEventListener('change', (event) => {
  settings.showHints = event.target.checked;
  $('bottomHints').hidden = !settings.showHints;
  save();
});
$('showShortcutAdd').addEventListener('change', event => {
  settings.showShortcutAdd = event.target.checked;
  save();
  renderShortcuts();
});
$('showShortcuts').addEventListener('change', (event) => {
  settings.showShortcuts = event.target.checked;
  save();
  renderShortcuts();
});
$('animations').addEventListener('change', (event) => {
  settings.animations = event.target.checked;
  refreshAnimatedShortcuts();
  syncMotion();
  applyAnimations();
  syncMusic();
  save();
});
$('transparency').addEventListener('change', (event) => {
  settings.transparency = event.target.checked;
  applyTransparency();
  save();
});
$('defaultEngine').addEventListener('change', (event) => {
  settings.defaultEngine = event.target.value;
  settings.lastEngine = settings.defaultEngine;
  save();
  renderEngine();
});
let pendingIcon = '', iconRequest = 0;
function updateIconPreview(){
  const preview = $('customIconPreview');
  preview.replaceChildren(markFor({id:'preview', name:$('customName').value.trim() || '?', icon:pendingIcon}));
  $('clearCustomIcon').disabled = !pendingIcon;
}
function resetIcon(){
  iconRequest++;
  pendingIcon = '';
  $('customIconFile').value = '';
  $('customSubmit').disabled = false;
  $('customIconStatus').textContent = t('Без файла используется первая буква названия.');
  updateIconPreview();
}
$('customName').addEventListener('input', updateIconPreview);
$('chooseCustomIcon').addEventListener('click', () => $('customIconFile').click());
$('clearCustomIcon').addEventListener('click', resetIcon);
$('customIconFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const request = ++iconRequest;
  $('customSubmit').disabled = true;
  $('customIconStatus').textContent = t('Обработка изображения…');
  try {
    if (file.size > 10 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon|bmp)$/.test(file.type)) throw new Error('format');
    const icon = await pngShortcut(file);
    if (request !== iconRequest) return;
    pendingIcon = icon;
    $('customIconStatus').textContent = t('Иконка готова · 128 × 128');
    updateIconPreview();
  } catch {
    if (request === iconRequest) $('customIconStatus').textContent = t('Не удалось прочитать файл. Выбери PNG, JPG, WEBP, GIF или ICO до 10 МБ.');
  } finally {
    if (request === iconRequest) { $('customSubmit').disabled = false; event.target.value = ''; }
  }
});

async function pngShortcut(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 16000000) throw Error('Too many pixels');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const scale = 128 / Math.max(image.naturalWidth, image.naturalHeight);
    const w = Math.round(image.naturalWidth * scale), h = Math.round(image.naturalHeight * scale);
    canvas.getContext('2d').drawImage(image, (128-w)/2, (128-h)/2, w, h);
    return canvas.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}

function priorSiteIcon(url) {
  const item = editingShortcut?.item;
  return item?.siteIcon && validHttps(url) && new URL(item.url).origin === new URL(url).origin ? item.siteIcon : '';
}

async function downloadSiteIcon(raw) {
  if (!validHttps(raw)) return '';
  const site = new URL(raw);
  if (!globalThis.chrome?.permissions || site.hostname.includes('*') || site.hostname.startsWith('.')) return '';
  const scope = {origins:['https://' + site.hostname + '/*']};
  let temporary = false;
  try {
    // Request during the submit gesture. This permission is used only for this download.
    temporary = await chrome.permissions.request(scope);
    if (!temporary) return '';
    const response = await fetch(site.origin + '/favicon.ico', {
      credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', signal:AbortSignal.timeout(5000)
    });
    if (!response.ok || !/^image\/(?:png|x-icon|vnd\.microsoft\.icon|jpeg|webp|gif|ico)(?:;|$)/i.test(response.headers.get('content-type'))) return '';
    const reader = response.body.getReader();
    const parts = [];
    let bytes = 0;
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 524288) { await reader.cancel(); return ''; }
      parts.push(value);
    }
    return await pngShortcut(new Blob(parts));
  } catch { return ''; }
  finally {
    if (temporary) await chrome.permissions.remove(scope).catch(console.warn);
  }
}

let pendingShortcutIcon='',pendingGifId='',pendingGifFile=null,shortcutIconRequest=0;
function updateShortcutIconPreview(){
  const preview = $('shortcutIconPreview');
  const mark = el('span','mark');
  const url = $('shortcutUrl').value.trim();
  styleShortcutMark(mark,{name:$('shortcutName').value.trim() || '?',url:editingService?'':url,
    icon:pendingShortcutIcon,siteIcon:priorSiteIcon(url),shape:$('shortcutShape').value,
    gifId:pendingGifId,gifFile:pendingGifFile});
  preview.replaceChildren(mark);
  $('clearShortcutIcon').disabled = !pendingShortcutIcon;
}
function resetShortcutIcon(icon='',gifId=''){
  pendingGifFile=null;
  pendingGifId=gifId;
  shortcutIconRequest++;
  pendingShortcutIcon = icon;
  $('shortcutIconFile').value = '';
  $('shortcutSubmit').disabled = false;
  $('shortcutIconStatus').textContent = gifId?'GIF':icon?t('Иконка готова · 128 × 128'):editingService?t('Без файла используется первая буква названия.'):t('Автоматически подбирать значок сайта');
  updateShortcutIconPreview();
}
$('shortcutShape').addEventListener('change',updateShortcutIconPreview);
$('shortcutUrl').addEventListener('input', updateShortcutIconPreview);
$('shortcutName').addEventListener('input', updateShortcutIconPreview);
$('chooseShortcutIcon').addEventListener('click', () => $('shortcutIconFile').click());
$('clearShortcutIcon').addEventListener('click', () => resetShortcutIcon());
$('shortcutIconFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const request = ++shortcutIconRequest;
  $('shortcutSubmit').disabled = true;
  $('shortcutIconStatus').textContent = t('Обработка изображения…');
  try {
    if (file.size > 10 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon|bmp)$/.test(file.type)) throw new Error('format');
    const icon = await pngShortcut(file);
    if (request !== shortcutIconRequest) return;
    pendingShortcutIcon=icon;
    pendingGifId='';
    pendingGifFile=!editingService && file.type==='image/gif'?file:null;
    $('shortcutIconStatus').textContent=pendingGifFile?'GIF':t('Иконка готова · 128 × 128');
    updateShortcutIconPreview();
  } catch {
    if (request === shortcutIconRequest) $('shortcutIconStatus').textContent = t('Не удалось прочитать файл. Выбери PNG, JPG, WEBP, GIF или ICO до 10 МБ.');
  } finally {
    if (request === shortcutIconRequest) { $('shortcutSubmit').disabled = false; event.target.value = ''; }
  }
});

$('customForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if ($('customSubmit').disabled) return;
  const name = $('customName').value.trim();
  const url = $('customUrl').value.trim();
  if (!name || !validTemplate(url)) {
    $('customError').textContent = t('Укажи название и корректный HTTPS-адрес с %s в пути или параметрах после домена.');
    return;
  }
  if (settings.custom.length >= 30) {
    $('customError').textContent = t('Можно добавить до 30 поисковиков.');
    return;
  }
  settings.custom.push({id:'custom-' + crypto.randomUUID(), name, url, mark:name.slice(0,1).toUpperCase(), icon:pendingIcon});
  save();
  event.target.reset();
  resetIcon();
  $('customError').textContent = '';
  renderSettings();
  renderEngine();
});
$('addShortcut').addEventListener('click', () => showShortcutDialog());
$('shortcutForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  if ($('shortcutSubmit').disabled) return;
  const name = $('shortcutName').value.trim();
  const url = $('shortcutUrl').value.trim();
  if (!name || !validHttps(url)) {
    $('shortcutError').textContent = t('Укажи название и корректный HTTPS-адрес.');
    return;
  }
  if (editingService) {
    const old=editingService.item;
    const item={id:old?.id || 'user-'+crypto.randomUUID(),name,url};
    if (pendingShortcutIcon) item.icon=pendingShortcutIcon;
    if (old) {
      const index=settings.extraServices.findIndex(entry=>entry.id===old.id);
      if (!same(settings.extraServices[index],old)) {
        $('shortcutError').textContent=t('Ошибка хранилища или конфликт вкладок. Изменения могут быть не сохранены. Загрузите сохранённые настройки заново.');
        return;
      }
      settings.extraServices[index]=item;
    } else {
      settings.extraServices.push(item);
      settings.mixedOrder.unshift(item.id);
    }
    save();
    renderServices(true);
    $('shortcutDialog').close();
    return;
  }
  if (!editingShortcut && settings.shortcuts.length >= 12) {
    $('shortcutError').textContent = t('Можно добавить до 12 ярлыков.');
    return;
  }
  const shortcut = {name, url};
  if (pendingShortcutIcon) shortcut.icon = pendingShortcutIcon;
  else if (!bundledShortcut(url)) {
    const request = ++shortcutIconRequest;
    const form = $('shortcutForm');
    form.inert = true;
    $('shortcutIconStatus').textContent = t('Обработка изображения…');
    const siteIcon = priorSiteIcon(url) || await downloadSiteIcon(url);
    if (request !== shortcutIconRequest || !$('shortcutDialog').open) return;
    form.inert = false;
    if (siteIcon) shortcut.siteIcon = siteIcon;
  }
  if (pendingGifFile) {
    const key='shortcut-'+crypto.randomUUID();
    const request=++shortcutIconRequest;
    $('shortcutForm').inert=true;
    try {
      await mediaStore('put',key,pendingGifFile);
      if (request!==shortcutIconRequest || !$('shortcutDialog').open) {
        await mediaStore('delete',key);
        return;
      }
      shortcut.gifId=key;
    } catch {
      $('shortcutError').textContent=t('Не удалось обработать файл. Попробуй другое изображение.');
      return;
    } finally { if (request===shortcutIconRequest) $('shortcutForm').inert=false; }
  } else if (pendingGifId) shortcut.gifId=pendingGifId;
  if ($('shortcutShape').value==='square') shortcut.shape='square';
  if (folderById($('shortcutFolder').value)) shortcut.folder=$('shortcutFolder').value;
  if (editingShortcut) {
    const {index,item} = editingShortcut;
    if (!same(settings.shortcuts[index],item)) {
      if (pendingGifFile && shortcut.gifId) await mediaStore('delete',shortcut.gifId).catch(console.warn);
      $('shortcutError').textContent = t('Ошибка хранилища или конфликт вкладок. Изменения могут быть не сохранены. Загрузите сохранённые настройки заново.');
      return;
    }
    settings.shortcuts[index] = shortcut;
  } else settings.shortcuts.push(shortcut);
  save();
  renderShortcuts();
  renderSettings();
  $('shortcutDialog').close();
  if (!$('settings').open) focusShortcut(editingShortcut?.index ?? settings.shortcuts.length-1);
});
$('searchForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = $('query').value.trim();
  if (!query || submitting) return;
  const engine = current();
  const incognito = privateSearch;
  $('searchError').textContent = '';
  closeMenu();
  submitting = true;
  try {
    const browser = engine.id === 'browser';
    const url = browser ? null : searchUrl(engine, query);
    if (incognito && (!globalThis.chrome?.windows?.create || !(await isIncognitoAllowed()))) {
      $('searchError').textContent = t('Включи «Разрешить в режиме инкогнито». Запрос не отправлен.');
      return;
    }
    if(engine.id==='gigachat'){
      if(!confirm(t('Скопировать запрос в системный буфер обмена и открыть GigaChat? Вставьте текст в чате.')))return;
      try{await navigator.clipboard.writeText(query);}
      catch{
        $('query').select();
        $('searchError').textContent=t('Не удалось скопировать запрос. Скопируйте его вручную.');
        return;
      }
    }
    if (!incognito) {
      await rememberQuery(query);
      if (browser) await chrome.search.query({text:query, disposition:'CURRENT_TAB'});
      else location.assign(url);
      return;
    }
    if (browser) {
      const win = await chrome.windows.create({incognito:true, focused:true, url:'about:blank'});
      const tab = win?.tabs?.[0];
      if (!win?.incognito || !tab?.incognito || !Number.isInteger(tab.id) || tab.id < 0) throw Error('Private tab unavailable');
      await chrome.search.query({text:query, tabId:tab.id});
    } else {
      await chrome.windows.create({url, incognito:true, focused:true});
    }
    privateSearch = false;
    $('query').value = '';
    updatePrivate();
  } catch (err) {
    $('searchError').textContent = !incognito ? t('Поиск недоступен. Проверь настройки Chrome или выбери другой сервис.') : t('Не удалось открыть окно инкогнито. Запрос не отправлен в обычном режиме.');
  } finally {
    submitting = false;
  }
});

document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.search-area, #engineMenu')) closeMenu();
});

function focusProvider(step) {
  const buttons = [...$('engineList').children];
  if (!buttons.length) return;
  let index = buttons.indexOf(document.activeElement);
  if (index < 0 || step === 0) index = buttons.findIndex(button => button.dataset.engine === active);
  const target = buttons[(Math.max(0,index) + step + buttons.length) % buttons.length];
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
}

// Wait for release so that Alt+Tab and browser shortcuts do not toggle the list.
let altPending = false;
window.addEventListener('blur', () => { altPending = false; });
document.addEventListener('keydown', event => {
  if (layoutDraft) {
    altPending=false;
    if (event.key==='Escape') finishLayout(false);
    return;
  }
  if ($('bookmarkEditor').open || $('bookmarkPopup').matches?.(':popover-open') || $('servicesPanel').matches?.(':popover-open')) return;
  if ($('folderDialog').open || $('folderEditor').open || $('photoDialog').open || $('voiceDialog').open) { altPending = false; return; }
  if (event.repeat && event.key === 'Alt') return;
  altPending = false;
  if (actions.matches?.(':popover-open') || event.isComposing || $('settings').open || $('shortcutDialog').open ||
      event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'Alt') {
    event.preventDefault();
    altPending = true;
    return;
  }
  if (event.altKey && event.key === 'ArrowDown') {
    event.preventDefault();
    if (!event.repeat) toggleMenu();
    return;
  }
  if (event.altKey || $('engineMenu').hidden || $('engineMenu').inert) return;
  const key = event.key;
  if (key === 'Escape') {
    event.preventDefault();
    closeMenu(true);
  } else if (['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(key)) {
    event.preventDefault();
    focusProvider(key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1);
  } else if (document.activeElement?.closest('#engineList')) {
    if (key === 'Enter') {
      event.preventDefault();
      selectEngine(document.activeElement.dataset.engine);
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      const list = $('engineList');
      (key === 'Home' ? list.firstElementChild : list.lastElementChild)?.focus();
    }
  }
});
document.addEventListener('keyup', event => {
  if (event.key !== 'Alt' || !altPending) return;
  altPending = false;
  event.preventDefault();
  if ($('engineMenu').hidden || $('engineMenu').inert) openMenu();
  else {
    closeMenu();
    $('query').focus();
  }
});

document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => $(button.dataset.close).close()));
for (const dialog of [$('settings'), $('shortcutDialog'), $('voiceDialog'), $('folderDialog'), $('folderEditor')]) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) dialog.close();
  });
}
media.addEventListener('change', applyTheme);


const messages = [
  "Начнём с того, что рисунок похож на урода",
  "Сколько вылилось воды — столько впёрнуто туды",
  "Увага, увага, воронежская свага",
  "С большой степени начинается ваше разложение...",
  "Некая формула, некий треугольник...",
  "Блин, тут считать надо много...",
  "Новый день — новые возможности.",
  "Тепло — не холод, холод — не тепло",
  "Дифрактометр - это что то умное",
  "Сначала чай, потом великие дела.",
  "Даже у снежинки свой маршрут.",
  "А что, если сегодня получится?",
  "Маленький шаг тоже оставляет след.",
  "Самое время узнать что-нибудь странное.",
  "Пусть сегодня найдётся то, что радует.",
  "Если забыл, зачем открыл вкладку, моргни дважды.",
  "У любопытства нет выходных.",
  "Пять минут тишины — тоже план.",
  "Снег идёт, а можно и посидеть.",
  "Где-то уже остывает чей-то идеальный чай.",
  "Начни с вопроса, который давно откладывал.",
  "Вчерашняя загадка — сегодняшняя подсказка.",
  "Иногда лучший ответ — ещё один вопрос."
];
const tabMessage = messages[Math.floor(Math.random() * messages.length)];
function populateIcons() {
  for (const previous of $('favicon').querySelectorAll('option[data-id]')) previous.remove();
for (const provider of builtin) {
  const option = el('option','',provider.name);
  option.dataset.id = provider.id;
  option.value = provider.id;
  $('favicon').append(option);
}

}

$('language').addEventListener('change',event=>{
  settings.language = event.target.value;
  applyLanguage(settings.language);
  renderWidgets();
  renderSettings();
  renderEngine();
  renderShortcuts();
  applyPersonalization();
  save();
});

function updateTabIcon() {
  const engine = settings.favicon === 'active' ? current() : builtin.find(e => e.id === settings.favicon);
  let src = settings.favicon === 'winter' ? 'icons/snow.svg' : 'icons/32.png';
  if (engine) {
    src = engine.icon || imageLogoPaths[engine.id] || src;
    if (engine.id === 'bing') {
      const svg = vectorLogos.bing.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      src = 'data:image/svg+xml,' + encodeURIComponent(svg);
    }
  }
  if (settings.favicon === 'uploaded' && settings.uploadedIcon) src = settings.uploadedIcon;
  $('tabIcon').href = src;
}

function applyPersonalization() {
  const mode = settings.captionMode;
  $('captionEditor').hidden = mode !== 'custom';
  $('tagline').textContent = mode === 'random' ? t(tabMessage) :
    mode === 'custom' ? settings.captionText : t('Одна строка. Любой поиск.');
  $('tagline').hidden = mode === 'off' || !$('tagline').textContent.trim();
  updateTabIcon();
  renderSnow(settings.snowCount,settings.snowSize);
}

function renderSnow(count,size) {
  const snow = $('snow');
  snow.hidden = !settings.snowEnabled;
  $('snowBank').hidden = snow.hidden || !settings.snowAccumulation;
  $('snowControls').hidden = snow.hidden;
  snow.dataset.storm = String(settings.blizzard);
  snow.style.setProperty('--speed',String(settings.snowSpeed/100));
  $('speedLabel').value = settings.snowSpeed+'%';
  $('countLabel').value = String(count);
  $('sizeLabel').value = size + '%';
  snow.style.setProperty('--flake-scale',String(size/100));
  if (snow.hidden) return;
  while (snow.childElementCount > count) snow.lastElementChild.remove();
  for (let i=snow.childElementCount; i<count; i++) {
    const flake = el('i');
    flake.style.left = Math.random()*100 + '%';
    flake.style.width = 'calc(' + (2 + Math.random()*3) + 'px * var(--flake-scale))';
    flake.style.setProperty('--duration',11 + Math.random()*13 + 's');
    flake.style.animationDelay = -Math.random()*24 + 's';
    snow.append(flake);
  }
}

function renderSnowControls() {
  $('snowCount').value = settings.snowCount;
  $('snowSize').value = settings.snowSize;
  renderSnow(settings.snowCount,settings.snowSize);
}

for (const key of ['snowCount','snowSize']) {
  $(key).addEventListener('input',()=>renderSnow(+$('snowCount').value,+$('snowSize').value));
  $(key).addEventListener('change',()=>{
    settings[key] = Number($(key).value);
    renderSnowControls();
    save();
  });
}
$('resetSnow').addEventListener('click',()=>{
  settings.snowSpeed = $('snowSpeed').value = defaults.snowSpeed;
  settings.snowCount = defaults.snowCount;
  settings.snowSize = defaults.snowSize;
  renderSnowControls();
  save();
});

$('pickTabIcon').addEventListener('click', () => $('tabIconFile').click());
$('tabIconFile').addEventListener('change', event => uploadTabIcon(event.target.files[0]));
$('removeTabIcon').addEventListener('click', () => {
  settings.uploadedIcon = '';
  if (settings.favicon === 'uploaded') settings.favicon = $('favicon').value = 'brand';
  renderIconControls();
  updateTabIcon();
  save();
});

for (const key of ['captionMode','snowEnabled','favicon','captionText']) {
  $(key).addEventListener('change', event => {
    settings[key] = key === 'snowEnabled' ? event.target.checked : event.target.value;
    applyPersonalization();
    save();
  });
}

async function refreshSettings() {
  const previous = snapshot;
  const licensesChanged=await loadLuna();
  const data = await load();
  if (snapshot !== previous || (previous && !ready)) return;
  if (!licensesChanged && previous && Object.keys(data).every(key => key === 'wallpaperExternal' || same(data[key],previous[key]))) return;
  settings = data;
  applyLanguage(data.language);
  snapshot = structuredClone(data);
  const oldActive = active;
  normalizeSettings();
  ready = true;
  renderServices();
  renderWidgets();
  if (oldActive !== active && $('query').value) {
    $('searchError').textContent = t('Выбранный сервис недоступен. Проверь поисковик перед отправкой.');
  }
  applyTheme();
  updateIce();
  syncMusic();
  applyAnimations();
  applyTransparency();
  applyWallpaper();
  syncTree();
  renderBookmarks();
  applyPersonalization();
  renderEngine();
  renderShortcuts();
  $('bottomHints').hidden = !settings.showHints;
  if ($('settings').open) renderSettings();
}

function syncSettings() {
  pending = pending.then(refreshSettings).catch(storageFailure);
}
for (const button of document.querySelectorAll('.storage-warning button')) {
  button.addEventListener('click', () => location.reload());
}
if (storage) chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.settings || changes[lunaStore])) syncSettings();
});
else window.addEventListener('storage', event => {
  if (event.key === 'searchswitch' || event.key===lunaStore) syncSettings();
});
initBookmarks();
initLibrary();
initExtras();
initCalendar();
initReset();
initFolders();
initRain();
function refreshAnimatedShortcuts(){
  if (!settings.shortcuts.some(item=>item.gifId) && !pendingGifFile) return;
  renderShortcuts();
  if ($('shortcutDialog').open) updateShortcutIconPreview();
}
reducedMotion.addEventListener('change',refreshAnimatedShortcuts);
$('shortcutDialog').addEventListener('close',()=>{
  if ($('shortcutDialog').open) return;
  shortcutIconRequest++;
  pendingGifFile=null;
  $('shortcutIconPreview').replaceChildren();
});
initDashboard();
initWidgets();
initWinter();
initMusic();
updatePrivate();
updateIconPreview();
updateShortcutIconPreview();
syncSettings();
