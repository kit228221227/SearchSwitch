'use strict';

let previewURL = '', photoGeneration = 0;
function resetPhoto() {
  photoGeneration++;
  $('photoPreview').hidden = true;
  $('photoPreview').removeAttribute('src');
  $('photoData').value = '';
  $('photoError').textContent = '';
  $('sendPhoto').disabled = true;
  if (previewURL) URL.revokeObjectURL(previewURL);
  previewURL = '';
}

$('photo').addEventListener('click',()=>{
  closeMenu();
  resetPhoto();
  $('photoFile').value='';
  $('pickPhoto').disabled=$('photoFile').disabled=privateSearch;
  if (privateSearch) $('photoError').textContent=t('Поиск по фото недоступен в инкогнито.');
  $('photoDialog').showModal();
});
$('photoDialog').addEventListener('close',()=>{
  resetPhoto();
  $('photoFile').value='';
});
$('photoFile').addEventListener('change',async event=>{
  const file=event.target.files[0];
  resetPhoto();
  const id=photoGeneration;
  if(!file || privateSearch)return;
  try {
    if(!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size>10485760)throw Error();
    // Decode and flatten locally. Never submit the original filename or EXIF data.
    const jpeg=await compressImageFile(file);
    if(id!==photoGeneration)return;
    const bytes=Uint8Array.from(atob(jpeg.split(',')[1]),c=>c.charCodeAt(0));
    const data=new DataTransfer();
    data.items.add(new File([bytes],'photo.jpg',{type:'image/jpeg'}));
    $('photoData').files=data.files;
    previewURL=URL.createObjectURL(data.files[0]);
    $('photoPreview').src=previewURL;
    $('photoPreview').hidden=false;
    $('sendPhoto').disabled=false;
  } catch {
    if(id===photoGeneration)$('photoError').textContent=t('Не удалось обработать файл. Попробуй другое изображение.');
  }
});
$('lensForm').addEventListener('submit',event=>{
  if(privateSearch || !$('photoDialog').open || !$('photoData').files.length)event.preventDefault();
});
