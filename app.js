'use strict';
const $ = (id) => document.getElementById(id);

const imageLogoPaths = {
  google: 'logos/google.png',
  yandex: 'logos/yandex.png',
  duck: 'logos/duck.png',
  brave: 'logos/brave.png',
  perplexity: 'logos/perplexity.png',
  gemini: 'logos/gemini.png',
  grok: 'logos/grok.png',
  claude: 'logos/claude.svg',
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
  {id:'google',name:'Google',color:'#4285f4',url:'https://www.google.com/search?q=%s'},
  {id:'yandex',name:'Яндекс',color:'#FC3F1D',url:'https://ya.ru/search/?text=%s'},
  {id:'duck',name:'DuckDuckGo',color:'#DE5833',url:'https://duckduckgo.com/?q=%s'},
  {id:'bing',name:'Bing',color:'#008373',url:'https://www.bing.com/search?q=%s'},
  {id:'brave',name:'Brave Search',color:'#FB542B',url:'https://search.brave.com/search?q=%s'},
  {id:'perplexity',name:'Perplexity',color:'#168B91',url:'https://www.perplexity.ai/search?q=%s'},
  {id:'chatgpt',name:'ChatGPT',color:'#10A37F',url:'https://chatgpt.com/?q=%s'},
  {id:'gemini',name:'Gemini',color:'#4F46E5',url:'https://gemini.google.com/app?q=%s'},
  {id:'grok',name:'Grok',color:'#111827',url:'https://grok.com/?q=%s'},
  {id:'claude',name:'Claude',color:'#C46A4A',url:'https://claude.ai/new?q=%s'},
  {id:'yahoo',name:'Yahoo',color:'#720E9E',url:'https://search.yahoo.com/search?p=%s'},
  {id:'youtube',name:'YouTube',color:'#ff0033',url:'https://www.youtube.com/results?search_query=%s'},
  {id:'wikipedia',name:'Википедия',color:'#777777',url:'https://ru.wikipedia.org/w/index.php?search=%s'},
  {id:'ozon',name:'Ozon',color:'#005bff',url:'https://www.ozon.ru/search/?text=%s'}
];

const wallpapers = [
  {id:'none', name:'Без обоев', file:''},
  {id:'aurora', name:'Северное сияние', file:'wallpapers/aurora.svg'},
  {id:'dunes', name:'Пески', file:'wallpapers/dunes.svg'},
  {id:'grid', name:'Геосетка', file:'wallpapers/grid.svg'},
  {id:'dawn', name:'Рассвет', file:'wallpapers/dawn.svg'}
];

const optionalEngines = ['claude','youtube','wikipedia','ozon'];
const defaults = {
  searchSettingsVersion: 2,
  theme:'system',
  wallpaper:'aurora',
  customWallpaper:'',
  customWallpaperName:'',
  defaultEngine:'google',
  lastEngine:'google',
  remember:true,
  showShortcuts:true,
  showHints:true,
  animations:true,
  transparency:true,
  hiddenEngines:[...optionalEngines],
  custom:[],
  shortcuts:[
    {name:'YouTube',url:'https://www.youtube.com',mark:'▶',color:'#ef3333'},
    {name:'Telegram',url:'https://web.telegram.org',mark:'➤',color:'#299ed5'},
    {name:'GitHub',url:'https://github.com',mark:'GH'},
    {name:'Ozon',url:'https://www.ozon.ru',mark:'O',color:'#005bff'}
  ]
};

let settings = structuredClone(defaults);
let active = 'google';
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
  settings.hiddenEngines = Array.isArray(settings.hiddenEngines) ? [...new Set(settings.hiddenEngines.filter((id) => ids.has(id)))] : [];
  if (!visibleEngines().length) settings.hiddenEngines = [];
  const visible = visibleEngines();
  if (!visible.some((e) => e.id === settings.defaultEngine)) settings.defaultEngine = visible[0].id;
  if (!visible.some((e) => e.id === settings.lastEngine)) settings.lastEngine = settings.defaultEngine;
  if (!visible.some((e) => e.id === active)) active = settings.defaultEngine;
  const wallpaperIds = new Set(wallpapers.map((w) => w.id));
  if (settings.wallpaper !== 'custom' && !wallpaperIds.has(settings.wallpaper)) settings.wallpaper = defaults.wallpaper;
  if (settings.wallpaper === 'custom' && !settings.customWallpaper) settings.wallpaper = defaults.wallpaper;
}

