/* ===== parties2: clearer party calendar, confirm/decline with emails, phone bookings ===== */
const CAP=74;
const occList=()=>S.site.form.occ;
const stChip=b=>'<span class="st '+b.status+'">'+(b.status==='new'?'Needs answer':stLbl(b.status))+'</span>';
const srcChip=b=>b.src==='phone'?'<span class="srcc ph">Phone booking</span>':'<span class="srcc">Website</span>';
function blog(b,w){b.log=b.log||[];b.log.push({t:Date.now(),w})}
function waitTxt(b){const h=(Date.now()-b.created)/36e5;return h<1?'Just came in':h<24?'Waiting '+Math.round(h)+' hr':'Waiting '+Math.round(h/24)+' day'+(h>=48?'s':'')}
/* ---------- needs-answer card ---------- */
window.attCard=function(b){const d=parseD(b.date),late=(Date.now()-b.created)/36e5>24;
  return '<div class="att'+(popIds.has(b.id)?' pop':'')+'"><div class="attd"><small>'+d.toLocaleDateString('en-US',{month:'short'})+'</small><b>'+d.getDate()+'</b><span>'+d.toLocaleDateString('en-US',{weekday:'short'})+'</span></div><div class="atti"><span class="wait'+(late?' late':'')+'">'+waitTxt(b)+'</span><b>'+esc(b.name)+'</b><span>'+esc(b.occ)+', '+b.guests+' guests at '+fmtT(b.time)+'</span><span>'+esc(mTxt(b))+', <span class="est" style="display:inline">'+money0(bEst(b))+' est.</span></span></div><div class="atta"><button class="btn btn-p" data-decide="'+b.id+'" data-as="confirmed"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l4 4 10-10"/></svg>Confirm</button><button class="btn btn-g" data-decide="'+b.id+'" data-as="declined">Decline</button><button class="btn btn-g" data-bk="'+b.id+'">Details</button></div></div>'};
/* ---------- this week strip ---------- */
function weekStrip(){const t=today();let h='<div class="wkstrip">';
  for(let i=0;i<7;i++){const d=addD(t,i),ds=iso(d),ev=S.bookings.filter(b=>b.date===ds&&b.status!=='declined').sort(byT),g=ev.reduce((a,b)=>a+b.guests,0),nw=ev.filter(b=>b.status==='new').length;
    h+='<button class="wkd'+(ds===selDay?' sel':'')+(i===0?' td':'')+(ev.length?' has':'')+'" data-day="'+ds+'"><small>'+(i===0?'Today':i===1?'Tomorrow':d.toLocaleDateString('en-US',{weekday:'short'}))+'</small><b>'+d.getDate()+'</b><span class="wkc">'+(ev.length?ev.length+' part'+(ev.length>1?'ies':'y'):'Free')+'</span><span class="wkbar"><i style="width:'+Math.min(100,g/CAP*100)+'%"></i></span><span class="wkg">'+(g?g+' guests':'&nbsp;')+'</span>'+(nw?'<em>'+nw+' new</em>':'')+'</button>'}
  return h+'</div>'}
function tipsHTML(){let off=false;try{off=localStorage.getItem('dj-tips')==='1'}catch(e){}if(off)return '';
  return '<div class="tips"><div><span class="tn">1</span><b>A request comes in</b><small>From the website or a call you add yourself.</small></div><i></i><div><span class="tn">2</span><b>Confirm or decline</b><small>The customer gets an email from you right away.</small></div><i></i><div><span class="tn">3</span><b>It\'s on the calendar</b><small>And on your Google Calendar if it\'s connected.</small></div><button class="tipx" id="tipsX" aria-label="Hide these tips">&times;</button></div>'}
const _ph=partiesHTML;
window.partiesHTML=function(nNew){let h=_ph(nNew);
  const oldHead=head('Party calendar','Every request from the website lands here automatically. Bookings shown are sample data.');
  h=h.replace(oldHead,head('Party calendar','Every party request in one place. Tap any party to see everything about it.','<div class="hbtns"><button class="btn btn-g" id="pPrint"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg>Print this week</button><button class="btn btn-p" id="pAdd">+ Add a party</button></div>')+tipsHTML());
  h=h.replace('<div class="stats">','<div class="wkwrap"><div class="att-h">Next 7 days</div>'+weekStrip()+'</div><div class="stats">');
  return h};
