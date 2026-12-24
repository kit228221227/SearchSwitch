'use strict';

// Store the original clip separately. settings contains only its key and a JPEG poster.
async function mediaStore(action, key, file) {
  const db = await new Promise((resolve,reject) => {
    const open = indexedDB.open('SearchSwitchMedia',1);
    open.onupgradeneeded = () => open.result.createObjectStore('backgrounds');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise((resolve,reject) => {
      const tx = db.transaction('backgrounds',action === 'get' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('backgrounds');
      const request = action === 'put' ? store.put(file,key) : store[action](key);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

function readVideo(url) {
  return new Promise((resolve,reject) => {
    const video = document.createElement('video');
    const timer = setTimeout(() => video.onerror(),15000);
    video.muted = true;
    video.preload = 'auto';
    video.onloadeddata = () => { clearTimeout(timer); resolve(video); };
    video.onerror = () => { clearTimeout(timer); reject(Error('Video decode failed')); };
    video.src = url;
  });
}

let motionKey = '', motionURL = '';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
async function syncMotion() {
  const key = settings.wallpaper === 'custom' && settings.animations &&
    !reducedMotion.matches && !document.hidden ? settings.mediaId : '';
  if (motionKey === key) return;
  motionKey = key;
  const layer = $('motionLayer');
  layer.replaceChildren();
  if (motionURL) URL.revokeObjectURL(motionURL);
  motionURL = '';
  if (!key) return;
  try {
    const file = await mediaStore('get',key);
    if (key !== motionKey) return;
    if (!file || !['image/gif','video/mp4','video/webm'].includes(file.type)) throw Error('Missing media');
    const video = file.type !== 'image/gif';
    const node = document.createElement(video ? 'video' : 'img');
    if (video) {
      node.loop = true;
      node.muted = true;
      node.playsInline = true;
    } else node.alt = '';
    motionURL = URL.createObjectURL(file);
    node.src = motionURL;
    layer.append(node);
    if (video) await node.play();
  } catch {
    if (motionKey === key) $('wallpaperError').textContent = t('Не удалось воспроизвести фон. Показан статичный кадр.');
  }
}
reducedMotion.addEventListener('change',syncMotion);
document.addEventListener('visibilitychange',syncMotion);

function renderIconControls() {
  $('iconPreview').src = settings.uploadedIcon || 'icons/32.png';
  $('uploadedOption').disabled = $('removeTabIcon').disabled = !settings.uploadedIcon;
}

async function uploadTabIcon(file) {
  if (!file) return;
  $('tabIconError').textContent = '';
  $('pickTabIcon').disabled = true;
  let url;
  try {
    if (file.size > 10485760 || !/^image\/(png|jpeg|webp|gif|x-icon|vnd.microsoft.icon)$/.test(file.type)) throw Error();
    const img = new Image();
    url = URL.createObjectURL(file);
    img.src = url;
    await img.decode();
    if (img.naturalWidth * img.naturalHeight > 16000000) throw Error();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const scale = 128 / Math.max(img.naturalWidth,img.naturalHeight);
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    canvas.getContext('2d').drawImage(img,(128-w)/2,(128-h)/2,w,h);
    settings.uploadedIcon = canvas.toDataURL('image/png');
    settings.favicon = $('favicon').value = 'uploaded';
    renderIconControls();
    updateTabIcon();
    await save();
  } catch {
    $('tabIconError').textContent = t('Выбери PNG, JPG, WEBP, GIF или ICO до 10 МБ.');
  } finally {
    if (url) URL.revokeObjectURL(url);
    $('pickTabIcon').disabled = false;
    $('tabIconFile').value = '';
  }
}
