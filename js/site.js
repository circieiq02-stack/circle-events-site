'use strict';{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.documentElement.classList.toggle('calm',matchMedia('(prefers-reduced-motion:reduce)').matches);const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wideQ=matchMedia('(min-width:900px)');
const safe=u=>/^(https:\/\/|#|art\/|media\/|data:(image|video)\/)/.test(u||'')?u:'';
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const left=d=>Math.round((Date.parse(d)-Date.parse(day()))/864e5);
const yt=u=>(String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)||[])[1]||'';
const D=window.CONTENT;
if(!D||!Array.isArray(D.sections)||!Array.isArray(D.items)) throw Error("المحتوى غير متاح");
D.items=D.items.filter(x=>!x.hidden);
// Optional anonymous analytics; inactive until the owner publishes a Google Apps Script endpoint.
// Never sends names, IP addresses, page query strings, user agents or the private stats key.
(function circleVisit(){
  const endpoint=String(D?.settings?.analyticsEndpoint||'');
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint))return;
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
  const page=document.body.dataset.page||'home';
  if(!['home','world','partners','circle'].includes(page))return;
  const makeId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  const cachedId=(storage,name)=>{
    try{const old=storage.getItem(name);if(/^[a-f0-9]{32}$/.test(old||''))return old;
      const id=makeId();storage.setItem(name,id);return id;}catch(_){return makeId();}
  };
  try{
    const visitor=cachedId(localStorage,'circle_anon_browser');
    const session=cachedId(sessionStorage,'circle_anon_session');
    const body=new URLSearchParams({action:'pageview',site:'circle-events',page,visitor,session});
    // No response data, cookies, or credentials are needed by the public site.
    fetch(endpoint,{method:'POST',body,mode:'no-cors',credentials:'omit',keepalive:true}).catch(()=>{});
  }catch(_){}
})();

const hit=()=>{},flush=()=>{};
const SEC=D.sections,isOpen=k=>!!SEC.find(s=>s.key===k)?.open,shut=SEC.filter(s=>!s.open&&s.key!=='partners');
const dm=d=>d.slice(8)+'.'+d.slice(5,7),when=x=>x.kind==='chapter'&&x.pages.length||x.kind==='episode'&&(x.url||x.video)?'هسه':x.date&&left(x.date)>=0?dm(x.date):'قريباً';
const lock='<svg viewBox="0 0 24 28" aria-hidden="true"><use href="#lock"/></svg>',soon=s=>s.date&&left(s.date)>=0?`يفتح ${left(s.date)===0?'اليوم':left(s.date)===1?'باجر':dm(s.date)}`:'قريباً';
/* ---------- anime ---------- */
let ep=0;
const episodeAt=n=>D.items.find(x=>x.kind==='episode'&&+x.num===n);
const episodePlayable=e=>!!(isOpen('anime')&&e&&(yt(e.url)||safe(e.video)||safe(e.url))&&(!e.date||left(e.date)<=0));
function anime(play=false){
 const p=$('#player'),list=$('#eps');if(!p||!list)return;
 const x=episodeAt(ep), playable=episodePlayable(x);p.hidden=!playable;
 if(!playable)p.innerHTML='';
 else{
   const v=yt(x.url),mv=safe(x.video),u=safe(x.url),title=esc(x.title||'الحلقة '+ep);
   p.className='vid';
   p.innerHTML=v?'<iframe src="https://www.youtube-nocookie.com/embed/'+v+'?autoplay='+(play?'1':'0')+'&rel=0" title="'+title+'" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>':mv?'<video src="'+esc(mv)+'" poster="'+esc(safe(x.img))+'" controls playsinline preload="metadata" aria-label="'+title+'"></video>':'<div class="in"><h3>'+title+'</h3><a class="btn red" href="'+esc(u)+'" target="_blank" rel="noopener">شاهد الحلقة</a></div>';
 }
 list.innerHTML=Array.from({length:8},(_,i)=>i+1).map(n=>{
   const e=episodeAt(n),available=episodePlayable(e),name='الحلقة '+n;
   return '<li><button type="button" class="episode-card '+(available?'episode-open':'episode-locked')+'" '+(available?'data-ep="'+n+'" aria-current="'+(n===ep)+'"':'disabled aria-label="'+name+'، مقفولة"')+'><span class="episode-icon">'+(available?sym('teaser'):lock)+'</span><span class="episode-num" dir="ltr">'+String(n).padStart(2,'0')+'</span><b>'+name+'</b><small>'+(available?'شاهد الحلقة':e?.date&&left(e.date)>0?esc(when(e)):'مقفولة')+'</small></button></li>';
 }).join('');
}
/* Keep the original teaser in the anime room; never load a video on the homepage. */
function teaserContent(t){
 if(!isOpen('teaser')||!t)return '<p class="none">المقطع قريباً.</p>';
 const v=safe(t.video),u=safe(t.url),im=safe(t.img);
 return (v?'<video class="m-room-media" controls playsinline preload="none" '+(im?'poster="'+esc(im)+'"':'')+' src="'+esc(v)+'" aria-label="'+esc(t.title||'مقطع الأنمي')+'"></video>':u?'<a class="btn red" href="'+esc(u)+'" target="_blank" rel="noopener">شاهد المقطع</a>':im?'<img class="m-room-media" src="'+esc(im)+'" alt="'+esc(t.title||'مقطع الأنمي')+'">':'<p class="none">المقطع قريباً.</p>')+(t.sub?'<p class="big teaser-note">'+esc(t.sub)+'</p>':'');
}
/* ---------- manga ---------- */
const chapters=()=>D.items.filter(x=>x.kind==='chapter').sort((a,b)=>+a.num-+b.num);
function manga(){$('#chapters').innerHTML=chapters().map(x=>`<li><div><h3>${esc(x.title)}</h3><p>${esc(x.sub)}</p></div>${x.pages.length?`<button class="btn" data-read="${x.id}">اقرأ</button>`:`<b>${when(x)}</b>`}</li>`).join('')||'<li><p>أول فصل ينزل هنا قريباً.</p></li>';const c=chapters().find(x=>x.pages.length);$('#openbook').hidden=!c;$('#openbook').dataset.read=c?c.id:'';if(c){const [a,b]=$$('#openbook img');b.src=c.pages[0];a.src=c.pages[1]||c.pages[0]}}
let R=null,pg=0;const two=()=>innerWidth>=900&&innerWidth>innerHeight;
/* on a wide screen: cover alone, then pairs, right page first */
const spread=i=>{if(!two()||i===0)return [i];const a=i%2?i:i-1;return a+1<R.pages.length?[a,a+1]:[a]};
function read(id){R=D.items.find(x=>x.id===+id);if(!R?.pages.length)return;let k=0;try{k=+localStorage.getItem('ev-pg-'+R.id)||0}catch(_){}pg=k<R.pages.length-1?k:0;$('#rt').textContent=R.title;$('#rr').max=R.pages.length;$('#rp').classList.remove('zoom');$('#rz').setAttribute('aria-pressed',false);$('#reader').showModal();page(0)}
function page(dir){const s=spread(pg),p=$('#rp');p.className=(p.classList.contains('zoom')?'zoom ':'')+(s.length===1?'one ':'');p.style.setProperty('--d',dir>0?'-60px':'60px');p.style.setProperty('--a',dir>0?'-22deg':'22deg');p.innerHTML=s.map(i=>`<img src="${esc(R.pages[i])}" alt="صفحة ${i+1}" draggable="false">`).join('');if(dir){void p.offsetWidth;p.classList.add('go')}p.scrollTop=0;
 $('#rn').textContent=`${s.map(i=>i+1).join('–')} من ${R.pages.length}`;$('#rr').value=pg+1;$('#rnext').disabled=s.at(-1)>=R.pages.length-1;$('#rprev').disabled=s[0]===0;try{localStorage.setItem('ev-pg-'+R.id,pg)}catch(_){}for(const i of [s.at(-1)+1,s.at(-1)+2])if(R.pages[i])new Image().src=R.pages[i]}
