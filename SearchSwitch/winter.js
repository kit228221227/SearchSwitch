'use strict';

const openedAt = Date.now();
let frostTimer, frost, broken = false;

function updateIce() {
  clearTimeout(frostTimer);
  if (!settings.iceEnabled || broken) {
    frost?.remove();
    frost = null;
    return;
  }
  const elapsed = Date.now() - openedAt;
  if (elapsed < 570000) {
    frostTimer = setTimeout(updateIce,570000-elapsed);
    return;
  }
  if (frost || document.hidden) return;
  frost = document.createElement('canvas');
  frost.id = 'frost';
  frost.setAttribute('aria-hidden','true');
  frost.width = Math.min(innerWidth,1920);
  frost.height = Math.min(innerHeight,1200);
  document.body.append(frost);
  const ctx = frost.getContext('2d');
  const w = frost.width, h = frost.height;
  const glaze = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
  glaze.addColorStop(0,'#b2ddfa55');
  glaze.addColorStop(.68,'#b4e1fabc');
  glaze.addColorStop(1,'#e4fafffa');
  ctx.fillStyle = glaze;
  ctx.fillRect(0,0,w,h);
  function crystal(x,y,angle,length,depth) {
    const dx = Math.cos(angle)*length, dy = Math.sin(angle)*length;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+dx,y+dy);
    ctx.lineWidth = depth*.55+.45;
    ctx.strokeStyle = 'rgba(255,255,255,'+(.15+Math.random()*.38)+')';
    ctx.stroke();
    if (!depth) return;
    for (let n=1;n<6;n++) {
      crystal(x+dx*n/6,y+dy*n/6,angle+(n%2?1:-1)*.92,length*(.25+Math.random()*.26),depth-1);
    }
  }
  for (let i=0;i<180;i++) {
    const x = Math.random()*w, y = Math.random()*h;
    const edge = [[x,0,1.57],[w,y,3.14],[x,h,-1.57],[0,y,0]][i%4];
    crystal(edge[0],edge[1],edge[2]+Math.random()-0.5,20+Math.random()*Math.min(w,h)*.35,3);
  }
  const progress = Math.min(1,(elapsed-570000)/30000);
  frost.style.opacity = String(.05+.95*progress);
  frost.style.backdropFilter = 'blur('+progress*9+'px)';
  if (progress < 1) {
    frost.getBoundingClientRect();
    frost.style.transition = 'opacity '+(1-progress)*30+'s linear, backdrop-filter '+(1-progress)*30+'s linear';
    frost.style.opacity = '1';
    frost.style.backdropFilter = 'blur(9px)';
  }
}

// Adjacent wedges share their edges so the fracture radiates from the click.
function breakIce(event) {
  if (!frost || broken || event.button !== 0) return;
  broken = true;
  const layer = frost;
  frost = null;
  if (!settings.animations || reducedMotion.matches) { layer.remove(); return; }
  const ctx = layer.getContext('2d');
  const w = layer.width, h = layer.height;
  const x = event.clientX*w/innerWidth, y = event.clientY*h/innerHeight;
  const texture = document.createElement('canvas');
  texture.width=w; texture.height=h;
  texture.getContext('2d').drawImage(layer,0,0);
  layer.style.transition='none';
  layer.style.opacity='1';
  layer.style.backdropFilter='none';
  const rim = [];
  for (let i=0;i<6;i++) {
    const t=i/6;
    rim.push([w*t,0],[w,h*t],[w*(1-t),h],[0,h*(1-t)]);
  }
  rim.sort((a,b)=>Math.atan2(a[1]-y,a[0]-x)-Math.atan2(b[1]-y,b[0]-x));
  const ring = rim.map(([u,v])=>{
    const f=.24+Math.random()*.42;
    return [x+(u-x)*f,y+(v-y)*f];
  });
  const shards=[];
  function piece(points) {
    const [cx,cy] = [0,1].map(k=>points.reduce((s,p)=>s+p[k],0)/points.length);
    const path = new Path2D();
    points.forEach(([u,v],i)=>i?path.lineTo(u,v):path.moveTo(u,v));
    path.closePath();
    shards.push({cx,cy,path,spin:Math.random()*4-2,kick:Math.random()*190,delay:Math.random()*.12});
  }
  rim.forEach((p,i)=>{
    const j=(i+1)%rim.length;
    piece([[x,y],ring[i],ring[j]]);
    piece([ring[i],p,rim[j],ring[j]]);
  });
  const start = performance.now();
  function draw(now) {
    const age=(now-start)/1000;
    if (age>1.65 || !settings.iceEnabled || !settings.animations || reducedMotion.matches) {
      layer.remove();
      return;
    }
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle='#f8feff';
    ctx.lineWidth=1.6;
    for (const {cx,cy,path,spin,kick,delay} of shards) {
      const t=Math.max(0,age-.12-delay);
      ctx.save();
      ctx.translate(cx+(cx-x)*t*.25,cy-kick*t+(h+400)*t*t);
      ctx.rotate(t*spin);
      ctx.translate(-cx,-cy);
      ctx.stroke(path);
      ctx.clip(path);
      ctx.drawImage(texture,0,0);
      ctx.restore();
    }
    visualFrame(draw);
  }
  draw(start);
}

