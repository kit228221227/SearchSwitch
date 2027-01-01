// Run from the repository root with node tests/regression.cjs.
process.chdir(require('node:path').join(__dirname,'..','SearchSwitch'));
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function run() {
  const html = fs.readFileSync('newtab.html','utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length);
  const manifest = JSON.parse(fs.readFileSync('manifest.json','utf8'));
  assert.ok(html.includes('SearchSwitch '+manifest.version_name+'</button>'));
  assert.ok(html.includes('id="accentColor" type="color"'));
  assert.deepEqual(manifest.permissions,['storage','search','favicon']);
  assert.deepEqual(manifest.optional_host_permissions,['https://*/*']);
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
  const sources = scripts.map(path=>fs.readFileSync(path,'utf8'));
  for (const path of [...Object.values(manifest.icons),manifest.chrome_url_overrides.newtab,
    ...[...sources.join('').matchAll(/(?:logos|wallpapers)\/(?:services\/)?[\w.-]+/g)].map(m=>m[0])]) assert.ok(fs.existsSync(path),path);
  const element = () => ({
    value:'',hidden:true, style:{setProperty(){},removeProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){}},
    querySelectorAll:()=>[],setAttribute(){},append(){},replaceWith(){},replaceChildren(){},focus(){},
    addEventListener(type,fn){this[type]=fn;}
  });
  const nodes = Object.fromEntries(ids.map(id=>[id,element()]));
  const record = {settings:{searchSettingsVersion:2,hiddenEngines:[],lastEngine:'bing',
    customWallpaper:'data:image/jpeg;base64,AAAA',wallpaper:'custom'}};
  const calls = [], writes = [];
  let allowed = false;
  const chrome = {
    extension:{isAllowedIncognitoAccess:cb=>cb(allowed)},
    search:{query:args=>calls.push(args)},
    windows:{create:async()=>({incognito:true,tabs:[{id:7,incognito:true}]})},
    storage:{local:{get:async()=>structuredClone(record),set:async patch=>{
      writes.push(patch);Object.assign(record,structuredClone(patch));
    }},onChanged:{addListener(){}}}
  };
  let session;
  class SpeechRecognition {
    start(){session=this;this.onstart();}
    stop(){this.onend();}
    abort(){}
  }
  nodes.voiceDialog.showModal = () => {nodes.voiceDialog.open=true;};
  nodes.voiceDialog.close = () => {nodes.voiceDialog.open=false;};
  const ctx = vm.createContext({setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},CSS:{supports:()=>false},SpeechRecognition,chrome,URL,structuredClone,matchMedia:element,
    navigator:{language:'ru',locks:{request:(key,fn)=>fn()}},
    location:{assign:url=>calls.push(url)},window:element(),console:{error(){}},
    TextEncoder,TextDecoder,innerWidth:1440,innerHeight:900,
    document:{...element(),hidden:false,documentElement:element(),createElement:element,
      querySelectorAll:()=>[],getElementById:id=>nodes[id]}});
  const evaluate = code=>vm.runInContext(code,ctx);
  sources.forEach(evaluate);
  await evaluate('pending');
  assert.ok(evaluate("ready && active === 'browser' && !settings.hiddenEngines.includes('claude')"));
  assert.ok(evaluate("sanitize({custom:null}).custom.length === 0"));
  assert.ok(evaluate("sanitize({hiddenEngines:[]}).hiddenEngines.includes('claude')"));
  for (const raw of ['https://%s.example.org/','https://user:pw@example.org/%s','http://example.org/%s','https://example.org/#%s']) {
    assert.equal(evaluate('validTemplate('+JSON.stringify(raw)+')'), false);
  }
  assert.equal(evaluate("sanitize({favicon:'https://example.org'}).favicon"),'brand');
  assert.equal(evaluate("sanitize({captionMode:'invalid'}).captionMode"),'default');
  assert.equal(evaluate("sanitize({snowEnabled:false}).snowEnabled"),false);
  assert.equal(evaluate("messages.length"),23);
  assert.ok(evaluate("settings.hiddenEngines.includes('kinopoisk')"));
  assert.ok(evaluate("!sanitize({searchSettingsVersion:3,hiddenEngines:[]}).hiddenEngines.includes('kinopoisk')"));
  assert.equal(evaluate("sanitize({uploadedIcon:'https://example.org',favicon:'uploaded'}).favicon"),'brand');
  assert.equal(evaluate("sanitize({providerOrder:['bing','bing','browser','invalid']}).providerOrder.join()"),'bing');
  assert.ok(evaluate("musicServices.every(id=>sanitize({searchSettingsVersion:3,hiddenEngines:[]}).hiddenEngines.includes(id))"));
  assert.ok(evaluate("!sanitize({searchSettingsVersion:4,hiddenEngines:[]}).hiddenEngines.includes('spotify')"));
  assert.equal(evaluate("scheduledTheme('07:00','07:00','18:00')"),'light');
  assert.equal(evaluate("scheduledTheme('18:00','07:00','18:00')"),'dark');
  assert.equal(evaluate("scheduledTheme('23:30','21:00','05:00')"),'light');
  assert.equal(evaluate("sanitize({bookmarkColor:'invalid'}).bookmarkColor"),'');
  assert.equal(evaluate("sanitize({bookmarkColor:'#103254'}).bookmarkColor"),'#103254');
  assert.equal(evaluate("sanitize({volume:999}).volume"),25);
  assert.equal(evaluate("sanitize({accentColor:'red'}).accentColor"),'');
  assert.equal(evaluate("sanitize({accentColor:'#31a645'}).accentColor"),'#31a645');
  assert.ok(evaluate("settings.visualizer && settings.snowAccumulation"));
  assert.ok(evaluate("!sanitize({visualizer:false}).visualizer && !sanitize({snowAccumulation:false}).snowAccumulation"));
  assert.ok(evaluate("settings.showShortcutAdd && !sanitize({showShortcutAdd:false}).showShortcutAdd"));
  assert.equal(evaluate("shortcutIcon({url:'https://youtube.com/watch?v=1'})"),'logos/youtube.svg');
  assert.equal(evaluate("shortcutIcon({url:'https://youtube.com',icon:'data:image/png;base64,AAAA'})"),'data:image/png;base64,AAAA');
  chrome.runtime={getURL:path=>'chrome-extension://test'+path};
  const favicon=new URL(evaluate("shortcutIcon({url:'https://youtube.com.example.org/user?token=test'})"));
  assert.equal(favicon.searchParams.get('pageUrl'),'https://youtube.com.example.org/');
  assert.equal(favicon.pathname,'/_favicon/');
  assert.equal(evaluate("shortcutIcon({url:'https://user@example.com/'})"),'');
  delete chrome.runtime;
  assert.equal(evaluate("initialRegion('en-US')"),'US');
  assert.equal(evaluate("initialRegion('fr-CA')"),'CA');
  assert.equal(evaluate("initialRegion('uk-UA')"),'UA');
  assert.equal(evaluate("initialRegion('xx')"),'RU');
  assert.equal(evaluate("regionLocales.size"),193);
  assert.ok(evaluate("cisCodes.every(code=>translations['Настройки'][code] && translations['Настройки'][code]!==translations['Настройки'].en)"));
  assert.ok(evaluate("sanitize({sleepLayout:{sleepTime:{x:2,y:.2,scale:1}}}).sleepLayout.sleepTime===undefined"));
  assert.ok(evaluate("sanitize({adaptiveWidgets:false}).adaptiveWidgets===false"));
  assert.ok(evaluate("excludedPrism.has('RU') && excludedPrism.has('IR') && !excludedPrism.has('CA')"));
  assert.ok(evaluate("sanitize({clockScale:1000,aodDelay:1}).aodDelay===120 && sanitize({fontData:'invalid!'}).fontData===''"));
  assert.ok(evaluate("sanitize({region:'XX',timeZone:'wrong',forecastDays:10,temperature:'K'}).forecastDays===3"));
  assert.ok(evaluate("sanitize({timeZone:'wrong'}).timeZone==='' && sanitize({temperature:'K'}).temperature===''"));
  assert.ok(evaluate("!settings.weatherEnabled && settings.clockEnabled"));
  const grants=[];
  chrome.permissions={request:async scope=>{grants.push(scope.origins[0]);return true;},remove:async scope=>grants.push('removed '+scope.origins[0])};
  ctx.AbortSignal=AbortSignal;
  ctx.fetch=async (url,options)=>{grants.push(url,options.credentials,options.redirect);return {ok:false}};
  await evaluate("downloadSiteIcon('https://news.example.org/path?private=123#fragment')");
  assert.deepEqual(grants,['https://news.example.org/*','https://news.example.org/favicon.ico','omit','error','removed https://news.example.org/*']);
  chrome.permissions.request=async()=>false;
  await evaluate("downloadSiteIcon('https://example.org')");
  assert.equal(grants.length,5);
  delete chrome.permissions;
  assert.ok(evaluate("Object.values(suites).every(catalog=>Object.values(catalog).every(entry=>validHttps('https://'+entry[1])))"));
  assert.ok(evaluate("zones.every(id=>id==='UTC'||/^[A-Z]{2}$/.test(zoneCountries[id]))"));
  assert.ok(evaluate("sanitize({suite:'__proto__',googleOrder:['bad','docs','docs']}).googleOrder.join() === ['docs',...Object.keys(suites.google).filter(id=>id!=='docs')].join()"));
  assert.ok(evaluate("sanitize({weatherPosition:{x:1.5,y:0},clockPosition:{x:0,y:1}}).weatherPosition===null"));
  assert.ok(evaluate("sanitize({suite:'bad'}).suite==='google' && sanitize({weatherSide:'bad'}).weatherSide==='center'"));
  assert.equal(fs.readFileSync('icons/TwemojiCountryFlags.woff2').subarray(0,4).toString(),'wOF2');
  assert.ok(evaluate("settings.autoAddress && !settings.weatherLocation"));
  assert.ok(evaluate("sanitize({weatherLocation:{city:'Invalid',latitude:300,longitude:10}}).weatherLocation===null"));
  assert.ok(evaluate("Object.values(suites).flatMap(Object.values).every(entry=>entry[2].startsWith('logos/'))"));
  assert.ok(evaluate("sanitize({suite:'mixed',mixedOrder:['apple-music','apple-music','unknown']}).mixedOrder.length===Object.keys(suites.mixed).length"));
  assert.ok(evaluate("sanitize({extraServices:[{id:'user-12345678-1234-1234-1234-123456789012',name:'test',url:'javascript:alert(1)'}]}).extraServices.length===0"));
  assert.ok(evaluate("!sanitize({shortcuts:[{name:'test',url:'https://example.org/',folder:'missing',gifId:'bad'}]}).shortcuts[0].folder"));
  assert.ok(evaluate("same(sanitize(defaults),sanitize(sanitize(defaults)))"));
  ctx.q = 'тест +&#% 😃';
  assert.ok(evaluate("sanitize({searchSettingsVersion:5,hiddenEngines:[]}).hiddenEngines.includes('vkmusic')"));
  assert.ok(evaluate("!sanitize({searchSettingsVersion:6,hiddenEngines:[]}).hiddenEngines.includes('vkmusic')"));
  assert.ok(evaluate("Object.keys(regionalHolidays).length>=20 && Object.keys(regionalHolidays).every(region=>regionalHolidays[region]?.length>=2)"));
  assert.ok(evaluate("validEventDate('2028-02-29') && !validEventDate('2027-02-29')"));
  assert.ok(evaluate("sanitize({calendarEvents:[null,{date:'2027-02-29',title:'bad'}]}).calendarEvents.length===0"));
  assert.ok(evaluate("builtin.every(e=>imageLogoPaths[e.id] || vectorLogos[e.id])"));
  assert.ok(evaluate("moonEditions.length===11 && typeof moonKeys==='undefined'"));
  assert.ok(evaluate("moonSky(Date.UTC(2024,3,8,18),null).lit<.01 && moonSky(Date.UTC(2024,2,25,7),null).lit>.99"));
  assert.equal(evaluate('new Set(builtin.map(e=>e.id)).size'),24);
  for(const id of ['gigachat','dns']){
    assert.ok(evaluate("sanitize({searchSettingsVersion:7,hiddenEngines:[]}).hiddenEngines.includes('"+id+"')"));
    assert.ok(!evaluate("sanitize({searchSettingsVersion:8,hiddenEngines:[]}).hiddenEngines.includes('"+id+"')"));
  }
  assert.equal(evaluate("searchUrl(builtin.find(e=>e.id==='gigachat'),'private')"),'https://giga.chat/');
  assert.equal(evaluate("sanitize({leafCount:900,gustSpeed:-100}).leafCount"),36);
  assert.ok(evaluate("defaults.showShortcuts && defaults.shortcuts.length===0"));
  assert.ok(evaluate("sanitize({searchSettingsVersion:6,hiddenEngines:[]}).hiddenEngines.includes('deepseek')"));
  assert.ok(evaluate("!sanitize({searchSettingsVersion:7,hiddenEngines:[]}).hiddenEngines.includes('deepseek')"));
  assert.ok(evaluate("sanitize({quoteColor:'#01eab3'}).quoteColor==='#01eab3' && !sanitize({quoteColor:'invalid'}).quoteColor"));
  assert.ok(evaluate("!sanitize({showShortcuts:false}).showShortcuts"));
  assert.ok(evaluate("sanitize({searchSettingsVersion:4,hiddenEngines:[]}).hiddenEngines.includes('steam')"));
  assert.ok(evaluate("!sanitize({searchSettingsVersion:5,hiddenEngines:[]}).hiddenEngines.includes('steam')"));
  assert.ok(evaluate("!sanitize({recentQueries:['private']}).recentQueries.length"));
  assert.ok(evaluate('builtin.slice(1).filter(e=>e.id!=="gigachat").every(e=>e.id==="spotify" ? decodeURIComponent(new URL(searchUrl(e,q)).pathname)==="/search/"+q : [...new URL(searchUrl(e,q)).searchParams.values()].includes(q))'));
  record.settings.showHints = false;
  await evaluate("settings.theme='dark';save()");
  assert.equal(record.settings.showHints,false);
  assert.ok(record.wallpaperImage);
  await evaluate("settings.animations=false;save()");
  assert.ok(!('wallpaperImage' in writes[1]));
  assert.ok(evaluate("Object.keys(languages).length === 27 && Object.values(translations).every(row=>Object.keys(languages).every(lang=>lang==='ru'||row[lang]))"));
  nodes.voice.click();
  nodes.dictate.click();
  assert.equal(session.lang,'ru-RU');
  session.onresult({results:[[{transcript:'тест'}]]});
  assert.equal(nodes.query.value,'тест');
  assert.equal(calls.length,0);
  nodes.voice.click();
  nodes.dictate.click();
  session.onerror({error:'not-allowed'});
  assert.equal(nodes.voiceStatus.textContent,'Нет доступа к микрофону.');
  nodes.dictate.click();
  nodes.dictate.click();
  assert.equal(evaluate('speech'),null);
  nodes.voiceDialog.close();
  assert.equal(evaluate("sanitize({snowCount:999,snowSize:-10}).snowCount"),36);
  assert.ok(evaluate("!sanitize({developerMode:true}).developerMode && !sanitize({}).rainEnabled"));
  assert.ok(evaluate("sanitize({rainCount:151,rainSpeed:801}).rainCount===90 && sanitize({rainSpeed:801}).rainSpeed===200"));
  assert.ok(evaluate("[4,121,5.5].every(n=>sanitize({strikeInterval:n}).strikeInterval===10)"));
  assert.ok(evaluate("[5,120].every(n=>sanitize({strikeInterval:n}).strikeInterval===n)"));
  assert.equal(evaluate("sanitize({snowSize:-10}).snowSize"),100);
  assert.equal(evaluate("languages['en-US'][1]"),'en-US');
  let spoken, released = 0, destroyed = false, prompts = 0;
  Object.assign(ctx,{Blob,setTimeout,clearTimeout,
    LanguageModel:{
      availability: async ()=> 'available',
      create: async ()=>({
        async prompt(input){
          assert.equal(input[0].content[1].type,'audio');
          assert.equal(input[0].content[1].value.byteLength,3);
          return 'Reply '+ ++prompts;
        },
        destroy(){destroyed=true;}
      })
    },
    MediaRecorder:class {
      start(){this.state='recording';}
      stop(){this.state='inactive';this.ondataavailable({data:new Blob(['abc'])});this.onstop();}
    },
    SpeechSynthesisUtterance:class {constructor(text){this.text=text;}},
    speechSynthesis:{getVoices:()=>[{lang:'en-US',localService:true}],speak:r=>{spoken=r.text;},cancel(){}}
  });
  ctx.navigator.mediaDevices={getUserMedia:async()=>({getTracks:()=>[{stop(){released++;}}]})};
  nodes.voiceDialog.open=true;
  await evaluate('prepareAssistant()');
  assert.equal(nodes.assistantBox.hidden,false);
  for (let i=1;i<=2;i++) {
    await nodes.assistantLink.click();
    assert.equal(nodes.assistantLink.dataset.recording,'true');
    await nodes.assistantLink.click();
    await new Promise(resolve=>setTimeout(resolve,10));
    assert.equal(spoken,'Reply '+i);
  }
  evaluate('endConversation()');
  nodes.voiceDialog.open=false;
  assert.ok(destroyed && released===2 && !nodes.assistantReply.textContent);
  assert.equal(calls.length,0);
  const submit = async () => {nodes.query.value=ctx.q;await nodes.searchForm.submit({preventDefault(){}});};
  await submit();
  assert.equal(calls.pop().disposition,'CURRENT_TAB');
  evaluate('privateSearch=true');
  await submit();
  assert.equal(calls.length,0);
  allowed=true;
  await submit();
  assert.equal(calls.pop().tabId,7);
  chrome.windows.create=async()=>{throw Error('denied');};
  evaluate('privateSearch=true');
  await submit();
  assert.equal(calls.length,0);
  let copied;
  ctx.navigator.clipboard={writeText:async text=>{copied=text;}};
  ctx.confirm=()=>true;
  evaluate("settings.hiddenEngines=settings.hiddenEngines.filter(id=>id!=='gigachat');active='gigachat';privateSearch=true");
  allowed=false;
  await submit();
  assert.equal(copied,undefined);
  evaluate('privateSearch=false');
  ctx.confirm=()=>false;
  await submit();
  assert.equal(copied,undefined);
  assert.equal(calls.length,0);
  ctx.confirm=()=>true;
  await submit();
  assert.equal(copied,ctx.q);
  assert.equal(calls.pop(),'https://giga.chat/');
  record.settings.theme='oled';
  await evaluate("settings.theme='light';save()");
  assert.equal(record.settings.theme,'oled');
  assert.equal(evaluate('ready'),false);
  console.log('SearchSwitch regression checks passed');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
