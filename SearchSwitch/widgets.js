'use strict';

const regionLocales = new Map(Object.values(languages).map(([,tag])=>[tag.split('-')[1],tag]));
// UN member states. Preserve the existing locale overrides for clocks and numbers.
for(const country of 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CR CI HR CU CY CZ KP CD DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA KR MD RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TH TL TG TO TT TN TR TM TV UG UA AE GB TZ US UY UZ VU VE VN YE ZM ZW'.split(' ')){
  if(!regionLocales.has(country)){
    const tag=new Intl.Locale('und-'+country).maximize();
    regionLocales.set(country,tag.language+'-'+country);
  }
}
// Human Dignity Trust map plus the maintainer's RU/BY rule.
const excludedPrism=new Set('RU BY AF BD BN ID IR IQ KW LB MY MV MM OM PK PS QA SA LK SY TM AE UZ YE DZ BF BI CM TD KM EG ER SZ ET GH GN KE LR LY MW ML MR MA NE NG SN SL SO SS SD TZ GM TG TN UG ZM ZW GD GY JM VC KI PG WS SB TO TV'.split(' '));
const zones = ['UTC',...Intl.supportedValuesOf('timeZone')];
function initialRegion(tag) {
  try {
    const browser = new Intl.Locale(tag);
    if (regionLocales.has(browser.region)) return browser.region;
    return languages[browser.language]?.[1].split('-')[1] || 'RU';
  } catch { return 'RU'; }
}
const widgetDefaults = {
  region:initialRegion(navigator.language), timeZone:'', timeFormat:'', dateFormat:'', numberFormat:'', temperature:'',
  clockEnabled:true, cornerClock:false, tallClock:false, clockColor:'',
  calendarEnabled:false, calendarDays:5, calendarWinter:true,
  weatherEnabled:false, forecastDays:3, showWind:false, showRain:true, showLow:true,
  autoAddress:true, weatherLocation:null,
  city:'', latitude:0, longitude:0
};
const widgetOptions = {
  timeFormat:['','24','12'], dateFormat:['','short','long','iso'],
  numberFormat:['','en-US','de-DE','ru-RU','fr-FR','en-IN'], temperature:['','C','F']
};
function forecastLocation() {
  return settings.autoAddress ? settings : settings.weatherLocation;
}
function validLocation(item) {
  return typeof item?.city==='string' && item.city.length<=140 &&
    Number.isFinite(item.latitude) && Math.abs(item.latitude)<=90 &&
    Number.isFinite(item.longitude) && Math.abs(item.longitude)<=180;
}
function sanitizeWidgets(data,old) {
  if (!regionLocales.has(data.region)) data.region = widgetDefaults.region;
  if (!zones.includes(data.timeZone)) data.timeZone = '';
  for (const [key,choices] of Object.entries(widgetOptions)) if (!choices.includes(data[key])) data[key] = '';
  if (!/^#[a-f0-9]{6}$/i.test(data.clockColor)) data.clockColor = '';
  if (!Number.isInteger(data.forecastDays) || data.forecastDays<1 || data.forecastDays>7) data.forecastDays = 3;
  if (validLocation(old.weatherLocation)) {
    const {city,latitude,longitude}=old.weatherLocation;
    data.weatherLocation={city,latitude,longitude};
  }
  if (!validLocation(data)) {
    data.city=''; data.latitude=data.longitude=0;
  }
}
function availableWallpaper(item) {
  if (item.moon!==undefined) return lunaUnlocked.has(item.moon);
  if (item.award) return settings[item.award];
  return !item.regional || !excludedPrism.has(settings.region);
}

const widgetLocale = () => locale==='ru'?'ru-RU':regionalLocale();
const regionalLocale = () => regionLocales.get(settings.region);
const zone = () => settings.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
const degrees = () => settings.temperature || (settings.region==='US'?'F':'C');
function dateLabel(date,format) {
  if (format==='iso') {
    const parts = new Intl.DateTimeFormat('sv-SE',{timeZone:zone(),year:'numeric',month:'2-digit',day:'2-digit'});
    return parts.format(date);
  }
  return new Intl.DateTimeFormat(widgetLocale(),{timeZone:zone(),dateStyle:format || 'full'}).format(date);
}
function timeLabel(date,format) {
  return new Intl.DateTimeFormat(widgetLocale(),{timeZone:zone(),hour:'2-digit',minute:'2-digit',
    hourCycle:format ? (format==='12'?'h12':'h23') : undefined}).format(date);
}
function countryFlag(code){
  return code ? String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))) : '🌐';
}
function fillChoices(key,items,selected=settings[key]) {
  const select=$(key);
  select.replaceChildren();
  for (const [value,name] of items) {
    const option=el('option','',name);
    option.value=value;
    select.append(option);
  }
  select.value=selected;
}
function renderWidgetSettings() {
  renderCalendarSettings();
  const names=new Intl.DisplayNames(locale,{type:'region'});
  const auto=t('По умолчанию');
  const sample=new Date();
  fillChoices('region',Array.from(regionLocales.keys(),code=>[code,names.of(code)]).sort((a,b)=>a[1].localeCompare(b[1],locale)).map(([code,name])=>[code,countryFlag(code)+' '+name]));
  if (!$('timeZone').childElementCount) fillChoices('timeZone',[['',auto],...zones.map(id=>[id,countryFlag(zoneCountries[id])+' '+id.replaceAll('_',' ')])]);
  $('timeZone').value=settings.timeZone;
  if ($('timeZone').firstChild) $('timeZone').firstChild.textContent=countryFlag(zoneCountries[Intl.DateTimeFormat().resolvedOptions().timeZone])+' '+auto+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone;
  const previews={
    timeFormat:v=>v+' h · '+timeLabel(sample,v),dateFormat:v=>dateLabel(sample,v),
    numberFormat:v=>new Intl.NumberFormat(v).format(1234567.89),temperature:v=>'°'+v
  };
  for (const [key,values] of Object.entries(widgetOptions)) {
    fillChoices(key,values.map(v=>[v,v ? previews[key](v) : auto]));
  }
  fillChoices('forecastDays',Array.from({length:7},(_,i)=>[i+1,i+1]));
  for (const [key,value] of Object.entries(widgetDefaults)) if (typeof value==='boolean') $(key).checked=settings[key];
  $('clockColor').value=settings.clockColor || '#3984ea';
  $('cityInput').value=settings.city;
  $('weatherLocationInput').value=settings.weatherLocation?.city || '';
  updatePrivacy();
}

