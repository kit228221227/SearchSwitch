'use strict';

let optionIndex=-1;
function hideOptions(){
  const box=$('queryOptions');
  if (box.matches?.(':popover-open')) box.hidePopover();
  box.hidden=true;
  $('query').setAttribute('aria-expanded','false');
  $('query').setAttribute('aria-activedescendant','');
  optionIndex=-1;
}
function privateTab(){
  return privateSearch || !!globalThis.chrome?.extension?.inIncognitoContext;
}
async function rememberQuery(q){
  if (!settings.rememberQueries || privateTab() || q.length>256) return;
  settings.recentQueries=[q,...settings.recentQueries.filter(item=>item!==q)].slice(0,20);
  await save();
}
function showOptions(){
  hideOptions();
  const input=$('query'),box=$('queryOptions'),q=input.value.trim();
  if (!ready || privateTab() || q.length>256 || document.activeElement!==input) return;
  box.replaceChildren();
  const recent=settings.rememberQueries ? settings.recentQueries : [];
  const matches=item=>item.toLowerCase().includes(q.toLowerCase()) && item!==q;
  const items=recent.filter(matches).slice(0,3);
  if (settings.suggest && q){
    const words=locale==='ru' ? ['погода сегодня','новости сегодня','карта мира','переводчик','курсы валют','музыка','новогодние фильмы','рецепты ужина','расписание поездов','календарь 2027','как сделать скриншот','фото','видео','отзывы'] :
      ['weather today','world news','world map','music','calendar 2027','recipes','photos','videos','reviews'];
    const names=[...visibleEngines(),...settings.shortcuts].map(item=>item.name);
    items.push(...[...words,...names].filter(matches),...words.slice(-3).map(word=>q+' '+word));
  }
  for(const item of [...new Set(items)].slice(0,6)){
    const row=el('div','query-option',item);
    row.id='option-'+box.childElementCount;
    row.dataset.recent=String(recent.includes(item));
    row.setAttribute('role','option');
    row.addEventListener('mousedown',event=>event.preventDefault());
    row.addEventListener('click',()=>{input.value=item;hideOptions();$('searchForm').requestSubmit();});
    box.append(row);
  }
  box.hidden=!box.childElementCount;
  if (!box.hidden){
    box.showPopover();
    positionOptions();
  }
  input.setAttribute('aria-expanded',String(!box.hidden));
}
function positionOptions(){
  const box=$('queryOptions');
  if (box.hidden) return;
  const rect=$('searchForm').getBoundingClientRect();
  const below=innerHeight-rect.bottom-14,above=rect.top-14;
  const up=below<Math.min(box.scrollHeight,220) && above>below;
  box.style.width=rect.width+'px';
  box.style.left=rect.left+'px';
  box.style.maxHeight=Math.max(0,Math.min(innerHeight*.42,up?above:below))+'px';
  box.style.top=(up?rect.top-6-box.offsetHeight:rect.bottom+6)+'px';
}
function optionKey(event){
  const box=$('queryOptions');
  if (event.isComposing || event.altKey || box.hidden) return;
  if (event.key==='Escape'){hideOptions();event.stopPropagation();return;}
  if (event.key==='Enter'){
    if (optionIndex>=0) $('query').value=box.children[optionIndex].textContent;
    hideOptions();
    return;
  }
  if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  const count=box.childElementCount;
  optionIndex=event.key==='ArrowDown'?(optionIndex+1)%count:optionIndex<=0?count-1:optionIndex-1;
  [...box.children].forEach((row,i)=>row.setAttribute('aria-selected',String(i===optionIndex)));
  const row=box.children[optionIndex];
  $('query').setAttribute('aria-activedescendant',row.id);
  row.scrollIntoView({block:'nearest'});
}

let noticeTimer;
function notifyAward(message){
  const node=$('awardNotice');
  node.textContent=message;
  node.hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>node.hidden=true,7000);
}
function checkForestAward(now=new Date()){
  if (settings.forestAward || now>=new Date(2027,5,1) || !settings.snowEnabled || !settings.snowAccumulation ||
    !settings.rainEnabled || !settings.thunder || settings.snowSize!==300 || settings.snowSpeed!==400 ||
    settings.rainSpeed!==800 || settings.rainSize!==300 || settings.snowCount!==150 || settings.rainCount!==150) return;
  settings.forestAward=true;
  notifyAward('Limited · '+t('Весенний лес'));
  if ($('settings').open) renderWallpaperGrid();
}

