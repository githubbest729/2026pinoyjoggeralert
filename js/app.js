(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const set=LS('pja_set',{theme:'system',n:false,tm:'05:00',ta:'16:30',hap:true,voice:false});const save=()=>SV('pja_set',set);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2600)};
const vib=p=>{if(set.hap&&navigator.vibrate)navigator.vibrate(p)};
const say=t=>{if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(t);u.lang='en-PH';speechSynthesis.cancel();speechSynthesis.speak(u)}};
/* theme */
function theme(){const d=set.theme==='dark'||(set.theme==='system'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.dataset.t=d?'dark':'light';$$('meta[name=theme-color]').forEach(m=>m.content=d?'#0D1720':'#EEF1F0')}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
/* routing */
const V=['alert','times','spots','tracker','settings'];
function route(){const v=V.includes(location.hash.slice(1))?location.hash.slice(1):'alert';$$('[data-view]').forEach(s=>s.classList.toggle('on',s.id===v));$$('.nav a').forEach(a=>a.dataset.v===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)}
addEventListener('hashchange',route);
/* weather */
const FB={temperature:27,apparent:30,humidity:78,rain:20,wind:14,uv:6,aqi:42,pm:12,sunrise:'05:58',sunset:'17:27',hourly:Array.from({length:24},(_,h)=>({h,t:Math.round(24+5*Math.sin((h-8)/24*Math.PI*2)+ (h>9&&h<16?2:0)),a:Math.round(25+7*Math.sin((h-8)/24*Math.PI*2)),r:h>13&&h<18?30:12,uv:h>9&&h<15?9:h>6&&h<17?3:0})),live:false,at:null};
let W=LS('pja_w',null)||FB;
async function load(){$('#status').setAttribute('aria-busy','true');$('#status').innerHTML='<div class="skel"></div>';
try{const [a,b]=await Promise.all([fetch('https://api.open-meteo.com/v1/forecast?latitude=14.5764&longitude=121.0851&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation&hourly=temperature_2m,apparent_temperature,precipitation_probability,uv_index&daily=sunrise,sunset&timezone=Asia%2FManila&forecast_days=1').then(r=>r.json()),fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=14.5764&longitude=121.0851&current=pm2_5,us_aqi&timezone=Asia%2FManila').then(r=>r.json())]);
W={temperature:Math.round(a.current.temperature_2m),apparent:Math.round(a.current.apparent_temperature),humidity:a.current.relative_humidity_2m,rain:Math.max(...a.hourly.precipitation_probability),wind:Math.round(a.current.wind_speed_10m),uv:Math.round(Math.max(...a.hourly.uv_index)),aqi:b.current.us_aqi,pm:b.current.pm2_5,sunrise:a.daily.sunrise[0].slice(11),sunset:a.daily.sunset[0].slice(11),hourly:a.hourly.time.map((t,i)=>({h:i,t:Math.round(a.hourly.temperature_2m[i]),a:Math.round(a.hourly.apparent_temperature[i]),r:a.hourly.precipitation_probability[i]||0,uv:Math.round(a.hourly.uv_index[i])})),live:true,at:new Date().toISOString()};SV('pja_w',W)}
catch{W=LS('pja_w',null)||FB;W.live=false;toast('Offline - showing cached data')}
render();$('#status').setAttribute('aria-busy','false')}
const ic=n=>`<svg class="ic" width="24" height="24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fmt=h=>(h%12||12)+(h<12?' AM':' PM');
function go(h){return h.a>=38||h.r>=60||h.uv>=8?['Skip','x',2]:h.a>=32||h.r>=30||h.uv>=6?['Caution','alert',1]:['Go','check',0]}
const RUN=h=>(h>=5&&h<=8)||(h>=16&&h<=20);
function lvl(){const nh=new Date().getHours();let hs=W.hourly.filter(x=>RUN(x.h)&&x.h>=nh-1);if(!hs.length)hs=W.hourly.filter(x=>RUN(x.h));const n=hs.length,s=hs.filter(x=>go(x)[2]===2).length,c=hs.filter(x=>go(x)[2]===1).length;
if(s===n||W.apparent>=41)return['r','RED - Hold','Heavy rain, heat or UV across your jog windows. Do an indoor workout today.','ban'];
if(s>n/2||W.aqi>100)return['o','ORANGE - Weather watch','Most windows are risky. Pick the one Go hour, or go very early.','alert'];
if(s>0||c>0)return['a','AMBER - Caution','Some hours are warm, humid or showery. Shorten your route and bring water. Hydrate muna!','drop'];
return['g','GREEN - Go jog','Cool Amihan breeze and low rain chance. Laban, Ka-Jogger!','check']}
const TG=['g','a','r'],TL=['Ideal','Caution','Skip / Hold'],TI=['check','alert','x'];
function render(){const[l,t,d,i]=lvl();const s=$('#status');s.className='hero s-'+l;
s.innerHTML=`<div class="hero-top"><span class="tag t-${l}">${ic(i)} ${t}</span><span class="cap">Pasig City</span></div><div class="big"><span class="num">${W.temperature}°C</span><span class="feels">Feels like <b class="num">${W.apparent}°C</b></span></div><p class="advice">${d}</p><p class="cap">${W.live?'Live data':'Offline cached data'}</p>`;
$('#stats').innerHTML=[['cloud','Rain chance',W.rain+'%'],['drop','Humidity',W.humidity+'%'],['wind','Wind',W.wind+' km/h'],['sun','UV index',W.uv],['leaf','AQI',W.aqi],['leaf','PM2.5',Math.round(W.pm)],['sun','Sunrise',W.sunrise],['moon','Sunset',W.sunset]].map(([n,a,b])=>`<div>${ic(n)}<b class="num">${b}</b><span>${a}</span></div>`).join('');
$('#stamp').textContent=(W.live?'Updated ':'Cached - ')+(W.at?new Date(W.at).toLocaleTimeString():'built-in November Amihan estimate');
const p=$('#pill');p.className='tag '+(W.live?'t-g':'t-a');p.innerHTML=W.live?'Live':'Cached';
const win=[['Golden Amihan morning','5:00 - 7:30 AM',[5,6,7]],['Sunset cool-down','4:45 - 6:45 PM',[16,17,18]],['Night lit runs','7:00 - 9:00 PM',[19,20]],['Avoid: peak heat and UV','10:30 AM - 3:30 PM',null]];
$('#windows').innerHTML=win.map(([n,tm,hr],k)=>{const hs=W.hourly.filter(x=>hr?hr.includes(x.h):x.h>=10&&x.h<=15);const m=hs.length?Math.round(hs.reduce((q,x)=>q+x.a,0)/hs.length):'-',r=Math.max(0,...hs.map(x=>x.r)),w=Math.max(0,...hs.map(x=>go(x)[2]));
const tag=hr?`<span class="tag t-${TG[w]}">${ic(TI[w])} ${TL[w]}</span>`:`<span class="tag t-r">${ic('ban')} Avoid</span>`;
return`<div class="win"><div><b>${n}</b><span class="cap">${tm}. Feels about <span class="num">${m}°C</span>, rain up to <span class="num">${r}%</span></span></div>${tag}</div>`}).join('');
const nh=new Date().getHours();
$('#hours').innerHTML=W.hourly.filter(x=>x.h>=4&&x.h<=21).map(h=>{const[g,ci,v]=go(h);return`<div class="hr${h.h===nh?' now':''}" role="listitem"><b>${fmt(h.h)}</b><span class="num">${h.t}°C</span><span class="rb" title="${h.r}% rain"><i style="width:${h.r}%"></i></span><span class="cap num">${h.r}%</span><span class="tag t-${TG[v]}">${ic(ci)} ${g}</span></div>`}).join('');
if(navigator.setAppBadge){l==='g'||l==='a'?navigator.clearAppBadge&&navigator.clearAppBadge():navigator.setAppBadge(1).catch(()=>{})}}
function brief(){const[,t,d]=lvl();return`Pasig jogger alert: ${t}. ${W.temperature} degrees, feels like ${W.apparent}. ${W.rain} percent rain chance. ${d}`}
/* spots */
const SP=[['Bridgetowne Destination Estate','C5 / Rosario, Pasig',14.5855,121.0807,['free','night','car'],'Concrete loops','Bright evening lighting','Free','Parking and CR on site','Keep to runner lanes','5-8 AM, 5-9 PM'],
['Pasig Rainforest Park (RAVE)','Maybunga, Pasig',14.5740,121.0950,['free','shade'],'Park paths','Daylight only','Free','Parking nearby','Cooler microclimate for humid mornings','5-9 AM'],
['Marikina Sports Center','Marikina City',14.6340,121.0980,['track','night'],'400m rubberized oval','Floodlit','Small entrance fee','Parking, CR, lockers','Great for intervals','5-9 AM, 4-8 PM'],
['Arcovia City','C5, Ugong, Pasig',14.5890,121.0780,['free','night'],'Paved pedestrian loop','Well lit','Free','Parking, cafes','Safe urban loop','5-8 AM, 5-9 PM'],
['Capitol Commons / Estancia Park','Oranbo, Pasig',14.5760,121.0610,['free','shade'],'Park pathways','Evening lit','Free','Parking, CR','Gentle elevation','5-8 AM, 4:45-7 PM'],
['Ortigas Center / Emerald Ave (Car-free Sundays)','Ortigas, Pasig',14.5860,121.0610,['free','car'],'Closed-road asphalt','Daylight','Free','Nearby malls','Sundays only, check schedule','5-9 AM Sundays'],
['Tiendesitas / Frontera Verde','Ugong, Pasig',14.5800,121.0770,['free','night'],'Flat city loop','Lit at night','Free','Parking, CR','Watch for vehicle exits','5-8 AM, 5-8 PM']].map((s,i)=>({id:i,n:s[0],a:s[1],lat:s[2],lon:s[3],tags:s[4],surf:s[5],light:s[6],fee:s[7],fac:s[8],safe:s[9],best:s[10]}));
let flt='all',pos=null,fav=LS('pja_fav',[]);
const dist=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
function spots(){const F=[['all','All'],['free','Free'],['night','Night-lit'],['shade','Shaded'],['track','Track'],['car','Car-free']];
$('#chips').innerHTML=F.map(([k,n])=>`<button class="chip" data-f="${k}" aria-pressed="${flt===k}">${n}</button>`).join('');
let L=SP.filter(s=>flt==='all'||s.tags.includes(flt));if(pos){L.forEach(s=>s.d=dist(pos.lat,pos.lon,s.lat,s.lon));L.sort((a,b)=>a.d-b.d)}
$('#spotlist').innerHTML=L.length?L.map((s,i)=>`<article class="spot"><h3>${s.n}${pos&&i===0?' (nearest)':''}</h3><p>${s.a}${s.d!=null?' - '+s.d.toFixed(1)+' km away':''}</p><p class="cap">${s.surf}. ${s.light}. ${s.fee}. ${s.fac}. Safety: ${s.safe}. Best: ${s.best}.</p><div class="row"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lon}">Open in Maps</a><button class="btn alt" data-fav="${s.id}" aria-pressed="${fav.includes(s.id)}">${fav.includes(s.id)?ic('star')+' Saved':ic('star')+' Save'}</button></div></article>`).join(''):'<div class="empty-box"><p>No spots match this filter.</p><button class="btn" data-f="all">Reset filters</button></div>';
$('#spotsel').innerHTML=SP.map(s=>`<option>${s.n}</option>`).join('')}
/* tracker */
let jogs=LS('pja_jogs',[]),days=LS('pja_days',{}),chk=LS('pja_chk',{d:'',v:[]});
const GOAL=60,today=()=>{const d=new Date();return d.getFullYear()===2026&&d.getMonth()===10?d.getDate():0};
function tracker(){const done=Object.keys(days).filter(k=>days[k]==='done').length,km=jogs.reduce((s,j)=>s+j.km,0);let st=0;for(let d=today()||30;d>=1&&days[d]==='done';d--)st++;
$('#sum').innerHTML=`<div>Streak<b>${st} days</b></div><div>Days jogged<b>${done}</b></div><div>Total<b>${km.toFixed(1)} km</b></div>`;
const p=Math.min(100,Math.round(km/GOAL*100));$('#bar').setAttribute('aria-valuenow',p);$('#bar i').style.width=p+'%';$('#goal').textContent=`Goal ${GOAL} km this November: ${p}%`;
const off=new Date(2026,10,1).getDay();$('#cal').innerHTML=['S','M','T','W','T','F','S'].map(x=>`<b class="cap" aria-hidden="true">${x}</b>`).join('')+'<span></span>'.repeat(off)+Array.from({length:30},(_,i)=>{const d=i+1,s=days[d]||'none';return`<button data-d="${d}" data-s="${s}" aria-label="November ${d}, ${s==='done'?'jogged':s==='rest'?'rest day':'not logged'}">${d}${s==='done'?ic('check'):s==='rest'?'R':''}</button>`}).join('');
$('#log').innerHTML=jogs.length?jogs.slice().reverse().map(j=>`<div class="card"><b>${j.date}</b> - ${j.km} km, ${j.time}${j.pace?', '+j.pace+' /km':''}<br>${j.spot}${j.note?'<br>'+j.note.replace(/</g,'&lt;'):''}</div>`).join(''):'<div class="empty-box"><p>No jogs yet this November 2026. Hydrate muna, then go!</p><button class="btn" id="startCta">Start your first jog</button></div>';
const items=['Water / electrolytes','Reflective gear or light','Charged phone','Quick warm-up'],td=new Date().toDateString();if(chk.d!==td)chk={d:td,v:[]};
$('#check').innerHTML=items.map((x,i)=>`<li><label><input type="checkbox" data-c="${i}" ${chk.v.includes(i)?'checked':''}> ${x}</label></li>`).join('')}
/* timer */
let el=0,iv=null,wl=null,lastHyd=0;const pad=n=>String(n).padStart(2,'0'),hms=s=>`${pad(s/3600|0)}:${pad(s/60%60|0)}:${pad(s%60)}`;
async function lock(on){try{if(on&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');$('#lock').hidden=false}else if(wl){await wl.release();wl=null;$('#lock').hidden=true}}catch{}}
function tick(){el++;if(el%60===0)$('#tlive').textContent=Math.floor(el/60)+' minutes elapsed';$('#clock').textContent=hms(el);if(el-lastHyd>=900){lastHyd=el;toast('Hydrate muna! 15-minute checkpoint');vib([100,50,100]);if(set.voice)say('Time to hydrate')}}
function pace(){const k=parseFloat($('#km').value);$('#pace').textContent=k>0&&el>0?'Pace: '+hms(Math.round(el/k)).slice(3)+' per km':''}
/* notifications */
async function notify(t,b){if(!('Notification'in window)){toast(b);return false}if(Notification.permission==='default')await Notification.requestPermission();if(Notification.permission!=='granted'){toast('Notifications blocked. '+b);return false}
try{const r=await navigator.serviceWorker.getRegistration();r?await r.showNotification(t,{body:b,icon:'./icons/icon-192.png',badge:'./icons/icon-96.png',tag:'pja'}):new Notification(t,{body:b,icon:'./icons/icon-192.png'});vib([200,100,200]);return true}catch{toast(b);return false}}
setInterval(()=>{if(!set.n)return;const n=new Date(),hm=pad(n.getHours())+':'+pad(n.getMinutes()),k=n.toDateString()+hm;if((hm===set.tm||hm===set.ta)&&LS('pja_last','')!==k){SV('pja_last',k);notify('Pinoy Jogger Alert',brief())}},30000);
/* events */
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
if(t.dataset.f){flt=t.dataset.f;spots();vib(15)}
else if(t.dataset.fav){const i=+t.dataset.fav;fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];SV('pja_fav',fav);spots()}
else if(t.dataset.d){const d=t.dataset.d,n={none:'done',done:'rest',rest:'none'}[days[d]||'none'];n==='none'?delete days[d]:days[d]=n;SV('pja_days',days);tracker();vib(15)}});
document.addEventListener('change',e=>{if(e.target.dataset.c!==undefined){const i=+e.target.dataset.c;chk.v=e.target.checked?[...chk.v,i]:chk.v.filter(x=>x!==i);SV('pja_chk',chk)}});
function ics(){const f=t=>t.replace(':','')+'00',pad2=n=>String(n).padStart(2,'0');
const ev=(id,t,sum)=>['BEGIN:VEVENT','UID:pja-'+id+'-nov2026@githubbest729.github.io','DTSTAMP:20261101T000000Z','DTSTART;TZID=Asia/Manila:20261101T'+f(t),'DURATION:PT45M','RRULE:FREQ=DAILY;COUNT=30','SUMMARY:'+sum,'DESCRIPTION:Laban\\, Ka-Jogger! Check the app for today Pasig weather.','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+sum,'TRIGGER:PT0S','END:VALARM','END:VEVENT'];
const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pinoy Jogger Alert//EN','CALSCALE:GREGORIAN','BEGIN:VTIMEZONE','TZID:Asia/Manila','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0800','TZOFFSETTO:+0800','TZNAME:PST','END:STANDARD','END:VTIMEZONE',...ev('am',set.tm,'Morning jog - Pinoy Jogger'),...ev('pm',set.ta,'Afternoon jog - Pinoy Jogger'),'END:VCALENDAR'];
const b=new Blob([L.join('\r\n')+'\r\n'],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='pinoy-jogger-nov-2026.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Calendar file downloaded. Open it to add alarms.');vib(60)}
$('#ics').onclick=$('#ics2').onclick=ics;
document.addEventListener('click',e=>{if(e.target.id==='startCta'){$('#clock').scrollIntoView({behavior:'smooth',block:'center'});$('#tstart').focus()}});
$('#hrefresh').onclick=$('#refresh').onclick=()=>{vib(20);load()};
$('#share').onclick=async()=>{const text=brief()+' '+location.href;try{navigator.share?await navigator.share({title:'Pinoy Jogger Alert',text}):(await navigator.clipboard.writeText(text),toast('Copied to clipboard'))}catch{}};
$('#locate').onclick=()=>{if(!navigator.geolocation)return toast('Location not supported');navigator.geolocation.getCurrentPosition(p=>{pos={lat:p.coords.latitude,lon:p.coords.longitude};spots();toast('Nearest spot highlighted')},()=>toast('Location permission denied'),{timeout:8000})};
$('#tstart').onclick=()=>{if(iv)return;iv=setInterval(tick,1000);$('#tstart').disabled=true;$('#tpause').disabled=$('#tstop').disabled=false;lock(true);vib(200);if(set.voice)say('Laban, Ka-Jogger!')};
$('#tpause').onclick=()=>{clearInterval(iv);iv=null;$('#tstart').disabled=false;$('#tstart').textContent='Resume';$('#tpause').disabled=true;lock(false);vib(80);pace()};
$('#tstop').onclick=()=>{clearInterval(iv);iv=null;$('#tstart').disabled=false;$('#tstart').textContent='Start';$('#tpause').disabled=$('#tstop').disabled=true;lock(false);vib([200,100,200,100,200]);pace();if(set.voice)say('Nice run!')};
$('#km').oninput=pace;
$('#save').onclick=()=>{const k=parseFloat($('#km').value);const er=$('#kmerr');if(!(k>0)){er.hidden=false;er.textContent='Enter a distance above 0 km, for example 3.5.';$('#km').setAttribute('aria-invalid','true');$('#km').focus();return}er.hidden=true;$('#km').removeAttribute('aria-invalid');const n=new Date(),d=n.getFullYear()===2026&&n.getMonth()===10?n.getDate():null;
jogs.push({date:n.toLocaleDateString(),km:k,time:hms(el),pace:el>0?hms(Math.round(el/k)).slice(3):'',spot:$('#spotsel').value,note:$('#note').value});SV('pja_jogs',jogs);if(d){days[d]='done';SV('pja_days',days)}
el=0;$('#clock').textContent='00:00:00';$('#km').value='';$('#note').value='';$('#pace').textContent='';tracker();toast('Jog saved. Galing!');vib(100)};
$('#theme').onchange=e=>{set.theme=e.target.value;save();theme()};
$('#oNotif').onchange=async e=>{set.n=e.target.checked;if(set.n&&'Notification'in window&&Notification.permission==='default')await Notification.requestPermission();save();toast(set.n?'Daily alerts on':'Daily alerts off')};
$('#tm').onchange=e=>{set.tm=e.target.value;save()};$('#ta').onchange=e=>{set.ta=e.target.value;save()};
$('#oHap').onchange=e=>{set.hap=e.target.checked;save();vib(50)};$('#oVoice').onchange=e=>{set.voice=e.target.checked;save()};
$('#test').onclick=()=>notify('Pinoy Jogger test alert','Hydrate muna! '+brief());
$('#speak').onclick=()=>'speechSynthesis'in window?say(brief()):toast('Voice not supported');
/* install + SW */
let dp=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#install').hidden=false});
$('#install').onclick=async()=>{if(dp){dp.prompt();await dp.userChoice;dp=null;$('#install').hidden=true}};
addEventListener('appinstalled',()=>toast('Installed. Laban!'));
let dlgInit=0;const ios=/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone;if(ios&&!LS('pja_ios',0)){setTimeout(()=>{opener=document.activeElement;try{dlg.showModal();$('#iosOk').focus()}catch{}SV('pja_ios',1)},2500)}
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').then(r=>{r.addEventListener('updatefound',()=>{const n=r.installing;n&&n.addEventListener('statechange',()=>{if(n.state==='installed'&&navigator.serviceWorker.controller){const b=$('#banner');b.hidden=false;b.setAttribute('role','status');b.innerHTML='<span>New version available</span><button class="btn">Update now</button>';b.querySelector('button').onclick=()=>{n.postMessage({type:'SKIP_WAITING'});navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})}}})})}).catch(()=>{}));
navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='GOTO')location.hash=e.data.hash});
/* modal */
const dlg=$('#ios');let opener=null;const closeD=()=>{dlg.close();opener&&opener.focus&&opener.focus()};$('#iosOk').onclick=closeD;dlg.addEventListener('cancel',e=>{e.preventDefault();closeD()});dlg.addEventListener('keydown',e=>{if(e.key==='Tab'){const f=dlg.querySelectorAll('button,a,input');if(f.length===1){e.preventDefault();f[0].focus()}}});
$('#themeBtn').onclick=()=>{const o=['system','light','dark'];set.theme=o[(o.indexOf(set.theme)+1)%3];save();$('#theme').value=set.theme;theme();toast('Theme: '+set.theme)};
$('#hl').onclick=()=>$('#hours').scrollBy({left:-252,behavior:'smooth'});$('#hr2').onclick=()=>$('#hours').scrollBy({left:252,behavior:'smooth'});
if(!navigator.vibrate){$('#oHap').disabled=true;set.hap=false;$('#hapNote').textContent='Not supported on this iPhone or browser. Haptics are unavailable here.'}
if(!('wakeLock'in navigator))$('#wlNote').textContent='Screen wake lock is not supported on this iOS version (needs iOS 18.4+). Keep screen auto-lock off during timed runs.';
/* init */
$('#theme').value=set.theme;$('#oNotif').checked=set.n;$('#tm').value=set.tm;$('#ta').value=set.ta;$('#oHap').checked=set.hap;$('#oVoice').checked=set.voice;
theme();route();spots();tracker();render();load();
})();