function tickClock() {
  if (!ready || !settings.clockEnabled || document.hidden) return;
  const now=new Date();
  $('clockDigits').textContent=timeLabel(now,settings.timeFormat);
  $('clockDate').textContent=dateLabel(now,settings.dateFormat);
}
function renderWidgets() {
  const clock=$('clockWidget');
  clock.hidden=!settings.clockEnabled;
  clock.dataset.tall=String(settings.tallClock);
  clock.style.color=settings.clockColor || 'var(--fg)';
  renderCalendar();
  $('editLayout').disabled=!widgetKeys.some(key=>settings[key+'Enabled']);
  placeWidgets();
  updatePrivacy();
  tickClock();
  renderForecast();
}
function editForecastLocation() {
  if (!settings.autoAddress) {
    openSection('widgets');
    $('weatherLocationInput').focus();
    $('weatherLocationInput').select();
    return;
  }
  if (!$('settings').open) openSettings();
  showSettingsIndex(false);
  showSettingsPage(document.querySelector('[aria-controls="generalPage"]'));
  $('cityInput').focus();
  $('cityInput').select();
}
let cityRequest=0;
async function searchCities(event) {
  event.preventDefault();
  const manual=event.currentTarget===$('weatherLocationForm');
  if (manual && settings.autoAddress) return;
  const input=$(manual?'weatherLocationInput':'cityInput');
  const name=input.value.trim();
  if (name.length<2) return;
  const id=++cityRequest;
  const results=$(manual?'weatherLocationResults':'cityResults');
  results.textContent='…';
  const url=new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search=new URLSearchParams({name,count:6,language:locale.split('-')[0]});
  if (!manual) url.searchParams.set('countryCode',settings.region);
  try {
    const response=await weatherJSON(url,AbortSignal.timeout(9000));
    if (id!==cityRequest) return;
    results.replaceChildren();
    for (const city of (response.results||[]).slice(0,6)) {
      if ((!manual && city.country_code!==settings.region) || typeof city.name!=='string' || !city.name || !Number.isFinite(city.latitude) ||
          !Number.isFinite(city.longitude) || Math.abs(city.latitude)>90 || Math.abs(city.longitude)>180) continue;
      const label=[city.name,city.admin1,manual && (city.country || city.country_code)].filter(Boolean).join(', ').slice(0,140);
      const button=el('button','secondary',label);
      button.type='button';
      button.addEventListener('click',()=>{
        if (id!==cityRequest || (manual ? settings.autoAddress : city.country_code!==settings.region)) return;
        const location={city:label,latitude:Number(city.latitude.toFixed(2)),longitude:Number(city.longitude.toFixed(2))};
        if (manual) settings.weatherLocation=location;
        else Object.assign(settings,location);
        input.value=label;
        results.replaceChildren();
        updatePrivacy();
        save();
        if (manual!==settings.autoAddress) renderForecast();
      });
      results.append(button);
    }
    if (!results.childElementCount) results.textContent=t('Не найдено');
  } catch { if (id===cityRequest) results.textContent=t('Нет данных'); }
}

