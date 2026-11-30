/* ===== kitchen2: live kitchen board for online pickup orders ===== */
const OS=()=>{if(!S.ord)S.ord={prep:20,pauseUntil:0,sound:true};return S.ord};
const prepMin=()=>OS().prep||20;
const clk=t=>{const d=new Date(t),h=d.getHours();return (h%12||12)+':'+pad(d.getMinutes())+' '+(h<12?'AM':'PM')};
const minsOf=ms=>Math.max(0,Math.round(ms/6e4));
function dueOf(o){
  if(o.due)return o.due;
  const m=/at (\d+):(\d+)\s*(AM|PM)/i.exec(o.when||'');
  if(m&&!/^ASAP/.test(o.when)){const d=new Date(o.created);if(/^Tomorrow/.test(o.when))d.setDate(d.getDate()+1);d.setHours(+m[1]%12+(/PM/i.test(m[3])?12:0),+m[2],0,0);return d.getTime()}
  return o.created+(o.prep||prepMin())*6e4}
const isSched=o=>!/^ASAP/.test(o.when||'ASAP');
function pausedMsg(){const u=OS().pauseUntil;return 'Online ordering is paused'+(u?' until '+clk(u):' right now')+'. Call us at '+REST.phone+' and we\'ll take your order.'}
function autoResume(){const s=OS();if(!S.accepting&&s.pauseUntil&&Date.now()>=s.pauseUntil){S.accepting=true;s.pauseUntil=0;save();return true}return false}

/* demo data: if the seeded orders went stale overnight, bring them back to "just now" */
(function freshen(){const now=Date.now(),act=S.orders.filter(o=>o.status!=='done'&&o.status!=='cancelled');
  if(!act.length||!act.every(o=>now-o.created>3*36e5))return;
  const ages=[7,24,38,52,66];act.sort((a,b)=>b.created-a.created).forEach((o,i)=>{const nc=now-(ages[i]||70+i*9)*6e4,sh=nc-o.created;
    o.created=nc;o.due=0;o.prep=o.prep||20;
    if(o.status==='cooking'||o.status==='ready')o.started=nc+6e4;
    if(o.status==='ready')o.readyAt=nc+17*6e4;
    (o.log||[]).forEach(l=>l.t+=sh);S.emails.forEach(e=>{if(e.ref===o.id)e.at+=sh})});
  persist()})();

function kNorm(){S.orders.forEach(o=>{if((o.status==='cooking'||o.status==='ready')&&!o.started)o.started=o.created+6e4;if(o.status==='ready'&&!o.readyAt)o.readyAt=Math.min(Date.now(),o.created+17*6e4)})}kNorm();
/* the customer side uses the owner's prep time */
window.slots=function(){const n=new Date(),d=n.getDay(),[o,c]=HRS[d],h=n.getHours()+n.getMinutes()/60,out=[],p=prepMin();
  if(h>=o&&h<c-.5){out.push('ASAP, about '+p+' min');let t=new Date(n.getTime()+(p+15)*6e4);t.setSeconds(0,0);t.setMinutes(Math.ceil(t.getMinutes()/15)*15);
    while(t.getHours()+t.getMinutes()/60<=c-.25){out.push('Today at '+fmtT(pad(t.getHours())+':'+pad(t.getMinutes())));t=new Date(t.getTime()+9e5)}}
  else{const b=h<o?'Today':'Tomorrow';for(let m=435;m<=660;m+=15)out.push(b+' at '+fmtT(pad(m/60|0)+':'+pad(m%60)))}
  return out};

/* ---------- sound + tab title ---------- */
const K={ac:null,flash:null};
function ding(){if(!OS().sound)return;try{const A=K.ac||(K.ac=new (window.AudioContext||window.webkitAudioContext)());if(A.state==='suspended')A.resume();
  [[0,988],[.17,1319],[.34,1568]].forEach(([d,f])=>{const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+d;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.65)})}catch(e){}}
const baseTitle=document.title;
function kTitle(){if(view!=='owner'){return}const n=S.orders.filter(o=>o.status==='new').length;document.title=n?'('+n+') New order · '+baseTitle:baseTitle}
const _inc=incoming;window.incoming=incoming=function(n){const ko=new Set(S.orders.map(o=>o.id));_inc(n);const fresh=S.orders.filter(o=>!ko.has(o.id)&&o.status==='new');if(fresh.length&&view==='owner')ding();kTitle()};

