'use strict';

let sleepDraft=null,selectedSleep=null,sleepDrag=null;
const sleepItems=()=>[$('sleepTime'),...$('sleepWidgets').children].filter(node=>!node.hidden);
const clampRatio=n=>Math.max(0,Math.min(1,n));
function sleepBounds(node){
  const margin=8, rect=node.getBoundingClientRect();
  const top=sleepDraft?$('sleepTools').offsetHeight+16:margin;
  return {left:margin,top,width:Math.max(0,innerWidth-rect.width-2*margin),height:Math.max(0,innerHeight-rect.height-top-margin)};
}
function layoutSleep(){
  const nodes=sleepItems(),layout=sleepDraft||settings.sleepLayout;
  for(const [i,node] of nodes.entries()){
    const point=layout[node.id]||{x:.5,y:nodes.length===1?.5:(i+.5)/nodes.length,scale:1};
    if(sleepDraft)sleepDraft[node.id]=point;
    node.style.setProperty('--sleep-scale',String(point.scale));
    const bounds=sleepBounds(node);
    node.style.setProperty('--sleep-x',Math.round(bounds.left+point.x*bounds.width)+'px');
    node.style.setProperty('--sleep-y',Math.round(bounds.top+point.y*bounds.height)+'px');
    node.classList.toggle('sleepSelected',node===selectedSleep);
  }
}
function selectSleep(node){
  selectedSleep=node;
  $('sleepScale').disabled=!node;
  $('sleepScale').setAttribute('aria-label',node?t(({sleepTime:'Часы',weatherWidget:'Погода',calendarWidget:'Календарь'})[node.id]):t('Виджеты'));
  $('sleepSelection').value=node?.id||'';
  $('sleepScale').value=node?Math.round(sleepDraft[node.id].scale*100):100;
  $('sleepScaleOut').value=$('sleepScale').value+'%';
  layoutSleep();
}
function editSleep(){
  sleepDraft=structuredClone(settings.sleepLayout);
  $('sleepTools').hidden=false;
  startSleep();
  for(const node of sleepItems()){
    const bounds=sleepBounds(node);
    const pos=sleepDraft[node.id];
    pos.y=clampRatio((8+pos.y*(innerHeight-16-node.getBoundingClientRect().height)-bounds.top)/Math.max(1,bounds.height));
  }
  const names={sleepTime:'Часы',weatherWidget:'Погода',calendarWidget:'Календарь'};
  const selector=$('sleepSelection');
  selector.replaceChildren();
  for(const node of sleepItems()){
    const opt=el('option','',t(names[node.id]));
    opt.value=node.id;
    selector.append(opt);
  }
  selector.disabled=!sleepItems().length;
  if(selector.disabled)selector.append(el('option','',t('Нет данных')));
  selector.onchange=()=>selectSleep($(selector.value));
  selectSleep(sleepItems()[0]);
  $('sleepDone').focus();
}
function finishSleep(commit){
  if(commit){
    // Preserve the on-screen position when the editor toolbar disappears.
    for(const node of sleepItems()){
      const rect=node.getBoundingClientRect();
      sleepDraft[node.id].y=clampRatio((rect.top-8)/Math.max(1,innerHeight-16-rect.height));
    }
    settings.sleepLayout=sleepDraft;
    save();
  }
  sleepDraft=null;
  sleepDrag=selectedSleep=null;
  $('sleepTools').hidden=true;
  wakeSleep();
  $('sleepEdit').focus();
}
function initSleepEditor(){
  $('sleepEdit').onclick=editSleep;
  $('sleepDone').onclick=()=>finishSleep(true);
  $('sleepReset').onclick=()=>{sleepDraft={};layoutSleep();selectSleep(sleepItems()[0]);};
  $('sleepScale').oninput=()=>{
    if(!selectedSleep)return;
    sleepDraft[selectedSleep.id].scale=Number($('sleepScale').value)/100;
    $('sleepScaleOut').value=$('sleepScale').value+'%';
    layoutSleep();
  };
  const panel=$('sleepScreen');
  panel.addEventListener('pointerdown',e=>{
    if(!sleepDraft||e.button!==0)return;
    const node=sleepItems().find(n=>n.contains(e.target));
    if(!node)return;
    e.preventDefault();
    selectSleep(node);
    const rect=node.getBoundingClientRect();
    sleepDrag={pointer:e.pointerId,x:e.clientX-rect.left,y:e.clientY-rect.top};
    panel.setPointerCapture(e.pointerId);
  });
  panel.addEventListener('pointermove',e=>{
    if(!sleepDraft||sleepDrag?.pointer!==e.pointerId)return;
    const b=sleepBounds(selectedSleep),point=sleepDraft[selectedSleep.id];
    point.x=clampRatio((e.clientX-b.left-sleepDrag.x)/Math.max(1,b.width));
    point.y=clampRatio((e.clientY-b.top-sleepDrag.y)/Math.max(1,b.height));
    layoutSleep();
  });
  panel.addEventListener('lostpointercapture',()=>sleepDrag=null);
  window.addEventListener('resize',()=>{if(panel.open)layoutSleep();});
}
function addTicks(){
  for(const slider of document.querySelectorAll('input[type=range]')){
    const min=Number(slider.min),max=Number(slider.max);
    const step=[5,10,15,20,25,30,50,60,100,150,200].find(n=>Math.floor(max/n)-Math.ceil(min/n)+1<=8);
    const list=el('datalist');
    list.id=slider.id+'Marks';
    for(let v=Math.ceil(min/step)*step;v<=max;v+=step){
      const option=el('option');
      option.value=String(v);
      list.append(option);
    }
    slider.setAttribute('list',list.id);
    document.body.append(list);
  }
}