async function weatherJSON(url,signal) {
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal});
  if (!response.ok) throw Error('Weather unavailable');
  return response.json();
}
const forecastFields=['weather_code','temperature_2m_max','temperature_2m_min','precipitation_probability_max','wind_speed_10m_max'];
function weatherSymbol(code) {
  if (!Number.isFinite(code)) return '–';
  if (code===0) return '☀️';
  if (code<3) return '🌤️';
  if (code===3) return '☁️';
  if (code<=48) return '🌫️';
  if (code>=95) return '⛈️';
  if ((code>=71 && code<=77) || code>=85) return '🌨️';
  return '🌧️';
}
function drawForecast(daily) {
  const list=$('forecast');
  list.replaceChildren();
  const fmt=new Intl.NumberFormat(settings.numberFormat || regionalLocale(),{maximumFractionDigits:1});
  const number=n=>Number.isFinite(n)?fmt.format(n):'–';
  const temp=n=>number(degrees()==='F' && Number.isFinite(n)?n*1.8+32:n)+'°'+degrees();
  const day=new Intl.DateTimeFormat(widgetLocale(),{weekday:'short',timeZone:'UTC'});
  daily.time.slice(0,settings.forecastDays).forEach((date,i)=>{
    const card=el('div','forecast-day');
    card.append(el('span','',day.format(new Date(date+'T12:00Z'))),el('span','sky',weatherSymbol(daily.weather_code[i])),
      el('strong','',temp(daily.temperature_2m_max[i])));
    if (settings.showLow) card.append(el('span','',temp(daily.temperature_2m_min[i])));
    for (const [enabled,label,value] of [
      [settings.showRain,'Вероятность осадков','💧 '+number(daily.precipitation_probability_max[i])+'%'],
      [settings.showWind,'Ветер','➜ '+number(daily.wind_speed_10m_max[i])+(locale==='ru'?' км/ч':' km/h')]
    ]) if (enabled) {
      const field=el('small','',value);
      field.title=t(label);
      field.setAttribute('aria-label',field.title+' '+value);
      card.append(field);
    }
    list.append(card);
  });
}
let forecastRequest;
const cacheName='searchswitch.forecast';
async function renderForecast() {
  const panel=$('weatherWidget');
  const list=$('forecast');
  panel.hidden=!settings.weatherEnabled;
  forecastRequest?.abort();
  forestWeather(null);
  if ((panel.hidden && settings.wallpaper!=='forest') || document.hidden) return;
  updatePrivacy();
  const location=forecastLocation();
  if (!location?.city) { list.replaceChildren(); return; }
  const {latitude,longitude}=location;
  const key=[latitude,longitude,zone(),dateLabel(new Date(),'iso')].join('|');
  try {
    const cached=JSON.parse(localStorage.getItem(cacheName));
    if (cached?.key===key && Date.now()-cached.saved<1800000) {
      forestWeather(cached.code ?? cached.daily.weather_code[0]);
      drawForecast(cached.daily);
      return;
    }
  } catch { /* Storage can be disabled. */ }
  const request=forecastRequest=new AbortController();
  const url=new URL('https://api.open-meteo.com/v1/forecast');
  url.search=new URLSearchParams({latitude,longitude,timezone:zone(),
    current:'weather_code',daily:forecastFields.join(','),forecast_days:7});
  list.textContent='…';
  try {
    const {daily,current}=await weatherJSON(url,AbortSignal.any([request.signal,AbortSignal.timeout(9000)]));
    if (request.signal.aborted) return;
    if (!daily?.time?.length || !['time',...forecastFields].every(field=>Array.isArray(daily[field]))) throw Error('Invalid forecast');
    const code=current?.weather_code ?? daily.weather_code[0];
    forestWeather(code);
    drawForecast(daily);
    try { localStorage.setItem(cacheName,JSON.stringify({key,saved:Date.now(),code,daily})); } catch {}
  } catch {
    if (!request.signal.aborted) list.textContent=t('Нет данных');
  }
}