async function load(){
  try {
    const data = storage ? await storage.get('settings') : JSON.parse(localStorage.getItem('searchswitch') || '{}');
    const old = data.settings || {};
    const merged = {...structuredClone(defaults), ...old};
    if (old.searchSettingsVersion !== 2) {
      merged.hiddenEngines = [...new Set([...(Array.isArray(old.hiddenEngines) ? old.hiddenEngines : []), ...optionalEngines])];
      merged.searchSettingsVersion = 2;
    }
    return merged;
  } catch {
    return structuredClone(defaults);
  }
}

function save(){
  try {
    if (storage) storage.set({settings: structuredClone(settings)}).catch(console.error);
    else localStorage.setItem('searchswitch', JSON.stringify({settings}));
  } catch (err) {
    console.error(err);
  }
}

function applyTheme(){
  document.documentElement.dataset.theme = settings.theme === 'system' ? (media.matches ? 'dark' : 'light') : settings.theme;
}

function applyAnimations(){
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
  bg.style.backgroundImage = wallpaperValue(settings.wallpaper);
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
  $('engineName').textContent = engine.name;
  const oldMark = $('engineMark');
  const newMark = markFor(engine);
  newMark.id = 'engineMark';
  oldMark.replaceWith(newMark);
  $('query').placeholder = 'Поиск в ' + engine.name;
  renderMenu();
}

function renderMenu(){
  const list = $('engineList');
  list.replaceChildren();
  for (const engine of visibleEngines()) {
    const button = el('button', 'engine-option');
    button.type = 'button';
    button.dataset.engine = engine.id;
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
  if (settings.remember) settings.lastEngine = id;
  save();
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
  clearTimeout(menuCloseTimer);
  const menu = $('engineMenu');
  menu.hidden = false;
  menu.inert = false;
  menu.scrollTop = 0;
  positionMenu();
  menu.classList.add('open');
  $('engineToggle').setAttribute('aria-expanded', 'true');
  // Focus the first control without moving the underlying page or hiding the menu header.
  $('incognito').focus({preventScroll:true});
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

function searchUrl(engine, q){
  return engine.url.replaceAll('%s', () => encodeURIComponent(q));
}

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

function validHttps(raw){
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

function styleShortcutMark(node, item){
  node.replaceChildren();
  node.classList.remove('logo-mark');
  node.style.color = item.color || '';
  if (/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.icon || '')) {
    node.classList.add('logo-mark');
    const img = document.createElement('img');
    img.src = item.icon;
    img.alt = '';
    img.className = 'brand-icon';
    node.append(img);
    return;
  }
  node.textContent = item.mark || item.name.slice(0,1).toUpperCase();
}

function renderShortcuts(){
  const wrap = $('shortcuts');
  wrap.replaceChildren();
  wrap.hidden = !settings.showShortcuts;
  for (const shortcut of settings.shortcuts) {
    const link = el('a', 'shortcut');
    link.href = shortcut.url;
    const mark = el('span', 'shortcut-icon');
    styleShortcutMark(mark, shortcut);
    link.append(mark, el('span', '', shortcut.name));
    wrap.append(link);
  }
  const add = el('button', 'shortcut shortcut-add');
  add.type = 'button';
  add.append(el('span', 'shortcut-icon', '+'), el('span', '', 'Добавить'));
  add.addEventListener('click', showShortcutDialog);
  wrap.append(add);
}

function entry(name, onRemove){
  const row = el('div', 'entry');
  const button = el('button', '', 'Удалить');
  button.type = 'button';
  button.addEventListener('click', onRemove);
  row.append(el('span', '', name), button);
  return row;
}

function renderVisibility(){
  const list = $('visibilityList');
  list.replaceChildren();
  const count = visibleEngines().length;
  for (const engine of engines()) {
    const row = el('label', 'visibility-row');
    const name = el('span', 'visibility-name', engine.name);
    const input = el('input', 'switch');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.setAttribute('aria-label', engine.name);
    input.checked = !settings.hiddenEngines.includes(engine.id);
    input.disabled = input.checked && count === 1;
    if (input.disabled) row.title = 'Хотя бы один поисковик должен быть включён';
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
    });
    row.append(markFor(engine), name, input);
    list.append(row);
  }
}

