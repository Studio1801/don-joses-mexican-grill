/* ===== core2: data upgrades, modal, email system ===== */
const REST={name:"Don Jose's Mexican Grill",addr:'2006 S Parsons Ave, Seffner, FL 33584',phone:'(813) 661-4390',tel:'+18136614390',email:'donjosesmexicangrill7@gmail.com',maps:'https://www.google.com/maps/search/?api=1&query=2006+S+Parsons+Ave+Seffner+FL+33584'};
const SMS_TXT="Text me specials, events and offers from Don Jose's Mexican Grill.";
const SMS_FINE='Not required to order or book. Message and data rates may apply. Message frequency varies. Reply STOP to cancel, HELP for help.';
const first=n=>String(n||'').trim().split(/\s+/)[0]||'there';
const agoL=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));if(m<1)return 'just now';if(m<60)return m+' min ago';const h=Math.round(m/60);if(h<24)return h+' hr ago';const d=Math.round(h/24);return d+' day'+(d>1?'s':'')+' ago'};
const whenL=t=>new Date(t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});

function defMail(){return {from:"Don Jose's Mexican Grill",reply:REST.email,owner:REST.email,notify:true,sign:"Jose and the Don Jose's team",tpl:{
  party_req:{on:true,name:'Party request received',who:'Customer',when:'Right after they send a party request',subj:'We got your party request, {first}!',intro:"Thanks for thinking of Don Jose's for your {occasion}. Here's a copy of what you sent. We'll call you within one business day to confirm everything."},
  party_ok:{on:true,name:'Party confirmed',who:'Customer',when:'When you confirm a party',subj:"You're all set! Your party on {date} is confirmed",intro:"Great news, {first}. Your {occasion} is confirmed and on our calendar. We can't wait to celebrate with you."},
  party_no:{on:true,name:'Party declined',who:'Customer',when:'When you decline a request',subj:'About your party request for {date}',intro:'Thank you for reaching out, {first}.'},
  order_rec:{on:true,name:'Order receipt',who:'Customer',when:'Right after they place a pickup order',subj:'Order #{no} received. Pickup {when}',intro:"Thanks for your order, {first}! We're getting started on it now."},
  order_ready:{on:true,name:'Order ready',who:'Customer',when:'When you mark an order ready',subj:'Order #{no} is ready for pickup',intro:'Your order is hot and ready, {first}. Come on by!'},
  news_welcome:{on:true,name:'Newsletter welcome',who:'Subscriber',when:'When someone joins the newsletter',subj:"Welcome to the Don Jose's familia",intro:"Thanks for signing up! You'll be the first to hear about specials, events and exclusive offers."},
  job_rec:{on:true,name:'Application received',who:'Applicant',when:'When someone applies for a job',subj:"Thanks for applying to Don Jose's, {first}",intro:"Thanks for applying for the {position} position. We read every application and we'll reach out if it's a good fit."},
  owner_new:{on:true,name:'New request alert',who:'You',when:'When a party request comes in',subj:'New party request: {name}, {guests} guests',intro:'A new party request just came in from the website.'}}}}