const turn=d=>{const s=spread(pg),n=d>0?s.at(-1)+1:s[0]-1;if(n<0||n>=R.pages.length)return;pg=spread(n)[0];page(d)};
/* ---------- characters: one wall, each opens into all of its pictures ---------- */
const PPL=D.items.filter(x=>x.kind==='cast'&&safe(x.img)).sort((a,b)=>(+a.num||999)-(+b.num||999)||a.id-b.id);let wi=0;
function people(){$('#people').style.setProperty('--rows',Math.ceil(PPL.length/3));$('#people').innerHTML=PPL.map((x,i)=>`<button data-w="${i}" aria-label="${esc(x.title)}، ${esc(x.sub)}"><img src="${esc(x.img.replace(/^(art\/[a-z]+)\.webp$/,'$1-f.webp'))}" alt=""><span>${esc(x.title)}</span></button>`).join('')}
function person(i){wi=(i+PPL.length)%PPL.length;const x=PPL[wi];hit('c:'+x.id);const L=[x.img,...x.pages.filter(safe)];$('#wn').textContent=x.title;$('#wr').textContent=x.sub;$('#wc').textContent=`${wi+1} من ${PPL.length}`;$('#wg').innerHTML=L.length>1?L.map((p,k)=>`<button data-p="${esc(p)}" class="${/-body\./.test(p)?'wd':/\/f-/.test(p)?'ws':''}" aria-pressed="${!k}" aria-label="صورة ${k+1} من ${L.length}"><img src="${esc(p)}" alt="" loading="lazy"></button>`).join(''):'';big(x.img);$('#who').scrollTop=0}
const big=p=>{$('#wf').innerHTML=`<img src="${esc(p)}" alt="${esc(PPL[wi].title)}" draggable="false">`;$$('#wg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===p))};
/* ---------- sections that the admin has opened ---------- */
const B={manga:()=>`<div class="w mg"><div class="book"><button id="openbook" aria-label="اقرأ أول فصل"><img alt=""><img alt="غلاف الفصل"></button></div><div><h2>المانغا</h2><p class="big">تنقرا من اليمين لليسار. اسحب بإصبعك، أو استخدم الأسهم.</p><ul id="chapters"></ul></div></div>`,
 anime:()=>`<div class="w anime-room"><div class="h"><h2>الأنمي العراقي</h2><p>الموسم الأول · 8 حلقات</p></div><div class="anime-preview"><div class="anime-preview-heading"><h3>المقطع التجريبي</h3>${hasT?'<span class="status active"><i></i>متاح الآن</span>':'<span class="status">قريباً</span>'}</div>${teaserContent(TE)}</div><div class="episode-heading"><h3>حلقات الموسم الأول</h3><span class="episode-hint">${Array.from({length:8},(_,i)=>episodePlayable(episodeAt(i+1))).some(Boolean)?'الحلقات المتاحة':lock+'الحلقات مقفولة'}</span></div><div id="player" hidden></div><ol id="eps" aria-label="حلقات الموسم الأول"></ol></div>`,
 youtube:()=>{const y=safe(D.settings.youtube);return `<div class="w"><h2>قناة اليوتيوب</h2><p class="big">الحلقات الكاملة والمقاطع الحصرية تنزل هناك أول.</p><br>${y?`<a class="btn red" href="${esc(y)}" target="_blank" rel="noopener">اشترك بالقناة</a>`:'<p class="none">رابط القناة ينزل هنا قريباً.</p>'}</div>`},
 studio:L=>`<div class="w"><h2>استوديو CIRCLE للإنتاج</h2><div class="stg"><p class="big">ملامح الشخصيات ثابتة من أول لقطة لآخر حلقة، وإذا تغيّر وجه، تنعاد اللقطة.</p><ol id="steps">${L.sort((a,b)=>a.num-b.num).map((x,i)=>`<li><i>${i+1}</i><b>${esc(x.title)}</b><p>${esc(x.sub)}</p></li>`).join('')}</ol></div></div>`};
const cards=(s,L)=>`<div class="w"><div class="h"><h2>${esc(s.name)}</h2><p>${esc(s.hint)}</p></div>${L.length?`<div class="cards">${L.map(x=>`<article>${safe(x.img)?`<img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy">`:''}<h3 dir="auto">${esc(x.title)}</h3><p>${esc([x.date&&x.date.split('-').reverse().join('.'),x.time&&'الساعة '+x.time,safe(x.url)?'':x.place].filter(Boolean).join(' · '))}</p><p>${esc(x.sub)}</p>${safe(x.url)?`<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener"><span dir="auto">${esc(x.place||'التفاصيل')}</span></a>`:''}</article>`).join('')}</div>`:'<p class="none">ماكو شي معلن هسه. أول شي ينزل يطلع هنا.</p>'}</div>`;
/* ---------- partnership form: exists only when the section is open ---------- */
const TY=[['sponsor','راعي رسمي'],['funding','تمويل'],['ops','تشغيل'],['private','قطاع خاص'],['ads','تعاون إعلاني'],['creator','صنّاع المحتوى'],['production','شراكة إنتاجية'],['team','انضمام لفريق اللعبة'],['other','تعاون ثاني']];
const WA=/^\d{10,15}$/.test(D.settings.whatsapp||'')?`https://wa.me/${D.settings.whatsapp}?text=${encodeURIComponent('مرحبا، أريد أتعاون وياكم بـ CIRCLE.')}`:'',wai='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H10l-5 5v-5H4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const FORM=`<form id="pf" novalidate><p class="opn">الباب مفتوح لكل التعاونات.</p><p class="big">راعي رسمي، صاحب تمويل، جهة تشغيل، أو قطاع خاص. ${WA?'راسلنا واتساب، أو جهّز رسالة من هنا':'اختار النوع واكتبلنا'}، ونرد عليك.</p>${WA?`<a class="btn wa" href="${WA}" target="_blank" rel="noopener">${wai}واتساب</a>`:''}<fieldset id="types"><legend>شنو نوع التعاون؟</legend></fieldset><div class="two"><label>الاسم<input id="f-name" autocomplete="name" maxlength="80"><small></small></label><label>اسم الشركة، إذا موجود<input id="f-company" autocomplete="organization" maxlength="100"><small></small></label></div><label>رقم التواصل أو البريد الإلكتروني<input id="f-contact" dir="auto" maxlength="120"><small></small></label><label>تفاصيل الطلب<textarea id="f-details" rows="5" maxlength="2000"></textarea><small></small></label><label class="hp" aria-hidden="true">الموقع<input id="f-site" tabindex="-1" autocomplete="off"></label><button class="btn red wide" id="send">افتح الطلب في واتساب</button><p class="fine">تفتح رسالتك في واتساب، وتضغط إرسال هناك. الموقع ما يخزّن معلوماتك.</p><div id="pmsg" role="status" aria-live="polite"></div></form>`;
function startForm(){$('#pbox').innerHTML=FORM;
$('#types').insertAdjacentHTML('beforeend',TY.map(([k,a],i)=>`<label><input type="radio" name="type" value="${k}" ${i?'':'checked'}><span><b>${a}</b></span></label>`).join(''));
const t0=Date.now(),digits=s=>s.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
const okContact=v=>/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"'.]{2,}$/.test(v)||/^\+?\d{8,15}$/.test(digits(v).replace(/[\s()-]/g,''));
const rules={name:v=>v.length<2&&'اكتب اسمك.',company:()=>'',contact:v=>!v?'اكتب رقمك أو إيميلك.':!okContact(v)&&'الرقم أو الإيميل ناقص. مثال: 07701234567',details:v=>v.length<10&&'اكتبلنا تفاصيل أكثر، 10 أحرف على الأقل.'};
function check(k){const e=$('#f-'+k),m=rules[k](e.value.trim())||'';e.setAttribute('aria-invalid',!!m);e.parentElement.querySelector('small').textContent=m;return !m}
for(const k in rules)$('#f-'+k).addEventListener('blur',()=>{if($('#f-'+k).value)check(k)});for(const k in rules)$('#f-'+k).addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true')check(k)});
$('#pf').addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(rules).filter(k=>!check(k)),M=$('#pmsg');M.textContent='';M.className='';if(bad.length){$('#f-'+bad[0]).focus();return}
 const v=k=>$('#f-'+k).value.trim();const label=TY.find(([k])=>k===$('input[name=type]:checked').value)?.[1]||'تعاون';
 if(!WA){M.textContent='الواتساب غير مضاف. تواصل معنا عبر حساب إنستغرام.';const u=safe(D.settings.instagram);if(u)M.insertAdjacentHTML('beforeend',` <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">إنستغرام</a>`);return}
 const message=['مرحبا، أريد أتعاون وياكم بـ CIRCLE.','نوع التعاون: '+label,'الاسم: '+v('name'),v('company')?'الشركة: '+v('company'):'','التواصل: '+v('contact'),'التفاصيل: '+v('details')].filter(Boolean).join('\n');
 const u='https://wa.me/'+D.settings.whatsapp+'?text='+encodeURIComponent(message);
 M.innerHTML=`<p>رسالتك جاهزة. اضغط على الزر وارسله من واتساب.</p><a class="btn wa" href="${esc(u)}" target="_blank" rel="noopener">إرسال عبر واتساب</a>`;
});
}
/* ---------- rooms: what is behind a door once the admin opens it ---------- */
const HOMEOF={episode:'anime',chapter:'manga'};
function room(k){
 if(k==='teaser')k='anime';
 const s=SEC.find(x=>x.key===k),available=k==='anime'?(isOpen('anime')||isOpen('teaser')):!!s?.open;
 if(!available)return;
 $('#rm').innerHTML=(B[k]||(l=>cards(s,l)))(D.items.filter(x=>(HOMEOF[x.kind]||x.kind)===k));
 $('#room .rb span').textContent=k==='anime'?'الأنمي العراقي':s.name;
 if(k==='anime'){ep=0;anime()}if(k==='manga')manga();
 $('#room').showModal();$('#room').scrollTop=0;
}
$('#room').addEventListener('close',()=>$('#rm').innerHTML='');$('#ox').onclick=()=>$('#room').close();$('#fx').onclick=()=>$('#form').close();
const TE=D.items.filter(x=>x.kind==='teaser').at(-1),hasT=!!(TE&&isOpen('teaser')),P=SEC.find(s=>s.key==='partners');
/* these are always announced, locked or not; any other section appears once the admin opens it */
const BIG=['anime','youtube','manga','creators','games'],sec=k=>SEC.find(s=>s.key===k),WL=[...BIG.map(sec).filter(Boolean),...SEC.filter(s=>s.open&&!['cast','teaser','partners','game',...BIG].includes(s.key))],YR=/^20\d\d$/.test(D.settings.year||'')?D.settings.year:'',soonY=s=>!s.date&&YR&&['anime','manga'].includes(s.key)?`قريباً، ${YR}`:soon(s),GM=isOpen('game')&&D.items.filter(x=>x.kind==='game').at(-1);
const I={anime:'<rect x="1.5" y="4" width="21" height="16" rx="1.5"/><path d="M5.500 4v16M18.500 4v16M1.500 8h4M1.500 12h4M1.500 16h4M18.500 8h4M18.500 12h4M18.500 16h4"/><path d="M10 8.500l5 3.500-5 3.500z" fill="currentColor"/>',creators:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',games:'<path d="M7 7h10c3 0 5 3 5 7 0 3-1 4-2.500 4-2 0-2.500-3-4.500-3H9c-2 0-2.500 3-4.500 3C3 18 2 17 2 14c0-4 2-7 5-7zM7 9.500v4M5 11.500h4M15.500 10v.1M18 12.500v.1"/>',team:'<circle cx="8" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.7"/><path d="M1.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 15c3.500 0 6 1.500 6 5"/>',old:'<circle cx="12" cy="12" r="3.2"/>',manga:'<path d="M12 6c-3-2-6-2-10-1.500v14c4-.5 7-.5 10 1.500 3-2 6-2 10-1.500v-14C18 4 15 4 12 6zM12 6v14"/>',youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',
 sponsor:'<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 22l5-3 5 3-1.500-8"/>',funding:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12v6c0 1.700 3.600 3 8 3s8-1.300 8-3v-6"/>',ads:'<path d="M3 10v5h4l9 5V5L7 10zM20 9.500v6M7 15l1.500 6h3L10 16.500"/>',creator:'<rect x="2" y="6" width="13" height="12"/><path d="M15 10.500l7-4v11l-7-4z"/>',production:'<path d="M3 9h18v11H3zM3 9l1.500-5h16L19 9M9 4L7.500 9M15 4l-1.500 5"/>',ops:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',private:'<path d="M4 21V4h10v17M14 9h6v12M2 21h20M7.500 8h3M7.500 12h3M7.500 16h3"/>',other:'<circle cx="12" cy="12" r="9.500"/><path d="M12 7.500v9M7.500 12h9"/>'},ic=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const wm=l=>`https://wa.me/${D.settings.whatsapp}?text=${encodeURIComponent(`مرحبا، أريد أتعاون وياكم بـ CIRCLE.\nنوع التعاون: ${l}`)}`,nice=n=>n.replace(/^964(\d{3})(\d{3})(\d{4})$/,'0$1 $2 $3');
 const extraIcons={teaser:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',cast:'<circle cx="12" cy="8" r="3"/><path d="M5 20c0-4 3-7 7-7s7 3 7 7"/>',game:I.games,store:'<path d="M4 7h16l1 14H3L4 7zM8 7V5a4 4 0 0 1 8 0v2"/>',studio:'<rect x="3" y="7" width="14" height="13" rx="2"/><path d="m17 11 4-3v11l-4-3M3 7l5-4h12l-3 4"/>',youth:I.team,youtubers:I.creator,events:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m5 4h4m-4 4h4"/>',partners:I.sponsor};
 const sym=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(extraIcons[k]||I[k]||I.other)+'</svg>';
 // Build each detail dialog only when the visitor opens it.
 B.teaser=L=>{const t=L.at(-1);if(!t)return '<div class="w"><h2>مقطع من الأنمي</h2><p>قريباً.</p></div>';const v=safe(t.video),u=safe(t.url),im=safe(t.img);return '<div class="w"><div class="h"><h2>'+esc(t.title)+'</h2><p>'+esc(t.sub)+'</p></div>'+(v?'<video class="m-room-media" controls playsinline preload="metadata" '+(im?'poster="'+esc(im)+'"':'')+' src="'+esc(v)+'" aria-label="'+esc(t.title)+'"></video>':u?'<a class="btn red" href="'+esc(u)+'" target="_blank" rel="noopener">شاهد المقطع</a>':im?'<img class="m-room-media" src="'+esc(im)+'" alt="'+esc(t.title)+'">':'')+'</div>'};
 B.game=L=>{const x=L.at(-1);if(!x)return cards(sec('game'),L);return '<div class="w"><div class="h"><h2>'+esc(x.title)+'</h2><p>'+esc(x.num||'')+'</p></div>'+(safe(x.img)?'<img class="m-room-media" src="'+esc(x.img)+'" alt="'+esc(x.title)+'">':'')+'<p class="big">'+esc(x.sub)+'</p>'+(WA?'<a class="btn red" href="'+esc(wm('الانضمام لفريق لعبة سقوط بابل'))+'" target="_blank" rel="noopener">انضم للفريق</a>':'<button class="btn red" data-form="team">انضم للفريق</button>')+'</div>'};
 B.partners=()=>'<div class="w"><h2>التعاون والرعاية</h2><p class="big">الباب مفتوح لكل التعاونات.</p><div class="m-room-actions">'+TY.map(([k,l])=>WA?'<a class="btn" href="'+esc(wm(l))+'" target="_blank" rel="noopener">'+esc(l)+'</a>':'<button class="btn" data-form="'+esc(k)+'">'+esc(l)+'</button>').join('')+'</div><button class="btn red" data-form="">أو اكتبلنا من هنا</button></div>';
 B.cast=()=>'<div class="w"><h2>الشخصيات</h2>'+(PPL.length?'<div class="m-cast-grid">'+PPL.map((x,i)=>'<button data-w="'+i+'"><img src="'+esc(x.img)+'" loading="lazy" alt=""><b>'+esc(x.title)+'</b></button>').join('')+'</div>':'<p>قريباً.</p>')+'</div>';
 const RD=$('#reader'),WH=$('#who');
 $('#wx').onclick=()=>WH.close();$('#wnext').onclick=()=>person(wi+1);$('#wprev').onclick=()=>person(wi-1);
 $('#rx').onclick=()=>RD.close();$('#rnext').onclick=()=>turn(1);$('#rprev').onclick=()=>turn(-1);
 $('#rr').oninput=e=>{if(!R)return;const n=+e.target.value-1,d=n-pg;pg=spread(n)[0];page(d)};
 $('#rz').onclick=()=>{const z=$('#rp').classList.toggle('zoom');$('#rz').setAttribute('aria-pressed',z)};
 document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
  if(d.mRoom){room(d.mRoom)}
  else if(d.read)read(d.read);else if(d.ep&&episodePlayable(episodeAt(+d.ep))){ep=+d.ep;anime(true)}
  else if('form' in d){if(!P?.open)return;const form=$('#form');if(d.form){const el=$('#pf input[value="'+d.form+'"]');if(el)el.checked=true}if(document.body.dataset.page==='partners'){$('#pbox').scrollIntoView({behavior:'auto',block:'start'});$('#f-name')?.focus({preventScroll:true})}else form.showModal()}
  else if('w' in d&&PPL.length){WH.showModal();person(+d.w)}else if(d.p)big(d.p)
 });
 function dragPages(el,fn,off){let x=null,y=0;el.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY});el.addEventListener('pointercancel',()=>x=null);el.addEventListener('pointerup',e=>{if(x===null||off()){x=null;return}const dx=e.clientX-x,dy=e.clientY-y;x=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))fn(dx>0?1:-1)})}
 dragPages($('#rp'),turn,()=>!RD.open||!R||$('#rp').classList.contains('zoom'));dragPages($('#wf'),k=>person(wi+k),()=>!WH.open||!PPL.length);
 document.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key==='ArrowLeft'?1:-1;if(RD.open&&R){e.preventDefault();turn(k)}else if(WH.open&&PPL.length){e.preventDefault();person(wi+k)}});