function renderWallpaperGrid(){
  const grid = $('wallpaperGrid');
  grid.replaceChildren();
  for (const wallpaper of wallpapers) {
    const button = el('button', 'wallpaper-card' + (settings.wallpaper === wallpaper.id ? ' active' : ''));
    button.type = 'button';
    button.dataset.wallpaper = wallpaper.id;
    const preview = el('span', 'wallpaper-preview');
    if (wallpaper.file) preview.style.backgroundImage = `url("${wallpaper.file}")`;
    else preview.classList.add('no-wallpaper');
    const title = el('span', 'wallpaper-title', wallpaper.name);
    button.append(preview, title);
    button.addEventListener('click', () => {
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
  const customTitle = el('span', 'wallpaper-title', settings.customWallpaper ? 'Свой файл' : 'Загрузить файл');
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
    ? (settings.customWallpaperName ? `Сейчас выбран свой файл: ${settings.customWallpaperName}.` : 'Сейчас выбран свой файл.')
    : `Сейчас выбрано: ${wallpapers.find((w) => w.id === settings.wallpaper)?.name || 'Без обоев'}.`;
  status.textContent = settings.customWallpaper ? `${activeLabel} Пользовательский фон сохранён.` : activeLabel;
  clearButton.disabled = !settings.customWallpaper;
}

async function compressImageFile(file){
  const blobUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = blobUrl;
    });
    const maxWidth = 1920;
    const maxHeight = 1080;
    const scale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    let quality = 0.9;
    let data = canvas.toDataURL('image/jpeg', quality);
    while (data.length > 4_500_000 && quality > 0.55) {
      quality -= 0.08;
      data = canvas.toDataURL('image/jpeg', quality);
    }
    return data;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

async function handleWallpaperFile(file){
  $('wallpaperError').textContent = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    $('wallpaperError').textContent = 'Выбери изображение в формате JPG, PNG, WEBP или другом совместимом формате.';
    return;
  }
  try {
    const data = await compressImageFile(file);
    settings.customWallpaper = data;
    settings.customWallpaperName = file.name;
    settings.wallpaper = 'custom';
    save();
    applyWallpaper();
    renderWallpaperGrid();
    updateWallpaperStatus();
  } catch (err) {
    console.error(err);
    $('wallpaperError').textContent = 'Не удалось обработать файл. Попробуй другое изображение.';
  } finally {
    $('wallpaperFile').value = '';
  }
}

function renderSettings(){
  $('theme').value = settings.theme;
  $('remember').checked = settings.remember;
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

  const shortcutList = $('shortcutList');
  shortcutList.replaceChildren();
  settings.shortcuts.forEach((shortcut, index) => {
    const row = el('div', 'entry');
    const mark = el('span', 'mark');
    styleShortcutMark(mark, shortcut);
    const name = el('span', '', shortcut.name);
    const button = el('button', '', 'Удалить');
    button.type = 'button';
    button.addEventListener('click', () => {
      settings.shortcuts.splice(index, 1);
      save();
      renderShortcuts();
      renderSettings();
    });
    row.append(mark, name, button);
    shortcutList.append(row);
  });
}

function openSettings(){
  closeMenu();
  renderSettings();
  $('settings').showModal();
}

function showShortcutDialog(){
  $('shortcutForm').reset();
  resetShortcutIcon();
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
  $('visibilityHeading').focus();
  $('visibilityHeading').scrollIntoView({block:'start'});
});
$('openChromeThemes').addEventListener('click', () => window.open('https://chromewebstore.google.com/category/themes', '_blank', 'noopener'));
$('uploadWallpaperButton').addEventListener('click', () => $('wallpaperFile').click());
$('wallpaperFile').addEventListener('change', (event) => handleWallpaperFile(event.target.files?.[0] || null));
$('clearCustomWallpaper').addEventListener('click', () => {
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
  else active = settings.defaultEngine;
  save();
  renderEngine();
});
$('showHints').addEventListener('change', (event) => {
  settings.showHints = event.target.checked;
  $('bottomHints').hidden = !settings.showHints;
  save();
});
$('showShortcuts').addEventListener('change', (event) => {
  settings.showShortcuts = event.target.checked;
  save();
  renderShortcuts();
});
$('animations').addEventListener('change', (event) => {
  settings.animations = event.target.checked;
  applyAnimations();
  save();
});
$('transparency').addEventListener('change', (event) => {
  settings.transparency = event.target.checked;
  applyTransparency();
  save();
});
$('defaultEngine').addEventListener('change', (event) => {
  settings.defaultEngine = event.target.value;
  active = event.target.value;
  settings.lastEngine = active;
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
  $('customIconStatus').textContent = 'Без файла используется первая буква названия.';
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
  $('customIconStatus').textContent = 'Обработка изображения…';
  try {
    if (file.size > 10 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon|bmp)$/.test(file.type)) throw new Error('format');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      const scale = 128 / Math.max(image.naturalWidth, image.naturalHeight);
      const w = Math.round(image.naturalWidth * scale), h = Math.round(image.naturalHeight * scale);
      canvas.getContext('2d').drawImage(image, (128-w)/2, (128-h)/2, w, h);
      if (request !== iconRequest) return;
      pendingIcon = canvas.toDataURL('image/png');
      $('customIconStatus').textContent = 'Иконка готова · 128 × 128';
      updateIconPreview();
    } finally { URL.revokeObjectURL(url); }
  } catch {
    if (request === iconRequest) $('customIconStatus').textContent = 'Не удалось прочитать файл. Выбери PNG, JPG, WEBP, GIF или ICO до 10 МБ.';
  } finally {
    if (request === iconRequest) { $('customSubmit').disabled = false; event.target.value = ''; }
  }
});