/* ---------- data upgrade (v3) ---------- */
function upgradeS(){
  if(S.v3)return;
  const t=today(),D=n=>iso(addD(t,n));
  S.emails=S.emails||[];S.subs=S.subs||[];S.apps=S.apps||[];
  S.site.mail=S.site.mail||defMail();
  S.jobs=S.jobs||[
    {id:'j1',title:'Server',type:'Full or part time',desc:'Take care of our guests at breakfast, lunch and dinner. Friendly, quick on your feet and good with a busy room.',open:true},
    {id:'j2',title:'Runner',type:'Part time',desc:'Get hot plates from the kitchen to the table fast and help the floor team keep things moving.',open:true},
    {id:'j3',title:'Executive Chef',type:'Full time',desc:'Lead our kitchen, from breakfast skillets to fajitas and party trays. Menu, ordering and team.',open:true}];
  if(!S.apps.length)S.apps=[
    {id:'a1',name:'Jasmine Ortiz',phone:'(813) 555-0157',email:'jasmine.o@example.com',exp:'3 years serving at a busy Tex-Mex spot in Brandon. Bilingual.',job:'Server',cover:'',resume:'Jasmine_Ortiz_resume.pdf',sms:true,status:'new',created:Date.now()-4*36e5},
    {id:'a2',name:'Derek Lowe',phone:'(813) 555-0121',email:'dlowe@example.com',exp:'Line cook 6 years, sous chef 2 years.',job:'Executive Chef',cover:'I grew up on my abuela\'s cooking and would love to run your kitchen.',resume:'Derek_Lowe_CV.pdf',sms:false,status:'interview',created:Date.now()-3*864e5},
    {id:'a3',name:'Nico Patel',phone:'(813) 555-0199',email:'nico.p@example.com',exp:'First job. Available weekends and after school.',job:'Runner',cover:'',resume:'',sms:true,status:'new',created:Date.now()-26*36e5}];
  if(!S.subs.length)S.subs=[
    {email:'carla.m@example.com',src:'Pop-up',at:Date.now()-2*864e5},{email:'tom.reyes@example.com',src:'Homepage',at:Date.now()-5*864e5},{email:'jlee@example.com',src:'Pop-up',at:Date.now()-9*864e5}];
  /* specials get a real schedule */
  const sched={'Taco Tuesday':{days:[2],allDay:true},'Molcajete weekend':{days:[5,6,0],allDay:true},'Early bird breakfast':{days:[1,2,3,4,5],allDay:false,start:'07:00',end:'10:00'}};
  S.specials.forEach(s=>{const x=sched[s.title]||{days:[0,1,2,3,4,5,6],allDay:true};if(!s.days)Object.assign(s,{start:'11:00',end:'14:00',until:'',orderable:true},x)});
  S.site.spEmpty=S.site.spEmpty||{t:'We are updating our specials',p:'Please stay tuned'};
  /* pop-ups: their current one plus two ready-made */
  S.pops=S.pops||[
    {id:'p1',name:'Party season',on:true,type:'promo',layout:'plain',img:'',kick:'',title:'Turn Moments Into Memories!',sub:'Choose us for your next special occasion or get-together.',msg:"Got a birthday party, rehearsal dinner, corporate or other event coming up? We're a great option for your gathering! Inquire today and let us know how we can make your special occasion perfect!",btn:'Book your party',act:'parties',link:'',delay:4,trig:'delay',freq:'session',dev:'all',start:'',end:'',nothx:'No thanks',stats:{v:412,c:57,s:0}},
    {id:'p2',name:'Newsletter sign-up',on:false,type:'news',layout:'image',img:'taco-platter',kick:'¡Hola!',title:'Get exclusive offers and invites',sub:'',msg:'Sign up for our newsletter & get exclusive offers and invites!',btn:'Sign me up',act:'news',link:'',delay:8,trig:'scroll',freq:'once',dev:'all',start:'',end:'',nothx:'Maybe later',stats:{v:0,c:0,s:0}},
    {id:'p3',name:'Taco Tuesday promo',on:false,type:'promo',layout:'split',img:'tacos-close',kick:'Every Tuesday',title:'Taco Tuesday is back',sub:'',msg:'Three street tacos with rice and beans, all day every Tuesday. Order ahead for pickup.',btn:'Order for pickup',act:'menu',link:'',delay:3,trig:'delay',freq:'day',dev:'all',start:D(0),end:D(30),nothx:'No thanks',stats:{v:0,c:0,s:0}}];
  /* party history + emails for seeded bookings */
  S.bookings.forEach(b=>{if(!b.log)b.log=[{t:b.created,w:'Request sent from the website'}];if(b.status==='confirmed'&&b.log.length<2)b.log.push({t:b.created+36e5*3,w:'Confirmed'});if(b.src==null)b.src='web'});
  S.orders.forEach(o=>{if(!o.email)o.email='';if(!o.log)o.log=[]});
  S.v3=1;persist();
  setTimeout(seedMail,0);
}
upgradeS();
function seedMail(){if(S.emails.length||S.mailSeeded)return;S.mailSeeded=1;
  const put=(e,at)=>{if(e)e.at=at};
  const em={'Tasha Reed':'tasha.r@example.com','Mike Alvarez':'mike.alvarez@example.com'};
  S.orders.forEach(o=>{if(!o.email&&em[o.name])o.email=em[o.name];if(o.email){put(sendMail('order_rec',o.email,o,o.id),o.created+2e4);if(o.status==='ready'||o.status==='done')put(sendMail('order_ready',o.email,o,o.id),o.created+15*6e4)}});
  S.bookings.forEach(b=>{if(!b.email)return;put(sendMail('party_req',b.email,b,b.id),b.created+3e4);
    if(b.status==='confirmed'){b.msg=b.msg||'Hi '+first(b.name)+', you\'re all set for '+fmtD(b.date)+' at '+fmtT(b.time)+'. We\'ll have everything ready. See you then!';put(sendMail('party_ok',b.email,b,b.id),b.created+36e5*3);b.log=b.log||[];if(!b.log.some(x=>/Emailed/.test(x.w)))b.log.push({t:b.created+36e5*3+6e4,w:'Emailed '+b.email})}});
  const a=S.apps[0];if(a)put(sendMail('job_rec',a.email,a,a.id),a.created+2e4);
  const sb=S.subs[0];if(sb)put(sendMail('news_welcome',sb.email,{},'sub-'+sb.email),sb.at+1e4);
  S.emails.sort((x,y)=>y.at-x.at);persist()}