/* ---------- detail panel ---------- */
window.detailHTML=function(b){const tel=b.phone.replace(/[^\d+]/g,''),past=b.date<iso(today());
  const L=b.log&&b.log.length?b.log:[{t:b.created,w:'Request sent from the website'}];
  return '<div class="det det2"><div class="dtop"><button class="back" id="detBack">&#8249; '+esc(parseD(b.date).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))+'</button><button class="dxm" id="detBack2" aria-label="Close">&times;</button></div>'+
  '<div class="dchips">'+stChip(b)+srcChip(b)+'</div><h3 class="disp">'+esc(b.name)+'</h3><span class="stepl">'+esc(b.occ)+(b.company?' · '+esc(b.company):'')+'</span>'+
  '<div class="cact"><a href="tel:'+esc(tel)+'"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>Call</a><a href="sms:'+esc(tel)+'"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>Text</a>'+(b.email?'<button data-bmail="'+b.id+'"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>Email</button>':'<span class="na"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>No email</span>')+'</div>'+
  '<div class="kgrid"><div><small>Date</small><b>'+esc(parseD(b.date).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))+'</b></div><div><small>Time</small><b>'+fmtT(b.time)+'</b></div><div><small>Guests</small><b>'+b.guests+'</b></div><div><small>Estimate</small><b>'+money0(bEst(b))+'</b></div></div>'+
  '<dl><dt>Menu</dt><dd>'+esc(mTxt(b))+(typeof pmLines==='function'?pmLines(b):'')+'</dd>'+(b.dur?'<dt>Length</dt><dd>'+(b.dur==='4'?'4+ hours':b.dur+' hour'+(b.dur==='1'?'':'s'))+'</dd>':'')+(b.budget?'<dt>Budget</dt><dd>'+esc(b.budget)+' per person</dd>':'')+'<dt>Phone</dt><dd>'+esc(b.phone)+'</dd>'+(b.email?'<dt>Email</dt><dd>'+esc(b.email)+'</dd>':'')+(b.heard?'<dt>Found us</dt><dd>'+esc(b.heard)+'</dd>':'')+'<dt>Texts</dt><dd>'+(b.sms?'OK to text offers':'No marketing texts')+'</dd></dl>'+
  (b.notes?'<div class="cnote"><small>Their request</small>'+esc(b.notes)+'</div>':'')+
  '<div class="acts">'+(b.status==='new'?'<button class="btn btn-p" data-decide="'+b.id+'" data-as="confirmed">Confirm</button><button class="btn btn-g" data-decide="'+b.id+'" data-as="declined">Decline</button>':b.status==='confirmed'?'<button class="btn btn-g" data-bedit="'+b.id+'">Edit details</button><button class="btn btn-g" data-decide="'+b.id+'" data-as="declined">'+(past?'Mark as no-show':'Cancel party')+'</button>':'<button class="btn btn-g" data-brestore="'+b.id+'">Restore request</button><button class="btn btn-g" data-bedit="'+b.id+'">Edit details</button>')+'</div>'+
  (b.status==='new'?'<button class="lnk" data-bedit="'+b.id+'">Edit details</button>':'')+
  '<label class="fl" for="bNote">Notes for your team <span class="fopt">(only you see these)</span></label><textarea id="bNote" data-bnote="'+b.id+'" rows="2" placeholder="Back room, cake at 7, high chair...">'+esc(b.staff||'')+'</textarea>'+
  '<div class="dsec"><h4>Emails</h4>'+mailList(b.id)+'</div>'+
  '<div class="dsec"><h4>History</h4><ul class="tl">'+L.map(x=>'<li><i></i><span>'+esc(x.w)+'</span><small>'+esc(whenL(x.t))+'</small></li>').join('')+'</ul></div>'+
  (b.status==='declined'?'':(G.map[b.id]?'<p class="gon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l4 4 10-10"/></svg>On your Google Calendar</p>':(G.on?'<button class="btn btn-g" data-gone="'+b.id+'" style="margin-top:12px;width:100%">Add to my Google Calendar</button>':'<a class="gcal" target="_blank" rel="noopener" href="'+gcal(b)+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Open in Google Calendar</a>')))+'</div>'};
/* ---------- confirm / decline ---------- */
const DECL=[['full','We\'re fully booked that day'],['time','That time doesn\'t work'],['size','The group is too big for us'],['closed','We\'re closed that day'],['other','Something else']];
function decideMsg(b,as,r){const f=first(b.name),d=fmtD(b.date),t=fmtT(b.time);
  if(as==='confirmed')return 'Hi '+f+', your '+b.occ.toLowerCase()+' for '+b.guests+' on '+d+' at '+t+' is confirmed. We\'ll have everything ready for you. See you then!';
  const why={full:"we're fully booked on "+d,time:"we can't do "+t+' on '+d,size:"we can't fit a group of "+b.guests+' on '+d,closed:"we're closed on "+d,other:"we can't host your party on "+d}[r||'full'];
  return 'Hi '+f+', thank you for thinking of us. Unfortunately '+why+'. We would love to host you another day. Just reply to this email or call '+REST.phone+'.'}
let DC=null;
function openDecide(id,as,reason){const b=S.bookings.find(x=>x.id===id);if(!b)return;DC={id,as,r:reason||'full',msg:decideMsg(b,as,reason||'full'),send:!!b.email};
  const ok=as==='confirmed';
  openModal('<div class="dcm"><span class="mk '+(ok?'ok':'no')+'">'+(ok?'Confirm party':(b.status==='confirmed'?'Cancel party':'Decline request'))+'</span><h3>'+esc(b.name)+'</h3>'+
  '<div class="dsum"><div><small>When</small><b>'+esc(fmtD(b.date))+', '+fmtT(b.time)+'</b></div><div><small>Guests</small><b>'+b.guests+'</b></div><div><small>Menu</small><b>'+esc(mTxt(b))+'</b></div><div><small>Estimate</small><b>'+money0(bEst(b))+'</b></div></div>'+
  (ok?'':'<label class="fl">Reason</label><div class="chips dreas">'+DECL.map(([k,l])=>'<button class="'+(DC.r===k?'on':'')+'" data-dr="'+k+'">'+l+'</button>').join('')+'</div>')+
  '<label class="fl" for="dcMsg">Message to '+esc(first(b.name))+'</label><textarea id="dcMsg" rows="4">'+esc(DC.msg)+'</textarea>'+
  (b.email?'<label class="chk"><input type="checkbox" id="dcSend" checked><span>Email this to <b>'+esc(b.email)+'</b></span></label>':'<div class="noem"><span>No email on file. Give '+esc(first(b.name))+' a call to let them know.</span><a class="btn btn-g" href="tel:'+esc(b.phone.replace(/[^\d+]/g,''))+'">Call '+esc(b.phone)+'</a></div>')+
  '<label class="chk dis"><input type="checkbox" disabled><span>Also send it as a text message</span></label>'+
  '<div class="mfoot">'+(b.email?'<button class="btn btn-g" id="dcPrev">Preview email</button>':'<span></span>')+'<button class="btn '+(ok?'btn-p':'btn-dk')+'" id="dcGo">'+(ok?'Confirm party':b.status==='confirmed'?'Cancel party':'Decline request')+'</button></div></div>');}
function dcRead(){const m=document.getElementById('dcMsg');if(m)DC.msg=m.value;const s=document.getElementById('dcSend');DC.send=!!(s&&s.checked)}
function dcPreviewObj(b){const kind=DC.as==='confirmed'?'party_ok':'party_no';const o=Object.assign({},b,{msg:DC.msg});return {id:'',kind,to:b.email,d:mailData(kind,o),at:Date.now(),subj:fillT(S.site.mail.tpl[kind].subj,mailData(kind,o))}}
function dcGo(){dcRead();const b=S.bookings.find(x=>x.id===DC.id);if(!b)return;snap();const wasC=b.status==='confirmed';b.status=DC.as;b.msg=DC.msg;
  blog(b,DC.as==='confirmed'?'Confirmed':(wasC?'Cancelled':'Declined')+': '+DECL.find(x=>x[0]===DC.r)[1].toLowerCase());
  let m=null;if(DC.send&&b.email){m=sendMail(DC.as==='confirmed'?'party_ok':'party_no',b.email,b,b.id);if(m)blog(b,'Emailed '+b.email)}
  selId=b.id;selDay=b.date;popIds=new Set([b.id]);closeModal();save();
  toast(DC.as==='confirmed'?(m?'Confirmed. Email sent to '+b.email+'.':'Confirmed. '+first(b.name)+' is locked in.'):(m?'Done. '+first(b.name)+' got your email.':'Request declined.'),['Undo',undo])}
/* ---------- add / edit a party (phone bookings) ---------- */
let BE=null;
function openBEdit(id){const b=id?S.bookings.find(x=>x.id===id):null;const f=S.site.form;
  BE=b?JSON.parse(JSON.stringify(b)):{id:null,kind:'restaurant',occ:occList()[0],date:selDay>=iso(today())?selDay:iso(addD(today(),1)),time:'18:00',guests:20,pkg:PK()[0].id,name:'',phone:'',email:'',notes:'',status:'confirmed',src:'phone',sms:false};
  const tm=[];for(let m=420;m<=1260;m+=15)tm.push(pad(m/60|0)+':'+pad(m%60));
  const single=!BE.menu||Object.keys(BE.menu).filter(k=>BE.menu[k]>0).length<=1;
  openModal('<div class="bem"><span class="mk">'+(b?'Edit party':'Add a party')+'</span><h3>'+(b?esc(b.name):'Took a booking on the phone?')+'</h3>'+(b?'':'<p class="muted" style="margin:4px 0 0">Add it here so it\'s on the calendar with everything else.</p>')+
  '<div class="two"><div><label class="fl" for="beN">Name</label><input id="beN" value="'+esc(BE.name)+'" autocomplete="off"'+(b?'':' autofocus')+'></div><div><label class="fl" for="beP">Phone</label><input id="beP" type="tel" value="'+esc(BE.phone)+'"></div></div>'+
  '<div class="two"><div><label class="fl" for="beE">Email <span class="fopt">(for the confirmation)</span></label><input id="beE" type="email" value="'+esc(BE.email)+'"></div><div><label class="fl" for="beO">Occasion</label><select id="beO">'+[...new Set([BE.occ,...occList()])].map(o=>'<option'+(o===BE.occ?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></div></div>'+
  '<div class="three"><div><label class="fl" for="beD">Date</label><input id="beD" type="date" value="'+esc(BE.date)+'"></div><div><label class="fl" for="beT">Time</label><select id="beT">'+tm.map(x=>'<option value="'+x+'"'+(x===BE.time?' selected':'')+'>'+fmtT(x)+'</option>').join('')+'</select></div><div><label class="fl" for="beG">Guests</label><input id="beG" type="number" min="1" max="500" inputmode="numeric" value="'+BE.guests+'"></div></div>'+
  (single?'<label class="fl" for="beM">Party menu</label><select id="beM">'+ALLPK().map(p=>'<option value="'+p.id+'"'+(p.id===BE.pkg?' selected':'')+'>'+esc(p.name)+', $'+p.price+' per guest</option>').join('')+'</select>':'<label class="fl">Party menu</label><p class="muted" style="margin:0">'+esc(mTxt(BE))+'</p>')+
  '<label class="fl" for="beNo">Notes from the customer</label><textarea id="beNo" rows="2">'+esc(BE.notes)+'</textarea>'+
  (b?'':'<label class="fl">Status</label><div class="seg wseg2"><button class="on" data-best="confirmed">Confirmed</button><button data-best="new">Still deciding</button></div><label class="chk"><input type="checkbox" id="beSend" checked><span>Email a confirmation if there\'s an email</span></label>')+
  '<div class="err" id="beErr"></div><div class="mfoot"><button class="btn btn-g" data-mdx>Cancel</button><button class="btn btn-p" id="beGo">'+(b?'Save changes':'Add to calendar')+'</button></div></div>','wide')}
function beGo(){const g=id=>document.getElementById(id).value.trim(),er=document.getElementById('beErr');
  const name=g('beN'),phone=g('beP'),email=g('beE'),date=g('beD'),guests=parseInt(g('beG'));
  if(name.length<2){er.textContent='Add a name.';return}if(phone.replace(/\D/g,'').length<10){er.textContent='Add a phone number.';return}if(email&&!/^\S+@\S+\.\S+$/.test(email)){er.textContent='That email doesn\'t look right.';return}if(!date){er.textContent='Pick a date.';return}if(!(guests>0)){er.textContent='How many guests?';return}
  snap();const m=document.getElementById('beM');
  const patch={name,phone,email,occ:g('beO'),date,time:g('beT'),guests,notes:g('beNo')};if(m){patch.pkg=m.value;patch.menu={[m.value]:guests}}
  let b;if(BE.id){b=S.bookings.find(x=>x.id===BE.id);const ch=[];if(b.date!==date||b.time!==patch.time)ch.push('moved to '+fmtD(date)+' '+fmtT(patch.time));if(b.guests!==guests)ch.push(guests+' guests');Object.assign(b,patch);blog(b,'Edited'+(ch.length?': '+ch.join(', '):''));toast('Saved',['Undo',undo])}
  else{const st=(document.querySelector('[data-best].on')||{}).dataset||{};b=Object.assign({id:uid(),kind:'restaurant',src:'phone',status:st.best||'confirmed',created:Date.now(),sms:false,log:[{t:Date.now(),w:'Booked over the phone'}]},patch);S.bookings.push(b);
    if(b.status==='confirmed'){blog(b,'Confirmed');const s=document.getElementById('beSend');if(s&&s.checked&&b.email){b.msg=decideMsg(b,'confirmed');const e=sendMail('party_ok',b.email,b,b.id);if(e)blog(b,'Emailed '+b.email)}}
    toast('Added '+first(name)+'\'s party to the calendar',['Undo',undo])}
  selId=b.id;selDay=b.date;popIds=new Set([b.id]);const bd=parseD(b.date);calMonth=new Date(bd.getFullYear(),bd.getMonth(),1);wkStart=addD(bd,-bd.getDay());closeModal();save()}
/* ---------- email the customer ---------- */
function openBMail(id){const b=S.bookings.find(x=>x.id===id);if(!b)return;
  openModal('<div class="bem"><span class="mk">New email</span><h3>To '+esc(b.name)+'</h3><p class="muted" style="margin:4px 0 0">'+esc(b.email)+'</p><label class="fl" for="bmS">Subject</label><input id="bmS" value="About your party on '+esc(fmtD(b.date))+'"><label class="fl" for="bmM">Message</label><textarea id="bmM" rows="6" autofocus>Hi '+esc(first(b.name))+',\n\n</textarea><div class="mfoot"><button class="btn btn-g" data-mdx>Cancel</button><button class="btn btn-p" id="bmGo" data-b="'+b.id+'">Send email</button></div></div>')}
/* ---------- print the week ---------- */
function printWeek(){const t=today(),rows=[];for(let i=0;i<7;i++){const ds=iso(addD(t,i));S.bookings.filter(b=>b.date===ds&&b.status!=='declined').sort(byT).forEach(b=>rows.push(b))}
  const h='<!doctype html><html><head><title>Parties this week</title><style>body{font:14px/1.45 Helvetica,Arial,sans-serif;margin:28px;color:#111}h1{font-size:24px;margin:0 0 4px}p{margin:0 0 18px;color:#555}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #ddd;vertical-align:top}th{font-size:12px;text-transform:uppercase;color:#666}.n{color:#b00;font-weight:700}</style></head><body><h1>Don Jose\'s parties, next 7 days</h1><p>Printed '+new Date().toLocaleString()+'</p><table><tr><th>Day</th><th>Time</th><th>Name</th><th>Guests</th><th>Menu</th><th>Phone</th><th>Notes</th></tr>'+
  (rows.length?rows.map(b=>'<tr><td>'+fmtD(b.date)+'</td><td>'+fmtT(b.time)+'</td><td>'+esc(b.name)+(b.status==='new'?' <span class="n">(not confirmed)</span>':'')+'</td><td>'+b.guests+'</td><td>'+esc(mTxt(b))+'</td><td>'+esc(b.phone)+'</td><td>'+esc([b.notes,b.staff].filter(Boolean).join(' / '))+'</td></tr>').join(''):'<tr><td colspan="7">No parties this week.</td></tr>')+'</table></body></html>';
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);f.contentDocument.open();f.contentDocument.write(h);f.contentDocument.close();setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),1500)},250)}
/* ---------- events ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  if(d.qid){e.stopImmediatePropagation();openDecide(d.qid,d.qst);return}
  if(d.stat&&selId){e.stopImmediatePropagation();if(d.stat==='new'){const b=S.bookings.find(x=>x.id===selId);snap();b.status='new';blog(b,'Moved back to new');save();return}openDecide(selId,d.stat);return}
  if(d.decide){e.stopImmediatePropagation();openDecide(d.decide,d.as);return}
},true);
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.dr){DC.r=d.dr;const b=S.bookings.find(x=>x.id===DC.id);DC.msg=decideMsg(b,DC.as,d.dr);document.querySelectorAll('[data-dr]').forEach(x=>x.classList.toggle('on',x===t));const m=document.getElementById('dcMsg');if(m)m.value=DC.msg;return}
  if(t.id==='dcPrev'){dcRead();const b=S.bookings.find(x=>x.id===DC.id);const html=MD.m.innerHTML,cls=MD.m.className.replace(/\bmdl\b|\bon\b/g,'').trim(),keep=Object.assign({},DC);
    mdlStack.push({h:html,c:cls});showMail(dcPreviewObj(b));DC=keep;setTimeout(()=>{const x=MD.m.querySelector('.mailv');if(x)x.insertAdjacentHTML('afterbegin','<button class="mback" data-mback>&#8249; Back</button>')},20);return}
  if(d.mback!=null){closeModal();setTimeout(()=>{const m=document.getElementById('dcMsg');if(m&&DC)m.value=DC.msg},260);return}
  if(t.id==='dcGo'){dcGo();return}
  if(t.id==='pAdd'){openBEdit(null);return}
  if(d.bedit){openBEdit(d.bedit);return}
  if(t.id==='beGo'){beGo();return}
  if(d.best){document.querySelectorAll('[data-best]').forEach(x=>x.classList.toggle('on',x===t));return}
  if(d.brestore){const b=S.bookings.find(x=>x.id===d.brestore);snap();b.status='new';blog(b,'Restored');save();return}
  if(d.bmail){openBMail(d.bmail);return}
  if(t.id==='bmGo'){const b=S.bookings.find(x=>x.id===t.dataset.b),subj=document.getElementById('bmS').value.trim(),msg=document.getElementById('bmM').value.trim();if(!msg){toast('Write a message first');return}snap();const m=sendMail('custom',b.email,{name:b.name,subj,msg,hero:"A note from Don Jose's"},b.id);blog(b,'Emailed '+b.email);closeModal();save();toast('Email sent to '+b.email);return}
  if(t.id==='pPrint'){printWeek();return}
  if(d.day&&t.closest('.wkstrip')){selDay=d.day;selId=null;const x=parseD(d.day);calMonth=new Date(x.getFullYear(),x.getMonth(),1);wkStart=addD(x,-x.getDay());VT(()=>renderOwner(),'soft');setTimeout(toSide,80);return}
  if(t.id==='tipsX'){try{localStorage.setItem('dj-tips','1')}catch(x){}const el=t.closest('.tips');el.style.opacity=0;el.style.transform='translateY(-6px)';setTimeout(()=>renderOwner(),220);return}
  if(t.id==='detBack2'){selId=null;renderOwner();return}
});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.bnote){const b=S.bookings.find(x=>x.id===t.dataset.bnote);if(b){b.staff=t.value;clearTimeout(wsT);wsT=setTimeout(sync,250)}}});
/* phones: the detail panel slides up as a sheet instead of jumping the page */
window.toSide=function(){if(innerWidth>=1100)return;if(innerWidth<900&&selId)return;const x=document.getElementById('side2');if(x)window.scrollTo({top:x.getBoundingClientRect().top+scrollY-130,behavior:RM()?'auto':'smooth'})};
/* website requests send a copy to the customer and an alert to Jose */
const _rw=renderWizard;
window.renderWizard=function(){const b=W&&W.done;if(b&&!b.mailed){const st=S.bookings.find(x=>x.id===b.id)||b;st.mailed=true;b.mailed=true;st.log=st.log||[{t:st.created,w:'Request sent from the website'}];st.src='web';
    if(st.email){const m=sendMail('party_req',st.email,st,st.id);if(m)st.log.push({t:Date.now(),w:'Emailed a copy to '+st.email})}
    if(S.site.mail.notify)sendMail('owner_new',S.site.mail.owner,st,st.id);persist();sync()}
  _rw();
  if(b){const el=document.getElementById('wizard'),m=S.emails.find(x=>x.ref===b.id&&x.kind==='party_req');const p=el&&el.querySelector('.done .lede');
    if(p&&m&&!el.querySelector('.rcpt'))p.insertAdjacentHTML('afterend','<button class="rcpt" data-mailv="'+m.id+'"><span class="mi">'+mailIcon+'</span><span><b>Copy sent to '+esc(b.email)+'</b><small>Tap to see the email</small></span><span class="ar">&#8250;</span></button>')}};