let pendingShortcutIcon = '', shortcutIconRequest = 0;
function updateShortcutIconPreview(){
  const preview = $('shortcutIconPreview');
  preview.replaceChildren(markFor({id:'shortcut-preview', name:$('shortcutName').value.trim() || '?', icon:pendingShortcutIcon}));
  $('clearShortcutIcon').disabled = !pendingShortcutIcon;
}
function resetShortcutIcon(){
  shortcutIconRequest++;
  pendingShortcutIcon = '';
  $('shortcutIconFile').value = '';
  $('shortcutSubmit').disabled = false;
  $('shortcutIconStatus').textContent = 'Без файла используется первая буква названия.';
  updateShortcutIconPreview();
}
$('shortcutName').addEventListener('input', updateShortcutIconPreview);
$('chooseShortcutIcon').addEventListener('click', () => $('shortcutIconFile').click());
$('clearShortcutIcon').addEventListener('click', resetShortcutIcon);
$('shortcutIconFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const request = ++shortcutIconRequest;
  $('shortcutSubmit').disabled = true;
  $('shortcutIconStatus').textContent = 'Обработка изображения…';
  try {
    if (file.size > 10 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon|bmp)$/.test(file.type)) throw new Error('format');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      const scale = 128 / Math.max(image.naturalWidth, image.naturalHeight);
      const w = Math.round(image.naturalWidth * scale), h = Math.round(image.naturalHeight * scale);
      canvas.getContext('2d').drawImage(image, (128-w)/2, (128-h)/2, w, h);
      if (request !== shortcutIconRequest) return;
      pendingShortcutIcon = canvas.toDataURL('image/png');
      $('shortcutIconStatus').textContent = 'Иконка готова · 128 × 128';
      updateShortcutIconPreview();
    } finally { URL.revokeObjectURL(url); }
  } catch {
    if (request === shortcutIconRequest) $('shortcutIconStatus').textContent = 'Не удалось прочитать файл. Выбери PNG, JPG, WEBP, GIF или ICO до 10 МБ.';
  } finally {
    if (request === shortcutIconRequest) { $('shortcutSubmit').disabled = false; event.target.value = ''; }
  }
});

