/* ===== owner2: new owner tabs (Pop-ups, Emails, Hiring), orders with emails, routing glue ===== */
(function sideButtons(){const nav=document.getElementById('side');if(!nav||nav.querySelector('[data-tab="pops"]'))return;
  const web=nav.querySelector('[data-tab="web"]');
  const mk=(tab,svg,label,badge)=>{const b=document.createElement('button');b.dataset.tab=tab;b.innerHTML='<svg viewBox="0 0 24 24">'+svg+'</svg>'+label+(badge?'<span class="n" id="'+badge+'"></span>':'');return b};
  nav.insertBefore(mk('pops','<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M8 21h8M12 18v3M7 9h10M7 13h6"/>','Pop-ups'),web.nextSibling);
  const menuB=nav.querySelector('[data-tab="menu"]');nav.insertBefore(mk('emails','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>','Emails'),menuB.nextSibling);
  const hb=nav.querySelector('[data-tab="hiring"]');if(hb){hb.remove();hb.innerHTML=hb.innerHTML+'<span class="n" id="newH"></span>';nav.insertBefore(hb,nav.querySelector('[data-tab="emails"]').nextSibling)}})();
/* ---------- Emails tab ---------- */
let eFilt='all';
const EKIND={party_req:'Party',party_ok:'Party',party_no:'Party',owner_new:'Party',order_rec:'Orders',order_ready:'Orders',news_welcome:'Newsletter',job_rec:'Hiring',custom:'Party'};
function emailsHTML(){const M=S.site.mail,L=S.emails.filter(e=>eFilt==='all'||EKIND[e.kind]===eFilt),wk=S.emails.filter(e=>Date.now()-e.at<7*864e5).length;
  return head('Emails','Every email your customers get from you, and the words they say.')+
  '<div class="stats s3"><div class="stat"><small>Sent this week</small><b>'+wk+'</b></div><div class="stat"><small>Automatic emails on</small><b>'+Object.values(M.tpl).filter(t=>t.on).length+' of '+Object.keys(M.tpl).length+'</b></div><div class="stat"><small>Sent from</small><b style="font-size:20px;line-height:1.25;overflow-wrap:anywhere">'+esc(M.reply)+'</b></div></div>'+
  '<div class="hgrid"><div class="panel"><div class="ctool"><h3>Sent</h3><div class="filt">'+['all','Party','Orders','Newsletter','Hiring'].map(k=>'<button class="'+(eFilt===k?'on':'')+'" data-ef="'+k+'">'+(k==='all'?'All':k)+'</button>').join('')+'</div></div>'+
  (L.length?'<div class="mlist big">'+L.slice(0,60).map(e=>'<button class="mrow" data-mailv="'+e.id+'"><span class="mi k-'+EKIND[e.kind]+'">'+mailIcon+'</span><span class="mt"><b>'+esc(e.subj)+'</b><small>To '+esc(e.to)+'</small></span><span class="mwhen">'+agoL(e.at)+'</span></button>').join('')+'</div>':'<div class="qempty">'+mailIcon.replace('width="16" height="16"','width="48" height="48"')+'<br>Emails show up here as soon as they go out.<br>Try booking a party or placing an order on the website.</div>')+'</div>'+
  '<div><div class="panel"><h3 class="ph3">Automatic emails</h3><p class="muted" style="margin:4px 0 12px">Switch any of these off, or change the words.</p>'+Object.entries(M.tpl).map(([k,t])=>'<div class="tplr"><div><b>'+esc(t.name)+'</b><small>To '+esc(t.who.toLowerCase())+'. '+esc(t.when)+'.</small></div><button class="btn btn-g" data-tedit="'+k+'">Edit</button><label class="sw green" aria-label="'+esc(t.name)+'"><input type="checkbox" data-ton="'+k+'"'+(t.on?' checked':'')+'><span></span></label></div>').join('')+'</div>'+
  '<div class="panel" style="margin-top:16px"><h3 class="ph3">Sender</h3><label class="fl">From name</label><input data-mset="from" value="'+esc(M.from)+'"><label class="fl">Replies go to</label><input data-mset="reply" type="email" value="'+esc(M.reply)+'"><label class="fl">Sign-off</label><input data-mset="sign" value="'+esc(M.sign)+'"><label class="fl">Send new request alerts to</label><input data-mset="owner" type="email" value="'+esc(M.owner)+'"><div class="gl" style="opacity:.55;pointer-events:none"><label class="fl">Custom domain</label><input value="—" disabled></div></div></div></div>'}
