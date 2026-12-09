(function(){
'use strict';
var P=PersonalCalendar,G=GoogleCalendar,$=function(id){return document.getElementById(id);},calendarReady=false,mode='today',data=null,sdkLoading=false,client=null,authPending=false,authVersion=0;
var config=window.KuechenpilotGoogleConfig||{},configured=/^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(config.clientId||'');
function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function date(s){return new Date(s).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}
function card(e,featured,now){var box=el('article',undefined,'personal-event'+(featured?' personal-next':''));if(featured)box.appendChild(el('strong',e.allDay?(e.start<=P.day(now)?'Ganztägig heute':'Nächster Ganztagstermin'):(Date.parse(e.start)<=now.getTime()?'Läuft gerade':'Nächster Termin'),'personal-label'));box.appendChild(el('h3',e.title));var time;if(e.allDay){var last=new Date(e.end+'T12:00:00');last.setDate(last.getDate()-1);time='Ganztägig · '+new Date(e.start+'T12:00:00').toLocaleDateString('de-DE');if(P.day(last)>e.start)time+=' bis '+last.toLocaleDateString('de-DE');}else time=date(e.start)+' – '+date(e.end);box.appendChild(el('p',time,'personal-time'));if(e.location)box.appendChild(el('p','Ort: '+e.location));if(e.notes){var details=el('details');details.appendChild(el('summary','Hinweise'));details.appendChild(el('p',e.notes,'personal-notes'));box.appendChild(details);}return box;}
var shownMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),selectedDay=P.day(new Date());
function render(state){data=state.data;var now=new Date(),box=$('personal-events');box.textContent='';$('personal-next').textContent='';$('personal-tabs').hidden=true;
 $('google-disconnect').hidden=!(data||state.status==='connected'||state.status==='loading'||state.status==='error');
 $('google-connect').hidden=['ready','loading','connected'].indexOf(state.status)>=0;
 $('google-connect').textContent=state.status==='expired'?'Anmeldung erneuern':'Google Kalender verbinden';
 $('personal-status').textContent=configured?state.message:'Noch nicht verbunden · Google-Einrichtung steht noch aus.';
 if(data){$('personal-status').textContent+=' Stand: '+date(data.updatedAt)+'.';if(data.from>P.day(P.bounds(now,mode==='today'?0:1))||data.through<P.day(P.bounds(now,mode==='today'?0:mode==='tomorrow'?1:7)))$('personal-status').textContent+=' Zeitraum im letzten Abruf nicht mehr vollständig; erneute Aktualisierung nötig.';if(data.skipped)$('personal-status').textContent+=' '+data.skipped+' unvollständige Termine konnten nicht dargestellt werden.';var next=P.next(data,now);if(next)$('personal-next').appendChild(card(next,true,now));}
 renderMonth(state,now);
 updateIndicator(state.status);
 document.querySelectorAll('[data-personal-period]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.personalPeriod===mode));});
}
var session=G.createSession({fetch:window.fetch.bind(window),onChange:render});

function renderMonth(state,now){
 var year=shownMonth.getFullYear(),month=shownMonth.getMonth(),grid=$('month-days'),first=P.day(shownMonth),last=P.day(new Date(year,month+1,0));
 grid.textContent='';$('month-title').textContent=shownMonth.toLocaleDateString('de-DE',{month:'long',year:'numeric'});
 var delta=(year-now.getFullYear())*12+month-now.getMonth();$('month-prev').disabled=delta<=-12;$('month-next').disabled=delta>=12;
 var covered=data&&data.from<=first&&data.through>=last;
 for(var pad=0;pad<(shownMonth.getDay()+6)%7;pad++)grid.appendChild(el('span'));
 for(var n=1;n<=new Date(year,month+1,0).getDate();n++){
  var day=new Date(year,month,n),key=P.day(day),events=covered?P.select(data,day,'today'):[],button=el('button',String(n),'month-day');button.type='button';button.dataset.day=key;
  button.setAttribute('aria-label',day.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(events.length?' · '+events.length+' Termine':''));button.setAttribute('aria-pressed',String(key===selectedDay));if(key===P.day(now))button.setAttribute('aria-current','date');
  if(events.length){var dot=el('span',undefined,'event-dot');dot.setAttribute('aria-hidden','true');button.appendChild(dot);}
  button.onclick=function(){selectedDay=this.dataset.day;render(session.getState());};grid.appendChild(button);
 }
 $('month-state').textContent=state.status==='loading'?'Termine werden geladen …':state.status==='error'?'Abruf fehlgeschlagen · Einstellungen prüfen':!covered?(state.status==='expired'?'Bitte erneut verbinden':state.status==='disconnected'?'Kalender nicht verbunden':'Monat noch nicht geladen'):'';
 $('selected-day-title').textContent=new Date(selectedDay+'T12:00:00').toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'long'});
 var box=$('personal-events');if(covered){var rows=P.select(data,new Date(selectedDay+'T12:00:00'),'today');rows.forEach(function(e){box.appendChild(card(e,false,now));});if(!rows.length)box.appendChild(el('p','Keine Termine','widget-note'));}
}
function changeMonth(offset){var target=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+offset,1);if(!session.setMonth(target.getFullYear(),target.getMonth()))return;shownMonth=target;selectedDay=P.day(target);render(session.getState());if(calendarReady&&session.valid())session.refresh();}
$('month-prev').onclick=function(){changeMonth(-1);};$('month-next').onclick=function(){changeMonth(1);};

