/* ===== init2: boot the new modules ===== */
jobsRoute();
renderAll();
if(view==='site')maybePop();
requestAnimationFrame(()=>{sideInd();reveal()});
document.addEventListener('click',e=>{if(e.target.closest('#resetYes')){try{Object.keys(localStorage).filter(k=>k.startsWith('djp-')||k==='dj-tips').forEach(k=>localStorage.removeItem(k));sessionStorage.clear()}catch(x){}upgradeS();persist();setTimeout(()=>{seedMail();renderAll()},30)}});