const SAMPLE={party_req:()=>S.bookings.find(b=>b.status==='new')||S.bookings[0],party_ok:()=>S.bookings.find(b=>b.status==='confirmed')||S.bookings[0],party_no:()=>S.bookings[0],owner_new:()=>S.bookings.find(b=>b.status==='new')||S.bookings[0],order_rec:()=>S.orders[0],order_ready:()=>S.orders[0],news_welcome:()=>({}),job_rec:()=>S.apps[0]||{name:'Nina Simone',job:'Server'}};
function tplPreview(k){const o=SAMPLE[k]();const extra=k==='party_ok'?{msg:decideMsg(o,'confirmed')}:k==='party_no'?{msg:decideMsg(o,'declined','full')}:{};const d=Object.assign(mailData(k,Object.assign({},o,extra)),extra);return {id:'',kind:k,to:'customer@example.com',d,at:Date.now(),subj:fillT(S.site.mail.tpl[k].subj,d)}}
function openTpl(k){const t=S.site.mail.tpl[k];
  openModal('<div class="tpm"><div class="tpl-l"><span class="mk">Automatic email</span><h3>'+esc(t.name)+'</h3><p class="muted" style="margin:4px 0 0">Goes to the '+esc(t.who.toLowerCase())+'. '+esc(t.when)+'.</p>'+
  '<label class="fl" for="tpS">Subject</label><input id="tpS" data-tpf="'+k+'.subj" value="'+esc(t.subj)+'"><label class="fl" for="tpI">Opening message</label><textarea id="tpI" data-tpf="'+k+'.intro" rows="5">'+esc(t.intro)+'</textarea>'+
  '<p class="muted tags">You can use: <code>{first}</code> <code>{date}</code> <code>{time}</code> <code>{guests}</code> <code>{occasion}</code> <code>{no}</code></p><p class="muted" style="font-size:14px">Order details, party details and your address are added automatically.</p><div class="mfoot"><span></span><button class="btn btn-p" data-mdx>Done</button></div></div><div class="tpl-r" id="tpPrev">'+mailFrame(tplPreview(k),560)+'</div></div>','xwide');fitMailFrames(MD.m)}
let tpT;
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset&&t.dataset.tpf){const [k,f]=t.dataset.tpf.split('.');S.site.mail.tpl[k][f]=t.value;clearTimeout(tpT);tpT=setTimeout(()=>{persist();const p=document.getElementById('tpPrev');if(p){p.innerHTML=mailFrame(tplPreview(k),560);fitMailFrames(p)}},250);return}
  if(t.dataset&&t.dataset.mset){S.site.mail[t.dataset.mset]=t.value;clearTimeout(wsT);wsT=setTimeout(persist,300)}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.ton){snap();S.site.mail.tpl[t.dataset.ton].on=t.checked;save();toast(S.site.mail.tpl[t.dataset.ton].name+(t.checked?' email is on':' email is off'),['Undo',undo])}if(t.dataset&&t.dataset.mset)save()});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.ef){eFilt=d.ef;VT(()=>renderOwner(),'soft');return}if(d.tedit){openTpl(d.tedit);return}});