const wishes=['Пусть сегодня найдётся время для мечты!','Пусть тебя порадуют добрые новости!','Желаю тёплой встречи с друзьями!','Пусть получится то, что казалось сложным!','Желаю вдохновения для нового дела!','Пусть дома будет уютно и спокойно!','Пусть новый год исполнит твоё заветное желание!'];
function syncTree(now=new Date()){
  const tree=$('wishTree');
  tree.hidden=!settings.treeEnabled || now.getFullYear()!==2026 || now.getMonth()!==11;
  tree.classList.toggle('lit',settings.newYearAward);
  tree.title=t('Пожелание дня')+' · '+settings.wishDates.length+'/7';
}
async function receiveWish(now=new Date()){
  if (!ready || !settings.treeEnabled) return;
  if (now.getFullYear()!==2026 || now.getMonth()!==11) return;
  await pending;
  if (!ready) return;
  const day=now.getDate();
  if (settings.wishDates.length===7 && day===31 && !settings.newYearAward){
    settings.newYearAward=true;
    notifyAward('Limited · '+t('Новый год 2026'));
  } else {
    if (settings.wishDates.includes(day) || settings.wishDates.length>=7) {
      notifyAward($('wishTree').title+' · 31.12.2026');
      return;
    }
    const message=t(wishes[settings.wishDates.length]);
    settings.wishDates.push(day);
    notifyAward(message+' · '+settings.wishDates.length+'/7');
    if (window.speechSynthesis){
      const lang=locale==='ru'?'ru':'en';
      const voice=speechSynthesis.getVoices().find(v=>v.localService && v.lang.toLowerCase().split('-')[0]===lang);
      const line=new SpeechSynthesisUtterance(message);
      if (voice) line.voice=voice;
      line.lang=voice?.lang || lang;
      speechSynthesis.speak(line);
    }
  }
  syncTree(now);
  await save();
}

const extraKeys=['suggest','rememberQueries','treeEnabled'];
function renderExtras(){
  for (const key of extraKeys) $(key).checked=settings[key];
  $('clearQueries').hidden=!settings.recentQueries.length;
}
function initExtras(){
  window.addEventListener('resize',positionOptions);
  window.addEventListener('resize',sampleQuote);
  document.addEventListener('visibilitychange',sampleQuote);
  if (typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(()=>{sampleQuote();positionOptions();});
    observer.observe($('tagline'));
    observer.observe($('searchForm'));
  }
  window.addEventListener('scroll',positionOptions,true);
  $('openPromo').addEventListener('click',()=>{
    $('promoResult').textContent='';
    $('promoCode').value='';
    showLunaKeys();
    $('lunaBackup').open=false;
    $('promoDialog').showModal();
  });
  $('promoForm').addEventListener('submit',async event=>{
    event.preventDefault();
    const button=event.submitter || $('promoForm').querySelector('button');
    if(button.disabled) return;
    button.disabled=true;
    try{
      const result=await redeemPromo($('promoCode').value);
      $('promoResult').textContent=t(result);
      if(!lunaVault.pending?.length) $('promoCode').value='';
    } catch { $('promoResult').textContent=t('Ошибка сохранения'); }
    finally {button.disabled=false;}
  });
  for(const key of extraKeys) $(key).addEventListener('change',()=>{
    settings[key]=$(key).checked;
    if (!settings.rememberQueries) settings.recentQueries=[];
    hideOptions();
    renderExtras();
    syncTree();
    save();
  });
  $('clearQueries').addEventListener('click',()=>{settings.recentQueries=[];hideOptions();renderExtras();save();});
  for(const type of ['focus','input','click']) $('query').addEventListener(type,showOptions);
  $('query').addEventListener('keydown',optionKey);
  $('query').addEventListener('blur',hideOptions);
  $('wishTree').addEventListener('click',()=>receiveWish());
  window.speechSynthesis?.getVoices();
  setInterval(()=>{if(ready && !document.hidden) syncTree();},60000);
  initTransfer();
  window.addEventListener('resize',paintLandscape);
  reducedMotion.addEventListener('change',paintLandscape);
  document.addEventListener('visibilitychange',()=>{if(ready){syncTree();paintLandscape();}});
}

