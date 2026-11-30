/* ===== pops2: pop-up campaigns (promo, newsletter, announcement) ===== */
let curPop=null,popPrev=false,popArm=null;
const POPACTS=[['parties','Party booking'],['menu','Menu & online ordering'],['specials','Specials'],['catering','Catering'],['visit','Hours & location'],['jobs','Jobs page'],['link','A web link']];
const isPhone=()=>innerWidth<760;
function popStatus(p){const d=iso(today());if(!p.on)return ['off','Off'];if(p.start&&d<p.start)return ['sched','Starts '+fmtD(p.start)];if(p.end&&d>p.end)return ['ended','Ended'];return ['live','Live']}
function popSeenOk(p){try{const k='djp-'+p.id;if(p.freq==='always')return true;if(p.freq==='session')return sessionStorage.getItem(k)!=='1';const v=Number(localStorage.getItem(k)||0);if(p.freq==='once')return !v;if(p.freq==='day')return Date.now()-v>864e5}catch(e){}return true}
function popEligible(p){return popStatus(p)[0]==='live'&&(p.dev==='all'||(p.dev==='phone')===isPhone())&&popSeenOk(p)}
function popBody(p,done){
  const imgH=p.img&&p.layout!=='plain'?'<div class="pim"><img src="'+img(esc(p.img))+'" alt=""></div>':'';
  let inner;
  if(done)inner='<div class="pdone"><svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="41" fill="#2F9E44"/><path d="M26 44l11 11 23-23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>You\'re on the list!</h3><p>We just sent a welcome email to '+esc(done.to)+'.</p><button class="btn btn-g" data-mailv="'+done.id+'">See the email</button><button class="nothx" id="popX2">Back to the site</button></div>';
  else inner=(p.kick?'<span class="pk2">'+esc(p.kick)+'</span>':'')+'<h3>'+esc(p.title)+'</h3>'+(p.sub?'<p class="psub">'+esc(p.sub)+'</p>':'')+(p.msg?'<p>'+esc(p.msg)+'</p>':'')+
    (p.type==='news'?'<form class="pnews" id="popNewsF" novalidate><input type="email" id="popEmail" placeholder="e.g. email@example.com" autocomplete="email" aria-label="Email"><button class="btn btn-r" type="submit">'+esc(p.btn||'Sign up')+'</button><div class="err" id="popErr"></div></form><small class="pfine">No spam. Unsubscribe any time.</small>':'<button class="btn btn-r" data-popgo>'+esc(p.btn)+ARW+'</button>')+
    (p.nothx?'<button class="nothx" id="popN">'+esc(p.nothx)+'</button>':'');
  return imgH+'<button class="px" id="popX" aria-label="Close">&times;</button><div class="pb">'+inner+'</div>'}
window.renderPop=function(p,done){p=p||(curPop&&S.pops.find(x=>x.id===curPop.id))||curPop;if(!p)return;curPop=p;pop.className='pop lay-'+p.layout+' t-'+p.type+(pop.classList.contains('on')?' on':'');pop.innerHTML=popBody(p,done)};
window.showPop=function(p,preview){
  if(!p||p===true){if(location.hash!=='#preview')return;p=curPop||S.pops.find(x=>x.on)||S.pops[0]}if(!p)return;popPrev=!!preview||location.hash==='#preview';
  renderPop(p);requestAnimationFrame(()=>{pop.classList.add('on');ov.classList.add('on')});
  if(!popPrev){p.stats=p.stats||{v:0,c:0,s:0};p.stats.v++;sync()}};
window.hidePop=function(){pop.classList.remove('on');if(!dlg.classList.contains('on')&&!drawer.classList.contains('on'))ov.classList.remove('on')};
window.popSeen=function(){const p=curPop;if(!p||popPrev)return;try{if(p.freq==='session')sessionStorage.setItem('djp-'+p.id,'1');else localStorage.setItem('djp-'+p.id,String(Date.now()))}catch(e){}};
window.maybePop=function(){
  if(popArm){popArm();popArm=null}
  if(view!=='site'||location.hash==='#preview')return;const p=S.pops.find(popEligible);if(!p)return;curPop=p;
  const fire=()=>{if(popArm){popArm();popArm=null}if(view==='site'&&!dlg.classList.contains('on')&&!drawer.classList.contains('on')&&!pop.classList.contains('on')&&!document.body.classList.contains('jobs-on'))showPop(p)};
  if(p.trig==='scroll'){const f=()=>{const h=document.documentElement;if(scrollY/(h.scrollHeight-innerHeight)>.35)fire()};addEventListener('scroll',f,{passive:true});popArm=()=>removeEventListener('scroll',f)}
  else if(p.trig==='exit'&&!isPhone()){const f=e=>{if(e.clientY<8)fire()};document.addEventListener('mouseleave',f);const t=setTimeout(fire,45000);popArm=()=>{document.removeEventListener('mouseleave',f);clearTimeout(t)}}
  else{const t=setTimeout(fire,Math.max(0,Number(p.delay)||0)*1000+(p.trig==='exit'?15000:0));popArm=()=>clearTimeout(t)}};
