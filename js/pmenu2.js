/* ===== pmenu2: party menus built from the restaurant's real menu ===== */
const PMSEED={taco:{k:['Tacos Fajitas','Tacos Tex-Mex','Fish Tacos','Shrimp Tacos','Burrito Al Pastor'],pick:2},fajita:{k:['Don Jose’s Fajitas','Mexican Fajitas','Quesadilla Fajita Grande'],pick:0},ench:{k:['Enchiladas Verdes','Enchiladas Mole','Enchiladas Suizas','Enchiladas Super Rancheras','Enchiladas Divorciados'],pick:2},bfast:{k:['Huevos Rancheros','Chilaquiles','Breakfast Tacos','Breakfast Burrito','Huevos con Chorizo'],pick:3}};
function pmSeed(){if(!S.site||!S.site.pkgs)return;let ch=false;
  S.site.pkgs.forEach(p=>{if(p.items)return;const sd=PMSEED[p.id];p.items=[];p.pick=sd?sd.pick:0;p.minG=p.minG||0;
    if(sd){const seen=new Set();sd.k.forEach(k=>S.menu.filter(i=>i.name.toLowerCase()===k.toLowerCase()).forEach(i=>{if(!seen.has(i.name)&&p.items.length<6){seen.add(i.name);p.items.push(i.id)}}))}
    ch=true});
  if(S.site.pkPrice==null){S.site.pkPrice=true;ch=true}
  if(ch)persist()}
pmSeed();
const pmItem=id=>S.menu.find(i=>i.id===id);
const pmNames=p=>(p.items||[]).map(pmItem).filter(Boolean).map(i=>i.name);
const secName=i=>{const s=(S.secs||[]).find(x=>x.id===i.sec);return s?s.name:''};

/* ---------- owner: party menu editor ---------- */
function pmRows(){return S.site.pkgs.map((p,i)=>{const its=(p.items||[]).map(pmItem).filter(Boolean),n=its.length;
  return '<div class="pkrow pm'+(p.on===false?' off':'')+'"><div class="pkimg"><img src="'+img(p.img)+'" alt=""><select data-pkimg="'+i+'" aria-label="Photo">'+WSIMGS.map(x=>'<option value="'+x+'"'+(x===p.img?' selected':'')+'>'+x.replace(/-/g,' ')+'</option>').join('')+'</select></div>'+
  '<div class="pkf"><input data-pkf="'+i+'.name" value="'+esc(p.name)+'" aria-label="Menu name"><div class="pkpr"><span>$</span><input data-pkf="'+i+'.price" type="number" min="0" step="0.5" inputmode="decimal" value="'+p.price+'" aria-label="Price per guest"><em>per guest</em></div><input class="pkd" data-pkf="'+i+'.desc" value="'+esc(p.desc)+'" aria-label="Short description" placeholder="Short description (optional)"></div>'+
  '<div class="pka"><label class="sw green" title="Show on website"><input type="checkbox" data-pkon="'+i+'"'+(p.on!==false?' checked':'')+'><span></span></label><button class="pkb" data-pkup="'+i+'" aria-label="Move up"'+(i?'':' disabled')+'>&#8593;</button><button class="pkb" data-pkx="'+i+'" aria-label="Delete menu">&times;</button></div>'+
  '<div class="pmd"><div class="pmdh"><span><b>Dishes in this menu</b><small>'+(n?n+' dish'+(n>1?'es':'')+' from your menu':'Pick dishes from your restaurant menu')+'</small></span><button class="btn btn-g" data-pmpick="'+i+'">'+(n?'Change dishes':'+ Choose dishes')+'</button></div>'+
  (n?'<div class="pmchips">'+its.map(it=>'<span>'+esc(it.name)+'<button data-pmdx="'+i+'|'+it.id+'" aria-label="Remove '+esc(it.name)+'">&times;</button></span>').join('')+'</div>':'')+
  '<div class="pmopt"><label><span>Guests get</span><select data-pmpk="'+i+'"><option value="0"'+(!p.pick?' selected':'')+'>Every dish listed</option>'+[1,2,3,4,5].filter(k=>k<n).map(k=>'<option value="'+k+'"'+(p.pick===k?' selected':'')+'>Their choice of '+k+'</option>').join('')+'</select></label><label><span>Minimum guests</span><input type="number" min="0" max="200" inputmode="numeric" data-pmmin="'+i+'" value="'+(p.minG||'')+'" placeholder="None"></label></div></div></div>'}).join('')}