/* ---------- timers ---------- */
function tk(o){const now=Date.now();
  if(o.status==='new'){const a=minsOf(now-o.created);return {txt:a<1?'Just in':'Waiting '+a+' min',cls:a>=5?'kb-hot':'kb-new'}}
  if(o.status==='cooking'){const due=dueOf(o),left=Math.round((due-now)/6e4);
    if(isSched(o)&&left>45)return {txt:'For '+clk(due),cls:'kb-sched'};
    if(left>=0)return {txt:'Ready by '+clk(due)+' · '+left+' min',cls:left<=3?'kb-warn':'kb-ok'};
    return {txt:'Late '+(-left)+' min',cls:'kb-late'}}
  if(o.status==='ready'){const w=minsOf(now-(o.readyAt||now));return {txt:w<1?'Ready just now':'Ready '+w+' min ago',cls:w>=15?'kb-warn':'kb-ok'}}
  return {txt:'',cls:''}}
function barPct(o){const s=o.started||o.created,d=dueOf(o);return Math.max(4,Math.min(100,(Date.now()-s)/Math.max(6e4,d-s)*100))}
function tkUpdate(){const b=document.getElementById('kboard');if(!b)return;
  b.querySelectorAll('[data-tk]').forEach(el=>{const o=S.orders.find(x=>x.id===el.dataset.tk);if(!o)return;const r=tk(o);el.textContent=r.txt;el.className='kb '+r.cls});
  b.querySelectorAll('[data-tkbar]').forEach(el=>{const o=S.orders.find(x=>x.id===el.dataset.tkbar);if(!o)return;el.style.width=barPct(o)+'%';el.parentNode.classList.toggle('late',Date.now()>dueOf(o))});
  b.querySelectorAll('[data-ago]').forEach(el=>{el.textContent=agoL(+el.dataset.ago)})}
setInterval(()=>{if(autoResume()){renderAll();return}if(view==='owner'&&oTab==='orders')tkUpdate();kTitle()},15000);

/* ---------- board ---------- */
const SMSBODY=o=>encodeURIComponent('Hi '+first(o.name)+', your Don Jose\'s order #'+o.no+' is ready for pickup at 2006 S Parsons Ave. See you soon!');
function kcard(o){const t=totals(o.items),st=o.status,r=tk(o),ems=S.emails.filter(e=>e.ref===o.id),tel=o.phone.replace(/[^\d+]/g,'');
  const nxt={new:['Start cooking','cooking','btn-p'],cooking:['Mark ready','ready','btn-r'],ready:['Picked up','done','btn-g']}[st];
  return '<div class="oc k '+st+(popIds.has(o.id)?' pop':'')+'" data-oc="'+o.id+'" style="--vtn:kt'+o.no+'">'+
  '<div class="t"><span class="no">#'+o.no+(o.test?'<em class="ktest">Test</em>':'')+'</span><span class="kb '+r.cls+'" data-tk="'+o.id+'">'+r.txt+'</span></div>'+
  '<div class="kpu">'+(isSched(o)?'<span class="ksch">Scheduled</span> Pickup '+esc(o.when.replace(/^Today at /,'today at '))+'':'Pickup <b>ASAP</b>')+' · placed <span data-ago="'+o.created+'">'+agoL(o.created)+'</span></div>'+
  (st==='cooking'?'<div class="kbar'+(Date.now()>dueOf(o)?' late':'')+'"><i data-tkbar="'+o.id+'" style="width:'+barPct(o)+'%"></i></div>':'')+
  '<div class="who2">'+esc(o.name)+'</div>'+
  '<ul>'+o.items.map(l=>'<li><b>'+l.qty+'×</b> '+esc(l.name)+([l.opt,l.ch].filter(Boolean).length?'<small>'+esc([l.opt,l.ch].filter(Boolean).join(', '))+'</small>':'')+(l.note?'<small class="lnote">Note: '+esc(l.note)+'</small>':'')+'</li>').join('')+'</ul>'+
  (o.note?'<p class="knote"><b>Kitchen:</b> '+esc(o.note)+'</p>':'')+(o.utensils?'<p class="knote">Utensils and napkins</p>':'')+
  (ems.length?'<div class="ochips">'+ems.map(e=>'<button class="ochip" data-mailv="'+e.id+'">'+mailIcon+(e.kind==='order_rec'?'Receipt sent':e.kind==='order_ready'?'Ready email sent':'Email sent')+'</button>').join('')+'</div>':'')+
  '<div class="kact"><a href="tel:'+esc(tel)+'"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Call</a><a href="sms:'+esc(tel)+'?&body='+SMSBODY(o)+'"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>Text</a><button data-oprint="'+o.id+'"><svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg>Print</button><button class="kcx" data-kcx="'+o.id+'"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>Cancel</button></div>'+
  '<div class="f"><b>'+money(t.total)+'<small>'+t.count+' item'+(t.count>1?'s':'')+' · pay at pickup</small></b><button class="btn '+nxt[2]+'" data-oid="'+o.id+'" data-ost="'+nxt[1]+'">'+nxt[0]+'</button></div></div>'}