function popGo(p){if(!p)return;if(!popPrev){p.stats.c++;sync()}popSeen();closeAll();
  if(p.act==='link'&&p.link){window.open(p.link,'_blank','noopener');return}
  if(p.act==='jobs'){go('jobs');return}
  const el=document.getElementById(p.act);if(el)setTimeout(()=>el.scrollIntoView({behavior:RM()?'auto':'smooth'}),150)}
function subAdd(email,src){email=email.trim().toLowerCase();if(!S.subs.some(s=>s.email===email))S.subs.unshift({email,src,at:Date.now()});const e=sendMail('news_welcome',email,{},'sub-'+email);save();return e}
document.addEventListener('click',e=>{if(e.target.closest('[data-popgo]')){e.preventDefault();popGo(curPop)}if(e.target.closest('#popX2')){popSeen();closeAll()}});
document.addEventListener('submit',e=>{
  if(e.target.id==='popNewsF'){e.preventDefault();const v=document.getElementById('popEmail').value;if(!/^\S+@\S+\.\S+$/.test(v.trim())){document.getElementById('popErr').textContent='Add a valid email address.';return}
    const p=curPop;if(!popPrev&&p){p.stats.s++;p.stats.c++}const m=popPrev?{id:'',to:v.trim()}:subAdd(v,'Pop-up');popSeen();renderPop(p,m||{id:'',to:v.trim()});return}
  if(e.target.id==='newsF'){e.preventDefault();const i=document.getElementById('newsEmail'),v=i.value,er=document.getElementById('newsErr');if(!/^\S+@\S+\.\S+$/.test(v.trim())){er.textContent='Add a valid email address.';i.focus();return}
    const m=subAdd(v,'Homepage');document.getElementById('newsBox').innerHTML='<div class="newsok"><b>¡Gracias! You\'re on the list.</b><span>Welcome email sent to '+esc(v.trim())+'.</span>'+(m?'<button class="btn btn-w" data-mailv="'+m.id+'">See the email</button>':'')+'</div>'}});
window.addEventListener('message',e=>{if(e.data&&e.data.djpopcfg){const p=S.pops.find(x=>x.id===e.data.djpopcfg);if(p){window.scrollTo(0,0);if(pop.classList.contains('on')){curPop=p;renderPop(p)}else showPop(p,true)}}});
/* homepage newsletter band (their site has one: email + submit) */
(function(){const v=document.getElementById('visit');if(!v||document.getElementById('news'))return;const s=document.createElement('section');s.className='band news';s.id='news';
  s.innerHTML='<div class="wrap"><div><span class="script nk">Newsletter</span><h2 class="disp">Sign up for our newsletter &amp; get exclusive offers and invites!</h2></div><div id="newsBox"><form id="newsF" class="newsf" novalidate><label class="fl" for="newsEmail" style="margin-top:0">Email</label><div class="nrow"><input id="newsEmail" type="email" autocomplete="email" placeholder="e.g. email@example.com"><button class="btn btn-r" type="submit">Submit</button></div><div class="err" id="newsErr"></div><small>Specials, events and party season news. Unsubscribe any time.</small></form></div></div>';
  v.parentNode.insertBefore(s,v.nextSibling)})();