function initWinter() {
  document.addEventListener('pointerdown',breakIce,true);
  document.addEventListener('visibilitychange',updateIce);
  for (const key of ['lightStart','darkStart']) $(key).addEventListener('change',()=>{
    const other=key==='lightStart'?'darkStart':'lightStart';
    if (!$(key).value || $(key).value===settings[other]) {
      $(key).value=settings[key];
      return;
    }
    settings[key]=$(key).value;
    applyTheme();
    save();
  });
  for (const key of ['blizzard','iceEnabled']) $(key).addEventListener('change',()=>{
    settings[key]=$(key).checked;
    updateIce();
    renderSnowControls();
    save();
  });
  $('snowSpeed').addEventListener('input',()=>{
    $('snow').style.setProperty('--speed',String(+$('snowSpeed').value/100));
    $('speedLabel').value=$('snowSpeed').value+'%';
  });
  $('snowSpeed').addEventListener('change',()=>{
    settings.snowSpeed=+$('snowSpeed').value;
    renderSnowControls();
    save();
  });
}

const rainOptions=['rainCount','rainSize','rainSpeed','strikeInterval'];
const rainSwitches=['rainEnabled','rainWind','thunder','thunderSound'];
let strikeTimer,boltAnimation,stormInterval=0,thunderSource,thunderBuffer;

function enableThunderAudio(){
  if (!settings.thunderSound || !settings.thunder || $('rain').hidden ||
      audioContext?.state==='running' || typeof AudioContext==='undefined') return;
  try {
    audioContext ??= new AudioContext();
    audioContext.resume().catch(()=>{});
  } catch { /* The visual effect also works without audio output. */ }
}

function stopThunder(){
  thunderSource?.stop();
  thunderSource=null;
}

function playThunder(){
  if (!settings.thunderSound || !audioContext || audioContext.state==='closed') return;
  stopThunder();
  // A short broadband crack followed by a low, rolling tail.
  const ctx=audioContext;
  if (!thunderBuffer){
    thunderBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3),ctx.sampleRate);
    const samples=thunderBuffer.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  }
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  const start=ctx.currentTime+.18;
  source.buffer=thunderBuffer;
  filter.type='lowpass';
  filter.frequency.setValueAtTime(1650,start);
  filter.frequency.exponentialRampToValueAtTime(195,start+.15);
  filter.frequency.exponentialRampToValueAtTime(75,start+2.9);
  gain.gain.setValueAtTime(0,start);
  for (const [time,level] of [[.012,.42],[.12,.28],[.35,.85],[.6,.33],[.92,.58],[1.6,.19],[2,.25],[2.98,0]])
    gain.gain.linearRampToValueAtTime(level,start+time);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.onended=()=>{if (thunderSource===source) thunderSource=null;};
  thunderSource=source;
  source.start(start);
}

function strikeLightning(){
  const bolt=$('lightning');
  boltAnimation?.cancel();
  bolt.hidden=false;
  bolt.style.setProperty('--origin',24+Math.random()*52+'%');
  bolt.style.setProperty('--direction',Math.random()<.5?'-1':'1');
  boltAnimation=bolt.animate([{opacity:0},{opacity:1,offset:.08},{opacity:.6,offset:.32},{opacity:0}],1000);
  boltAnimation.onfinish=()=>{bolt.hidden=true;};
  playThunder();
}

function syncStorm(preview){
  const interval=!$('rain').hidden && settings.thunder ? settings.strikeInterval*1000 : 0;
  if (!interval || !settings.thunderSound) stopThunder();
  if (!interval){
    boltAnimation?.cancel();
    $('lightning').hidden=true;
  }
  if (interval===stormInterval && !preview) return;
  clearTimeout(strikeTimer);
  stormInterval=interval;
  if (!interval) return;
  function tick(){
    strikeTimer=setTimeout(tick,interval);
    strikeLightning();
  }
  if (preview) tick();
  else strikeTimer=setTimeout(tick,interval);
}