/* ---------- modal ---------- */
const MD=(()=>{const b=document.createElement('div');b.className='mdlb';b.id='mdlb';const m=document.createElement('div');m.className='mdl';m.id='mdl';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');document.body.append(b,m);return {b,m}})();
let mdlStack=[];
function openModal(html,cls){MD.m.className='mdl'+(cls?' '+cls:'');MD.m.innerHTML='<button class="mdx" data-mdx aria-label="Close">&times;</button>'+html;MD.b.classList.add('on');requestAnimationFrame(()=>MD.m.classList.add('on'));document.documentElement.classList.add('mdl-open');setTimeout(()=>{const f=MD.m.querySelector('[autofocus]');if(f)f.focus()},60)}
function closeModal(){MD.m.classList.remove('on');MD.b.classList.remove('on');document.documentElement.classList.remove('mdl-open');if(mdlStack.length){const p=mdlStack.pop();setTimeout(()=>openModal(p.h,p.c),180)}}
MD.b.addEventListener('click',()=>{mdlStack=[];closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&MD.m.classList.contains('on')){mdlStack=[];closeModal()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-mdx]')){mdlStack=[];closeModal()}});

/* ---------- emails ---------- */
function fillT(s,d){return String(s||'').replace(/\{(\w+)\}/g,(m,k)=>d[k]!=null?d[k]:m)}
function mailData(kind,o){
  if(kind.startsWith('party')||kind==='owner_new'){const b=o;return {first:first(b.name),name:b.name,occasion:(b.occ||'party').toLowerCase(),date:fmtD(b.date),time:fmtT(b.time),guests:b.guests,menu:mTxt(b),est:money0(bEst(b)),phone:b.phone,email:b.email||'',notes:b.notes||'',msg:b.msg||'',gcal:gcal(b,true)}}
  if(kind.startsWith('order')){const t=totals(o.items);return {first:first(o.name),name:o.name,no:o.no,when:o.when.startsWith('ASAP')?'in about 20 minutes':o.when.replace('Today at ','today at ').replace('Tomorrow at ','tomorrow at '),items:o.items,sub:money(t.sub),tax:money(t.tax),total:money(t.total),note:o.note||'',utensils:o.utensils}}
  if(kind==='job_rec'){return {first:first(o.name),name:o.name,position:o.job}}
  if(kind==='custom')return Object.assign({first:first(o.name)},o);
  return {first:'there'}
}
function sendMail(kind,to,obj,ref,extra){
  const T=S.site.mail.tpl[kind];if(kind!=='custom'&&(!T||!T.on))return null;if(!to)return null;
  const d=Object.assign(mailData(kind,obj),extra||{});
  const e={id:uid(),kind,to,d,ref:ref||'',at:Date.now(),subj:kind==='custom'?d.subj:fillT(T.subj,d)};
  S.emails.unshift(e);if(S.emails.length>200)S.emails.length=200;return e}
function mailRows(rows){return '<table role="presentation" width="100%" style="border-collapse:collapse;margin:18px 0;font-size:15px">'+rows.map(([k,v])=>'<tr><td style="padding:9px 0;border-bottom:1px solid #f0e6d6;color:#7a6b63;width:38%;vertical-align:top">'+k+'</td><td style="padding:9px 0;border-bottom:1px solid #f0e6d6;font-weight:700;color:#1F1513">'+v+'</td></tr>').join('')+'</table>'}
const mBtn=(href,label)=>'<a href="'+href+'" style="display:inline-block;background:#E4141B;color:#fff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:999px;font-size:15px">'+label+'</a>';
function mailHTML(e){
  const k=e.kind,d=e.d,T=S.site.mail.tpl[k]||{},M=S.site.mail;let body='',hero='';
  const intro='<p style="font-size:17px;line-height:1.55;margin:0 0 6px">'+esc(fillT(T.intro||'',d))+'</p>';
  const note=d.msg?'<div style="background:#FFF6E0;border-left:4px solid #FFB81C;border-radius:10px;padding:14px 16px;margin:18px 0;font-size:15px;line-height:1.55;white-space:pre-wrap">'+esc(d.msg)+'</div>':'';
  if(k==='party_req'){hero='Party request received';body=intro+mailRows([['Occasion',esc(d.occasion)],['Date',esc(d.date)+' at '+esc(d.time)],['Guests',esc(d.guests)],['Menu',esc(d.menu)],['Estimate',esc(d.est)+' before tax']].concat(d.notes?[['Your notes',esc(d.notes)]]:[]))+
    '<p style="font-weight:800;margin:20px 0 8px">What happens next</p><ol style="margin:0;padding-left:20px;line-height:1.8;font-size:15px"><li>We check the date and get the room ready.</li><li>We call or email you to confirm.</li><li>You show up and celebrate. We handle the food.</li></ol>'}
  else if(k==='party_ok'){hero="You're confirmed!";body=intro+note+mailRows([['When',esc(d.date)+' at '+esc(d.time)],['Guests',esc(d.guests)],['Menu',esc(d.menu)],['Estimate',esc(d.est)+' before tax'],['Where',esc(REST.addr)]])+'<p style="margin:22px 0 0;text-align:center">'+mBtn(d.gcal,'Add to my calendar')+'</p><p style="font-size:14px;color:#7a6b63;margin:18px 0 0;text-align:center">Need to change something? Just reply to this email or call '+REST.phone+'.</p>'}
  else if(k==='party_no'){hero='About your request';body=intro+note+mailRows([['Requested',esc(d.date)+' at '+esc(d.time)],['Guests',esc(d.guests)]])+'<p style="margin:22px 0 0;text-align:center">'+mBtn('#','Request another date')+'</p>'}
  else if(k==='order_rec'){hero='Order #'+esc(d.no);body=intro+'<p style="font-size:15px;margin:4px 0 0">Pickup <b>'+esc(d.when)+'</b> at '+esc(REST.addr)+'.</p>'+
    '<table role="presentation" width="100%" style="border-collapse:collapse;margin:18px 0;font-size:15px">'+d.items.map(l=>'<tr><td style="padding:10px 0;border-bottom:1px solid #f0e6d6;vertical-align:top;width:34px;font-weight:800">'+l.qty+'×</td><td style="padding:10px 0;border-bottom:1px solid #f0e6d6"><b>'+esc(l.name)+'</b>'+([l.opt,l.ch].filter(Boolean).length?'<br><span style="color:#7a6b63;font-size:13px">'+esc([l.opt,l.ch].filter(Boolean).join(', '))+'</span>':'')+(l.note?'<br><span style="color:#7a6b63;font-size:13px">Note: '+esc(l.note)+'</span>':'')+'</td><td style="padding:10px 0;border-bottom:1px solid #f0e6d6;text-align:right;font-weight:700;vertical-align:top">'+money(l.qty*l.price)+'</td></tr>').join('')+
    '<tr><td></td><td style="padding:8px 0 2px;color:#7a6b63">Subtotal</td><td style="text-align:right">'+d.sub+'</td></tr><tr><td></td><td style="padding:2px 0;color:#7a6b63">Tax</td><td style="text-align:right">'+d.tax+'</td></tr><tr><td></td><td style="padding:8px 0;font-weight:800;font-size:17px">Total, pay at pickup</td><td style="text-align:right;font-weight:800;font-size:17px">'+d.total+'</td></tr></table>'+
    (d.note?'<p style="font-size:14px;color:#7a6b63;margin:0 0 6px">Kitchen note: '+esc(d.note)+'</p>':'')+(d.utensils?'<p style="font-size:14px;color:#7a6b63;margin:0">Utensils and napkins included.</p>':'')+'<p style="margin:22px 0 0;text-align:center">'+mBtn(REST.maps,'Get directions')+'</p>'}
  else if(k==='order_ready'){hero='Ready for pickup';body=intro+'<p style="text-align:center;font-family:Impact,Arial Black,sans-serif;font-size:56px;color:#E4141B;margin:16px 0 4px">#'+esc(d.no)+'</p><p style="text-align:center;margin:0;color:#7a6b63">Show this number at the counter.</p><p style="margin:22px 0 0;text-align:center">'+mBtn(REST.maps,'Get directions')+'</p>'}
  else if(k==='news_welcome'){hero='Bienvenidos!';const on=S.specials.filter(s=>s.on).slice(0,3);body=intro+(on.length?'<p style="font-weight:800;margin:22px 0 10px">This week at Don Jose\'s</p>'+on.map(s=>'<table role="presentation" width="100%" style="margin:0 0 12px;border-collapse:collapse"><tr><td style="width:96px;vertical-align:top"><img src="'+img(s.img)+'" width="84" height="84" style="border-radius:12px;object-fit:cover;display:block"></td><td style="vertical-align:top"><b style="font-size:16px">'+esc(s.title)+'</b><br><span style="color:#7a6b63;font-size:14px">'+esc(spWhen(s))+' · '+money(s.price)+'</span><br><span style="font-size:14px">'+esc(s.desc)+'</span></td></tr></table>').join(''):'')+'<p style="margin:22px 0 0;text-align:center">'+mBtn('#','See the menu')+'</p>'}
  else if(k==='job_rec'){hero='Application received';body=intro+mailRows([['Position',esc(d.position)],['Name',esc(d.name)]])+'<p style="font-size:15px;line-height:1.6">If we think it\'s a fit, we\'ll call you to set up a quick chat at the restaurant. Questions? Call '+REST.phone+'.</p>'}
  else if(k==='owner_new'){hero='New party request';body=intro+mailRows([['From',esc(d.name)],['Phone',esc(d.phone)],['Email',esc(d.email||'Not given')],['Occasion',esc(d.occasion)],['When',esc(d.date)+' at '+esc(d.time)],['Guests',esc(d.guests)],['Menu',esc(d.menu)],['Estimate',esc(d.est)]].concat(d.notes?[['Notes',esc(d.notes)]]:[]))+'<p style="margin:22px 0 0;text-align:center">'+mBtn('#owner','Open party calendar')+'</p>'}
  else if(k==='custom'){hero=esc(d.hero||"A note from Don Jose's");body='<p style="font-size:17px;line-height:1.6;margin:0;white-space:pre-wrap">'+esc(d.msg)+'</p>'}
  const sign=k==='owner_new'?'':'<p style="margin:26px 0 0;font-size:15px">Gracias,<br><b>'+esc(M.sign)+'</b></p>';
  return '<!doctype html><html><head><meta charset="utf-8"><base href="'+location.href.split('#')[0].replace(/[^/]*$/,'')+'"><style>body{margin:0;background:#F4EDE2;font-family:Helvetica,Arial,sans-serif;color:#1F1513}a{color:#E4141B}</style></head><body><table role="presentation" width="100%" style="background:#F4EDE2;padding:26px 12px"><tr><td align="center"><table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px -18px rgba(0,0,0,.4)">'+
  '<tr><td style="background:#FFF3DA;padding:22px 28px;text-align:center"><img src="img/logo.png" alt="Don Jose\'s" style="height:64px;width:auto;display:inline-block"></td></tr>'+
  '<tr><td style="background:#E4141B;color:#fff;padding:20px 28px;text-align:center;font-family:Impact,\'Arial Black\',sans-serif;text-transform:uppercase;font-size:30px;letter-spacing:.5px;line-height:1.05">'+hero+'</td></tr>'+
  '<tr><td style="padding:28px 28px 30px">'+body+sign+'</td></tr>'+
  '<tr><td style="background:#1F1513;color:#d8cbc2;padding:20px 28px;font-size:13px;line-height:1.6;text-align:center">'+REST.name+'<br>'+REST.addr+' · '+REST.phone+'<br>Fri & Sat 7 AM to 9 PM · Sun to Thu 7 AM to 8 PM'+(k==='news_welcome'?'<br><a href="#" style="color:#FFB81C">Unsubscribe</a>':'')+'</td></tr></table></td></tr></table></body></html>'}
function mailFrame(e,h){return '<iframe class="mailif" title="Email preview" style="height:'+(h||640)+'px" srcdoc="'+esc(mailHTML(e))+'"></iframe>'}
function fitMailFrames(root){(root||document).querySelectorAll('iframe.mailif').forEach(f=>{const fit=()=>{try{const h=f.contentDocument.documentElement.scrollHeight;if(h)f.style.height=h+'px'}catch(x){}};f.addEventListener('load',fit);fit();setTimeout(fit,300)})}
function showMail(e,back){if(typeof e==='string')e=S.emails.find(x=>x.id===e);if(!e)return;
  if(back)mdlStack.push(back);
  const M=S.site.mail;
  openModal('<div class="mailv"><div class="mhd"><span class="mic"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></span><div><h3>'+esc(e.subj)+'</h3><p><b>'+esc(M.from)+'</b> &lt;'+esc(M.reply)+'&gt;</p><p>To: '+esc(e.to)+' · '+esc(whenL(e.at))+'</p></div><span class="mst"><i></i>Delivered</span></div>'+mailFrame(e)+'</div>','wide');
  fitMailFrames(MD.m)}
const mailIcon='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
function mailList(ref){const L=S.emails.filter(e=>e.ref===ref);if(!L.length)return '<p class="mnone">No emails yet.</p>';return '<div class="mlist">'+L.map(e=>'<button class="mrow" data-mailv="'+e.id+'"><span class="mi">'+mailIcon+'</span><span class="mt"><b>'+esc(e.subj)+'</b><small>To '+esc(e.to)+' · '+agoL(e.at)+'</small></span><span class="mok">Sent</span></button>').join('')+'</div>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mailv]');if(b){e.preventDefault();showMail(b.dataset.mailv)}});
