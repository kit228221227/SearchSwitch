'use strict';
const accountSlot='ss-account-v1';
function accountSession(){
  try{
    const session=JSON.parse(localStorage.getItem(accountSlot)||'null');
    return session?.token && session.key ? session : null;
  }catch{return null;}
}
const accountText=(ru,en)=>translations[ru]?.[locale]??(!locale||locale==='ru'?ru:en);
const notice=text=>$('accountNotice').textContent=text;
const cloudLock=task=>navigator.locks.request('ss-profile',task);
const encodeAccount=new TextEncoder();
let backupTimer, avatarDraft='', registering=false;

async function accountApi(op,body){
  const res=await fetch(lunaConfig.origin+'/account/'+op,{method:'POST',headers:{'Content-Type':'application/json'},
    credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
    signal:AbortSignal.timeout(30000),body:JSON.stringify(body)});
  if(!res.ok)throw Object.assign(Error('account'),{status:res.status});
  return res.json();
}
async function accountSecrets(password,salt){
  const material=await crypto.subtle.importKey('raw',encodeAccount.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encodeAccount.encode('SearchSwitch:'+salt),iterations:600000},material,512);
  const hex=Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('');
  return {proof:hex.slice(0,64),key:hex.slice(64)};
}
async function backupKey(session){
  return crypto.subtle.importKey('raw',Uint8Array.fromHex(session.key),'AES-GCM',false,['encrypt','decrypt']);
}
function accountError(e){
  const text=e.status===409?accountText('Конфликт данных. Проверьте имя, ID, ключ или версию облачной копии.','Conflict. Check the name, ID, licence or cloud version.'):
    e.status===401?accountText('Проверьте логин и пароль или войдите заново.','Check your credentials or sign in again.'):
    e.message==='avatar'?accountText('Выберите фото до 10 МБ. GIF до 750 КБ доступен разработчику.','Choose a photo up to 10 MB. Developer GIF limit is 750 KB.'):
    accountText('Ошибка операции. Проверьте подключение и свободное место.','Operation failed. Check connectivity and storage.');
  notice(text);
  $('accountState').textContent=text;
}
function persistAccount(s){
  if(s)localStorage.setItem(accountSlot,JSON.stringify(s));
  else localStorage.removeItem(accountSlot);
  accountBadge();
}
function accountBadge(){
  const s=accountSession();
  for(const id of ['accountOpen','accountProfile'])$(id).classList.toggle('developer',!!s?.dev);
  $('accountTitle').textContent=s?s.name:accountText('Войти или зарегистрироваться','Sign in or register');
  $('accountState').textContent=!s?'SearchSwitch':s.paused?accountText('Синхронизация приостановлена','Sync paused'):
    s.dirty?accountText('Ожидает сохранения','Backup pending'):t('Аккаунт')+' SearchSwitch';
  renderAvatar($('accountMini'),s?.avatar,s?.frame,s?.name);
}
function scheduleBackup(){
  const s=accountSession();
  if(!s||s.paused)return;
  localStorage.setItem('ss-dirty',s.token.slice(-16));
  clearTimeout(backupTimer);
  backupTimer=setTimeout(()=>cloudLock(async()=>{
    const current=accountSession();
    if(current?.token!==s.token||current.paused||localStorage.getItem('ss-dirty')!==s.token.slice(-16))return;
    await uploadBackup(current);
  }).catch(accountError),1800);
}
async function uploadBackup(s){
  clearTimeout(backupTimer);
  s.dirty=true;
  persistAccount(s);
  localStorage.removeItem('ss-dirty');
  notice('↑ …');
  const text=await generateTransfer(true);
  if(text.length>324500000)throw Error('size');
  const key=await backupKey(s);
  const parts=Math.ceil(text.length/590000);
  const {token}=s;
  const {rev}=await accountApi('start',{token,parts,base:s.base});
  for(let i=0;i<parts;i++){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encodeAccount.encode(rev+':'+i+':'+parts)},key,
      encodeAccount.encode(text.slice(i*590000,(i+1)*590000)));
    const data=await encodeBlob(new Blob([iv,cipher]));
    await accountApi('put',{token,rev,i,data});
    notice('↑ '+(i+1)+' / '+parts);
  }
  await accountApi('finish',{token,rev});
  s.base=rev;s.dirty=false;s.paused=false;
  persistAccount(s);
  notice(accountText('Настройки сохранены ✓','Settings saved ✓'));
}
async function downloadBackup(s,p){
  const key=await backupKey(s),rev=p.revision,parts=p.parts;
  const files=[];
  for(let i=0;i<parts;i++){
    notice('↓ '+(i+1)+' / '+parts);
    const {data}=await accountApi('get',{token:s.token,rev,i});
    const bytes=Uint8Array.fromBase64(data);
    files.push(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),
      additionalData:encodeAccount.encode(rev+':'+i+':'+parts)},key,bytes.slice(12))));
  }
  s.paused=true;persistAccount(s);
  await restoreTransfer(files.join(''),true);
  s.base=rev;s.paused=false;s.dirty=false;
  localStorage.removeItem('ss-dirty');
  persistAccount(s);
  location.reload();
}
function renderAvatar(node,src,frame,name){
  const shine=/^shine#[a-f0-9]{6}$/i.test(frame);
  node.dataset.frame=shine?'shine':frame||'';
  if(shine)frame=frame.slice(5);
  node.style.setProperty('--ring',/^#[a-f0-9]{6}$/i.test(frame)?frame:'transparent');
  const face=el('span','accountFace',name?.[0]?.toUpperCase()||'＋');
  if(src){
    const img=el('img');img.alt='';img.src=src;face.replaceChildren(img);
  }
  node.replaceChildren(face);
}
function frameChoice(){
  return frameValue($('accountFrame').value);
}
function frameValue(mode){
  return mode==='shine'?'shine'+$('frameColor').value:mode==='color'?$('frameColor').value:mode;
}
function previewAvatar(){
  if(typeof syncFrames==="function")syncFrames();
  $('frameColor').hidden=!['color','shine'].includes($('accountFrame').value);
  renderAvatar($('accountAvatar'),avatarDraft,frameChoice(),$('profileName').value);
}
async function selectAvatar(file){
  if(!file)return;
  const gif=file.type==='image/gif';
  if(gif?(!accountSession()?.dev||file.size>750*1024):(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>10485760))throw Error('avatar');
  const img=await createImageBitmap(file);
  try{
    if(gif){
      if(img.width>1024||img.height>1024)throw Error('avatar');
      avatarDraft='data:image/gif;base64,'+await encodeBlob(file);
    }else{
      const size=Math.min(img.width,img.height);
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=320;
      canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,320,320);
      avatarDraft=canvas.toDataURL('image/jpeg',.88);
    }
    previewAvatar();
    notice('');
  }finally{img.close();}
}
function setProfile(s,p){
  Object.assign(s,{name:p.name,avatar:p.avatar,frame:p.frame,dev:p.dev});
  persistAccount(s);
  $('accountProfile').querySelector('[type=submit]').disabled=false;
  $('accountAvatar').disabled=false;
  $('profileName').value=p.name;
  $('profileBio').value=p.bio;
  $('profileId').value=p.public_id;
  $('profileId').readOnly=!p.dev;
  $('profileExtras').hidden=!p.dev;
  $('accountFile').accept='image/jpeg,image/png,image/webp'+(p.dev?',image/gif':'');
  $('accountFrame').value=p.frame.startsWith('#')?'color':p.frame.startsWith('shine#')?'shine':p.frame;
  $('frameColor').value=p.frame.includes('#')?p.frame.slice(-7):'#468aff';
  $('profileRegion').textContent=p.dev?'🇺🇳 World':countryFlag(p.region)+' '+new Intl.DisplayNames([locale||'ru'],{type:'region'}).of(p.region);
  avatarDraft=p.avatar;
  previewAvatar();
  accountView();
}
function accountView(){
  const signed=!!accountSession();
  $('accountLogin').hidden=signed;
  $('accountProfile').hidden=!signed;
  $('accountRegistration').hidden=!registering;
  $('accountInvite').required=registering;
  $('accountPassword').autocomplete=registering?'new-password':'current-password';
  $('accountPageTitle').textContent=signed?t('Аккаунт')+' SearchSwitch':registering?accountText('Регистрация','Register'):accountText('Войти','Sign in');
  $('accountSubmit').textContent=$('accountPageTitle').textContent;
  $('accountMode').textContent=registering?accountText('Войти','Sign in'):accountText('Регистрация','Register');
}
async function openAccount(){
  showSettingsPage($('accountOpen'));
  registering=false;
  accountView();
  $('accountRegion').replaceChildren(...Array.from($('region').options,o=>o.cloneNode(true)));
  $('accountRegion').value=settings.region;
  const s=accountSession();
  if(s){
    $('accountProfile').reset();
    $('accountProfile').querySelector('[type=submit]').disabled=true;
    $('accountAvatar').disabled=true;
    renderAvatar($('accountAvatar'),s.avatar,s.frame,s.name);
    $('profileRegion').textContent='';
    $('profileExtras').hidden=true;
    setProfile(s,await accountApi('me',{token:s.token}));
  }
}
async function authenticate(){
  const name=$('accountName').value.trim(),password=$('accountPassword').value;
  const invite=$('accountInvite').value.trim().toUpperCase(),region=$('accountRegion').value;
  const signup=registering;
  $('accountPassword').value=$('accountInvite').value='';
  const salt=signup?lunaHex(16):(await accountApi('salt',{name})).salt;
  const {key,proof}=await accountSecrets(password,salt);
  const {profile:p,token}=await accountApi(signup?'signup':'login',{name,proof,salt,region,key:signup?invite:undefined});
  const s={key,token,base:p.revision,paused:!!p.revision,dirty:!p.revision};
  setProfile(s,p);
  if(!p.revision)return uploadBackup(s);
  if(confirm(accountText('Заменить местные настройки и файлы копией из аккаунта? При отмене синхронизация будет приостановлена.','Replace local settings and files with the account backup? Cancel pauses sync.')))return downloadBackup(s,p);
  notice(accountText('Синхронизация приостановлена','Sync paused'));
}
async function accountAction(task){
  if($('accountPage').hasAttribute('aria-busy'))return;
  $('accountPage').setAttribute('aria-busy','true');
  notice('');
  try{await cloudLock(task);}catch(e){accountError(e);}
  finally{$('accountPage').removeAttribute('aria-busy');}
}
function initAccount(){
  const click=(id,task)=>$(id).addEventListener('click',()=>accountAction(task));
  click('accountOpen',openAccount);
  $('accountMode').addEventListener('click',()=>{registering=!registering;accountView();});
  $('accountLogin').addEventListener('submit',e=>{e.preventDefault();accountAction(authenticate);});
  $('accountProfile').addEventListener('submit',e=>{
    e.preventDefault();
    accountAction(async()=>{
      const s=accountSession();
      const p=await accountApi('profile',{token:s.token,name:$('profileName').value.trim(),bio:$('profileBio').value,
        public_id:$('profileId').value,avatar:avatarDraft,frame:frameChoice()});
      setProfile(s,p);notice('✓');
    });
  });
  click('accountOut',async()=>{
    const s=accountSession();
    try{await accountApi('logout',{token:s.token});}
    finally{persistAccount(null);localStorage.removeItem('ss-dirty');accountView();$('accountProfile').reset();}
  });
  for(const id of ['accountUpload','accountDownload'])click(id,async()=>{
    const s=accountSession(),p=await accountApi('me',{token:s.token});
    if(id==='accountUpload'){
      if(!confirm(accountText('Заменить облачную копию местными настройками?','Replace the cloud backup with local settings?')))return;
      s.base=p.revision;
      await uploadBackup(s);
    }else if(p.revision&&confirm(accountText('Заменить местные настройки и файлы?','Replace local settings and files?')))await downloadBackup(s,p);
  });
  $('accountAvatar').onclick=()=>$('accountFile').click();
  $('accountAvatar').ondragover=e=>e.preventDefault();
  $('accountAvatar').ondrop=e=>{e.preventDefault();e.stopPropagation();selectAvatar(e.dataTransfer.files[0]).catch(accountError);};
  $('accountFile').onchange=e=>{selectAvatar(e.target.files[0]).catch(accountError);e.target.value='';};
  $('accountFrame').onchange=$('frameColor').oninput=previewAvatar;
  $('settingsBack').addEventListener('click',()=>{$('accountPassword').value=$('accountInvite').value='';});
  $('settings').addEventListener('close',()=>{$('accountPassword').value=$('accountInvite').value='';});
  window.addEventListener('storage',e=>{
    if(e.key===accountSlot){
      accountBadge();
      if(activePage?.page===$('accountPage') && JSON.parse(e.oldValue||'null')?.token!==accountSession()?.token)showSettingsIndex();
    }
  });
  accountBadge();
  const s=accountSession();
  if(s&&!s.paused&&(s.dirty||localStorage.getItem('ss-dirty')))scheduleBackup();
}
if(document.createTreeWalker)initAccount();