const airEffects=['leaf','gust'];
function renderAir(id){
  const layer=$(id);
  const enabled=settings[id+'Enabled'];
  $(id+'Enabled').checked=enabled;
  $(id+'Controls').hidden=!enabled;
  for(const key of ['Count','Size','Speed']){
    const value=settings[id+key];
    $(id+key).value=value;
    $(id+key+'Label').value=value+(key==='Count'?'':'%');
  }
  layer.hidden=!enabled || !settings.animations || reducedMotion.matches || document.hidden;
  if(layer.hidden)return;
  layer.style.setProperty('--speed',settings[id+'Speed']/100);
  layer.style.setProperty('--size',settings[id+'Size']/100);
  const count=settings[id+'Count'];
  while(layer.childElementCount>count)layer.lastElementChild.remove();
  while(layer.childElementCount<count){
    const particle=document.createElement('i');
    const duration=(id==='leaf'?8:2)*(0.65+Math.random());
    particle.style[id==='leaf'?'left':'top']=Math.random()*100+'%';
    particle.style.setProperty('--duration',duration+'s');
    particle.style.setProperty('--offset',-Math.random()*duration+'s');
    particle.style.setProperty('--drift',(Math.random()-.5)*24+'vw');
    layer.append(particle);
  }
}
function initAir(id){
  for(const suffix of ['Enabled','Count','Size','Speed']){
    const key=id+suffix;
    const update=()=>{
      settings[key]=suffix==='Enabled'?$(key).checked:Number($(key).value);
      renderAir(id);
    };
    if(suffix!=='Enabled')$(key).addEventListener('input',update);
    $(key).addEventListener('change',()=>{update();save();});
  }
  $(id+'Reset').onclick=()=>{
    for(const key of ['Count','Size','Speed'])settings[id+key]=defaults[id+key];
    renderAir(id);
    save();
  };
}

function renderRain(preview=false){
  airEffects.forEach(renderAir);
  const layer=$('rain');
  for (const key of rainSwitches) $(key).checked=settings[key];
  for (const key of rainOptions){
    $(key).value=settings[key];
    $(key+'Label').value=settings[key]+(['rainSpeed','rainSize'].includes(key)?'%':'');
  }
  $('rainControls').hidden=!settings.rainEnabled;
  $('thunderControls').hidden=!settings.thunder;
  layer.hidden=!settings.rainEnabled || !settings.animations || reducedMotion.matches || document.hidden;
  if (preview===true) enableThunderAudio();
  syncStorm(preview===true);
  if (layer.hidden) return;
  layer.dataset.wind=String(settings.rainWind);
  layer.style.setProperty('--speed',settings.rainSpeed/100);
  layer.style.setProperty('--scale',settings.rainSize/100);
  while (layer.childElementCount>settings.rainCount+1) layer.lastElementChild.remove();
  while (layer.childElementCount<=settings.rainCount){
    const drop=document.createElement('i');
    drop.style.left=Math.random()*100+'%';
    drop.style.setProperty('--duration',(1.4+Math.random()*1.4)+'s');
    drop.style.animationDelay=-Math.random()*12+'s';
    drop.style.opacity=.32+Math.random()*.55;
    layer.append(drop);
  }
}
function initRain(){
  airEffects.forEach(initAir);
  for (const event of ['pointerdown','keydown','click']) document.addEventListener(event,enableThunderAudio);
  for (const key of [...rainOptions,...rainSwitches]){
    function updateRain(){
      settings[key]=rainSwitches.includes(key)?$(key).checked:Number($(key).value);
      const preview=rainSwitches.includes(key) && key!=='rainWind' && settings[key] && settings.thunder && settings.rainEnabled;
      renderRain(preview);
    }
    if (rainOptions.includes(key)) $(key).addEventListener('input',updateRain);
    $(key).addEventListener('change',()=>{updateRain();save();});
  }
  $('resetRain').addEventListener('click',()=>{
    for (const key of [...rainOptions,'rainWind','thunder','thunderSound']) settings[key]=defaults[key];
    renderRain();
    save();
  });
  document.addEventListener('visibilitychange',renderRain);
  reducedMotion.addEventListener('change',renderRain);
}
