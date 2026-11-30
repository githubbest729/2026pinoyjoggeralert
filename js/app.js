(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const set=LS('pja_set',{theme:'system',n:false,tm:'05:00',ta:'16:30',hap:true,voice:false});const save=()=>SV('pja_set',set);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2600)};
const vib=p=>{if(set.hap&&navigator.vibrate)navigator.vibrate(p)};
const say=t=>{if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(t);u.lang='en-PH';speechSynthesis.cancel();speechSynthesis.speak(u)}};
/* theme */
function theme(){document.documentElement.dataset.sun=set.sun?'on':'off';document.documentElement.dataset.bs=set.bs?'on':'off';const d=set.theme==='dark'||(set.theme==='system'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.dataset.t=d?'dark':'light';$$('meta[name=theme-color]').forEach(m=>m.content=d?'#0D1720':'#EEF1F0')}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
/* routing */
const V=['alert','times','spots','tracker','settings'];
function route(){const[hh,q]=location.hash.slice(1).split('?'),v=V.includes(hh)?hh:'alert',sp=new URLSearchParams(q||'');$$('[data-view]').forEach(s=>s.classList.toggle('on',s.id===v));$$('.nav a').forEach(a=>a.dataset.v===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0);
const dl=$('#dl');dl.hidden=true;if(v==='alert'&&sp.get('speak')==='1'){dl.hidden=false;dl.setAttribute('role','status');dl.innerHTML='<span>Read today\'s Pasig alert aloud?</span><button class="btn" id="dlgo">Read aloud</button>';$('#dlgo').onclick=()=>{say(brief());dl.hidden=true}}
if(v==='tracker'&&sp.get('start')==='1')requestAnimationFrame(()=>{$('#clock').scrollIntoView({block:'center'});$('#tstart').focus()})}
addEventListener('hashchange',route);
/* weather */
const FB={temperature:25,apparent:27,humidity:74,rain:20,wind:16,uv:7,aqi:45,pm:13,sunrise:'06:18',sunset:'17:38',hourly:Array.from({length:24},(_,h)=>{const q=Math.round(26.5+3.5*Math.sin((h-9)/24*2*Math.PI));return{h,t:q,a:q+(h>9&&h<17?3:1),r:h>14&&h<19?25:10,uv:h>9&&h<15?9:h>6&&h<17?3:0}}),live:false,at:null};
let W=LS('pja_w',null)||FB;
async function load(){$('#status').setAttribute('aria-busy','true');$('#status').innerHTML='<div class="skel"></div>';
try{const [a,b]=await Promise.all([fetch('https://api.open-meteo.com/v1/forecast?latitude=14.5764&longitude=121.0851&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation&hourly=temperature_2m,apparent_temperature,precipitation_probability,uv_index&daily=sunrise,sunset&timezone=Asia%2FManila&forecast_days=1').then(r=>r.json()),fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=14.5764&longitude=121.0851&current=pm2_5,us_aqi&timezone=Asia%2FManila').then(r=>r.json())]);
W={temperature:Math.round(a.current.temperature_2m),apparent:Math.round(a.current.apparent_temperature),humidity:a.current.relative_humidity_2m,rain:Math.max(...a.hourly.precipitation_probability),wind:Math.round(a.current.wind_speed_10m),uv:Math.round(Math.max(...a.hourly.uv_index)),aqi:b.current.us_aqi,pm:b.current.pm2_5,sunrise:a.daily.sunrise[0].slice(11),sunset:a.daily.sunset[0].slice(11),hourly:a.hourly.time.map((t,i)=>({h:i,t:Math.round(a.hourly.temperature_2m[i]),a:Math.round(a.hourly.apparent_temperature[i]),r:a.hourly.precipitation_probability[i]||0,uv:Math.round(a.hourly.uv_index[i])})),live:true,at:new Date().toISOString()};SV('pja_w',W)}
catch{W=LS('pja_w',null)||FB;W.live=false;toast('Offline - showing cached data')}
if(demo!=='live')W=demoW(demo);render();$('#status').setAttribute('aria-busy','false')}
const ic=(n,c='')=>`<svg class="ic ${c}" width="24" height="24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fmt=h=>(h%12||12)+(h<12?' AM':' PM');
function go(h){return h.a>=38||h.r>=60||h.uv>=8?['Skip','x',2]:h.a>=32||h.r>=30||h.uv>=6?['Caution','alert',1]:['Go','check',0]}
const RUN=h=>(h>=5&&h<=8)||(h>=16&&h<=20);
function lvl(){const nh=new Date().getHours();let hs=W.hourly.filter(x=>RUN(x.h)&&x.h>=nh-1);if(!hs.length)hs=W.hourly.filter(x=>RUN(x.h));const n=hs.length,s=hs.filter(x=>go(x)[2]===2).length,c=hs.filter(x=>go(x)[2]===1).length;
if(s===n||W.apparent>=41)return['r','RED - Hold','Heavy rain, heat or UV across your jog windows. Do an indoor workout today.','ban'];
if(s>n/2||W.aqi>100)return['o','ORANGE - Weather watch','Most windows are risky. Pick the one Go hour, or go very early.','alert'];
if(s>0||c>0)return['a','AMBER - Caution','Some hours are warm, humid or showery. Shorten your route and bring water. Hydrate muna!','drop'];
return['g','GREEN - Go jog','Cool Amihan breeze and low rain chance. Laban, Ka-Jogger!','check']}
const TG=['g','a','r'],TL=['Ideal','Caution','Skip / Hold'],TI=['check','alert','x'];
function tipHtml(times){const n=new Date(),mo=n.getMonth(),d=n.getDate(),mins=n.getHours()*60+n.getMinutes(),dj=mo===11||mo===0,T=[];
if(dj&&(times||(mins>=300&&mins<380)))T.push(['alert','Still dark until about 6:15 to 6:25 AM. Wear reflective gear or a clip light.']);
if(mo===11&&d>=16&&d<=24)T.push(['pin','Simbang Gabi: expect heavier foot and vehicle traffic near churches from 4:00 to 5:30 AM. Choose a quieter route.']);
if((mo===11&&d===31)||(mo===0&&d<=2))T.push(['leaf','New Year fireworks: smoke can raise PM2.5. Check the AQI (now '+W.aqi+') before your morning jog.']);
if(W.rain>=50)T.push(['cloud','Amihan and La Nina rain: wet pavement and flooded streets are likely. Slow down and avoid low underpasses.']);
return T.map(([i,x])=>`<p class="tip">${ic(i)}<span>${x}</span></p>`).join('')}
function render(){const[l,t,d,i]=lvl();const s=$('#status');s.className='hero s-'+l;
s.innerHTML=`<div class="hero-top"><span class="tag t-${l}">${ic(i)} ${t}</span><span class="cap">Pasig City</span></div><div class="big"><span class="num">${W.temperature}°C</span><span class="feels">Feels like <b class="num">${W.apparent}°C</b></span></div><p class="advice">${d}</p>${(W.apparent>=33||W.temperature>=33)?`<p class="tip">${ic('alert')}<span>Phone care: keep your phone shaded. iPhone operating limit is 35°C.</span></p>`:''}<p class="cap">${W.demo?'Demo simulation':W.live?'Live data':'Offline cached data'}</p>`;
$('#stats').innerHTML=[['cloud','Rain chance',W.rain+'%'],['drop','Humidity',W.humidity+'%'],['wind','Wind',W.wind+' km/h'],['sun','UV index',W.uv],['leaf','AQI',W.aqi],['leaf','PM2.5',Math.round(W.pm)],['sun','Sunrise',W.sunrise],['moon','Sunset',W.sunset]].map(([n,a,b])=>`<div>${ic(n)}<b class="num">${b}</b><span>${a}</span></div>`).join('');
$('#stamp').textContent=W.demo?'Simulated data for demo':(W.live?'Updated ':'Cached - ')+(W.at?new Date(W.at).toLocaleTimeString():'built-in Amihan season estimate');
const p=$('#pill');p.className='tag '+(W.demo?'t-o':W.live?'t-g':'t-a');p.innerHTML=W.demo?'Demo':W.live?'Live':'Cached';$('#demoBadge').hidden=!W.demo;$('#tipsA').innerHTML=tipHtml(false);$('#tipsT').innerHTML=tipHtml(true);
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
$('#spotlist').innerHTML=L.length?L.map((s,i)=>`<article class="spot"><h3>${s.n}${pos&&i===0?' (nearest)':''}</h3><p>${s.a}${s.d!=null?' - '+s.d.toFixed(1)+' km away':''}</p><p class="cap">${s.surf}. ${s.light}. ${s.fee}. ${s.fac}. Safety: ${s.safe}. Best: ${s.best}.</p><div class="row"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lon}">Google Maps</a><a class="btn alt" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${s.lat},${s.lon}&dirflg=w&q=${encodeURIComponent(s.n).replace(/%20/g,'+')}">Apple Maps</a><button class="btn alt" data-fav="${s.id}" aria-pressed="${fav.includes(s.id)}">${fav.includes(s.id)?ic('star','filled')+' Saved':ic('star')+' Save'}</button></div></article>`).join(''):'<div class="empty-box"><p>No spots match this filter.</p><button class="btn" data-f="all">Reset filters</button></div>';
$('#spotsel').innerHTML=SP.map(s=>`<option>${s.n}</option>`).join('')}
/* tracker */
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad2=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate()),pl=n=>n+(n===1?' day':' days');
const legacyIso=q=>{const d=new Date(q.date),s=isNaN(d)?'':ymd(d);return s.startsWith('2026-11')?s:'2026-11-30'};
let chk=LS('pja_chk',{d:'',v:[]}),days,jogs;
(()=>{let d2=LS('pja_days2',null);if(d2===null){const old=LS('pja_days',{});d2={};Object.keys(old).forEach(k=>{if(+k>=1&&+k<=30&&['done','rest'].includes(old[k]))d2['2026-11-'+pad2(+k)]=old[k]});SV('pja_days2',d2)}
const js=LS('pja_jogs',[]);let ch=false;js.forEach(q=>{if(!q.iso){q.iso=legacyIso(q);ch=true}});if(ch)SV('pja_jogs',js);jogs=js;days=d2})();
let view=(()=>{const n=new Date();return{y:n.getFullYear(),m:n.getMonth()}})();
const isoNum=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/864e5,isoStr=n=>new Date(n*864e5).toISOString().slice(0,10);
function streak(){const t0=ymd(new Date());let x=isoNum(t0);if(days[t0]!=='done')x--;let n=0;while(days[isoStr(x)]==='done'){n++;x--}return n}
function bestStreak(y,m){const p=y===undefined?'':y+'-'+pad2(m+1),ks=Object.keys(days).filter(k=>days[k]==='done'&&k.startsWith(p)).map(isoNum).sort((a,b)=>a-b);let b=0,c=0,l=-9;ks.forEach(k=>{c=k===l+1?c+1:1;l=k;b=Math.max(b,c)});return b}
function tracker(){const{y,m}=view,pre=y+'-'+pad2(m+1),N=new Date(y,m+1,0).getDate(),off=new Date(y,m,1).getDay(),mn=MN[m]+' '+y,td0=ymd(new Date());
const mj=jogs.map((q,i)=>({q,i})).filter(o=>o.q.iso.startsWith(pre)),km=mj.reduce((s,o)=>s+o.q.km,0),done=Object.keys(days).filter(k=>k.startsWith(pre)&&days[k]==='done').length,goal=set.goal||60;
$('#mlabel').textContent=mn;
$('#sum').innerHTML=`<div>Current streak<b>${pl(streak())}</b></div><div>Best streak<b>${pl(bestStreak())}</b></div><div>Days jogged<b>${done}</b></div><div>Total<b>${km.toFixed(1)} km</b></div>`;
const p=Math.min(100,Math.round(km/goal*100));$('#bar').setAttribute('aria-valuenow',p);$('#bar i').style.width=p+'%';$('#goal').textContent=`${mn} goal ${goal} km: ${p}%`;
$('#cal').innerHTML=['S','M','T','W','T','F','S'].map(x=>`<b class="cap" aria-hidden="true">${x}</b>`).join('')+'<span></span>'.repeat(off)+Array.from({length:N},(_,i)=>{const d=i+1,iso=pre+'-'+pad2(d),s=days[iso]||'none';return`<button data-d="${iso}" data-s="${s}"${iso===td0?' aria-current="date"':''} aria-label="${MN[m]} ${d}, ${s==='done'?'jogged':s==='rest'?'rest day':'not logged'}">${d}${s==='done'?ic('check'):s==='rest'?'R':''}</button>`}).join('');
$('#log').innerHTML=mj.length?mj.slice().reverse().map(o=>{const j=o.q;return`<div class="card"><b>${j.date}</b> - ${j.km} km, ${j.time}${j.pace?', '+j.pace+' /km':''}<br>${j.spot}${j.note?'<br>'+j.note.replace(/</g,'&lt;'):''}<div class="row"><button class="btn alt" data-hc="${o.i}">Copy for Apple Health</button></div></div>`}).join(''):`<div class="empty-box"><p>No jogs logged in ${mn} yet. Hydrate muna, then go!</p><button class="btn" id="startCta">Start a jog</button></div>`;
const items=['Water / electrolytes','Reflective gear or light','Charged phone','Quick warm-up'],td=new Date().toDateString();if(chk.d!==td)chk={d:td,v:[]};
$('#check').innerHTML=items.map((x,i)=>`<li><label><input type="checkbox" data-c="${i}" ${chk.v.includes(i)?'checked':''}> ${x}</label></li>`).join('')}
$('#mprev').onclick=()=>{view=view.m===0?{y:view.y-1,m:11}:{y:view.y,m:view.m-1};tracker()};
$('#mnext').onclick=()=>{view=view.m===11?{y:view.y+1,m:0}:{y:view.y,m:view.m+1};tracker()};
/* timer */
let el=0,iv=null,wl=null,lastHyd=0;const pad=n=>String(n).padStart(2,'0'),hms=s=>`${pad(s/3600|0)}:${pad(s/60%60|0)}:${pad(s%60)}`;
async function lock(on){try{if(on&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');$('#lock').hidden=false}else if(wl){await wl.release();wl=null;$('#lock').hidden=true}}catch{}}
function tick(){el++;if(el%60===0)$('#tlive').textContent=Math.floor(el/60)+' minutes elapsed';$('#clock').textContent=hms(el);if(gpsId!==null&&el%2===0)gpsUi();if(motion)cadUi();if(el-lastHyd>=900){lastHyd=el;chime('hyd');toast('Hydrate muna! 15-minute checkpoint');vib([100,50,100]);if(set.voice)say('Time to hydrate')}}
function pace(){const k=parseFloat($('#km').value);$('#pace').textContent=k>0&&el>0?'Pace: '+hms(Math.round(el/k)).slice(3)+' per km':''}
/* notifications */
async function notify(t,b){if(!('Notification'in window)){toast(b);return false}if(Notification.permission==='default')await Notification.requestPermission();if(Notification.permission!=='granted'){toast('Notifications blocked. '+b);return false}
try{const r=await navigator.serviceWorker.getRegistration();r?await r.showNotification(t,{body:b,icon:'./icons/icon-192.png',badge:'./icons/icon-96.png',tag:'pja'}):new Notification(t,{body:b,icon:'./icons/icon-192.png'});vib([200,100,200]);return true}catch{toast(b);return false}}
setInterval(()=>{if(!set.n)return;const n=new Date(),hm=pad(n.getHours())+':'+pad(n.getMinutes()),k=n.toDateString()+hm;if((hm===set.tm||hm===set.ta)&&LS('pja_last','')!==k){SV('pja_last',k);notify('Pinoy Jogger Alert',brief())}},30000);
/* events */
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
if(t.dataset.f){flt=t.dataset.f;spots();vib(15)}
else if(t.dataset.fav){const i=+t.dataset.fav;fav=fav.includes(i)?fav.filter(x=>x!==i):[...fav,i];SV('pja_fav',fav);spots()}
else if(t.dataset.hc!==undefined){const q=jogs[+t.dataset.hc];const tx=`Workout: Running\nDate: ${q.date}\nDistance: ${q.km} km\nDuration: ${q.time}\n${q.pace?'Pace: '+q.pace+' /km\n':''}Spot: ${q.spot}\nSource: Pinoy Jogger Alert`;try{await navigator.clipboard.writeText(tx);toast('Copied. Run your Log Workout shortcut.')}catch{toast('Copy failed. Allow clipboard access and try again.')}}
else if(t.dataset.d){const d=t.dataset.d,n={none:'done',done:'rest',rest:'none'}[days[d]||'none'];n==='none'?delete days[d]:days[d]=n;SV('pja_days2',days);tracker();vib(15)}});
document.addEventListener('change',e=>{if(e.target.dataset.c!==undefined){const i=+e.target.dataset.c;chk.v=e.target.checked?[...chk.v,i]:chk.v.filter(x=>x!==i);SV('pja_chk',chk)}});
const MON3=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function ics(r){const[Y,M,D]=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila'}).format(new Date()).split('-').map(Number),t0=Date.UTC(Y,M-1,D)/864e5,endS=Date.UTC(2027,0,31)/864e5;
let st=t0,n=90,fn='pinoy-jogger-next90-'+Y+pad2(M)+pad2(D)+'.ics',nm='Next 90 days';
if(r==='season'&&t0<=endS){st=Math.max(t0,Date.UTC(2026,11,1)/864e5);n=endS-st+1;fn='pinoy-jogger-dec2026-jan2027.ics';nm='Dec 2026 - Jan 2027'}
else if(r==='month'){n=Date.UTC(Y,M,0)/864e5-t0+1;fn='pinoy-jogger-'+MON3[M-1]+Y+'.ics';nm=MN[M-1]+' '+Y}
const sd=isoStr(st).replace(/-/g,''),stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,''),f=x=>x.replace(':','')+'00';
const ev=(id,tm,sum)=>['BEGIN:VEVENT','UID:pja-'+id+'-'+sd+'@githubbest729.github.io','DTSTAMP:'+stamp,'DTSTART;TZID=Asia/Manila:'+sd+'T'+f(tm),'DURATION:PT45M','RRULE:FREQ=DAILY;COUNT='+n,'SUMMARY:'+sum,'DESCRIPTION:Laban\\, Ka-Jogger! Check Pinoy Jogger Alert for today Pasig weather.','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+sum,'TRIGGER:PT0S','END:VALARM','END:VEVENT'];
const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pinoy Jogger Alert//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:Pinoy Jogger Alert - '+nm,'BEGIN:VTIMEZONE','TZID:Asia/Manila','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0800','TZOFFSETTO:+0800','TZNAME:PST','END:STANDARD','END:VTIMEZONE',...ev('am',set.tm,'Morning jog - Pinoy Jogger'),...ev('pm',set.ta,'Afternoon jog - Pinoy Jogger'),'END:VCALENDAR'];
dlBlob(new Blob([L.join('\r\n')+'\r\n'],{type:'text/calendar'}),fn);toast('Calendar file downloaded ('+n+' days). Open it to add alarms.');vib(60)}
const dr=new Date().toISOString()<'2027-02-01'?'season':'90';['','2'].forEach(k=>{$('#icsRange'+k).value=dr;$('#icsRange'+k).onchange=e=>{$('#icsRange'+(k?'':'2')).value=e.target.value}});
$('#ics').onclick=()=>ics($('#icsRange').value);$('#ics2').onclick=()=>ics($('#icsRange2').value);
document.addEventListener('click',e=>{if(e.target.id==='startCta'){$('#clock').scrollIntoView({behavior:'smooth',block:'center'});$('#tstart').focus()}});
$('#hrefresh').onclick=$('#refresh').onclick=()=>{vib(20);load()};
$('#share').onclick=async()=>{const text=brief()+' '+location.href;try{navigator.share?await navigator.share({title:'Pinoy Jogger Alert',text}):(await navigator.clipboard.writeText(text),toast('Copied to clipboard'))}catch{}};
$('#locate').onclick=()=>{if(!navigator.geolocation)return toast('Location not supported');navigator.geolocation.getCurrentPosition(p=>{pos={lat:p.coords.latitude,lon:p.coords.longitude};spots();toast('Nearest spot highlighted')},()=>toast('Location permission denied'),{timeout:8000})};
$('#tstart').onclick=()=>{if(iv)return;ac();chime('start');startSensors();iv=setInterval(tick,1000);$('#tstart').disabled=true;$('#tpause').disabled=$('#tstop').disabled=false;lock(true);vib(200);if(set.voice)say('Laban, Ka-Jogger!')};
$('#tpause').onclick=()=>{stopSensors();clearInterval(iv);iv=null;$('#tstart').disabled=false;$('#tstart').textContent='Resume';$('#tpause').disabled=true;lock(false);vib(80);pace()};
$('#tstop').onclick=()=>{chime('end');stopSensors();clearInterval(iv);iv=null;$('#tstart').disabled=false;$('#tstart').textContent='Start';$('#tpause').disabled=$('#tstop').disabled=true;lock(false);vib([200,100,200,100,200]);pace();if(set.voice)say('Nice run!')};
$('#km').oninput=pace;
$('#save').onclick=()=>{const k=parseFloat($('#km').value);const er=$('#kmerr');if(!(k>0)){er.hidden=false;er.textContent='Enter a distance above 0 km, for example 3.5.';$('#km').setAttribute('aria-invalid','true');$('#km').focus();return}er.hidden=true;$('#km').removeAttribute('aria-invalid');const n=new Date(),d=ymd(n);
jogs.push({iso:ymd(n),date:n.toLocaleDateString(),km:k,time:hms(el),pace:el>0?hms(Math.round(el/k)).slice(3):'',spot:$('#spotsel').value,note:$('#note').value});SV('pja_jogs',jogs);if(d){days[d]='done';SV('pja_days2',days)}
el=0;trk=[];gkm=0;steps=0;stepT=[];$('#clock').textContent='00:00:00';$('#km').value='';$('#note').value='';$('#pace').textContent='';view={y:n.getFullYear(),m:n.getMonth()};tracker();toast('Jog saved. Galing!');vib(100)};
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
$('#themeBtn').onclick=()=>{const o=['system','light','dark'];set.theme=o[(o.indexOf(set.theme)+1)%3];save();$('#theme').value=set.theme;$('#oSnd').checked=set.snd!==false;$('#oSun').checked=!!set.sun;$('#oBs').checked=!!set.bs;theme();toast('Theme: '+set.theme)};
$('#hl').onclick=()=>$('#hours').scrollBy({left:-252,behavior:'smooth'});$('#hr2').onclick=()=>$('#hours').scrollBy({left:252,behavior:'smooth'});
if(!navigator.vibrate){$('#oHap').disabled=true;set.hap=false;$('#hapNote').textContent='Not supported on this iPhone or browser. Haptics are unavailable here.'}

/* audio */
let AC=null;const ac=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch{}return AC};
function tone(f,t,d,v=.2,ty='sine'){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),n=c.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(c.destination);o.start(n);o.stop(n+d+.05)}
const CH={start:[[660,0],[880,.12],[1175,.24]],hyd:[[880,0],[660,.18]],end:[[1175,0],[880,.12],[660,.24],[523,.36]],lap:[[988,0]]};
function chime(k){if(set.snd===false)return;(CH[k]||[]).forEach(([f,t])=>tone(f,t,.22))}
let mi=null;function metro(on){clearInterval(mi);mi=null;const b=$('#metro');b.setAttribute('aria-pressed',on);b.textContent=on?'Stop metronome':'Start metronome';if(on){ac();const bpm=+$('#bpm').value;tone(1000,0,.06,.25,'square');mi=setInterval(()=>tone(1000,0,.06,.25,'square'),60000/bpm)}}
$('#metro').onclick=()=>metro(!mi);$('#bpm').onchange=()=>{if(mi)metro(true)};
/* sensors */
let gpsId=null,trk=[],gkm=0,motion=false,steps=0,stepT=[],lastStep=0,lastMag=0;
function onMotion(e){const a=e.accelerationIncludingGravity;if(!a)return;const m=Math.hypot(a.x||0,a.y||0,a.z||0),n=Date.now();if(m>12.5&&lastMag<=12.5&&n-lastStep>280){lastStep=n;steps++;stepT.push(n);stepT=stepT.filter(x=>n-x<15000)}lastMag=m}
function cadUi(){const n=Date.now(),r=stepT.filter(x=>n-x<15000);const spm=r.length>3?Math.round((r.length-1)/((r[r.length-1]-r[0])/60000)):0;$('#cadOut').textContent=`Steps ${steps}, cadence ${spm} SPM`}
$('#cad').onchange=async e=>{const n=$('#cadNote');if(!e.target.checked){motion=false;n.textContent='';return}
if(!('DeviceMotionEvent'in window)){e.target.checked=false;n.textContent='Motion sensors are not available on this device or browser.';return}
try{if(typeof DeviceMotionEvent.requestPermission==='function'){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted'){e.target.checked=false;n.textContent='Motion access was denied. On iPhone, reopen the page and allow Motion and Orientation access.';return}}}catch{e.target.checked=false;n.textContent='Could not get motion permission. Tap the toggle again.';return}
motion=true;n.textContent='Cadence on. Keep your phone in a pocket or armband.';if(iv)startSensors()};
function gpsUi(){$('#pace').textContent=`GPS ${gkm.toFixed(2)} km`+(gkm>0&&el>0?`, pace ${hms(Math.round(el/gkm)).slice(3)} per km`:'')}
function startSensors(){if(motion)addEventListener('devicemotion',onMotion);if($('#gps').checked&&gpsId===null){if(!navigator.geolocation){$('#cadNote').textContent='GPS is not available here.';return}
gpsId=navigator.geolocation.watchPosition(p=>{const c=p.coords;if(c.accuracy>35)return;const pt={lat:c.latitude,lon:c.longitude,t:p.timestamp,e:c.altitude};const l=trk[trk.length-1];if(l){const d=dist(l.lat,l.lon,pt.lat,pt.lon);if(d<.003)return;gkm+=d}trk.push(pt);$('#km').value=gkm.toFixed(2);gpsUi()},()=>{$('#cadNote').textContent='GPS permission denied or signal lost. Enter distance by hand.'},{enableHighAccuracy:!set.bs,maximumAge:set.bs?10000:1000,timeout:20000})}}
function stopSensors(){removeEventListener('devicemotion',onMotion);if(gpsId!==null){navigator.geolocation.clearWatch(gpsId);gpsId=null}}
$('#gpx').onclick=()=>{const er=$('#gpxErr');if(!trk.length){er.hidden=false;er.textContent='No GPS points yet. Turn on live GPS and start a jog outdoors first.';return}er.hidden=true;
const x='<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Pinoy Jogger Alert" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Pinoy Jogger '+new Date().toLocaleDateString()+'</name><trkseg>'+trk.map(p=>`<trkpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}">${p.e!=null?'<ele>'+p.e.toFixed(1)+'</ele>':''}<time>${new Date(p.t).toISOString()}</time></trkpt>`).join('')+'</trkseg></trk></gpx>';
dlBlob(new Blob([x],{type:'application/gpx+xml'}),'pinoy-jogger.gpx')};
function dlBlob(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
/* photo card */
let photoImg=null,cardBlob=null;
$('#photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{photoImg=im;$('#photoName').textContent='Photo ready: '+f.name;URL.revokeObjectURL(im.src)};im.onerror=()=>{$('#photoName').textContent='Could not read that photo. Try another.'};im.src=URL.createObjectURL(f)};
$('#mkcard').onclick=()=>{const er=$('#cardErr'),last=jogs[jogs.length-1],km=last?last.km:parseFloat($('#km').value);if(!(km>0)){er.hidden=false;er.textContent='Save a jog or enter a distance first, then create your card.';return}er.hidden=true;
const pc=last?last.pace:(el>0?hms(Math.round(el/km)).slice(3):''),sp=last?last.spot:$('#spotsel').value,cv=$('#cv'),x=cv.getContext('2d'),Wd=1080,Ht=1350,F='"Inter",system-ui,-apple-system,sans-serif';
x.fillStyle='#0D1720';x.fillRect(0,0,Wd,Ht);
if(photoImg){const k=Math.max(Wd/photoImg.width,Ht/photoImg.height),w=photoImg.width*k,h=photoImg.height*k;x.drawImage(photoImg,(Wd-w)/2,(Ht-h)/2,w,h)}else{const g=x.createLinearGradient(0,0,Wd,Ht);g.addColorStop(0,'#0E5A55');g.addColorStop(1,'#082F2E');x.fillStyle=g;x.fillRect(0,0,Wd,Ht)}
let g=x.createLinearGradient(0,Ht*.4,0,Ht);g.addColorStop(0,'rgba(8,20,28,0)');g.addColorStop(1,'rgba(8,20,28,.92)');x.fillStyle=g;x.fillRect(0,Ht*.4,Wd,Ht*.6);
g=x.createLinearGradient(0,0,0,260);g.addColorStop(0,'rgba(8,20,28,.8)');g.addColorStop(1,'rgba(8,20,28,0)');x.fillStyle=g;x.fillRect(0,0,Wd,260);
x.fillStyle='#F3F7F5';x.font='700 44px '+F;x.fillText('Pinoy Jogger Alert - Pasig',60,100);
const kt=km.toFixed(2);x.font='800 200px '+F;const kw=x.measureText(kt).width;x.fillText(kt,60,1030);x.font='600 60px '+F;x.fillText(' km',60+kw,1030);
x.font='600 48px '+F;x.fillText((pc?pc+' /km   ':'')+streak()+'-day streak',60,1110);
let t=sp;while(x.measureText(t).width>960&&t.length>4)t=t.slice(0,-2);if(t!==sp)t+='...';x.fillText(t,60,1180);
const[,lv]=lvl();x.fillStyle='#5CCBC0';x.fillText('Pasig '+W.temperature+'\u00b0C - '+lv,60,1250);x.fillStyle='#A5B4BE';x.font='500 36px '+F;x.fillText('Laban, Ka-Jogger!',60,1310);
cv.hidden=false;$('#cardAct').hidden=false;cv.toBlob(b=>{cardBlob=b;toast('Card ready')},'image/png')};
$('#cdl').onclick=()=>cardBlob&&dlBlob(cardBlob,'pinoy-jogger-card.png');
$('#cshare').onclick=async()=>{if(!cardBlob)return;const f=new File([cardBlob],'pinoy-jogger-card.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'Pinoy Jogger'});else{dlBlob(cardBlob,'pinoy-jogger-card.png');toast('Sharing not supported. PNG downloaded.')}}catch{}};
$('#oSnd').onchange=e=>{set.snd=e.target.checked;save();if(set.snd){ac();chime('lap')}};$('#oSun').onchange=e=>{set.sun=e.target.checked;save();theme()};$('#oBs').onchange=e=>{set.bs=e.target.checked;save();theme()};
$('#copyurl').onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+'#alert?speak=1');toast('Link copied')}catch{toast('Copy failed. Select the link and copy it.')}};
/* privacy lock */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),ub=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const sha=async x=>b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('pja:'+x)));
let LK=LS('pja_lock',null),hid=0;
const bioOK=async()=>{try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch{return false}};
const unerr=m=>{const e=$('#unerr');e.hidden=false;e.textContent=m};
function showLock(){if(!LK)return;$('#lockscr').hidden=false;$('main').inert=true;$('.nav').inert=true;$('#unpin').value='';$('#unerr').hidden=true;$('#unpin').focus()}
function hideLock(){$('#lockscr').hidden=true;$('main').inert=false;$('.nav').inert=false}
$('#unbio').onclick=async()=>{if(!LK||!LK.cred)return unerr('Face ID / Touch ID is not set up. Use your PIN.');try{const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:ub(LK.cred)}],userVerification:'required',timeout:60000}});if(a)hideLock()}catch{unerr('Face ID / Touch ID did not work. Use your PIN.')}};
$('#unbtn').onclick=async()=>{if(LK&&await sha($('#unpin').value)===LK.pin)hideLock();else unerr('That PIN is not right. Try again.')};
$('#unreset').onclick=()=>{if(confirm('Reset the lock? This also clears your jog log and settings on this device.')){Object.keys(localStorage).filter(k=>k.startsWith('pja_')).forEach(k=>localStorage.removeItem(k));location.reload()}};
$('#oLock').onchange=async e=>{const m=$('#lockMsg');if(!e.target.checked){LK=null;localStorage.removeItem('pja_lock');m.className='cap';m.textContent='Lock is off.';return}
const pin=$('#pin').value;if(!/^\d{4}$/.test(pin)){e.target.checked=false;m.className='err';m.textContent='Enter a 4-digit backup PIN first, then turn on the lock.';$('#pin').focus();return}
m.className='cap';let cred=null;if(await bioOK()){try{const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Pinoy Jogger Alert'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'jogger',displayName:'Pinoy Jogger'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});cred=b64(c.rawId)}catch{}}
LK={pin:await sha(pin),cred};SV('pja_lock',LK);$('#pin').value='';m.textContent=cred?'Lock is on with Face ID / Touch ID and your PIN.':'Lock is on with PIN only. Face ID / Touch ID was not set up.'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(LK&&hid&&Date.now()-hid>60000)showLock()});
/* demo, backup, recap */
let demo='live';
function demoW(k){const P={green:{t:27,a:28,r:10,q:38},amber:{t:31,a:34,r:25,q:55},orange:{t:33,a:36,r:40,q:135},red:{t:26,a:29,r:94,q:60}}[k];
return{temperature:P.t,apparent:P.a,humidity:k==='amber'?86:74,rain:P.r,wind:14,uv:9,aqi:P.q,pm:Math.round(P.q/3),sunrise:'05:58',sunset:'17:27',hourly:Array.from({length:24},(_,h)=>({h,t:P.t,a:P.a,r:P.r,uv:h>=10&&h<=15?9:h>=7&&h<=16?4:0})),live:false,demo:true,at:new Date().toISOString()}}
$('#demo').onchange=e=>{demo=e.target.value;if(demo==='live'){W=LS('pja_w',null)||FB;render();load()}else{W=demoW(demo);render()}toast(demo==='live'?'Demo off':'Demo: '+demo)};
const KEYS=['theme','n','tm','ta','hap','voice','snd','sun','bs','goal'];
$('#bkx').onclick=()=>{const o={app:'pinoy-jogger-alert',v:2,exported:new Date().toISOString(),jogs,days,fav,goal:set.goal||60,settings:Object.fromEntries(KEYS.filter(k=>k in set).map(k=>[k,set[k]]))};dlBlob(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),'pinoy-jogger-backup-'+new Date().toISOString().slice(0,10)+'.json');$('#bkErr').hidden=true;toast('Backup saved. Keep it in Files or iCloud.')};
function validBackup(o){if(!o||o.app!=='pinoy-jogger-alert'||(o.v!==1&&o.v!==2))return'This is not a Pinoy Jogger backup file.';
if(!Array.isArray(o.jogs)||o.jogs.length>2000)return'The jog list is missing or too long.';
for(const q of o.jogs)if(!q||!(q.km>0&&q.km<1000)||typeof q.date!=='string'||typeof q.time!=='string'||typeof q.spot!=='string')return'One of the jogs has bad data.';
if(!o.days||typeof o.days!=='object'||Array.isArray(o.days))return'The calendar data is missing.';
for(const[k,v]of Object.entries(o.days))if(!(o.v===1?(+k>=1&&+k<=30):/^\d{4}-\d\d-\d\d$/.test(k))||!['done','rest'].includes(v))return'The calendar has an invalid day.';
if(!Array.isArray(o.fav)||o.fav.some(x=>!Number.isInteger(x)||x<0||x>=SP.length))return'The favorites data is invalid.';return''}
$('#rs').onchange=async e=>{const f=e.target.files[0],er=$('#bkErr');e.target.value='';if(!f)return;const bad=m=>{er.hidden=false;er.textContent=m};
if(f.size>1e6)return bad('That file is too large to be a backup.');let o;try{o=JSON.parse(await f.text())}catch{return bad('That file is not valid JSON.')}
const v=validBackup(o);if(v)return bad(v);er.hidden=true;if(!confirm('Replace your current jogs, favorites and settings with this backup?'))return;
const jg=o.jogs.map(q=>({iso:/^\d{4}-\d\d-\d\d$/.test(q.iso||'')?q.iso:legacyIso(q),date:q.date.slice(0,20),km:+q.km,time:q.time.slice(0,10),pace:typeof q.pace==='string'?q.pace.slice(0,10):'',spot:q.spot.slice(0,80),note:typeof q.note==='string'?q.note.slice(0,120):''})),s0=o.settings||{},st={};
if(['system','light','dark'].includes(s0.theme))st.theme=s0.theme;['n','hap','voice','snd','sun','bs'].forEach(k=>{if(typeof s0[k]==='boolean')st[k]=s0[k]});if(/^\d\d:\d\d$/.test(s0.tm||''))st.tm=s0.tm;if(/^\d\d:\d\d$/.test(s0.ta||''))st.ta=s0.ta;const g=+o.goal;if(g>=1&&g<=999)st.goal=g;
SV('pja_jogs',jg);SV('pja_days2',o.v===1?Object.fromEntries(Object.entries(o.days).map(([k,v])=>['2026-11-'+pad2(+k),v])):o.days);SV('pja_fav',o.fav);Object.assign(set,st);save();try{sessionStorage.setItem('pja_rs',String(jg.length))}catch{}location.reload()};
$('#goalIn').onchange=e=>{const g=+e.target.value,er=$('#goalErr');if(!(g>=1&&g<=999)){er.hidden=false;er.textContent='Enter a goal between 1 and 999 km.';return}er.hidden=true;set.goal=g;save();tracker();toast('Goal set to '+g+' km')};
async function outPng(cv,name){const b=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([b],name,{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'Pinoy Jogger'});else{dlBlob(b,name);toast('PNG downloaded.')}}catch{}}
$('#recap').onclick=()=>{const er=$('#recapErr'),{y,m}=view,pre=y+'-'+pad2(m+1),mn=MN[m]+' '+y,mj=jogs.filter(q=>q.iso.startsWith(pre)),done=Object.keys(days).filter(k=>k.startsWith(pre)&&days[k]==='done').length;
if(!mj.length&&!done){er.hidden=false;er.textContent='Nothing logged in '+mn+' yet. Log a jog first, then share your recap.';return}er.hidden=true;
const km=mj.reduce((a,q)=>a+q.km,0),by={};mj.forEach(q=>by[q.spot]=(by[q.spot]||0)+q.km);const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],F='"Inter",system-ui,-apple-system,sans-serif',goal=set.goal||60;
const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const x=cv.getContext('2d');let g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#0E5A55');g.addColorStop(1,'#082F2E');x.fillStyle=g;x.fillRect(0,0,1080,1350);
x.fillStyle='#F2B33D';x.beginPath();x.arc(960,140,50,0,7);x.fill();x.fillStyle='#F3F7F5';x.font='700 44px '+F;x.fillText('Pinoy Jogger Alert - Pasig',60,110);
let sz=110;const ti=mn+' Recap';x.font='800 '+sz+'px '+F;while(x.measureText(ti).width>960&&sz>50){sz-=4;x.font='800 '+sz+'px '+F}x.fillText(ti,60,260);
const tile=(px,py,w,h,v,l)=>{x.fillStyle='rgba(243,247,245,.1)';x.beginPath();x.roundRect(px,py,w,h,36);x.fill();x.fillStyle='#F3F7F5';x.font='800 130px '+F;x.fillText(v,px+40,py+160);x.fillStyle='#BFE7E1';x.font='600 40px '+F;x.fillText(l,px+40,py+225)};
tile(60,340,470,270,String(done),'days jogged');tile(550,340,470,270,km.toFixed(1),'total km');tile(60,640,470,270,String(bestStreak(y,m)),'best streak (days)');
x.fillStyle='rgba(243,247,245,.1)';x.beginPath();x.roundRect(550,640,470,270,36);x.fill();x.fillStyle='#BFE7E1';x.font='600 40px '+F;x.fillText('top spot',590,865);x.fillStyle='#F3F7F5';x.font='700 44px '+F;let n=top?top[0]:'-';while(x.measureText(n).width>390&&n.length>4)n=n.slice(0,-2);if(top&&n!==top[0])n+='...';x.fillText(n,590,790);
x.fillStyle='#5CCBC0';x.font='700 64px '+F;x.fillText('Goal: '+Math.min(100,Math.round(km/goal*100))+'% of '+goal+' km',60,1050);x.fillStyle='#BFE7E1';x.font='500 40px '+F;x.fillText('Laban, Ka-Jogger! Pasig City',60,1280);
outPng(cv,'pinoy-jogger-'+y+'-'+pad2(m+1)+'-recap.png')};
$('#rt').textContent=window.PJ_NATIVE&&window.PJ_NATIVE.isNative?'Running in the native shell ('+window.PJ_NATIVE.platform+').':'Running as a web app (PWA). Native features are ready when wrapped with Capacitor.';
/* init */
$('#theme').value=set.theme;$('#oNotif').checked=set.n;$('#tm').value=set.tm;$('#ta').value=set.ta;$('#oHap').checked=set.hap;$('#oVoice').checked=set.voice;
theme();route();spots();tracker();render();const _l=load();$('#oLock').checked=!!LK;$('#goalIn').value=set.goal||60;if(LK)showLock();_l.then(()=>{try{const r=sessionStorage.getItem('pja_rs');if(r){sessionStorage.removeItem('pja_rs');toast('Backup restored: '+r+' jogs')}}catch{}})
})();