window.ordersHTML=function(){kNorm();
  const td=iso(today()),os=S.orders.filter(o=>iso(new Date(o.created))===td||(o.status!=='done'&&o.status!=='cancelled'));
  const live=os.filter(o=>o.status!=='cancelled'),sales=live.reduce((a,o)=>a+totals(o.items).total,0);
  const rt=os.filter(o=>o.readyAt).map(o=>(o.readyAt-o.created)/6e4),avg=rt.length?Math.round(rt.reduce((a,b)=>a+b,0)/rt.length):null;
  const sorts={new:(a,b)=>a.created-b.created,cooking:(a,b)=>dueOf(a)-dueOf(b),ready:(a,b)=>(a.readyAt||0)-(b.readyAt||0)};
  const col=(st,title,hint)=>{const list=os.filter(o=>o.status===st).sort(sorts[st]);return '<div class="ocol c-'+st+'"><h3>'+title+'<span class="pill">'+list.length+'</span></h3>'+(list.length?list.map(kcard).join(''):'<div class="qempty">'+BAG+hint+'</div>')+'</div>'};
  const hist=os.filter(o=>o.status==='done'||o.status==='cancelled').sort((a,b)=>(b.doneAt||b.created)-(a.doneAt||a.created));
  const s=OS(),pz=!S.accepting;
  return head('Online orders','Pickup orders from the website, from the moment they\'re placed to the moment they\'re picked up.','<button class="btn btn-g ktestb" id="kTest"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>Send a test order</button>')+
  '<div class="ktools"><button class="kstat '+(pz?'off':'on')+'" id="kStat"><i></i><span><b>'+(pz?'Paused':'Taking orders')+'</b><small>'+(pz?(s.pauseUntil?'Back on at '+clk(s.pauseUntil):'Until you turn it back on'):'Customers can order now')+'</small></span><em>'+(pz?'Resume':'Pause')+'</em></button>'+
  '<div class="kprep"><span><b>Ready in</b><small>What customers are told</small></span><div class="kpq"><button data-kp="-5" aria-label="Five minutes less"'+(s.prep<=10?' disabled':'')+'>&minus;</button><output>'+s.prep+' min</output><button data-kp="5" aria-label="Five minutes more"'+(s.prep>=90?' disabled':'')+'>+</button></div></div>'+
  '<button class="ksnd'+(s.sound?' on':'')+'" id="kSound" aria-pressed="'+!!s.sound+'"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'+(s.sound?'':'<path d="M3 3l18 18"/>')+'</svg><span><b>Sound</b><small>'+(s.sound?'Chimes on new orders':'Muted')+'</small></span></button></div>'+
  (pz?'<div class="kpzb"><b>Online ordering is paused.</b> The website asks customers to call '+REST.phone+'. Orders already in still show here.</div>':'')+
  '<div class="stats"><div class="stat'+(os.some(o=>o.status==='new')?' hot':'')+'"><small>New orders</small><b>'+os.filter(o=>o.status==='new').length+'</b></div><div class="stat"><small>Orders today</small><b>'+live.length+'</b></div><div class="stat"><small>Sales today</small><b>'+money0(sales)+'</b></div><div class="stat"><small>Avg. time to ready</small><b>'+(avg==null?'—':avg+' min')+'</b></div></div>'+
  '<div class="oc-cols" id="kboard">'+col('new','New','New orders land here with a chime')+col('cooking','Cooking','Nothing on the grill')+col('ready','Ready for pickup','Nothing waiting at the counter')+'</div>'+
  (hist.length?'<details class="odone"><summary>Finished today <span class="pill">'+hist.length+'</span></summary>'+hist.map(o=>{const cx=o.status==='cancelled';return '<div class="odr'+(cx?' cx':'')+'"><b>#'+o.no+'</b><span>'+esc(o.name)+'<small>'+(cx?'Cancelled'+(o.cxR?': '+esc(o.cxR):''):'Picked up'+(o.doneAt?' at '+clk(o.doneAt):'')+(o.readyAt?' · ready in '+minsOf(o.readyAt-o.created)+' min':''))+'</small></span><span>'+o.items.reduce((a,l)=>a+l.qty,0)+' items</span><b>'+money(totals(o.items).total)+'</b></div>'}).join('')+'</details>':'')};