const _wse2=wsEditor;
window.wsEditor=wsEditor=function(){let h=_wse2();
  const a=h.indexOf('<div class="pklist">'),b=h.indexOf('<button class="btn btn-g" id="pkAdd"');
  if(a>-1&&b>a)h=h.slice(0,a)+'<div class="pklist">'+pmRows()+'</div>'+h.slice(b);
  h=h.replace('<div class="gl" style="opacity:.55;pointer-events:none;margin-top:16px"><label class="fl">Minimum per menu</label><input value="—" disabled></div>',
    '<div class="pmprice"><span><b>Show prices on the website</b><small>'+(S.site.pkPrice!==false?'Guests see the price per guest and an estimated total.':'Guests see "Price on request". You quote them when you call.')+'</small></span><label class="sw green"><input type="checkbox" id="pmPrice"'+(S.site.pkPrice!==false?' checked':'')+'><span>'+(S.site.pkPrice!==false?'On':'Off')+'</span></label></div>');
  return h};

/* dish picker */
let PM=null;
function openPick(i){const p=S.site.pkgs[i];if(!p)return;PM={i,sel:new Set(p.items||[]),q:'',sec:'all'};
  const secs=(S.secs||[]).filter(s=>S.menu.some(m=>m.sec===s.id));
  openModal('<div class="pmm"><span class="mk">Party menu</span><h3>Dishes in '+esc(p.name)+'</h3><p class="muted" style="margin:8px 0 0">Tick the dishes from your restaurant menu that this party menu includes. Guests see them on the party form.</p>'+
  '<div class="pmsearch"><input id="pmQ" placeholder="Search your menu" autocomplete="off"></div>'+
  '<div class="pmsecs"><button class="on" data-pmsec="all">All</button>'+secs.map(s=>'<button data-pmsec="'+s.id+'">'+esc(s.name)+'</button>').join('')+'</div>'+
  '<div class="pml" id="pml">'+S.menu.map(m=>'<label class="pmi'+(PM.sel.has(m.id)?' on':'')+'" data-pms="'+m.sec+'" data-pmn="'+esc(m.name.toLowerCase())+'"><input type="checkbox" data-pmi="'+m.id+'"'+(PM.sel.has(m.id)?' checked':'')+'><span><b>'+esc(m.name)+'</b><small>'+esc(secName(m))+'</small></span><em>'+esc(priceLabel(m))+'</em></label>').join('')+'</div>'+
  '<div class="mfoot"><span class="pmcount" id="pmN">'+PM.sel.size+' selected</span><button class="btn btn-p" id="pmGo">Save dishes</button></div></div>','wide');
  setTimeout(()=>{const q=document.getElementById('pmQ');if(q)q.focus()},120)}
function pmFilter(){document.querySelectorAll('#pml .pmi').forEach(l=>{l.hidden=!((PM.sec==='all'||l.dataset.pms===PM.sec)&&(!PM.q||l.dataset.pmn.includes(PM.q)))})}
function pmSave(){const p=S.site.pkgs[PM.i];if(!p)return;snap();p.items=S.menu.filter(m=>PM.sel.has(m.id)).map(m=>m.id);if(p.pick&&p.pick>=p.items.length)p.pick=0;save();closeModal();prevMsg({djgo:'parties'});toast(p.name+': '+p.items.length+' dish'+(p.items.length===1?'':'es'),['Undo',undo])}
document.addEventListener('input',e=>{if(e.target.id==='pmQ'&&PM){PM.q=e.target.value.trim().toLowerCase();pmFilter()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};
  if(d.pmi&&PM){t.checked?PM.sel.add(d.pmi):PM.sel.delete(d.pmi);t.closest('.pmi').classList.toggle('on',t.checked);const n=document.getElementById('pmN');if(n)n.textContent=PM.sel.size+' selected';return}
  if(d.pmpk!=null){snap();S.site.pkgs[+d.pmpk].pick=+t.value;save();prevMsg({djgo:'parties'});return}
  if(d.pmmin!=null){snap();S.site.pkgs[+d.pmmin].minG=Math.max(0,parseInt(t.value)||0);save();prevMsg({djgo:'parties'});return}
  if(t.id==='pmPrice'){snap();S.site.pkPrice=t.checked;save();prevMsg({djgo:'parties'});return}
});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.pmpick!=null){openPick(+d.pmpick);return}
  if(d.pmsec&&PM){PM.sec=d.pmsec;t.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===t));pmFilter();return}
  if(t.id==='pmGo'){pmSave();return}
  if(d.pmdx){const [i,id]=d.pmdx.split('|'),p=S.site.pkgs[+i];if(!p)return;snap();p.items=(p.items||[]).filter(x=>x!==id);if(p.pick&&p.pick>=p.items.length)p.pick=0;save();prevMsg({djgo:'parties'});return}
  if(d.pmch){const [pk,id]=d.pmch.split('|'),p=ALLPK().find(x=>x.id===pk);if(!p)return;W.picks=W.picks||{};const a=W.picks[pk]=W.picks[pk]||[];const k=a.indexOf(id);
    if(k>-1)a.splice(k,1);else{if(p.pick&&a.length>=p.pick)a.shift();a.push(id)}pmCardUpd(pk);return}
});