let landscapeTimer,weatherNow=null,forestActive=false;
function forestWeather(code){
  weatherNow=Number.isFinite(code)?code:null;
  if (settings.wallpaper==='forest') paintLandscape();
}
function syncLandscape(){
  const forest=settings.wallpaper==='forest';
  if (forest!==forestActive){
    forestActive=forest;
    if (!settings.weatherEnabled) renderForecast();
  }
  paintLandscape();
}
let forestFrame=0,lastPaint=0,forestTrees;
function cancelAnimationFrameIfNeeded(){
  if(forestFrame) cancelAnimationFrame(forestFrame);
  forestFrame=0;
}
function forestTick(now){
  if(now-lastPaint<16){forestFrame=requestAnimationFrame(forestTick);return;}
  lastPaint=now;
  forestFrame=0;
  paintLandscape();
}
function paintLandscape(){
  const canvas=$('landscape');
  cancelAnimationFrameIfNeeded();
  const winter=settings.wallpaper==='newYear';
  canvas.hidden=!winter && settings.wallpaper!=='forest';
  clearTimeout(landscapeTimer);
  const edition=moonEditions.find(w=>w.id===settings.wallpaper);
  canvas.dataset.lunar=String(!!edition);
  if(edition && !document.hidden){
    canvas.hidden=false;
    paintMoon(canvas,edition);
    landscapeTimer=setTimeout(paintLandscape,60000);
    return;
  }
  if (canvas.hidden || document.hidden) return;
  const w=innerWidth,h=innerHeight;
  if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
  let c=canvas.getContext('2d');
  c.resetTransform();
  const now=new Date(),hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
  const day=(hour+18)%24/12, night=day>=1;
  const rain=weatherNow>=51, fog=weatherNow===45||weatherNow===48;
  const snow=rain && (weatherNow>=71 && weatherNow<=77 || weatherNow===85 || weatherNow===86);
  const cloudy=weatherNow>=2;
  const phase=day%1;
  const sky=c.createLinearGradient(0,0,0,h);
  const light=winter ? Math.sin(day*Math.PI) : 1;
  sky.addColorStop(0,winter?'hsl(215 54% '+(43+light*31)+'%)':rain?'#506b80':cloudy?'#adbfbd':'#86cedd');
  sky.addColorStop(1,winter?Math.abs(light)<.26?'#ffbf95':night?'#536e93':'#fff4d6':rain?'#adcbc3':'#fff4c4');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  function circle(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  }
  if (winter && night) for(let i=1;i<110;i++) circle((i*1777)%w,(i*71)%(.57*h),i%3*.55+.3,'#fffffade');
  if (winter || !cloudy && weatherNow!==null){
    const x=w*(winter?.06+.88*phase:.78),y=h*(winter?.61-.45*Math.sin(phase*Math.PI):.19);
    c.shadowBlur=42;c.shadowColor='#fff4c0';
    circle(x,y,Math.min(w,h)*.06,winter && night?'#e4f2ff':'#fff2b0');
    c.shadowBlur=0;
  }
  const time=Date.now()/1000;
  if(!winter && cloudy) for(let i=0;i<8;i++){
    const x=(i*427+time*5)%(w+300)-150,y=h*(.1+.08*(i%3));
    for(let j=0;j<4;j++)circle(x+j*35,y,35+18*Math.sin(j),'#ffffff32');
  }
  // The canopy and terrain are static. Only the sky and precipitation change per frame.
  const scene=c;
  if(winter || !forestTrees || forestTrees.width!==w || forestTrees.height!==h){
    if(!winter){
      forestTrees=document.createElement('canvas');
      forestTrees.width=w;forestTrees.height=h;
      c=forestTrees.getContext('2d');
    }
    const colors=winter?(night?['#51688e','#314965','#182c45']:['#c4dbe2','#799dac','#305766']):['#9aba85','#598c70','#235e52'];
    colors.forEach((color,k)=>{
      const ground=x=>h*(.60+k*.125+.043*Math.sin(6*x/w+k*4)+.037*Math.sin(10*x/w+2*k));
      c.fillStyle=color;c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w+10;x+=10)c.lineTo(x,ground(x));
      c.lineTo(w,h);c.fill();
      for(let i=0;i<w/23;i++){
        const x=i*23+10*Math.sin(i+k),y=ground(x)+3,r=(.035+.012*k)*h*(1+.36*Math.cos(i*13));
        c.fillStyle=color;c.fillRect(x-2,y-r*1.6,4,r*1.6);
        if(winter){
          for(let j=0;j<3;j++){
            c.fillStyle=color;c.beginPath();c.moveTo(x,y-(j+2)*r);c.lineTo(x-r*.85,y-(j+.4)*r);c.lineTo(x+r*.85,y-(j+.4)*r);c.fill();
            if(k===2 && i%5===0) circle(x+Math.cos(j*2)*r*.35,y-(j+1)*r,2,'#ffde84');
          }
        } else {
          circle(x,y-r*1.6,r,color);
          if(k===2 && i%6===0)circle(x,y-r*1.9,r*.82,'#eebbb0');
        }
      }
    });
    c=scene;
  }
  if(!winter) c.drawImage(forestTrees,0,0);
  if (fog || rain || winter && !night){
    c.fillStyle=fog?'#edf6f699':rain?'#193d5138':'#eaf6ff';
    c.fillRect(0,winter?h*.92:0,w,h);
  }
  if(!winter && rain) for(let i=0;i<150;i++){
    const x=(i*1397)%w,y=(i*753+time*(snow?45:270))%h;
    if(snow)circle(x,y,2,'#fff');
    else {c.fillStyle='#e3f3ff88';c.fillRect(x,y,1,12);}
  }
  if(settings.animations && !reducedMotion.matches && (winter || cloudy))
    if(winter) landscapeTimer=setTimeout(paintLandscape,30000);
    else forestFrame=requestAnimationFrame(forestTick);
}


