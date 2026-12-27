'use strict';

// This vault is independent of settings, exports and the preference reset.
const lunaStore='lunaReceiptsV2';
let lunaVault={records:[]},lunaUnlocked=new Set();
const lunaHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const recoveryPattern=/^LUNA-[A-F0-9]{48}$/;

async function verifiedEdition(record,device){
  if(!record || typeof record.payload!=='string' || record.payload.length>512 ||
     !/^[0-9a-f]{128}$/.test(record.signature) || !/^[0-9a-f]{64}$/.test(device))return null;
  try{
    const key=await crypto.subtle.importKey('jwk',lunaConfig.key,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const bytes=Uint8Array.from(record.signature.match(/../g),v=>parseInt(v,16));
    if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes,new TextEncoder().encode(record.payload)))return null;
    const data=JSON.parse(record.payload);
    if(data.product==='SearchSwitch-Luna-2' && data.device===device &&
       Number.isInteger(data.edition) && data.edition>=0 && data.edition<=10)return data.edition;
  }catch{ /* Ignore damaged or incompatible receipts. */ }
  return null;
}
async function loadLuna(){
  const raw=storage?(await storage.get(lunaStore))[lunaStore]:JSON.parse(localStorage.getItem(lunaStore)||'null');
  const vault={device:raw?.device,records:[]};
  vault.pending=Array.isArray(raw?.pending)?raw.pending.filter(p=>p && recoveryPattern.test(p.recovery) &&
    /^[a-f0-9]{64}$/.test(p.hash)):[];
  const editions=new Set();
  for(const record of Array.isArray(raw?.records)?raw.records.slice(0,11):[]){
    const edition=await verifiedEdition(record,vault.device);
    if(edition===null || editions.has(edition))continue;
    editions.add(edition);
    vault.records.push({...record,edition});
  }
  const changed=JSON.stringify([...editions])!==JSON.stringify([...lunaUnlocked]);
  lunaVault=vault;
  lunaUnlocked=editions;
  return changed;
}
async function storeLuna(vault){
  if(storage) await storage.set({[lunaStore]:vault});
  else localStorage.setItem(lunaStore,JSON.stringify(vault));
  await loadLuna();
}
function showLunaKeys(){
  const list=$('lunaKeys');
  list.replaceChildren();
  for(const record of lunaVault.records){
    if(!recoveryPattern.test(record.recovery))continue;
    const label=el('label','',record.edition+'/10');
    const input=el('input');
    input.readOnly=true;
    input.value=record.recovery;
    input.addEventListener('focus',()=>input.select());
    label.append(input);
    list.append(label);
  }
  if(lunaVault.pending?.length)list.append(el('small','',t('Повторите ввод кода после сбоя связи.')));
  $('lunaBackup').hidden=!list.childElementCount;
}
async function lunaRequest(path,data){
  if(!lunaConfig.origin)throw Error('offline');
  const res=await fetch(lunaConfig.origin+'/v2/'+path,{method:'POST',headers:{'Content-Type':'application/json'},
    credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
    signal:AbortSignal.timeout(12000),body:JSON.stringify(data)});
  if(res.status===409)return null;
  if(!res.ok)throw Error('offline');
  return res.json();
}
async function recoveryHash(value){
  return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))).toHex();
}
async function redeemLuna(value,hash,fromCloud=false){
  const code=value.trim().toUpperCase(),restore=recoveryPattern.test(code);
  if(!restore && !/^[A-F0-9]{4}(?:-[A-F0-9]{4}){4,7}$/.test(code))return 'Неверный промокод';
  return navigator.locks.request('searchswitch-promo',async()=>{
    await loadLuna();
    if(lunaVault.records.some(record=>record.recovery===code || record.hash===hash))return 'Обои уже получены';
    const vault=structuredClone(lunaVault);
    if(!/^[a-f0-9]{64}$/.test(vault.device))vault.device=lunaHex(32);
    const device=vault.device;
    const retry=!restore && vault.pending.find(p=>p.hash===hash);
    const recovery=restore?code:retry?retry.recovery:'LUNA-'+lunaHex(24).toUpperCase();
    if(!restore && !retry){
      vault.pending.push({hash,recovery});
      await storeLuna(vault);
    }
    let result;
    try{
      if(restore || retry)result=await lunaRequest('restore',{recovery,device});
      if(!result && !restore)result=await lunaRequest('activate',{code,recovery,device});
    }catch{return 'Сервис недоступен. Повторите ввод кода.';}
    vault.pending=vault.pending.filter(p=>p.recovery!==recovery);
    if(!result){
      await storeLuna(vault);
      return 'Код неверен, заблокирован или уже использован.';
    }
    const edition=await verifiedEdition(result,device);
    if(edition===null)return 'Ошибка проверки лицензии';
    vault.records=vault.records.filter(item=>item.edition!==edition);
    vault.records.push({payload:result.payload,signature:result.signature,edition,recovery,hash});
    await storeLuna(vault);
    if(!fromCloud)scheduleBackup();
    showLunaKeys();
    $('lunaBackup').open=true;
    renderWallpaperGrid();
    return '✓ '+moonEditions.find(w=>w.moon===edition).name+' · '+edition+'/10';
  });
}