/* ---------- orders board with emails ---------- */
window.ordersHTML=function(){
  const td=iso(today()),os=S.orders.filter(o=>iso(new Date(o.created))===td||o.status!=='done');
  const sales=os.reduce((a,o)=>a+totals(o.items).total,0);
  const card=(o,st,btn,next)=>{const t=totals(o.items),ems=S.emails.filter(e=>e.ref===o.id);return '<div class="oc '+st+(popIds.has(o.id)?' pop':'')+'"><div class="t"><span class="no">#'+o.no+'</span><span class="when">'+esc(o.when.startsWith('ASAP')?'ASAP':o.when.replace('Today at ',''))+'</span></div><div class="who2">'+esc(o.name)+'<small><a href="tel:'+esc(o.phone.replace(/[^\d+]/g,''))+'">'+esc(o.phone)+'</a> · placed '+agoL(o.created)+'</small></div><ul>'+o.items.map(l=>'<li><b>'+l.qty+'×</b> '+esc(l.name)+([l.opt,l.ch].filter(Boolean).length?'<small>'+esc([l.opt,l.ch].filter(Boolean).join(', '))+'</small>':'')+(l.note?'<small>Note: '+esc(l.note)+'</small>':'')+'</li>').join('')+'</ul>'+
    (o.note?'<p class="knote"><b>Kitchen:</b> '+esc(o.note)+'</p>':'')+(o.utensils?'<p class="knote">Utensils and napkins</p>':'')+
    (ems.length?'<div class="ochips">'+ems.map(e=>'<button class="ochip" data-mailv="'+e.id+'">'+mailIcon+(e.kind==='order_rec'?'Receipt sent':'Ready email sent')+'</button>').join('')+'</div>':'')+
    '<div class="f"><b>'+money(t.total)+'</b><span class="ofb"><button class="ic" data-oprint="'+o.id+'" aria-label="Print ticket"><svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg></button>'+(btn?'<button class="btn '+(st==='new'?'btn-p':'btn-g')+'" data-oid="'+o.id+'" data-ost="'+next+'">'+btn+'</button>':'')+'</span></div></div>'};
  const col=(st,title,btn,next)=>{const list=os.filter(o=>o.status===st).sort((a,b)=>a.created-b.created);return '<div class="ocol c-'+st+'"><h3>'+title+'<span class="pill">'+list.length+'</span></h3>'+(list.length?list.map(o=>card(o,st,btn,next)).join(''):'<div class="qempty">'+BAG+'Nothing here</div>')+'</div>'};
  const done=os.filter(o=>o.status==='done');
  return head('Online orders','Pickup orders from the website, from the moment they\'re placed to the moment they\'re picked up.','<label class="sw green acc"><input type="checkbox" id="accTog"'+(S.accepting?' checked':'')+'><span>'+(S.accepting?'Taking orders':'Orders paused')+'</span></label>')+
  '<div class="stats"><div class="stat'+(os.some(o=>o.status==='new')?' hot':'')+'"><small>New orders</small><b>'+os.filter(o=>o.status==='new').length+'</b></div><div class="stat"><small>Orders today</small><b>'+os.length+'</b></div><div class="stat"><small>Sales today</small><b>'+money0(sales)+'</b></div><div class="stat"><small>Picked up</small><b>'+done.length+'</b></div></div>'+
  '<div class="oc-cols">'+col('new','New','Start cooking','cooking')+col('cooking','Cooking','Mark ready','ready')+col('ready','Ready for pickup','Picked up','done')+'</div>'+
  (done.length?'<details class="odone"><summary>Picked up today <span class="pill">'+done.length+'</span></summary>'+done.map(o=>'<div class="odr"><b>#'+o.no+'</b><span>'+esc(o.name)+'</span><span>'+o.items.reduce((a,l)=>a+l.qty,0)+' items</span><b>'+money(totals(o.items).total)+'</b></div>').join('')+'</details>':'')};
function printTicket(o){const t=totals(o.items);const h='<!doctype html><html><head><title>Order #'+o.no+'</title><style>body{font:15px/1.4 "Courier New",monospace;width:300px;margin:16px}h1{font-size:30px;margin:0}hr{border:0;border-top:1px dashed #000}td{vertical-align:top;padding:3px 0}.r{text-align:right}</style></head><body><h1>#'+o.no+'</h1><b>'+esc(o.name)+'</b><br>'+esc(o.phone)+'<br>Pickup: '+esc(o.when)+'<hr><table width="100%">'+o.items.map(l=>'<tr><td>'+l.qty+'x</td><td>'+esc(l.name)+([l.opt,l.ch].filter(Boolean).length?'<br>&nbsp;'+esc([l.opt,l.ch].filter(Boolean).join(', ')):'')+(l.note?'<br>&nbsp;** '+esc(l.note):'')+'</td><td class="r">'+money(l.qty*l.price)+'</td></tr>').join('')+'</table><hr>'+(o.note?'KITCHEN: '+esc(o.note)+'<hr>':'')+(o.utensils?'UTENSILS + NAPKINS<hr>':'')+'Total '+money(t.total)+' (pay at pickup)</body></html>';
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.appendChild(f);f.contentDocument.open();f.contentDocument.write(h);f.contentDocument.close();setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),1500)},250)}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.ost){e.stopImmediatePropagation();const o=S.orders.find(x=>x.id===d.oid);if(!o)return;snap();o.status=d.ost;{const n=Date.now();if(d.ost==='cooking')o.started=n;if(d.ost==='ready')o.readyAt=n;if(d.ost==='done')o.doneAt=n}o.log=o.log||[];o.log.push({t:Date.now(),w:d.ost});let m=null;if(d.ost==='ready'&&o.email)m=sendMail('order_ready',o.email,o,o.id);popIds=new Set([o.id]);save();
    toast('Order #'+o.no+(d.ost==='cooking'?' is cooking':d.ost==='ready'?(m?' is ready. '+first(o.name)+' got an email.':' marked ready.'):' picked up'),['Undo',undo]);return}
  if(d.oprint){const o=S.orders.find(x=>x.id===d.oprint);if(o)printTicket(o);return}},true);
