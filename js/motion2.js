/* ===== motion2: final motion pass for the site and dashboard ===== */
const MV={pass:false,lastTab:null};
const canVT=()=>!!document.startViewTransition&&!RM();

/* run an existing click handler inside a view transition (window capture runs before every document handler) */
function vtWrap(sel,kind,test,after){
  window.addEventListener('click',e=>{if(MV.pass||!canVT())return;const t=e.target.closest(sel);if(!t||t.disabled||(test&&!test(t)))return;
    e.stopPropagation();e.preventDefault();
    VT(()=>{MV.pass=true;try{t.click()}finally{MV.pass=false}if(after)after(t)},kind)},true)}

/* dashboard tab and sub-view changes: no page snapshots (too heavy for long pages), just a light fade-up */
const _VTmv=VT;
window.VT=VT=function(fn,kind){if(view==='owner'&&(!kind||kind==='soft')){fn();const m=document.getElementById('omain');if(m&&!RM()){m.classList.remove('tabin');void m.offsetWidth;m.classList.add('tabin');clearTimeout(MV.ti);MV.ti=setTimeout(()=>m.classList.remove('tabin'),400)}return}return _VTmv(fn,kind)};
/* kitchen board: tickets glide between columns */
vtWrap('button[data-ost],#kTest,#kcGo','kmove',()=>!!document.getElementById('kboard')||!!document.querySelector('.mdl.on #kcGo'),()=>{popIds=new Set();renderOwner()});
/* live preview: the device frame morphs between phone, iPad and desktop */
vtWrap('button[data-pv]','pv',t=>t.dataset.pv!==pv);

/* press feedback for every control that doesn't already have one */
const PRESS='button,a.btn,.kact a,label.sw,.pmi,.mrow,.jcard,.rcpt,.ochip';
const HAS_OWN='.btn,.chips button,.seg button,.wsnav .chip,.dates button,.gctl button,.mqty button,.pkb,.nav3 button,.mtabs2 button,.pk>button,.pkpic,.ev2,.acard,.wcard,.way,.side button,.qty button,.occs button,.tabs button,#fab';
let prsEl=null;
document.addEventListener('pointerdown',e=>{if(RM())return;const t=e.target.closest(PRESS);if(!t||t.matches(HAS_OWN)||t.disabled)return;prsEl=t;t.classList.remove('prs-out');t.classList.add('prs')},{passive:true});
const release=()=>{if(!prsEl)return;const t=prsEl;prsEl=null;t.classList.remove('prs');void t.offsetWidth;t.classList.add('prs-out');setTimeout(()=>t.classList.remove('prs-out'),460)};
['pointerup','pointercancel','dragstart'].forEach(ev=>document.addEventListener(ev,release,{passive:true}));
document.addEventListener('pointerleave',release,{passive:true});

/* dashboard: staggered entrance + counting stats when you switch tabs */
function countUp(root){if(RM())return;root.querySelectorAll('.stat b').forEach(b=>{const raw=b.textContent.trim(),m=/^(\$?)([\d,]+)(\s*min)?$/.exec(raw);if(!m)return;const to=+m[2].replace(/,/g,'');if(!to||to>99999)return;
  const t0=performance.now(),d=Math.min(900,420+to*6),fmt=v=>m[1]+(m[1]?Math.round(v).toLocaleString():Math.round(v))+(m[3]||'');
  const step=n=>{const p=Math.min(1,(n-t0)/d),e=1-Math.pow(1-p,3);b.textContent=fmt(to*e);if(p<1)requestAnimationFrame(step);else b.textContent=raw};b.textContent=fmt(0);requestAnimationFrame(step)})}
/* live preview loads after the tab has finished animating in, behind a skeleton */
function pvLoad(delay){const f=document.querySelector('#wsPrev[data-src]');if(!f)return;const go=()=>{if(!f.isConnected||!f.dataset.src)return;const fr=f.closest('.frame');f.addEventListener('load',()=>{fr&&fr.classList.add('ready')},{once:true});f.src=f.dataset.src;f.removeAttribute('data-src')};
  if(!delay){go();return}setTimeout(()=>{(window.requestIdleCallback||((cb)=>setTimeout(cb,0)))(go,{timeout:400})},delay)}
/* warm the browser up once while the owner panel is idle, so the first Website visit is smooth */
function pvWarm(){if(view!=='owner'||EMB()||MV.warm)return;MV.warm=1;try{webHTML()}catch(e){}
  const f=document.createElement('iframe');f.src='index.html#preview';f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;left:-9999px;top:0;width:390px;height:700px;opacity:0;pointer-events:none';
  f.addEventListener('load',()=>setTimeout(()=>f.remove(),1500),{once:true});document.body.appendChild(f)}
if(view==='owner')setTimeout(()=>{(window.requestIdleCallback||((cb)=>setTimeout(cb,0)))(pvWarm,{timeout:3000})},1800);
const _roMv=renderOwner;
window.renderOwner=renderOwner=function(){_roMv.apply(this,arguments);if(view!=='owner')return;const m=document.getElementById('omain');if(!m)return;
  const changed=MV.lastTab!==null&&MV.lastTab!==oTab;pvLoad(changed&&!RM()?760:0);
  if(MV.lastTab!==oTab){const first=MV.lastTab!==null;MV.lastTab=oTab;if(first&&!RM())countUp(m)}};
