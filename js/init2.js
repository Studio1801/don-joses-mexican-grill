/* ===== init2: boot the new modules ===== */
/* small layout polish: guest range copy follows the party form, long text stats shrink */
(function(){const _ra=renderAll;window.renderAll=renderAll=function(){_ra.apply(this,arguments);try{const f=S.site.form;document.querySelectorAll('.gRange').forEach(e=>e.textContent=f.min+' to '+f.max)}catch(x){}};
const fixStats=()=>document.querySelectorAll('.stat b').forEach(b=>{const t=b.textContent.trim();b.classList.toggle('txt',t.length>13&&!/^[\d$,.%\s]+$/.test(t)&&!/ of /.test(t))});
const om=document.getElementById('omain');if(om&&window.MutationObserver)new MutationObserver(fixStats).observe(om,{childList:true});fixStats()})();
jobsRoute();
renderAll();
if(view==='site')maybePop();
requestAnimationFrame(()=>{sideInd();reveal()});
document.addEventListener('click',e=>{if(e.target.closest('#resetYes')){try{Object.keys(localStorage).filter(k=>k.startsWith('djp-')||k==='dj-tips').forEach(k=>localStorage.removeItem(k));sessionStorage.clear()}catch(x){}upgradeS();persist();setTimeout(()=>{seedMail();renderAll()},30)}});