/* ---------- pause ---------- */
function openPause(){const s=OS();
  if(!S.accepting){openModal('<div class="dcm"><span class="mk no">Paused</span><h3>Start taking orders again?</h3><p class="muted" style="margin:10px 0 0">'+(s.pauseUntil?'Online ordering comes back on by itself at '+clk(s.pauseUntil)+'.':'Online ordering is off until you turn it back on.')+'</p><div class="mfoot"><button class="btn btn-g" data-mdx>Keep paused</button><button class="btn btn-p" data-kpz="0">Resume now</button></div></div>');return}
  const eod=new Date();eod.setHours(HRS[eod.getDay()][1],0,0,0);
  openModal('<div class="dcm"><span class="mk">Busy?</span><h3>Pause online orders</h3><p class="muted" style="margin:10px 0 0">The website tells customers you\'re paused and asks them to call. Orders already in keep showing here.</p><div class="kpzo">'+
  [[15,'15 minutes'],[30,'30 minutes'],[60,'1 hour'],['eod','Rest of today']].map(([k,l])=>'<button data-kpz="'+k+'"><b>'+l+'</b><small>'+(k==='eod'?'Back on tomorrow':'Back on at '+clk(Date.now()+k*6e4))+'</small></button>').join('')+'</div>'+
  '<div class="mfoot"><button class="btn btn-g" data-mdx>Never mind</button><span></span></div></div>')}
function setPause(k){snap();const s=OS();
  if(k==='0'){S.accepting=true;s.pauseUntil=0;save();closeModal();toast('You\'re taking online orders again',['Undo',undo]);return}
  if(k==='eod'){const t=new Date();t.setDate(t.getDate()+1);t.setHours(HRS[t.getDay()][0],0,0,0);s.pauseUntil=t.getTime()}else s.pauseUntil=Date.now()+(+k)*6e4;
  S.accepting=false;save();closeModal();toast('Online orders paused until '+clk(s.pauseUntil),['Undo',undo])}

/* ---------- cancel ---------- */
const CXR=[['out','We ran out of an item'],['busy','Kitchen is too busy'],['asked','Customer asked to cancel'],['dup','Duplicate order'],['other','Other']];
const cxMsg=(o,r)=>{const f=first(o.name);return r==='out'?'Hi '+f+', we\'re so sorry. We ran out of something in your order #'+o.no+', so we had to cancel it. Give us a call at '+REST.phone+' and we\'ll help you swap it for something just as good.'
  :r==='busy'?'Hi '+f+', we\'re really sorry. Our kitchen is slammed right now and we couldn\'t get order #'+o.no+' out on time, so we\'ve cancelled it. Please call us at '+REST.phone+' and we\'ll take care of you.'
  :r==='asked'?'Hi '+f+', as you asked, we\'ve cancelled your order #'+o.no+'. Hope to see you soon!'
  :r==='dup'?'Hi '+f+', it looks like order #'+o.no+' came through twice, so we cancelled the extra one. Your other order is still on the way.'
  :'Hi '+f+', we had to cancel your order #'+o.no+'. Please call us at '+REST.phone+' with any questions.'};
let KX=null;
function openCancel(id){const o=S.orders.find(x=>x.id===id);if(!o)return;KX={id,r:'out'};const t=totals(o.items);
  openModal('<div class="dcm"><span class="mk no">Cancel order</span><h3>#'+o.no+' · '+esc(o.name)+'</h3><div class="dsum"><div><small>Items</small><b>'+t.count+'</b></div><div><small>Total</small><b>'+money(t.total)+'</b></div><div><small>Pickup</small><b>'+esc(isSched(o)?o.when:'ASAP')+'</b></div><div><small>Phone</small><b>'+esc(o.phone)+'</b></div></div>'+
  '<label class="fl">Reason</label><div class="chips dreas">'+CXR.map(([k,l])=>'<button class="'+(k==='out'?'on':'')+'" data-kr="'+k+'">'+l+'</button>').join('')+'</div>'+
  '<label class="fl" for="kcMsg">Message to '+esc(first(o.name))+'</label><textarea id="kcMsg" rows="4">'+esc(cxMsg(o,'out'))+'</textarea>'+
  (o.email?'<label class="chk"><input type="checkbox" id="kcSend" checked><span>Email this to <b>'+esc(o.email)+'</b></span></label>':'<div class="noem"><span>No email on file. Give '+esc(first(o.name))+' a call.</span><a class="btn btn-g" href="tel:'+esc(o.phone.replace(/[^\d+]/g,''))+'">Call '+esc(o.phone)+'</a></div>')+
  '<div class="mfoot"><button class="btn btn-g" data-mdx>Keep order</button><button class="btn btn-dk" id="kcGo">Cancel order</button></div></div>')}