$('customForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if ($('customSubmit').disabled) return;
  const name = $('customName').value.trim();
  const url = $('customUrl').value.trim();
  if (!name || !url.includes('%s') || !validHttps(url.replaceAll('%s', 'example'))) {
    $('customError').textContent = 'Укажи название и корректный HTTPS-адрес с %s.';
    return;
  }
  if (settings.custom.length >= 30) {
    $('customError').textContent = 'Можно добавить до 30 поисковиков.';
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
$('addShortcut').addEventListener('click', showShortcutDialog);
$('shortcutForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if ($('shortcutSubmit').disabled) return;
  const name = $('shortcutName').value.trim();
  const url = $('shortcutUrl').value.trim();
  if (!name || !validHttps(url)) {
    $('shortcutError').textContent = 'Укажи название и корректный HTTPS-адрес.';
    return;
  }
  if (settings.shortcuts.length >= 12) {
    $('shortcutError').textContent = 'Можно добавить до 12 ярлыков.';
    return;
  }
  settings.shortcuts.push({name, url, icon: pendingShortcutIcon});
  save();
  renderShortcuts();
  renderSettings();
  $('shortcutDialog').close();
});
$('searchForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = $('query').value.trim();
  if (!query || submitting) return;
  const url = searchUrl(current(), query);
  $('searchError').textContent = '';
  closeMenu();
  if (!privateSearch) {
    location.assign(url);
    return;
  }
  submitting = true;
  try {
    if (!chrome?.windows?.create) throw new Error('unavailable');
    if (!(await isIncognitoAllowed())) {
      $('searchError').textContent = 'Инкогнито недоступно для расширения. Включи «Разрешить в режиме инкогнито». Запрос не отправлен.';
      return;
    }
    await chrome.windows.create({url, incognito: true, focused: true});
    privateSearch = false;
    $('query').value = '';
    updatePrivate();
  } catch (err) {
    console.warn(err);
    $('searchError').textContent = 'Не удалось открыть окно инкогнито. Запрос не отправлен в обычном режиме.';
  } finally {
    submitting = false;
  }
});

document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.search-area, #engineMenu')) closeMenu();
});

document.addEventListener('keydown', (event) => {
  const menu = $('engineMenu');
  if (event.altKey && event.key === 'ArrowDown' && !$('settings').open && !$('shortcutDialog').open) {
    event.preventDefault();
    toggleMenu();
    return;
  }
  if (!menu.hidden && !menu.inert) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && document.activeElement?.closest('#engineList')) {
      event.preventDefault();
      const buttons = [...$('engineList').children];
      let index = buttons.indexOf(document.activeElement);
      index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      buttons[index]?.focus({preventScroll:true});
      const target = buttons[index];
      if(target){const r = target.getBoundingClientRect(), m = menu.getBoundingClientRect(); if(r.bottom > m.bottom - 8) menu.scrollTop += r.bottom - m.bottom + 8; else if(r.top < m.top + 8) menu.scrollTop -= m.top + 8 - r.top;}
    }
  }
});

document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => $(button.dataset.close).close()));
for (const dialog of [$('settings'), $('shortcutDialog')]) {
  dialog.addEventListener('click', (event) => {
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) dialog.close();
  });
}
media.addEventListener('change', applyTheme);

(async () => {
  settings = await load();
  active = settings.remember ? settings.lastEngine : settings.defaultEngine;
  normalizeSettings();
  applyTheme();
  applyAnimations();
  applyTransparency();
  applyWallpaper();
  updatePrivate();
  renderEngine();
  renderShortcuts();
  $('bottomHints').hidden = !settings.showHints;
  updateIconPreview();
  updateShortcutIconPreview();
  renderSettings();
})();