/* ---------- website: party form shows the dishes ---------- */
const showPrice=()=>S.site.pkPrice!==false;
function pmCardBody(k){const its=(k.items||[]).map(pmItem).filter(Boolean),q=Number(W.menu[k.id])||0,pk=(W.picks&&W.picks[k.id])||[];
  if(!its.length)return '<i>'+esc(k.desc)+'</i>';
  if(!k.pick)return '<i class="pminc"><b>Includes</b> '+its.map(x=>esc(x.name)).join(' · ')+'</i>';
  if(!q)return '<i class="pminc"><b>Choose '+k.pick+' of</b> '+its.map(x=>esc(x.name)).join(' · ')+'</i>';
  return '<i class="pminc"><b>Choose '+k.pick+'</b> <span class="pmcnt'+(pk.length===k.pick?' ok':'')+'">'+pk.length+' of '+k.pick+' picked</span></i><span class="pmpk">'+its.map(x=>'<button type="button" class="'+(pk.includes(x.id)?'on':'')+'" data-pmch="'+k.id+'|'+x.id+'">'+esc(x.name)+'</button>').join('')+'</span>'}
function pmCardUpd(pk){const el=document.querySelector('.pkc[data-pkc="'+pk+'"] .pmbody');const k=ALLPK().find(x=>x.id===pk);if(el&&k)el.innerHTML=pmCardBody(k)}
const _pkHTML=pkHTML;
window.pkHTML=pkHTML=function(){let h=_pkHTML();
  PK().forEach(k=>{const re=new RegExp('(<div class="pkc[^"]*" data-pkc="'+k.id+'">[\\s\\S]*?<span class="pkt"><b>[^<]*</b><small>)([^<]*)(</small>)<i>[\\s\\S]*?</i>');
    h=h.replace(re,(m,a,pr,c)=>a+(showPrice()?esc(pr):'Price on request')+(k.minG?' · '+k.minG+'+ guests':'')+c+'<span class="pmbody">'+pmCardBody(k)+'</span>')});
  if(!showPrice())h=h.replace(/\$\d+(\.\d+)? per guest/g,'Price on request');
  return h};
const _rwPm=renderWizard;
window.renderWizard=renderWizard=function(){_rwPm.apply(this,arguments);const w=document.getElementById('wizard');if(w)w.classList.toggle('noprice',!showPrice())};
const _upm=updMenu;window.updMenu=updMenu=function(){_upm.apply(this,arguments);document.querySelectorAll('.pkc').forEach(el=>{const k=ALLPK().find(x=>x.id===el.dataset.pkc);if(k&&k.pick){const b=el.querySelector('.pmbody');if(b)b.innerHTML=pmCardBody(k)}})};
/* save the picks with the booking and show them to the owner */
function pmPicks(menu){const out={};Object.keys(menu||{}).forEach(pk=>{const p=ALLPK().find(x=>x.id===pk);if(!p)return;const a=(W.picks&&W.picks[pk])||[];out[pk]=p.pick?a.map(pmItem).filter(Boolean).map(i=>i.name):pmNames(p)});return out}
function pmLines(b){if(!b.picks)return '';return Object.entries(b.picks).filter(([k,v])=>v&&v.length).map(([k,v])=>{const p=ALLPK().find(x=>x.id===k);return '<div class="pmline"><b>'+esc(p?p.name:k)+'</b> '+esc(v.join(', '))+'</div>'}).join('')}
/* hide prices on the party tiles and done screen when the owner turns prices off */
const _rpt=renderPtiles;window.renderPtiles=renderPtiles=function(){_rpt.apply(this,arguments);if(showPrice())return;document.querySelectorAll('#ptiles small').forEach(s=>{if(/per guest/.test(s.textContent))s.textContent='Price on request'})};
const _rwPm2=renderWizard;window.renderWizard=renderWizard=function(){_rwPm2.apply(this,arguments);if(showPrice()||!W.done)return;document.querySelectorAll('#wizard .sum dt').forEach(dt=>{if(dt.textContent==='Estimate'){dt.nextElementSibling.textContent='We\'ll quote you when we call';}})};
