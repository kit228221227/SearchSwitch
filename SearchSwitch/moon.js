'use strict';


const moonEditions=[
  ['Umbra','#b52d4a'],['Selene','#548eca'],['Amber Sea','#dd8c45'],['Aurora','#36b59f'],
  ['Iris','#9266df'],['Rose Dust','#df7f98'],['Permafrost','#71cedf'],['Verdant','#73a869'],
  ['Cobalt','#3e57db'],['Vermilion','#d04b31'],['Platinum','#afb8cf']
].map(([name,tint],moon)=>({id:'luna'+moon,moon,tint,name:'Luna · '+name,file:'wallpapers/lunar.jpg'}));

// Low-precision lunar series. Angles in radians except the input coefficients.
function moonSky(time,city){
  const rad=Math.PI/180,d=time/86400000-10957.5;
  const sin=a=>Math.sin(a*rad);
  const mean=218.316+13.176396*d, anomaly=134.963+13.064993*d;
  const sunMean=357.529+.98560028*d,elong=297.85+12.190749*d,f=93.272+13.22935*d;
  const sun=(280.46+.98564736*d+1.915*sin(sunMean)+.02*sin(2*sunMean))*rad;
  const lon=(mean+6.289*sin(anomaly)+1.274*sin(2*elong-anomaly)+.658*sin(2*elong)
    +.214*sin(2*anomaly)-.186*sin(sunMean)-.114*sin(2*f))*rad;
  const lat=(5.128*sin(f)+.28*sin(anomaly+f)+.277*sin(anomaly-f)+.173*sin(2*elong-f))*rad;
  const tilt=23.439*rad;
  const dec=Math.asin(Math.sin(lat)*Math.cos(tilt)+Math.cos(lat)*Math.sin(tilt)*Math.sin(lon));
  const ra=Math.atan2(Math.sin(lon)*Math.cos(tilt)-Math.tan(lat)*Math.sin(tilt),Math.cos(lon));
  const phase=lon-sun;
  const lit=(1-Math.cos(phase)*Math.cos(lat))/2;
  if(!city?.city) return {lit,phase,angle:ra,alt:dec,rotation:0};
  const phi=city.latitude*rad,H=(280.46061837+360.98564736629*d+city.longitude)*rad-ra;
  const alt=Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(H));
  const angle=Math.atan2(-Math.sin(H),Math.tan(dec)*Math.cos(phi)-Math.sin(phi)*Math.cos(H));
  const rotation=Math.atan2(Math.sin(H),Math.tan(phi)*Math.cos(dec)-Math.sin(dec)*Math.cos(H));
  return {lit,phase,angle,alt,rotation};
}
let moonTexture,moonPixels;
function paintMoon(canvas,edition){
  if(!moonTexture){
    moonTexture=new Image();
    moonTexture.onload=()=>paintLandscape();
    moonTexture.src='wallpapers/lunar.png';
  }
  const ratio=Math.min(devicePixelRatio,2,3500/innerWidth);
  const w=canvas.width=Math.round(innerWidth*ratio),h=canvas.height=Math.round(innerHeight*ratio);
  const ctx=canvas.getContext('2d'),sky=moonSky(Date.now(),forecastLocation());
  const r=Math.min(w,h)*(.156+.018*(edition.moon%4));
  const x=w*(.5+.32*Math.sin(sky.angle)),y=h*(.45-.24*Math.sin(sky.alt));
  const hue=edition.tint;
  let seed=8731+edition.moon*83;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#030614';ctx.fillRect(0,0,w,h);
  function glow(cx,cy,size,tint){
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,size);
    g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(cx-size,cy-size,2*size,2*size);
  }
  glow(x,y,r*3.2,hue+'44');
  const slope=(edition.moon%2?1:-1)*(.35+random()*.42);
  for(let i=0;i<3300;i++){
    const u=random(),v=(u-.5)*slope+.5+(random()+random()+random()-1.5)*.24;
    if(i<220) glow(u*w,v*h,h*(.04+random()*.19),i%3?hue+'0b':'#8cace00d');
    else {
      ctx.fillStyle='rgba(219,228,255,'+random()*.34+')';
      ctx.fillRect(u*w,v*h,ratio*.65,ratio*.65);
    }
  }
  for(let i=0;i<w*h/650;i++){
    const a=random()*w,b=random()*h,s=random()**9*1.65+.35;
    if(s>1.92) glow(a,b,s*6,'#bddfff75');
    ctx.fillStyle='rgba(245,248,255,'+(.18+random()*.8)+')';
    ctx.fillRect(a,b,s,s);
  }
  if(!moonTexture.naturalWidth) return;
  if(!moonPixels){
    const tex=document.createElement('canvas');
    tex.width=moonTexture.naturalWidth;tex.height=moonTexture.naturalHeight;
    const c=tex.getContext('2d');c.drawImage(moonTexture,0,0);
    moonPixels=c.getImageData(0,0,tex.width,tex.height);
  }
  const size=Math.ceil(2*r),disk=document.createElement('canvas');
  disk.width=disk.height=size;
  const surface=disk.getContext('2d'),frame=surface.createImageData(size,size);
  const {width:tw,height:th,data}=moonPixels;
  const sx=Math.sin(sky.phase),sz=2*sky.lit-1;
  const tint=hue.match(/\w\w/g).map(hex=>parseInt(hex,16)/255);
  for(let j=0;j<size;j++){
    const v=(j+.5)/r-1,row=Math.floor(th*(.5+Math.asin(Math.min(1,v))/Math.PI));
    for(let i=0;i<size;i++){
      const u=(i+.5)/r-1,z2=1-u*u-v*v;
      if(z2<=0) continue;
      const z=Math.sqrt(z2),col=Math.floor(tw*(.5+Math.atan2(u,z)/(2*Math.PI)));
      const p=4*(row*tw+col),k=4*(j*size+i);
      const detail=(data[p-4]-data[p+4])*.002;
      const sunlight=Math.pow(Math.max(0,u*sx+z*sz+detail*sx),.43);
      for(let b=0;b<3;b++){
        const albedo=Math.max(0,(data[p+b]-106)*1.32+123);
        frame.data[k+b]=albedo*(.078+sunlight*(.91+.28*tint[b]))+tint[b]*(14+28*(1-z)**4);
      }
      frame.data[k+3]=255*Math.min(1,z2*r);
    }
  }
  surface.putImageData(frame,0,0);
  ctx.translate(x,y);ctx.rotate(sky.rotation);
  ctx.shadowColor=hue+'88';ctx.shadowBlur=r*.2;
  ctx.drawImage(disk,-r,-r);
}
