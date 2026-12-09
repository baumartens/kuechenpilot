(function(root){
'use strict';
var SCOPE='https://www.googleapis.com/auth/calendar.events.readonly';
function day(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function bounds(now,n){return new Date(now.getFullYear(),now.getMonth(),now.getDate()+n);}
function normalize(items){
 var skipped=0,events=[];
 items.forEach(function(e){if(!e||typeof e!=='object'){skipped++;return;}if(e.status==='cancelled')return;
  var allDay=!!(e.start&&e.start.date),start=e.start&&(e.start.date||e.start.dateTime),end=e.end&&(e.end.date||e.end.dateTime);
  if(!start||!end||(allDay?(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<=start):(!Number.isFinite(Date.parse(start))||!Number.isFinite(Date.parse(end))||Date.parse(end)<Date.parse(start)))){skipped++;return;}
  function text(x,max){return typeof x==='string'?x.slice(0,max):'';}
  events.push({title:text(e.summary,500)||'Ohne Titel',start:start,end:end,allDay:allDay,location:text(e.location,2000),notes:text(e.description,5000)});
 });
 return {events:events,skipped:skipped};
}
function createSession(options){
 var month=null,calendarId='primary',token='',expires=0,version=0,controller=null,busy=false,retryAt=0,failures=0,lastAttempt=0;
 var state={status:'disconnected',data:null,message:'Noch nicht verbunden.'};
 var now=options.now||Date.now;
 function emit(status,message,data){state={status:status,message:message,data:data===undefined?state.data:data};options.onChange(state);}
 function cancel(){version++;if(controller)controller.abort();controller=null;busy=false;}
 function disconnect(){var old=token;calendarId='primary';cancel();token='';expires=0;failures=0;retryAt=0;lastAttempt=0;emit('disconnected','Noch nicht verbunden.',null);return old;}
 function expire(){cancel();token='';expires=0;emit('expired','Anmeldung erneuern, um aktuelle Termine zu sehen.',null);}
 function valid(){if(!token)return false;if(now()>=expires){expire();return false;}return true;}
 function accept(response){
  disconnect();
  if(!response||response.error){emit('disconnected','Anmeldung nicht abgeschlossen. Bitte erneut verbinden.',null);return false;}
  if(typeof response.access_token!=='string'||!response.access_token||!Number.isFinite(Number(response.expires_in))||!(Number(response.expires_in)>30)||(response.scope||'').split(/\s+/).indexOf(SCOPE)<0){emit('disconnected','Leseberechtigung für Kalendertermine wurde nicht erteilt.',null);return false;}
  token=response.access_token;expires=now()+(Number(response.expires_in)-30)*1000;
  emit('connected','Verbunden · Termine werden geladen …',null);return true;
 }
 async function refresh(){
  if(!valid()||busy||now()<retryAt||(lastAttempt&&now()-lastAttempt<10000))return;
  busy=true;lastAttempt=now();var run=version,credential=token,items=[],page='',seenPages=new Set(),stamp=new Date(now()),from=bounds(stamp,0),to=bounds(stamp,8);
  if(month){var first=new Date(month[0],month[1],1),last=new Date(month[0],month[1]+1,1);if(first<from)from=first;if(last>to)to=last;}
  controller=new AbortController();var activeController=controller,timeout=setTimeout(function(){activeController.abort();},20000);
  emit('loading','Termine werden aktualisiert …');
  try{
   for(var i=0;i<10;i++){
    var params=new URLSearchParams({timeMin:from.toISOString(),timeMax:to.toISOString(),singleEvents:'true',orderBy:'startTime',showDeleted:'false',maxResults:'250',fields:'nextPageToken,items(status,summary,start,end,location,description)'});
    if(page)params.set('pageToken',page);
    var response=await options.fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(calendarId)+'/events?'+params.toString(),{method:'GET',headers:{Authorization:'Bearer '+credential},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:activeController.signal});
    if(run!==version)return;
    if(response.status===401){expire();return;}
    if(!response.ok){var err=new Error('api');err.status=response.status;throw err;}
    var json=await response.json();if(run!==version)return;
    if(json.items!==undefined&&!Array.isArray(json.items))throw Error('format');
    items=items.concat(json.items||[]);page=json.nextPageToken||'';
    if(!page)break;
    if(i===9||seenPages.has(page))throw Error('limit');seenPages.add(page);
   }
   if(run!==version||!valid())return;
   var data=normalize(items);data.updatedAt=stamp.toISOString();data.from=day(from);data.through=day(bounds(to,-1));
   failures=0;retryAt=0;emit('ready','Verbunden · Kalender automatisch aktualisiert.',data);
  }catch(e){if(run!==version)return;
   failures++;retryAt=now()+Math.min(900000,30000*Math.pow(2,Math.min(failures-1,5)));
   var message=e.status===403?'Google verweigert den Abruf. API-Freigabe, Leseberechtigung und Kontingent prüfen.':e.status===429?'Google begrenzt die Abrufe. Wir versuchen es später erneut.':e.message==='limit'?'Sehr viele Termine: Der Abruf ist nicht vollständig. Bitte Zeitraum und Kalender prüfen.':'Kalender nicht erreichbar. Bitte Internetverbindung prüfen; wir versuchen es erneut.';
   emit('error',message+(state.data?' Angezeigt wird der letzte Abruf dieser Sitzung.':''));
  }finally{clearTimeout(timeout);if(run===version){busy=false;controller=null;}}
 }
 function selectCalendar(id){if(!valid()||typeof id!=='string'||!id)return false;cancel();calendarId=id;lastAttempt=0;retryAt=0;failures=0;emit('connected','Termine werden geladen …',null);return true;}
 function setMonth(year,index){if(!Number.isInteger(year)||!Number.isInteger(index)||index<0||index>11)return false;var stamp=new Date(now()),delta=(year-stamp.getFullYear())*12+index-stamp.getMonth();if(Math.abs(delta)>12)return false;if(month&&month[0]===year&&month[1]===index)return true;month=[year,index];cancel();lastAttempt=0;emit(state.status,state.message,null);return true;}
 return {setMonth:setMonth,selectCalendar:selectCalendar,accept:accept,refresh:refresh,disconnect:disconnect,valid:valid,getState:function(){return state;}};
}
var api={SCOPE:SCOPE,normalize:normalize,createSession:createSession};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GoogleCalendar=api;
})(typeof self!=='undefined'?self:this);
