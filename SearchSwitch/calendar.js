'use strict';

// Selected fixed-date celebrations, not a calendar of statutory days off.
const regionalHolidays={
  RU:['06-12 День России|Russia Day','11-04 День народного единства|Unity Day'],
  UA:['08-24 День независимости|Independence Day','06-28 День Конституции|Constitution Day'],
  GB:['12-25 Рождество|Christmas','12-26 День подарков|Boxing Day'],
  US:['07-04 День независимости|Independence Day','12-25 Рождество|Christmas'],
  PL:['05-03 День Конституции|Constitution Day','11-11 День независимости|Independence Day'],
  BY:['07-03 День независимости|Independence Day','03-15 День Конституции|Constitution Day'],
  DE:['10-03 День германского единства|German Unity Day','12-25 Рождество|Christmas'],
  FR:['07-14 Национальный праздник Франции|Bastille Day','11-11 День перемирия|Armistice Day'],
  AM:['09-21 День независимости|Independence Day','01-06 Рождество|Christmas'],
  KZ:['10-25 День Республики|Republic Day','12-16 День независимости|Independence Day'],
  CN:['10-01 День образования КНР|National Day','05-01 День труда|Labour Day'],
  PT:['06-10 День Португалии|Portugal Day','04-25 День свободы|Freedom Day'],
  ES:['10-12 Национальный праздник Испании|National Day','12-06 День Конституции|Constitution Day'],
  JP:['02-11 День основания государства|National Foundation Day','05-05 День детей|Children’s Day'],
  NL:['05-05 День освобождения|Liberation Day','12-25 Рождество|Christmas'],
  TH:['04-13 Сонгкран|Songkran','12-05 Национальный праздник Таиланда|National Day'],
  KR:['03-01 День движения за независимость|Independence Movement Day','08-15 День освобождения|Liberation Day'],
  TR:['10-29 День Республики|Republic Day','08-30 День Победы|Victory Day'],
  ZA:['04-27 День свободы|Freedom Day','09-24 День наследия|Heritage Day'],
  BI:['07-01 День независимости|Independence Day','02-05 День единства|Unity Day']
};
function holidayName(region,day){
  const entry=day==='01-01'?'01-01 Новый год|New Year':regionalHolidays[region]?.find(item=>item.startsWith(day+' '));
  const name=entry?.slice(6).split('|')[locale==='ru'?0:1] || '';
  if(cisHolidays[name] && cisCodes.includes(locale))return cisHolidays[name][cisCodes.indexOf(locale)];
  if(locale!=='ar')return name;
  return {'New Year':'رأس السنة','Russia Day':'يوم روسيا','Unity Day':'يوم الوحدة','Independence Day':'يوم الاستقلال','Constitution Day':'يوم الدستور',Christmas:'عيد الميلاد','Boxing Day':'يوم الهدايا','German Unity Day':'يوم الوحدة الألمانية','Bastille Day':'يوم الباستيل','Armistice Day':'يوم الهدنة','Republic Day':'يوم الجمهورية','National Day':'اليوم الوطني','Labour Day':'عيد العمال','Portugal Day':'يوم البرتغال','Freedom Day':'يوم الحرية','National Foundation Day':'يوم التأسيس','Children’s Day':'يوم الطفل','Liberation Day':'يوم التحرير',Songkran:'سونغكران','Independence Movement Day':'يوم حركة الاستقلال','Victory Day':'يوم النصر','Heritage Day':'يوم التراث'}[name]||name;
}
function validEventDate(value){
  if (typeof value!=='string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(value)) return false;
  const date=new Date(value+'T00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}
function sanitizeCalendar(data,old){
  if (!Number.isInteger(data.calendarDays) || data.calendarDays<1 || data.calendarDays>7) data.calendarDays=defaults.calendarDays;
  if(Array.isArray(old.calendarWeekdays)){
    const days=defaults.calendarWeekdays.filter(day=>old.calendarWeekdays.includes(day));
    if(days.length) data.calendarWeekdays=days;
  }
  if (!Array.isArray(old.calendarEvents)) return;
  data.calendarEvents=old.calendarEvents.filter(item=>validEventDate(item?.date) &&
    typeof item.title==='string' && item.title.trim()).map(item=>({date:item.date,title:item.title.trim().slice(0,100)}));
}
function renderCalendar(){
  const panel=$('calendarWidget');
  panel.hidden=!settings.calendarEnabled;
  $('calendarControls').hidden=panel.hidden;
  if(panel.hidden) return;
  const today=dateLabel(new Date(),'iso');
  const date=new Date(today+'T12:00Z');
  const format=new Intl.DateTimeFormat(regionalLocale(),{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
  panel.dataset.winter=String(settings.calendarWinter);
  panel.replaceChildren();
  const days=el('div','calendar-days');
  const agenda=el('div','calendar-agenda');
  for(let i=0;i<settings.calendarDays;i++){
    while (!settings.calendarWeekdays.includes(date.getUTCDay())) date.setUTCDate(date.getUTCDate()+1);
    const iso=date.toISOString().slice(0,10);
    const holiday=holidayName(settings.region,iso.slice(5));
    const events=settings.calendarEvents.filter(item=>item.date===iso);
    const day=el('time','calendar-day');
    day.dateTime=iso;
    const label=format.format(date);
    day.setAttribute('aria-label',label);
    if(iso===today) day.setAttribute('aria-current','date');
    const parts=Object.fromEntries(format.formatToParts(date).map(p=>[p.type,p.value]));
    day.append(el('small','',parts.weekday),el('strong','',parts.day),el('small','',parts.month));
    if(holiday || events.length) {
      day.classList.add('marked');
      const group=el('div','calendar-group');
      group.append(el('strong','',label));
      if(holiday) group.append(el('span','holiday',holiday));
      for(const event of events) group.append(el('span','',event.title));
      agenda.append(group);
    }
    days.append(day);
    date.setUTCDate(date.getUTCDate()+1);
  }
  panel.append(days,agenda);
}
function renderCalendarSettings(){
  fillChoices('calendarDays',Array.from({length:7},(_,i)=>[i+1,i+1]));
  const weekdays=$('calendarWeekdays');
  weekdays.replaceChildren();
  const names=new Intl.DateTimeFormat(regionalLocale(),{weekday:'short',timeZone:'UTC'});
  const full=new Intl.DateTimeFormat(regionalLocale(),{weekday:'long',timeZone:'UTC'});
  const first=new Intl.Locale(regionalLocale()).getWeekInfo?.().firstDay ?? 1;
  for(let i=0;i<7;i++){
    const n=(first+i)%7,date=new Date(Date.UTC(2023,0,n+1));
    const button=el('button','',names.format(date));
    button.type='button';
    button.setAttribute('aria-label',full.format(date));
    button.setAttribute('aria-pressed',String(settings.calendarWeekdays.includes(n)));
    button.addEventListener('click',()=>{
      const selected=settings.calendarWeekdays;
      if(selected.includes(n) && selected.length===1) return;
      settings.calendarWeekdays=selected.includes(n)?selected.filter(day=>day!==n):[...selected,n];
      button.setAttribute('aria-pressed',String(settings.calendarWeekdays.includes(n)));
      renderCalendar();
      save();
    });
    weekdays.append(button);
  }
  if (!$('eventDate').value) $('eventDate').value=dateLabel(new Date(),'iso');
  const list=$('eventList');
  list.replaceChildren();
  for(const item of [...settings.calendarEvents].sort((a,b)=>a.date.localeCompare(b.date))){
    const row=el('div','event-row');
    const remove=el('button','secondary',t('Удалить'));
    remove.type='button';
    remove.setAttribute('aria-label',t('Удалить')+' '+item.title);
    remove.addEventListener('click',()=>{
      settings.calendarEvents=settings.calendarEvents.filter(event=>event!==item);
      save();
      renderCalendarSettings();
      renderCalendar();
    });
    row.append(el('span','',item.date+' · '+item.title),remove);
    list.append(row);
  }
}
function initCalendar(){
  $('eventForm').addEventListener('submit',event=>{
    event.preventDefault();
    const date=$('eventDate').value,title=$('eventName').value.trim();
    if(!title || !validEventDate(date)) return;
    settings.calendarEvents.push({date,title});
    $('eventName').value='';
    save();
    renderCalendarSettings();
    renderCalendar();
  });
}