/* ---------- owner: Pop-ups tab ---------- */
let popSel=null;
function popCard(p,i){const [k,l]=popStatus(p);const st=p.stats||{v:0,c:0,s:0};return '<button class="pcard'+(p.id===popSel?' sel':'')+'" data-psel="'+p.id+'"><span class="pthumb">'+(p.img&&p.layout!=='plain'?'<img src="'+img(p.img)+'" alt="">':'<i>Aa</i>')+'</span><span class="pct"><b>'+esc(p.name)+'</b><small>'+(p.type==='news'?'Newsletter sign-up':p.type==='notice'?'Announcement':'Promotion')+' · '+st.v+' views · '+(p.type==='news'?st.s+' sign-ups':st.c+' clicks')+'</small></span><span class="pst s-'+k+'">'+esc(l)+'</span></button>'}
function popsHTML(){
  if(!S.pops.length)S.pops.push(newPop());if(!S.pops.find(p=>p.id===popSel))popSel=(S.pops.find(p=>popStatus(p)[0]==='live')||S.pops[0]).id;
  const p=S.pops.find(x=>x.id===popSel),liveP=S.pops.find(popEligibleOwner),tot=S.pops.reduce((a,x)=>a+(x.stats?x.stats.v:0),0);
  return head('Pop-ups','Promotions, newsletter sign-ups and announcements that pop up on your website.','<button class="btn btn-p" id="pNew">+ New pop-up</button>')+
  '<div id="pstats">'+pStats()+'</div><div class="pgrid2"><div id="pleft">'+pLeft()+'</div>'+
  '<div class="wsprev" data-pane="pops"><div class="wsbar"><b><span class="live"></span>Live preview</b><div class="seg"><button data-pv="phone" class="'+(pv==='phone'?'on':'')+'">Phone</button><button data-pv="tablet" class="'+(pv==='tablet'?'on':'')+'">iPad</button><button data-pv="desktop" class="'+(pv==='desktop'?'on':'')+'">Desktop</button></div></div><div class="pvwrap '+pv+'" id="pvwrap"><div class="frame"><div class="pvsk" aria-hidden="true"><i></i><i></i><i></i><i></i></div><iframe id="wsPrev" title="Live website preview" data-src="index.html#preview"></iframe></div></div><div class="pvcap"><button class="btn btn-g" id="pShow" style="min-height:42px;font-size:14px">Show this pop-up again</button></div></div></div><div id="psubs">'+subsHTML()+'</div>'}
function pStats(){const liveP=S.pops.find(popEligibleOwner),tot=S.pops.reduce((a,x)=>a+(x.stats?x.stats.v:0),0);return '<div class="stats s3"><div class="stat'+(liveP?' hot':'')+'"><small>Showing right now</small><b style="font-size:26px;line-height:1.15">'+(liveP?esc(liveP.name):'Nothing')+'</b></div><div class="stat"><small>Pop-up views</small><b>'+tot.toLocaleString()+'</b></div><div class="stat"><small>Newsletter subscribers</small><b>'+S.subs.length+'</b></div></div>'}
function pLeft(){const p=S.pops.find(x=>x.id===popSel);return '<div class="plist">'+S.pops.map(popCard).join('')+'</div><p class="muted phint">Only one pop-up shows per visit: the first live one in this list.</p>'+popEd(p)}
function popsPartial(){if(!S.pops.length)S.pops.push(newPop());if(!S.pops.find(p=>p.id===popSel))popSel=(S.pops.find(p=>popStatus(p)[0]==='live')||S.pops[0]).id;const a=document.getElementById('pstats'),b=document.getElementById('pleft'),c=document.getElementById('psubs');if(a)a.innerHTML=pStats();if(b)b.innerHTML=pLeft();if(c)c.innerHTML=subsHTML()}
function popEligibleOwner(p){return popStatus(p)[0]==='live'}
const pseg=(f,v,opts)=>'<div class="seg wseg2">'+opts.map(([k,l])=>'<button class="'+(String(v)===String(k)?'on':'')+'" data-pset="'+f+':'+k+'">'+l+'</button>').join('')+'</div>';
function pfield(f,label,type,extra){const p=S.pops.find(x=>x.id===popSel),v=p[f]==null?'':p[f];
  if(type==='textarea')return '<label class="fl">'+label+'</label><textarea data-pf="'+f+'" rows="3">'+esc(v)+'</textarea>';
  if(type==='select')return '<label class="fl">'+label+'</label><select data-pf="'+f+'">'+extra.map(([k,l])=>'<option value="'+k+'"'+(String(k)===String(v)?' selected':'')+'>'+l+'</option>').join('')+'</select>';
  return '<label class="fl">'+label+'</label><input data-pf="'+f+'" type="'+(type||'text')+'" value="'+esc(v)+'"'+(extra||'')+'>'}