var channel=null;try{if(typeof window.BroadcastChannel==='function')channel=new window.BroadcastChannel('kuechenpilot-google-session');}catch(ignore){}
var accountKey=null,calendars=[];
function clearSession(notify){calendarReady=false;accountKey=null;calendars=[];$('google-calendar-choice').textContent='';$('google-calendar-choice').disabled=true;authVersion++;authPending=false;var token=session.disconnect();if(notify&&channel)channel.postMessage('disconnect');return token;}
if(channel)channel.onmessage=function(event){if(event.data==='disconnect')clearSession(false);};
function updateIndicator(status){var icon=$('personal-connection');icon.textContent=status==='ready'?'●':status==='loading'||status==='connected'?'◌':status==='error'||status==='expired'?'!':'○';icon.setAttribute('aria-label',$('personal-status').textContent);icon.setAttribute('title',$('personal-status').textContent);icon.dataset.state=status;}
function showMessage(text){$('personal-status').textContent=text;updateIndicator('notice');}
function loadSDK(){if(sdkLoading)return;sdkLoading=true;var script=document.createElement('script'),finished=false;script.src='https://accounts.google.com/gsi/client';script.async=true;script.referrerPolicy='no-referrer';
 var timeout=setTimeout(function(){finish(false);},15000);
 function finish(ok){if(finished)return;finished=true;clearTimeout(timeout);sdkLoading=false;if(!ok){script.remove();showMessage('Google-Anmeldung konnte nicht geladen werden. Bitte Internetverbindung prüfen und erneut tippen.');return;}showMessage('Google-Anmeldung bereit. Bitte „Google Kalender verbinden“ antippen.');}
 script.onload=function(){finish(!!(window.google&&google.accounts&&google.accounts.oauth2));};script.onerror=function(){finish(false);};document.head.appendChild(script);showMessage('Google-Anmeldung wird vorbereitet …');
}