// CIRCLE EVENTS — four independent pages, one shared content file.
const ICONS={home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>',world:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',circle:'<circle cx="12" cy="12" r="9"/><path d="M12 10v6m0-9v.1"/>',instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',arrow:'<path d="m15 5-7 7 7 7M8 12h13"/>',down:'<path d="m5 9 7 7 7-7"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-4 5-4 13 0 18m0-18c4 5 4 13 0 18"/>'};
const icon=k=>ICONS[k]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[k]+'</svg>':sym(k);
const href=(u,cl,label,content='')=>safe(u)?'<a class="'+esc(cl)+'" href="'+esc(u)+'" target="_blank" rel="noopener" aria-label="'+esc(label)+'">'+(content||esc(label))+'</a>':'';
const labels={teaser:'مقطع الأنمي',cast:'الشخصيات',anime:'الأنمي العراقي',youtube:'قناة اليوتيوب',manga:'المانغا العراقية',creators:'صنّاع المحتوى',games:'فريق الألعاب',game:'سقوط بابل',store:'متجر CIRCLE',studio:'استوديو الإنتاج',youth:'ملتقى الشباب',youtubers:'اليوتيوبرز',events:'الفعاليات المستقبلية',partners:'التعاون والرعاية'};
const en={teaser:'TEASER',anime:'ANIME',cast:'CAST',youtube:'YOUTUBE',manga:'MANGA',creators:'CREATORS',games:'GAME TEAM',game:'FALL OF BABYLON',store:'STORE',studio:'STUDIO',youth:'YOUTH',youtubers:'YOUTUBERS',events:'EVENTS',partners:'PARTNERS'};
const art={teaser:'art/teaser.webp',anime:'art/w-anime.webp',cast:'art/cast-2027.webp',youtube:'art/w-youtube.webp',manga:'art/w-manga.webp',creators:'art/creators-2027.webp',games:'art/games-2027.webp',game:'art/babylon.webp',store:'art/s-store.webp',studio:'art/s-studio.webp',youth:'art/s-youth.webp',youtubers:'art/s-youtubers.webp',events:'art/s-events.webp'};
const group={teaser:'anime',anime:'anime',cast:'anime',youtube:'anime',manga:'anime',creators:'teams',games:'teams',game:'teams',studio:'teams',youtubers:'teams',store:'events',youth:'events',events:'events'};
const order=['anime','youtube','game','manga','creators','games','cast','studio','store','youth','youtubers','events'];
const catalog=order.map(k=>{
 const ss=sec(k);if(!ss)return null;
 if(k!=='anime')return ss;
 return {...ss,open:isOpen('anime')||isOpen('teaser'),hint:hasT?'المقطع التجريبي والحلقات في مكان واحد.':ss.hint};
}).filter(Boolean).sort((a,b)=>Number(!!b.open)-Number(!!a.open));
const openCatalog=catalog.filter(s=>s.open),closedCatalog=catalog.filter(s=>!s.open);
const primary=new Set(['anime','youtube','game','manga','creators','games']);
const layered={anime:'art/w-anime-f.webp',youtube:'art/w-youtube-f.webp',manga:'art/w-manga-f.webp'};
const status=s=>s.open?(s.key==='anime'&&hasT&&!Array.from({length:8},(_,i)=>episodePlayable(episodeAt(i+1))).some(Boolean)?'المقطع متاح':'متاح الآن'):soonY(s);
const cardImg=s=>{if(layered[s.key])return art[s.key];const item=D.items.filter(x=>(HOMEOF[x.kind]||x.kind)===s.key&&safe(x.img)).at(-1);return s.open&&item?safe(item.img):art[s.key]||'';};
const cardPicture=(s,img)=>'<img class="card-bg" src="'+esc(img)+'" loading="lazy" decoding="async" width="'+(s.key==='cast'?1040:1672)+'" height="'+(s.key==='cast'?780:941)+'" alt="">'+(layered[s.key]?'<img class="card-figure figure-'+esc(s.key)+'" src="'+esc(layered[s.key])+'" loading="lazy" decoding="async" width="1672" height="941" alt="">':'');
const intro=s=>'<span class="card-ico">'+icon(s.key)+'</span><span class="status '+(s.open?'active':'')+'">'+(s.open?'<i></i>':lock)+esc(status(s))+'</span>';
function mediaCard(s,featured=false){const n=labels[s.key]||s.name, img=cardImg(s), url=s.key==='youtube'&&safe(D.settings.youtube);
 const body='<div class="media-top">'+(img?cardPicture(s,img):'')+'<div class="card-overlay"></div><div class="card-top">'+intro(s)+'</div><span class="card-en" dir="ltr">'+esc(en[s.key]||'CIRCLE')+'</span></div><div class="card-info"><div><h3>'+esc(n)+'</h3><p>'+esc(s.hint)+'</p></div><span class="card-arrow">'+(s.open?icon('arrow'):lock)+'</span></div>';
 const cls='media-card card-'+esc(s.key)+' '+(s.open?'is-open':'is-locked')+(featured?' featured':'');
 if(!s.open)return '<article class="'+cls+'" data-group="'+esc(group[s.key]||'events')+'" aria-label="'+esc(n+'، '+status(s))+'">'+body+'</article>';
 return url?'<a class="'+cls+'" data-group="'+esc(group[s.key]||'events')+'" href="'+esc(url)+'" target="_blank" rel="noopener" aria-label="'+esc(n)+'">'+body+'</a>':'<button class="'+cls+'" type="button" data-group="'+esc(group[s.key]||'events')+'" data-m-room="'+esc(s.key)+'">'+body+'</button>';
}
function miniCard(s){const n=labels[s.key]||s.name, inner='<span class="mini-icon">'+icon(s.key)+'</span><div><strong>'+esc(n)+'</strong><span>'+esc(status(s))+'</span></div><span class="mini-arrow">'+(s.open?icon('arrow'):lock)+'</span>';
 return s.open?(s.key==='youtube'&&safe(D.settings.youtube)?'<a class="mini-card on" href="'+esc(D.settings.youtube)+'" target="_blank" rel="noopener">'+inner+'</a>':'<button class="mini-card on" data-m-room="'+esc(s.key)+'">'+inner+'</button>'):'<div class="mini-card" aria-label="'+esc(n+'، '+status(s))+'">'+inner+'</div>';
}
const home='<section class="hero" aria-label="واجهة CIRCLE EVENTS"><div class="hero-art"><img src="art/key-back.webp" alt="" width="1672" height="941" fetchpriority="high"><img class="hero-cut" src="art/key-noor.webp" alt="نور من أنمي سيركل فوق بغداد" width="1672" height="941" fetchpriority="high"></div><div class="hero-shade"></div><div class="hero-inner"><div class="hero-title"><h1 dir="ltr">CIRCLE<span>EVENTS</span></h1><p>أنمي سيركل</p><div class="hero-actions">'+(P?.open?(WA?href(WA,'btn red','واتساب',wai+'راسلنا واتساب'):'<a class="btn red" href="partners.html">تعاون ويانا</a>')+'<a class="btn line" href="partners.html#sponsor">'+icon('sponsor')+'الراعي الرسمي</a>':'')+(hasT?'<button class="btn line hero-teaser" data-m-room="anime">'+icon('teaser')+'شوف المقطع</button>':'')+'</div></div><a class="scroll-cue" href="#explore">'+icon('down')+'<span>استكشف</span></a></div></section>'+
 '<section class="section container" id="explore"><div class="section-head"><div><span class="eyebrow">EXPLORE CIRCLE</span><h2>عالم سيركل</h2></div><a class="text-link" href="world.html">كل المشاريع '+icon('arrow')+'</a></div>'+ 
 (openCatalog.length?'<div class="group-heading"><h3><i></i>متاح الآن</h3></div><div class="media-grid home-grid home-open-grid'+(openCatalog.length===3?' three-open':'')+'">'+openCatalog.map(s=>mediaCard(s,s.key==='anime')).join('')+'</div>':'')+'</section>'+
 (P?.open?'<section class="join-strip compact-join container"><div class="join-box"><div><span class="eyebrow">PARTNERSHIPS</span><h2>كن جزءاً من الدائرة.</h2><p>التعاون والرعاية والتمويل والإنتاج.</p></div><a class="btn red" href="partners.html">تعاون ويانا '+icon('arrow')+'</a></div></section>':'')+
 (closedCatalog.length?'<section class="section container coming-section"><div class="section-head"><div><span class="eyebrow">COMING SOON</span><h2>قريباً</h2></div><span class="closed-label">'+lock+'الأقسام المغلقة</span></div>'+
 (closedCatalog.some(s=>primary.has(s.key))?'<div class="media-grid home-grid home-closed-grid">'+closedCatalog.filter(s=>primary.has(s.key)).map(s=>mediaCard(s)).join('')+'</div>':'')+
 (closedCatalog.some(s=>!primary.has(s.key))?'<div class="mini-grid closed-mini">'+closedCatalog.filter(s=>!primary.has(s.key)).map(miniCard).join('')+'</div>':'')+'</section>':'');
const catalogGroup=(list,type,title)=>list.length?'<div class="catalog-group" data-catalog-group="'+type+'"><div class="group-heading"><h3>'+(type==='open'?'<i></i>':lock)+title+'</h3></div><div class="media-grid catalog-grid">'+list.map(s=>mediaCard(s)).join('')+'</div></div>':'';
const world='<section class="page-intro container"><div class="intro-panel world-intro"><div><span class="eyebrow">CIRCLE WORLD</span><h1>عالم سيركل<span>.</span></h1><p>الأنمي، المانغا، الألعاب والمحتوى الإبداعي.</p></div><div class="intro-art" aria-hidden="true"></div></div></section><section class="section container world-section"><div class="section-head"><h2>المشاريع والأقسام</h2></div><div class="filter-row" role="group" aria-label="تصفية الأقسام"><button class="filter on" data-filter="all" aria-pressed="true">الكل</button><button class="filter" data-filter="anime" aria-pressed="false">'+icon('anime')+'الأنمي والمانغا</button><button class="filter" data-filter="teams" aria-pressed="false">'+icon('games')+'الفرق والمشاريع</button><button class="filter" data-filter="events" aria-pressed="false">'+icon('events')+'الفعاليات والمتجر</button></div>'+catalogGroup(openCatalog,'open','متاح الآن')+catalogGroup(closedCatalog,'closed','قريباً')+'</section>';
const partnerDesc={sponsor:'رعاية رسمية لمشاريع سيركل.',funding:'دعم الأفكار والمشاريع الإبداعية.',ops:'تعاون في الإدارة والتشغيل.',private:'تعاون مع الشركات والقطاع الخاص.',ads:'إعلانات وحملات محتوى.',creator:'تعاون في صناعة المحتوى.',production:'إنتاج الأنمي والمحتوى.',team:'المساهمة بتطوير سقوط بابل.',other:'شاركنا فكرتك.'};
const partners='<section class="page-intro container"><div class="intro-panel partners-intro"><div><span class="eyebrow">PARTNERSHIPS</span><h1>كن جزءاً من<br>الدائرة<span>.</span></h1><p>نربط الأفكار بالناس اللي تقدر تحققها.</p>'+(P?.open&&WA?href(WA,'btn red','تواصل واتساب',wai+'تواصل واتساب'):'')+'</div><div class="partner-mark" aria-hidden="true"><svg viewBox="0 0 1331 1494"><use href="#logo"/></svg></div></div></section>'+
 (P?.open?'<section class="section container partners-section" id="sponsor"><div class="section-head"><h2>شلون نتعاون؟</h2></div><div class="partner-grid">'+TY.map(([k,l])=>'<button class="partner-card" type="button" data-form="'+esc(k)+'"><span class="mini-icon">'+icon(k==='team'?'games':k)+'</span><h3>'+esc(l)+'</h3><p>'+esc(partnerDesc[k]||'')+'</p><span class="partner-action">'+icon('arrow')+'</span></button>').join('')+'</div></section><section class="section container form-section" id="request"><div class="section-head"><h2>طلب تعاون</h2></div><div id="formSlot"></div></section>':'<section class="section container"><div class="locked-panel">'+lock+'<h2>التعاون والرعاية قريباً</h2><p>'+esc(P?.hint||'')+'</p></div></section>');
const circle='<section class="page-intro container"><div class="intro-panel about-intro"><div><span class="eyebrow">ABOUT CIRCLE</span><h1 dir="ltr">EVERYTHING<br><span>CONNECTS.</span></h1><p>سيركل، مكان يجمع كلشي.</p></div><div class="partner-mark" aria-hidden="true"><svg viewBox="0 0 1331 1494"><use href="#logo"/></svg></div></div></section><section class="section container"><div class="about-layout"><div class="about-image"><img src="art/key-back.webp" width="1672" height="941" alt="بغداد" loading="lazy"></div><div class="about-copy"><span class="eyebrow">رؤيتنا</span><h2>من فكرة إلى واقع.</h2><p>سيركل مشروع عراقي يبني مساحة للإبداع والعمل والمشاريع. نربط المواهب والفرق والمؤسسات حتى تتحول الأفكار إلى خطوات حقيقية.</p><p>من الأنمي والمانغا إلى الألعاب وصناعة المحتوى، كل مشروع جزء من الدائرة.</p></div></div></section><section class="section container"><div class="section-head"><h2>مجالات سيركل</h2></div><div class="about-grid">'+[['globe','المشاريع الرقمية','المواقع، التطبيقات والمتاجر.'],['creator','الإبداع والإنتاج','الأنمي والمانغا وصناعة المحتوى.'],['team','المواهب والمجتمع','فرق إبداعية، فريلانسر وفرص تعاون.'],['ads','الهوية والتسويق','بناء الأفكار والعلامات والحملات.']].map(([k,t,d])=>'<article class="about-card"><span class="mini-icon">'+icon(k)+'</span><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p></article>').join('')+'</div></section><section class="join-strip container"><div class="join-box"><div><span class="eyebrow">CIRCLE PLATFORM</span><h2>منصة سيركل</h2><p>'+(safe(D.settings.platform)?'انتقل إلى المنصة.':'رابط المنصة ينعلن هنا عند توفره.')+'</p></div>'+(safe(D.settings.platform)?href(D.settings.platform,'btn red','افتح المنصة'):href(D.settings.instagram,'btn line','تابعنا على إنستغرام',icon('instagram')+'تابعنا'))+'</div></section>';
const pageKey=document.body.dataset.page;
$('#siteMain').innerHTML=({home,world,partners,circle})[pageKey]||home;
$$('[data-nav]').forEach(a=>{a.insertAdjacentHTML('afterbegin',icon(a.dataset.nav==='partners'?'sponsor':a.dataset.nav));});
$('#headSocial').innerHTML=href(D.settings.instagram,'icon-btn','إنستغرام',icon('instagram'))+(isOpen('youtube')?href(D.settings.youtube,'icon-btn','يوتيوب',icon('youtube')):'');
$('#siteFooter').innerHTML='<div class="container footer-main"><div><a class="brand" href="index.html"><svg viewBox="0 0 1331 1494" aria-hidden="true"><use href="#logo"/></svg><b>CIRCLE <span>EVENTS</span></b></a><p class="foot-tag" dir="ltr">Everything Connects.</p></div><div class="footer-links"><a href="index.html">الرئيسية</a><a href="world.html">عالم سيركل</a><a href="partners.html">التعاون</a><a href="circle.html">عن سيركل</a></div><div class="footer-social">'+href(D.settings.instagram,'icon-btn','إنستغرام',icon('instagram'))+(isOpen('youtube')?href(D.settings.youtube,'icon-btn','يوتيوب',icon('youtube')):'')+(P?.open&&WA?href(WA,'icon-btn','واتساب',wai):'')+'</div></div><div class="container footer-line"><span>© CIRCLE EVENTS</span><span>بغداد · العراق</span></div>';
if(P?.open){if(pageKey==='partners')$('#formSlot').append($('#pbox'));startForm();}
if(pageKey==='world'){const filters=$$('.filter'),cards=$$('.catalog-grid > [data-group]');filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(f=>{f.classList.toggle('on',f===b);f.setAttribute('aria-pressed',String(f===b))});cards.forEach(c=>c.hidden=b.dataset.filter!=='all'&&c.dataset.group!==b.dataset.filter);$$('[data-catalog-group]').forEach(g=>g.hidden=![...g.querySelectorAll('.media-card')].some(c=>!c.hidden))}));}
if(pageKey==='partners'&&location.hash==='#sponsor'&&P?.open) requestAnimationFrame(()=>$('#sponsor')?.scrollIntoView({block:'start',behavior:'auto'}));
// Short CSS-only interactions: no parallax, render loop, or automatic media.
// Desktop entry animation only, honour reduced motion; mobile is immediately painted.
if(!calm&&matchMedia('(min-width: 900px) and (pointer: fine)').matches&&'IntersectionObserver'in window){
  const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('entered');observer.unobserve(e.target)}}),{threshold:.1});
  $$('.media-card,.mini-card,.partner-card,.about-card').forEach(x=>{x.classList.add('reveal');observer.observe(x)});
}
const hero=$('.hero');
if(hero&&!calm&&'IntersectionObserver'in window){
 const motion=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('hero-paused',!e.isIntersecting)),{threshold:.03});
 motion.observe(hero);
}

}
