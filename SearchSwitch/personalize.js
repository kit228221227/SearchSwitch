'use strict';

function chooseQuoteColor(color) {
  settings.quoteColor=color;
  $('quoteColor').value=color || '#808080';
  updateQuoteContrast();
  save();
}
$('quoteColor').addEventListener('change',event=>chooseQuoteColor(event.target.value));
$('resetQuoteColor').addEventListener('click',()=>chooseQuoteColor(''));

const swatches = ['#287ee6','#6756ea','#af45cb','#eb416f','#e94638','#ec820b','#17985e','#008b9b'];
function chooseAccent(color) {
  settings.accentColor = color;
  $('accentColor').value = color || swatches[0];
  applyAccent(color);
  save();
}
for (const color of swatches) {
  const button = el('button','swatch');
  button.type='button';
  button.style.backgroundColor=color;
  button.setAttribute('aria-label',color);
  button.addEventListener('click',()=>chooseAccent(color));
  $('swatches').append(button);
}
$('accentColor').addEventListener('input',event=>applyAccent(event.target.value));
$('accentColor').addEventListener('change',event=>chooseAccent(event.target.value));
$('resetAccent').addEventListener('click',()=>chooseAccent(''));

function acceptFile(input,file) {
  if (!file || input.disabled) return;
  const transfer=new DataTransfer();
  transfer.items.add(file);
  input.files=transfer.files;
  input.dispatchEvent(new Event('change',{bubbles:true}));
}

function bindDrop(zone, input, search=false) {
  zone.addEventListener('dragover',event=>{
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect='copy';
    zone.classList.add('receiving');
  });
  zone.addEventListener('dragleave',event=>{
    if (!zone.contains(event.relatedTarget)) zone.classList.remove('receiving');
  });
  function receive(event,files) {
    if (!files?.length) return;
    event.preventDefault();
    zone.classList.remove('receiving');
    if (search && !$('photoDialog').open) $('photo').click();
    acceptFile(input,files[0]);
  }
  zone.addEventListener('drop',event=>receive(event,event.dataTransfer.files));
  zone.addEventListener('paste',event=>receive(event,event.clipboardData.files));
}

for (const [button,input] of [
  ['pickFolderIcon','folderFile'],['pickPhoto','photoFile'],['pickTabIcon','tabIconFile'],['uploadWallpaperButton','wallpaperFile'],
  ['pickMusic','musicFile'],['chooseCustomIcon','customIconFile'],['chooseShortcutIcon','shortcutIconFile']
]) {
  const zone=$(button);
  zone.classList.add('dropzone');
  zone.append(el('small','drop-caption',t('Перетащите файл или вставьте его')));
  bindDrop(zone,$(input));
}
$('pickPhoto').addEventListener('click',()=>$('photoFile').click());
bindDrop($('searchForm'),$('photoFile'),true);
document.addEventListener('drop',event=>{
  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
  document.querySelectorAll('.receiving').forEach(node=>node.classList.remove('receiving'));
});
document.addEventListener('dragover',event=>{
  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});

// Land flakes in a fixed number of bins. Old piles shrink without retaining any particles.
const banks = Array.from({length:48},(_,index)=>{
  const mound = el('i');
  mound.style.left = (index/47*100)+'%';
  $('snowBank').append(mound);
  return {mound,height:0};
});
function shapeBank(bin) {
  bin.mound.style.transform = 'translateY('+ (100-bin.height) +'%)';
}
$('snowAccumulation').addEventListener('change',event=>{
  settings.snowAccumulation=event.target.checked;
  renderSnowControls();
  save();
});
$('snow').addEventListener('animationiteration',event=>{
  if (!settings.snowAccumulation || !settings.snowEnabled || document.hidden || !settings.animations || reducedMotion.matches) return;
  const x = parseFloat(event.target.style.left) + (settings.blizzard ? parseFloat(getComputedStyle(event.target).marginLeft)/innerWidth*100-100 : 0);
  if (x<0 || x>100) return;
  const at=Math.round(x*47/100);
  for(let i=Math.max(0,at-2);i<=Math.min(47,at+2);i++){
    const bin=banks[i];
    bin.height=Math.min(96,bin.height+(3-Math.abs(i-at))*settings.snowSize*.023);
    shapeBank(bin);
  }
});
setInterval(()=>{
  if ($('snowBank').hidden || document.hidden) return;
  for(const bin of banks) {
    if (!bin.height) continue;
    bin.height=Math.max(0,bin.height*.94-0.45);
    shapeBank(bin);
  }
},2000);