function resetCitySearch(){
  cityRequest++;
  $('cityResults').replaceChildren();
  $('weatherLocationResults').replaceChildren();
}
function initWidgets() {
  for (const key of Object.keys(widgetDefaults)) {
    if (['city','latitude','longitude','weatherLocation'].includes(key)) continue;
    $(key).addEventListener('change',event=>{
      const input=event.target;
      settings[key]=input.type==='checkbox'?input.checked:['forecastDays','calendarDays'].includes(key)?Number(input.value):input.value;
      if (key==='cornerClock') settings.clockPosition=null;
      if (key==='region'||key==='autoAddress') resetCitySearch();
      if (key==='region') {
        settings.city='';
        settings.latitude=settings.longitude=0;
        if (!wallpapers.filter(availableWallpaper).some(item=>item.id===settings.wallpaper) && settings.wallpaper!=='custom') {
          settings.wallpaper=defaults.wallpaper;
          applyWallpaper();
        }
        renderWallpaperGrid();
      }
      if (key==='region'||key==='timeZone') renderWidgetSettings();
      if ((key==='region' && settings.autoAddress)||!settings.weatherEnabled) {
        try { localStorage.removeItem(cacheName); } catch {}
      }
      save();
      renderWidgets();
    });
  }
  $('settings').addEventListener('close',()=>{if(!$('settings').open)resetCitySearch();});
  for (const prefix of ['city','weatherLocation']) {
    $(prefix+'Form').addEventListener('submit',searchCities);
    $(prefix+'Input').addEventListener('input',resetCitySearch);
  }
  $('weatherCity').addEventListener('click',editForecastLocation);
  $('editCity').addEventListener('click',editForecastLocation);
  $('resetClockColor').addEventListener('click',()=>{
    settings.clockColor='';
    $('clockColor').value='#3984ea';
    save();
    renderWidgets();
  });
  document.addEventListener('visibilitychange',()=>{ if (ready) renderWidgets(); });
  function nextMinute() {
    tickClock();
    if (ready && !document.hidden && settings.calendarEnabled) renderCalendar();
    setTimeout(nextMinute,60000-Date.now()%60000+10);
  }
  nextMinute();
  setInterval(()=>{if (ready && (settings.weatherEnabled || settings.wallpaper==='forest') && !document.hidden) renderForecast();},600000);
}