function doCancel(){const o=S.orders.find(x=>x.id===KX.id);if(!o)return;const msg=(document.getElementById('kcMsg')||{}).value||'',send=document.getElementById('kcSend');
  snap();o.status='cancelled';o.cxR=(CXR.find(x=>x[0]===KX.r)||[])[1];o.doneAt=Date.now();o.log=o.log||[];o.log.push({t:Date.now(),w:'Cancelled'});
  let m=null;if(o.email&&send&&send.checked)m=sendMail('custom',o.email,{name:o.name,subj:'Your Don Jose\'s order #'+o.no+' was cancelled',hero:'Order #'+o.no+' cancelled',msg},o.id);
  save();closeModal();toast('Order #'+o.no+' cancelled'+(m?'. '+first(o.name)+' got an email.':''),['Undo',undo])}

/* ---------- test order (for demos) ---------- */
const TNAMES=[['Carla Mendez','(813) 555-0142','carla.m@example.com'],['Tom Reyes','(813) 555-0173','tom.reyes@example.com'],['Jen Lee','(813) 555-0118','jlee@example.com'],['Marcus Hill','(813) 555-0165','marcus.h@example.com']];
const TFAV=['Tacos Fajitas','Quesa Birria','Chimichanga (2)','Cheese Dip','Burrito Al Pastor','Fish Tacos','Enchiladas Divorciados','Guacamole','Huevos Rancheros','Lunch Fajitas','Special Nachos','Taco Salad','Jumbo Skilly','Western Skilly','Flautas (4 Taquito Style)','Tamales'];
function testOrder(){const ok=i=>!i.out&&(i.price>0||(i.opts&&i.opts.length));let pool=S.menu.filter(i=>ok(i)&&TFAV.includes(i.name));if(pool.length<4)pool=S.menu.filter(ok);if(!pool.length)return;const n=1+Math.floor(Math.random()*3),items=[];
  for(let k=0;k<n;k++){const i=pool[Math.floor(Math.random()*pool.length)];const ex=items.find(x=>x.name===i.name);if(ex)ex.qty++;else {const op=i.opts&&i.opts.length?i.opts[Math.floor(Math.random()*i.opts.length)]:null;items.push({name:i.name,opt:op?op.l:'',ch:'',note:'',qty:1+(Math.random()<.25?1:0),price:op?op.p:i.price})}}
  const [name,phone,email]=TNAMES[Math.floor(Math.random()*TNAMES.length)],no=Math.max(100,...S.orders.map(o=>o.no))+1;
  const o={id:uid(),no,name,phone,email,note:Math.random()<.4?'Extra salsa verde please':'',utensils:Math.random()<.5,sms:false,when:'ASAP, about '+prepMin()+' min',prep:prepMin(),items,status:'new',created:Date.now(),test:true,log:[{t:Date.now(),w:'Test order'}]};
  S.orders.push(o);sendMail('order_rec',o.email,o,o.id);popIds=new Set([o.id]);save();ding();toast('Test order #'+o.no+' just came in')}

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(t.id==='kStat'){openPause();return}
  if(d.kpz!=null){setPause(d.kpz);return}
  if(d.kp){const s=OS();s.prep=Math.max(10,Math.min(90,s.prep+(+d.kp)));save();return}
  if(t.id==='kSound'){const s=OS();s.sound=!s.sound;save();if(s.sound)ding();return}
  if(t.id==='kTest'){testOrder();return}
  if(d.kcx){openCancel(d.kcx);return}
  if(d.kr){KX.r=d.kr;t.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t));const o=S.orders.find(x=>x.id===KX.id),m=document.getElementById('kcMsg');if(o&&m)m.value=cxMsg(o,d.kr);return}
  if(t.id==='kcGo'){doCancel();return}
});
const _ro=renderOwner;window.renderOwner=renderOwner=function(){_ro.apply(this,arguments);kTitle()};