const keyPrefix='SearchSwitch-1:';
function mediaRefs(data){
  const refs=[];
  if (data.mediaId) refs.push([data,'mediaId','',/^(video\/(mp4|webm)|image\/gif)$/]);
  if (data.audioId) refs.push([data,'audioId','audio-',/^audio\/(mpeg|mp4|ogg|wav|x-wav|webm|flac|x-m4a)$/]);
  for(const item of data.shortcuts) if(item.gifId) refs.push([item,'gifId','shortcut-',/^image\/gif$/]);
  for(const item of data.gallery){
    refs.push([item,'poster','poster-',/^image\/jpeg$/]);
    if(item.mediaId) refs.push([item,'mediaId','',/^(video\/(mp4|webm)|image\/gif)$/]);
  }
  return refs;
}
function encodeBlob(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(reader.error);
    reader.onload=()=>resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(blob);
  });
}
async function generateTransfer(){
  await pending;
  if (!ready) throw Error();
  const data=await load();
  delete data.recentQueries;
  const compressed=new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'));
  const parts=[keyPrefix+await encodeBlob(await new Response(compressed).blob())];
  for(const [item,key] of mediaRefs(data)){
    const blob=await mediaStore('get',item[key]);
    if (!blob) throw Error();
    parts.push(blob.type+','+await encodeBlob(blob));
  }
  return parts.join(':');
}
async function restoreTransfer(text){
  if (!text.startsWith(keyPrefix) || text.length>330000000) throw Error();
  const [header,...files]=text.slice(keyPrefix.length).split(':');
  if(header.length>23000000) throw Error();
  const stream=new Blob([Uint8Array.fromBase64(header)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const chunks=[];
  let length=0;
  for await(const chunk of stream){
    length+=chunk.length;
    if(length>16000000) throw Error();
    chunks.push(chunk);
  }
  const raw=JSON.parse(await new Blob(chunks).text());
  if(![5,6,7].includes(raw?.searchSettingsVersion) || !Array.isArray(raw.shortcuts) || !Array.isArray(raw.hiddenEngines) ||
    !Array.isArray(raw.custom) || !raw.theme || typeof raw.wallpaper!=='string') throw Error();
  const data=sanitize(raw),refs=mediaRefs(data);
  if(files.length!==refs.length || raw.shortcuts.length!==data.shortcuts.length || raw.custom.length!==data.custom.length) throw Error();
  await pending;
  if(!ready) throw Error();
  data.recentQueries=data.rememberQueries?settings.recentQueries:[];
  data.newYearAward ||= settings.newYearAward;
  data.forestAward ||= settings.forestAward;
  data.wishDates=[...new Set([...data.wishDates,...settings.wishDates])].sort((a,b)=>a-b).slice(-7);
  const created=[];
  const old=settings;
  try {
    for(const [i,[item,key,prefix,allowed]] of refs.entries()){
      const [type,body,extra]=files[i].split(',');
      if(!allowed.test(type) || !body || extra!==undefined) throw Error();
      const blob=new Blob([Uint8Array.fromBase64(body)],{type});
      if(!blob.size || blob.size>(type==='image/gif'?10:50)*1024*1024) throw Error();
      item[key]=prefix+crypto.randomUUID();
      await mediaStore('put',item[key],blob);
      created.push(item[key]);
    }
    settings=data;
    normalizeSettings();
    await save();
    if (!ready) throw Error();
  } catch(error){
    settings=old;
    for(const id of created) await mediaStore('delete',id).catch(console.warn);
    throw error;
  }
}
function initTransfer(){
  const field=$('transferText'),file=$('keyFile'),status=$('transferStatus');
  let generated='';
  function clearKey(){
    generated=field.value=file.value='';
    $('saveKey').hidden=true;
    status.textContent='';
  }
  $('settings').addEventListener('close',clearKey);
  field.addEventListener('input',()=>{file.value='';$('saveKey').hidden=true;});
  file.addEventListener('change',()=>{field.value='';$('saveKey').hidden=true;});
  async function run(action){
    if ($('loadKey').disabled) return;
    $('loadKey').disabled=$('generateKey').disabled=true;
    status.textContent='…';
    try{await action();status.textContent='✓';}
    catch{status.textContent=t('Ошибка переноса');}
    finally{$('loadKey').disabled=$('generateKey').disabled=false;}
  }
  $('generateKey').addEventListener('click',()=>run(async()=>{
    clearKey();
    generated=await generateTransfer();
    $('saveKey').hidden=false;
    if (generated.length<1000000){field.value=generated;field.select();}
  }));
  $('saveKey').addEventListener('click',()=>{
    const link=document.createElement('a');
    link.download='SearchSwitch.txt';
    link.href=URL.createObjectURL(new Blob([generated],{type:'text/plain'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
  $('loadKey').addEventListener('click',()=>run(async()=>{
    const source=file.files[0];
    if (source?.size>330000000) throw Error();
    const text=source?await source.text():field.value.trim();
    if(!text.startsWith(keyPrefix)) throw Error();
    if(!confirm(t('Ключ содержит личные данные и файлы. Не публикуйте его. Загрузка заменит настройки.'))) return;
    await restoreTransfer(text);
    location.reload();
  }));
}


async function redeemPromo(value){
  const bytes=new TextEncoder().encode(value.trim().toUpperCase());
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hash=Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('');
  if (hash!=='91264e63dd12038a9ba3af865231e0fe8545252a5cf83ce98af201e62cfaa690') return redeemLuna(value,hash);
  return navigator.locks.request('searchswitch-promo',async()=>{
    await pending;
    if (!ready) throw Error();
    if (settings.newYearAward || (await load()).newYearAward) return 'Обои уже получены';
    settings.newYearAward=true;
    await save();
    if (!ready){settings.newYearAward=false;throw Error();}
    syncTree();
    renderWallpaperGrid();
    return 'Обои открыты · Новый год 2026';
  });
}

let quoteTimer,quoteImage,quoteSample;
function updateQuoteContrast(){
  if (typeof Image==='undefined') return;
  clearTimeout(quoteTimer);
  const caption=$('tagline');
  delete caption.dataset.tone;
  caption.style.color=settings.quoteColor;
  if (settings.quoteColor) return;
  const id=settings.wallpaper;
  const url=id==='custom'?settings.customWallpaper:wallpapers.find(w=>w.id===id)?.file;
  quoteImage=null;
  if (!url) return;
  if ($('landscape').hidden){
    quoteImage=new Image();
    quoteImage.onload=sampleQuote;
    quoteImage.src=url;
  }
  quoteTimer=setTimeout(sampleQuote,100);
}
function sampleQuote(){
  clearTimeout(quoteTimer);
  const caption=$('tagline');
  const animated=!$('landscape').hidden || (settings.wallpaper==='custom' && !!settings.mediaId);
  if (settings.quoteColor || document.hidden) return;
  if (animated) quoteTimer=setTimeout(sampleQuote,1200);
  if (caption.hidden) return;
  const media=$('motionLayer').firstElementChild;
  const source=!$('landscape').hidden?$('landscape'):media || quoteImage;
  if(!source) return;
  const width=source.videoWidth ?? source.naturalWidth ?? source.width;
  const height=source.videoHeight ?? source.naturalHeight ?? source.height;
  if(!width || !height) return;
  const rect=caption.getBoundingClientRect();
  const scale=Math.max(innerWidth/width,innerHeight/height);
  const x=width/2+(rect.left-innerWidth/2)/scale;
  const y=height/2+(rect.top-innerHeight/2)/scale;
  if (!quoteSample){
    const sample=document.createElement('canvas');
    sample.width=24;sample.height=3;
    quoteSample=sample.getContext('2d',{willReadFrequently:true});
  }
  try{
    quoteSample.drawImage(source,x,y,rect.width/scale,rect.height/scale,0,0,24,3);
    const pixels=quoteSample.getImageData(0,0,24,3).data;
    let total=0;
    for(let i=0;i<pixels.length;i+=4) total+=.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2];
    const value=total/72;
    caption.dataset.tone=value>(caption.dataset.tone==='light'?125:145)?'light':'dark';
  }catch{quoteSample=null;}
}