function popEd(p){const [k,l]=popStatus(p);
  return '<div class="wsec ped"><div class="hd"><span class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="3"/><path d="M8 21h8M12 18v3"/></svg></span><h3><input class="pname" data-pf="name" value="'+esc(p.name)+'" aria-label="Pop-up name"><small>Status: <span class="pst s-'+k+'">'+esc(l)+'</span></small></h3><label class="sw green"><input type="checkbox" data-pon'+(p.on?' checked':'')+'><span>'+(p.on?'On':'Off')+'</span></label></div>'+
  '<div class="ptabs">'+[['c','Content'],['t','Timing & rules']].map(([x,n])=>'<button class="'+(pTab===x?'on':'')+'" data-ptab="'+x+'">'+n+'</button>').join('')+'</div>'+
  (pTab==='c'?
    '<label class="fl">Type</label>'+pseg('type',p.type,[['promo','Promotion'],['news','Newsletter sign-up'],['notice','Announcement']])+
    '<label class="fl">Layout</label>'+pseg('layout',p.layout,[['plain','Text only'],['image','Photo on top'],['split','Photo on the side']])+
    (p.layout!=='plain'?'<label class="fl">Photo</label><div class="pics">'+IMGS.map(n=>'<button class="'+(n===p.img?'on':'')+'" data-pimg="'+n+'" aria-label="Use photo '+n+'"><img src="'+img(n)+'" alt=""></button>').join('')+'</div>':'')+
    '<div class="two">'+'<div>'+pfield('kick','Small heading <span class="fopt">(optional)</span>')+'</div><div>'+pfield('title','Title')+'</div></div>'+pfield('sub','Subtitle <span class="fopt">(optional)</span>')+pfield('msg','Message','textarea')+
    '<div class="two"><div>'+pfield('btn',p.type==='news'?'Sign-up button':'Button text')+'</div><div>'+(p.type==='news'?pfield('nothx','Dismiss text'):pfield('act','Button goes to','select',POPACTS))+'</div></div>'+
    (p.type!=='news'&&p.act==='link'?pfield('link','Link','url',' placeholder="https://"'):'')+(p.type!=='news'?pfield('nothx','Dismiss text <span class="fopt">(leave empty to hide)</span>'):'')
  :
    '<label class="fl">When it pops up</label>'+pseg('trig',p.trig,[['delay','After a few seconds'],['scroll','When they scroll down'],['exit','When they go to leave']])+
    (p.trig==='delay'?'<div class="prange"><input type="range" min="0" max="30" step="1" data-pf="delay" value="'+p.delay+'" aria-label="Seconds"><b id="pDelay">'+p.delay+' sec</b></div>':'<p class="muted" style="margin:8px 0 0">'+(p.trig==='scroll'?'Shows once they\'ve scrolled about a third of the page.':'Shows when the mouse heads for the close button. On phones it shows after 15 seconds instead.')+'</p>')+
    '<label class="fl">How often</label>'+pseg('freq',p.freq,[['session','Once per visit'],['day','Once a day'],['once','Only once'],['always','Every page load']])+
    '<label class="fl">Who sees it</label>'+pseg('dev',p.dev,[['all','Everyone'],['phone','Phones only'],['desktop','Computers only']])+
    '<div class="two"><div><label class="fl">Start showing</label><input type="date" data-pf="start" value="'+esc(p.start)+'"></div><div><label class="fl">Stop showing</label><input type="date" data-pf="end" value="'+esc(p.end)+'"></div></div><p class="muted" style="margin:8px 0 0">Leave the dates empty to run it until you switch it off.</p>'+
    '<div class="gl" style="opacity:.55;pointer-events:none"><label class="fl">Only on these pages</label><select disabled><option>—</option></select></div>')+
  '<div class="pfoot"><button class="btn btn-g" data-pup="'+p.id+'">Move up</button><button class="btn btn-g" data-pdup="'+p.id+'">Duplicate</button><button class="btn btn-g pdel" data-pdel="'+p.id+'">Delete</button></div></div>'}