/* ---------- render owner with the new tabs ---------- */
window.renderOwner=function(){
  setTimeout(()=>{if(oTab==='web'||oTab==='menu'||oTab==='pops'){fitPrev();if(!fitRO&&window.ResizeObserver){fitRO=new ResizeObserver(fitPrev)}const w=document.getElementById('pvwrap');if(fitRO&&w)fitRO.observe(w)}if(oTab==='pops')popsHook()},0);
  const nNew=S.bookings.filter(b=>b.status==='new'&&b.date>=iso(today())).length;
  const nn=document.getElementById('newN');nn.textContent=nNew||'';nn.style.display=nNew?'':'none';
  const nO=S.orders.filter(o=>o.status==='new').length,no=document.getElementById('newO');no.textContent=nO||'';no.style.display=nO?'':'none';
  const nH=S.apps.filter(a=>a.status==='new').length,nh=document.getElementById('newH');if(nh){nh.textContent=nH||'';nh.style.display=nH?'':'none'}
  document.querySelectorAll('#side button').forEach(b=>b.classList.toggle('on',b.dataset.tab===oTab));requestAnimationFrame(sideInd);
  const m=document.getElementById('omain');
  const pane=document.querySelector('[data-pane]');
  if(oTab==='web'&&pane&&pane.dataset.pane==='web'){document.getElementById('wsed').innerHTML=wsEditor();return}
  if(oTab==='menu'&&pane&&pane.dataset.pane==='menu'){document.getElementById('med').innerHTML=menuEditor();menuStats();return}
  if(oTab==='pops'&&pane&&pane.dataset.pane==='pops'){popsPartial();return}
  setTimeout(menuStats,0);
  const T={parties:()=>partiesHTML(nNew),specials:spEdHTML,orders:ordersHTML,web:webHTML,menu:menuEdHTML,pops:popsHTML,emails:emailsHTML,hiring:hiringHTML,reservations:resHTML,catering:caterHTML,hours:hoursHTML};
  m.innerHTML=T[oTab]?T[oTab]():STUBS[oTab]?stubHTML(oTab):hoursHTML();
  if(oTab==='parties'&&selId)document.getElementById('side2')&&document.getElementById('side2').classList.add('hasdet');
  if(oTab==='parties'&&innerWidth<900&&selId)document.documentElement.classList.add('sheet-open');else document.documentElement.classList.remove('sheet-open');
};
/* the Website editor no longer holds the pop-up (it has its own tab) */
const _wse=wsEditor;
window.wsEditor=function(){let h=_wse();const a=h.indexOf('<div class="wsec" data-sec="pop"'),b=h.indexOf('<div class="wsec" data-sec="top"');if(a>-1&&b>a)h=h.slice(0,a)+'<button class="wsec popmoved" data-tab="pops"><span class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="3"/><path d="M8 21h8M12 18v3"/></svg></span><span><b>Pop-ups have their own page now</b><small>Promotions, newsletter sign-ups, timing and scheduling.</small></span><span class="ar">&#8250;</span></button>'+h.slice(b);return h};
const _wh=webHTML;window.webHTML=function(){return _wh().replace('<button class="chip" data-wsj="pop">Pop-up</button>','')};
/* routing glue */
const _go=go;window.go=function(r){_go(r);jobsRoute()};
document.addEventListener('click',e=>{const s=e.target.closest('#detBack,#detBack2');if(s)document.documentElement.classList.remove('sheet-open')});
