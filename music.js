'use strict';
const tracks = {
  drift:'music/drift.wav', orbit:'music/orbit.wav',
  bells:'music/bells.wav', sleigh:'music/sleigh.wav'
};
let player, audioContext, analyser, frame, songKey, songURL, musicGeneration=0;

function renderMusicControls(){
  $('musicEnabled').checked = settings.musicEnabled;
  $('track').value = settings.track;
  $('removeMusic').disabled = $('audioOption').disabled = !settings.audioId;
  $('audioOption').textContent = settings.audioName || t('Свой файл');
  for (const key of ['volume','rate']) {
    $(key).value = settings[key];
    $(key+'Value').value = settings[key]+'%';
  }
}

function showSpectrum(){
  const canvas = $('spectrum');
  cancelAnimationFrame(frame);
  canvas.hidden = !settings.visualizer || !settings.animations || reducedMotion.matches || player.paused || document.hidden;
  if (canvas.hidden) return;
  const data = new Uint8Array(analyser.frequencyBinCount);
  const ctx=canvas.getContext('2d');
  function paint() {
    analyser.getByteFrequencyData(data);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle=getComputedStyle(canvas).color;
    for(let i=0;i<80;i++){
      const bin=Math.floor(Math.pow(170,Math.abs(i-39.5)/40));
      const height=2+Math.pow(data[bin]/255,2)*86;
      ctx.fillRect(i*12,90-height,7,height);
    }
    frame=requestAnimationFrame(paint);
  }
  paint();
}

function setPlayback() {
  if (!player) return;
  player.volume = settings.volume/100;
  player.playbackRate = settings.rate/100;
}

async function syncMusic() {
  const request = ++musicGeneration;
  $('resumeMusic').hidden = true;
  if (!settings.musicEnabled || document.hidden || $('voiceDialog').open) {
    player?.pause();
    if (player) showSpectrum();
    if (songURL && (!settings.musicEnabled || songKey !== settings.audioId)) {
      URL.revokeObjectURL(songURL);
      songURL = songKey = '';
      player.removeAttribute('src');
      player.load();
    }
    return;
  }
  try {
    if (!player) {
      audioContext ??= new AudioContext();
      player=new Audio();
      player.loop=true;
      analyser=audioContext.createAnalyser();
      analyser.fftSize=1024;
      audioContext.createMediaElementSource(player).connect(analyser).connect(audioContext.destination);
      player.addEventListener('playing',showSpectrum);
      player.addEventListener('pause',showSpectrum);
    }
    const key=settings.track==='upload'?settings.audioId:settings.track;
    if (songKey!==key) {
      player.pause();
      const file=settings.track==='upload'?await mediaStore('get',key):null;
      if(request!==musicGeneration)return;
      if(songURL)URL.revokeObjectURL(songURL);
      songURL=file?URL.createObjectURL(file):'';
      if(!songURL && !tracks[key])throw Error('Missing audio');
      player.src=songURL || tracks[key];
      songKey=key;
    }
    setPlayback();
    if(audioContext.state!=='running'){
      $('resumeMusic').hidden=false;
      await audioContext.resume();
    }
    if(request!==musicGeneration)return;
    await player.play();
    if(request!==musicGeneration)return;
    $('resumeMusic').hidden=true;
    showSpectrum();
  } catch(error) {
    if(request!==musicGeneration)return;
    $('resumeMusic').hidden=false;
    if(error.name!=='NotAllowedError') $('musicError').textContent=t('Не удалось воспроизвести музыку.');
  }
}

async function uploadMusic(file) {
  if(!file || !ready)return;
  $('musicError').textContent='';
  $('pickMusic').disabled=true;
  let url;
  try {
    if(!file.size || file.size>50*1024*1024 || !/^audio\/(mpeg|mp4|ogg|wav|x-wav|webm|flac|x-m4a)$/.test(file.type))throw Error();
    url=URL.createObjectURL(file);
    await new Promise((resolve,reject)=>{
      const test=new Audio();
      const timer=setTimeout(()=>reject(Error('Timeout')),15000);
      test.oncanplay=()=>{clearTimeout(timer);resolve();};
      test.onerror=()=>{clearTimeout(timer);reject(Error('Format'));};
      test.src=url;
      test.load();
    });
    const key='audio-'+crypto.randomUUID();
    await mediaStore('put',key,file);
    settings.audioId=key;
    settings.audioName=file.name.slice(0,120);
    settings.track='upload';
    settings.musicEnabled=true;
    await save();
    if(!ready){await mediaStore('delete',key);return;}
    renderMusicControls();
    syncMusic();
  } catch {
    $('musicError').textContent=t('Не удалось воспроизвести музыку.');
  } finally {
    if(url)URL.revokeObjectURL(url);
    $('pickMusic').disabled=false;
    $('musicFile').value='';
  }
}

function initMusic(){
  $('visualizer').addEventListener('change',event=>{
    settings.visualizer = event.target.checked;
    if (player) showSpectrum();
    save();
  });
  $('pickMusic').addEventListener('click',()=>$('musicFile').click());
  $('musicFile').addEventListener('change',event=>uploadMusic(event.target.files[0]));
  $('removeMusic').addEventListener('click',()=>{
    settings.audioId=settings.audioName='';
    if(settings.track==='upload'){
      settings.track=defaults.track;
      settings.musicEnabled=false;
    }
    renderMusicControls();
    save();
    syncMusic();
  });
  for (const key of ['volume','rate']) {
    $(key).addEventListener('input',()=>{
      settings[key]=Number($(key).value);
      $(key+'Value').value=settings[key]+'%';
      setPlayback();
    });
    $(key).addEventListener('change',save);
  }
  $('resetMusic').addEventListener('click',()=>{
    settings.rate=defaults.rate;
    settings.volume=defaults.volume;
    renderMusicControls();
    setPlayback();
    save();
  });
  for (const key of ['musicEnabled','track']) $(key).addEventListener('change',()=>{
    settings.track=$('track').value;
    settings.musicEnabled=key==='track'||$('musicEnabled').checked;
    $('musicError').textContent='';
    renderMusicControls();
    syncMusic();
    save();
  });
  $('resumeMusic').addEventListener('click',syncMusic);
  $('voice').addEventListener('click',()=>queueMicrotask(syncMusic));
  document.addEventListener('pointerdown',()=>{
    if (settings.musicEnabled && !$('resumeMusic').hidden && !$('voiceDialog').open) syncMusic();
  });
  $('voiceDialog').addEventListener('close',syncMusic);
  document.addEventListener('visibilitychange',syncMusic);
  reducedMotion.addEventListener('change',()=>{if(player)showSpectrum();});
}