async function loadCalendars(response,request){
 var control=new AbortController(),timeout=setTimeout(function(){control.abort();},20000),rows=[],page='',seen={};
 try{
  if((response.scope||'').split(/\s+/).indexOf('https://www.googleapis.com/auth/calendar.calendarlist.readonly')<0)throw Error('permission');
  for(var i=0;i<20;i++){
   var url='https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader&showHidden=true&maxResults=250&fields=nextPageToken,items(id,summary,primary)'+(page?'&pageToken='+encodeURIComponent(page):'');
   var res=await window.fetch(url,{method:'GET',headers:{Authorization:'Bearer '+response.access_token},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:control.signal});
   if(request!==authVersion)return;if(!res.ok)throw Error('api');var json=await res.json();
   if(!Array.isArray(json.items))throw Error('format');rows=rows.concat(json.items);page=json.nextPageToken;if(!page)break;if(seen[page]||i===19)throw Error('limit');seen[page]=true;
  }
  if(request!==authVersion||!session.valid())return;
  calendars=rows.filter(function(c){return c&&typeof c.id==='string'&&c.id;});
  var primary=calendars.find(function(c){return c.primary;});
  accountKey=primary?'kuechenpilot.google.calendar-choice.v1:'+primary.id:null;
  var saved=null;try{if(accountKey)saved=window.localStorage.getItem(accountKey);}catch(ignore){}
  var selected=calendars.find(function(c){return c.id===saved;});
  if(!saved)selected=calendars.find(function(c){return c.summary==='Veranstaltungen & Freizeit';})||primary;
  var select=$('google-calendar-choice');select.textContent='';var placeholder=el('option','Kalender auswählen');placeholder.value='';select.appendChild(placeholder);
  calendars.forEach(function(c){var option=el('option',c.summary||'Ohne Titel');option.value=c.id;select.appendChild(option);});select.disabled=false;
  select.value=selected?selected.id:'';
  if(selected)select.onchange();else showMessage('Bitte unter Einstellungen einen Kalender auswählen. Die bisherige Auswahl ist nicht verfügbar.');
 }catch(error){if(request===authVersion){session.disconnect();showMessage('Kalenderliste nicht verfügbar. Bitte erneut verbinden und auch das Lesen der Kalenderliste erlauben.');}}
 finally{clearTimeout(timeout);}
}
$('google-calendar-choice').onchange=function(){var id=this.value;if(!calendars.some(function(c){return c.id===id;})||!session.selectCalendar(id))return;calendarReady=true;session.setMonth(shownMonth.getFullYear(),shownMonth.getMonth());try{if(accountKey)window.localStorage.setItem(accountKey,id);}catch(ignore){$('google-calendar-save-note').textContent='Auswahl gilt nur für diese Sitzung: Speichern ist im Browser nicht möglich.';}session.refresh();};

$('google-connect').onclick=function(){
 if(!configured){showMessage('Noch nicht verbunden. Zuerst die einmalige Google-Einrichtung abschließen; die Anleitung steht direkt darunter.');return;}
 if(!(window.google&&google.accounts&&google.accounts.oauth2)){loadSDK();return;}
 if(authPending)return;clearSession(true);authPending=true;var request=authVersion;
 try{client=google.accounts.oauth2.initTokenClient({client_id:config.clientId,scope:G.SCOPE+' https://www.googleapis.com/auth/calendar.calendarlist.readonly',include_granted_scopes:false,callback:function(response){if(request!==authVersion)return;authPending=false;if(session.accept(response))loadCalendars(response,request);},error_callback:function(){if(request!==authVersion)return;authPending=false;showMessage('Anmeldung abgebrochen oder Popup nicht geöffnet. Bitte in Safari erneut auf Verbinden tippen.');}});
 client.requestAccessToken({prompt:'select_account'});}catch(e){authPending=false;showMessage('Anmeldung konnte nicht geöffnet werden. Bitte erneut in Safari versuchen.');}
};
$('google-disconnect').onclick=function(){var token=clearSession(true),request=authVersion;if(token&&window.google){try{google.accounts.oauth2.revoke(token,function(result){if(request===authVersion&&(!result||!result.success))showMessage('Lokal getrennt. Den Google-Zugriff kannst du zusätzlich unter „Google-Zugriff verwalten“ widerrufen.');});}catch(e){showMessage('Lokal getrennt. Den Google-Zugriff kannst du zusätzlich unter „Google-Zugriff verwalten“ widerrufen.');}}};
document.querySelectorAll('[data-personal-period]').forEach(function(b){b.onclick=function(){mode=b.dataset.personalPeriod;render(session.getState());};});
function resume(){if(document.hidden)return;if(calendarReady&&session.valid())session.refresh();}
document.addEventListener('visibilitychange',resume);window.addEventListener('pageshow',resume);window.addEventListener('online',resume);
setInterval(resume,120000);setInterval(function(){if(!document.hidden)session.valid();},15000);
$('calendar-settings-open').onclick=function(event){event.preventDefault();$('calendar-settings').showModal();};
$('calendar-settings-close').onclick=function(){$('calendar-settings').close();};
$('calendar-settings').addEventListener('close',function(){$('calendar-settings-open').focus();});
// The old personal-import key and all kitchen storage are deliberately untouched.
render(session.getState());
})();