let pTab='c';
function newPop(){return {id:'p'+uid(),name:'New pop-up',on:false,type:'promo',layout:'image',img:'taco-platter',kick:'',title:'Your headline here',sub:'',msg:'A short line about the offer.',btn:'Learn more',act:'specials',link:'',delay:4,trig:'delay',freq:'session',dev:'all',start:'',end:'',nothx:'No thanks',stats:{v:0,c:0,s:0}}}
function subsHTML(){return '<div class="panel subs"><div class="subh"><div><h3>Newsletter subscribers <span class="pill">'+S.subs.length+'</span></h3><p class="muted">Everyone who signed up from a pop-up or the homepage.</p></div><button class="btn btn-g" id="subCsv">Download CSV</button></div>'+
  (S.subs.length?'<div class="subl">'+S.subs.slice(0,40).map(s=>'<div><b>'+esc(s.email)+'</b><span>'+esc(s.src)+'</span><small>'+agoL(s.at)+'</small></div>').join('')+'</div>':'<p class="muted">No sign-ups yet.</p>')+'</div>'}
function pPrev(){const p=S.pops.find(x=>x.id===popSel);if(p)prevMsg({djpopcfg:p.id})}
function popsHook(){const f=document.getElementById('wsPrev');if(f&&!f.dataset.phook){f.dataset.phook='1';f.addEventListener('load',()=>setTimeout(pPrev,700))}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.psel){popSel=d.psel;renderOwner();setTimeout(pPrev,60);return}
  if(d.ptab){pTab=d.ptab;renderOwner();setTimeout(pPrev,60);return}
  if(t.id==='pNew'){snap();const p=newPop();S.pops.push(p);popSel=p.id;pTab='c';save();setTimeout(pPrev,150);toast('New pop-up added. It stays off until you switch it on.');return}
  if(d.pdup){snap();const s=S.pops.find(x=>x.id===d.pdup),p=JSON.parse(JSON.stringify(s));p.id='p'+uid();p.name=s.name+' copy';p.on=false;p.stats={v:0,c:0,s:0};S.pops.splice(S.pops.indexOf(s)+1,0,p);popSel=p.id;save();return}
  if(d.pdel){snap();S.pops=S.pops.filter(x=>x.id!==d.pdel);popSel=null;save();toast('Pop-up deleted',['Undo',undo]);return}
  if(d.pup){const i=S.pops.findIndex(x=>x.id===d.pup);if(i>0){snap();[S.pops[i-1],S.pops[i]]=[S.pops[i],S.pops[i-1]];save()}return}
  if(d.pset){const [f,v]=d.pset.split(':');const p=S.pops.find(x=>x.id===popSel);snap();p[f]=f==='delay'?Number(v):v;if(f==='type'&&v==='news'){p.btn=p.btn==='Learn more'||p.btn==='Book your party'?'Sign me up':p.btn}if(f==='layout'&&v!=='plain'&&!p.img)p.img='taco-platter';save();setTimeout(pPrev,60);return}
  if(d.pimg){const p=S.pops.find(x=>x.id===popSel);snap();p.img=d.pimg;save();setTimeout(pPrev,60);return}
  if(t.id==='pShow'){pPrev();return}
  if(t.id==='subCsv'){const csv='email,source,signed_up\n'+S.subs.map(s=>[s.email,s.src,new Date(s.at).toISOString()].join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='don-joses-newsletter.csv';document.body.appendChild(a);a.click();a.remove();toast('Downloaded '+S.subs.length+' subscribers');return}
});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.pf)return;const p=S.pops.find(x=>x.id===popSel);if(!p)return;
  if(t.type==='range'){p.delay=Number(t.value);const b=document.getElementById('pDelay');if(b)b.textContent=p.delay+' sec';clearTimeout(wsT);wsT=setTimeout(sync,200);return}
  if(t.tagName==='SELECT'||t.type==='date')return;p[t.dataset.pf]=t.value;clearTimeout(wsT);wsT=setTimeout(()=>{sync();pPrev()},180)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.pon!=null){const p=S.pops.find(x=>x.id===popSel);snap();p.on=t.checked;save();toast(p.on?'"'+p.name+'" is on. '+(popStatus(p)[0]==='live'?'Visitors will see it now.':'It will start on '+fmtD(p.start)+'.'):'"'+p.name+'" is off.',['Undo',undo]);return}
  if(t.dataset&&t.dataset.pf&&(t.tagName==='SELECT'||t.type==='date'||t.type==='range')){const p=S.pops.find(x=>x.id===popSel);snap();p[t.dataset.pf]=t.type==='range'?Number(t.value):t.value;if(p.end&&p.start&&p.end<p.start)p.end=p.start;save();setTimeout(pPrev,60)}});
