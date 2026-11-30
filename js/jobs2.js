/* ===== jobs2: hiring page (its own page, linked from the top nav) + owner Hiring tab ===== */
(function buildShell(){
  const site=document.getElementById('site'),sheetEl=document.getElementById('sheet'),foot=site.querySelector('footer');
  if(!document.getElementById('homev')){const hv=document.createElement('div');hv.id='homev';let n=sheetEl.nextSibling;const move=[];while(n&&n!==foot){move.push(n);n=n.nextSibling}move.forEach(x=>hv.appendChild(x));site.insertBefore(hv,foot)}
  if(!document.getElementById('jobsv')){const jv=document.createElement('div');jv.id='jobsv';jv.hidden=true;site.insertBefore(jv,foot)}
  const add=(sel,html,before)=>{const n=document.querySelector(sel);if(!n||n.querySelector('[data-route="jobs"]'))return;const tmp=document.createElement('div');tmp.innerHTML=html;const el=tmp.firstChild;const ref=before?n.querySelector(before):null;ref?n.insertBefore(el,ref):n.appendChild(el)};
  add('#nav .links','<button data-route="jobs" class="jobsl">Jobs</button>','.callnav');
  add('#sheet nav','<button data-route="jobs">Jobs</button>');
  add('footer nav','<button data-route="jobs">Jobs</button>');
})();
let JA=null;
function jobsPage(){const open=S.jobs.filter(j=>j.open);
  if(!JA)JA={job:(open[0]||{}).title||'',name:'',phone:'',email:'',exp:'',cover:'',resume:'',sms:false,err:'',done:null};
  if(JA.done){const m=S.emails.find(x=>x.ref===JA.done.id);return jobsHero()+'<section class="band jform"><div class="wrap narrow"><div class="jcard jdone"><svg viewBox="0 0 86 86" width="86" height="86"><circle cx="43" cy="43" r="41" fill="#2F9E44"/><path d="M26 44l11 11 23-23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><h3 class="disp">¡Gracias, '+esc(first(JA.done.name))+'!</h3><p class="lede">We got your application for <b>'+esc(JA.done.job)+'</b>. If it\'s a fit, we\'ll give you a call at '+esc(JA.done.phone)+'.</p>'+(m?'<button class="rcpt" data-mailv="'+m.id+'"><span class="mi">'+mailIcon+'</span><span><b>Copy sent to '+esc(JA.done.email)+'</b><small>Tap to see the email</small></span><span class="ar">&#8250;</span></button>':'')+'<div class="jbtns"><button class="btn btn-g" id="jAgain">Apply for another job</button><button class="btn btn-r" data-route="site">Back to the website</button></div></div></div></section>'}
  return jobsHero()+
  '<section class="band jlist"><div class="wrap"><div class="sec-head"><div><h2 class="disp">Open positions</h2><p class="lede">'+(open.length?'Tap a job to apply. It only takes a couple of minutes.':'We\'re not hiring right now, but you can still send us your details.')+'</p></div></div>'+
  '<div class="jgrid">'+open.map(j=>'<button class="jpos'+(JA.job===j.title?' on':'')+'" data-jpick="'+esc(j.title)+'"><span class="jt">'+esc(j.type)+'</span><h3>'+esc(j.title)+'</h3><p>'+esc(j.desc)+'</p><span class="jgo">'+(JA.job===j.title?'Selected':'Apply')+ARW+'</span></button>').join('')+'</div></div></section>'+
  '<section class="band jform" id="jform"><div class="wrap narrow"><div class="jcard"><h3 class="disp">Apply now</h3><p class="muted" style="margin:6px 0 4px">Fields marked with * are required.</p>'+
  '<label class="fl" for="jName">Name *</label><input id="jName" autocomplete="name" placeholder="e.g. Nina Simone" value="'+esc(JA.name)+'">'+
  '<label class="fl" for="jPhone">Phone *</label><input id="jPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. (123) 456-7890" value="'+esc(JA.phone)+'">'+
  '<label class="smsok"><input type="checkbox" id="jSms"'+(JA.sms?' checked':'')+'><span><b>'+SMS_TXT+'</b> '+SMS_FINE+'</span></label>'+
  '<label class="fl" for="jEmail">Email *</label><input id="jEmail" type="email" autocomplete="email" placeholder="e.g. email@example.com" value="'+esc(JA.email)+'">'+
  '<label class="fl" for="jExp">Experience *</label><textarea id="jExp" rows="3" placeholder="Where have you worked, and for how long?">'+esc(JA.exp)+'</textarea>'+
  '<label class="fl" for="jJob">Applying for *</label><select id="jJob"><option value="">Please select one</option>'+S.jobs.filter(j=>j.open).map(j=>'<option'+(JA.job===j.title?' selected':'')+'>'+esc(j.title)+'</option>').join('')+'</select>'+
  '<label class="fl" for="jCover">Cover letter <span class="fopt">(optional)</span></label><textarea id="jCover" rows="4" placeholder="Tell us a little about yourself">'+esc(JA.cover)+'</textarea>'+
  '<label class="fl">Resume <span class="fopt">(optional)</span></label><label class="jup'+(JA.resume?' has':'')+'"><input type="file" id="jFile" accept=".pdf,.doc,.docx,.png,.jpg" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg><span>'+(JA.resume?esc(JA.resume):'Upload resume')+'</span>'+(JA.resume?'<button class="jrm" id="jRm" aria-label="Remove file">&times;</button>':'<small>PDF or Word, up to 5 MB</small>')+'</label>'+
  '<div class="err" id="jErr">'+esc(JA.err)+'</div><button class="btn btn-r" id="jGo" style="width:100%;margin-top:14px">Submit application'+ARW+'</button><p class="muted" style="text-align:center;font-size:14px;margin:12px 0 0">Questions? Call <a href="tel:'+REST.tel+'">'+REST.phone+'</a></p></div></div></section>'}
function jobsHero(){return '<section class="jhero"><div class="picado" id="picadoJ"></div><div class="wrap"><span class="script">¡Únete a la familia!</span><h1 class="disp">Work at<br>Don Jose\'s</h1><p class="lede">We\'re a family-run kitchen on Parsons Ave in Seffner, serving breakfast, lunch and dinner every day. Come cook, run and serve with us.</p><div class="jperks"><span>Breakfast, lunch and dinner shifts</span><span>Family-run team</span><span>Learn and grow with us</span></div></div></section>'}
function readJ(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};if(!document.getElementById('jName'))return;JA.name=g('jName');JA.phone=g('jPhone');JA.email=g('jEmail');JA.exp=g('jExp');JA.cover=g('jCover');JA.job=g('jJob');JA.sms=document.getElementById('jSms').checked}
function renderJobs(){const jv=document.getElementById('jobsv');if(!jv)return;jv.innerHTML=jobsPage();const pc=document.getElementById('picadoJ');if(pc&&typeof picado==='function')try{picado(pc,14)}catch(e){}}
function jobsRoute(){const on=location.hash==='#jobs';document.body.classList.toggle('jobs-on',on);const hv=document.getElementById('homev'),jv=document.getElementById('jobsv');if(hv)hv.hidden=on;if(jv)jv.hidden=!on;
  document.querySelectorAll('[data-route="jobs"]').forEach(b=>b.classList.toggle('cur',on));
  if(on){if(pop.classList.contains('on'))hidePop();renderJobs();window.scrollTo(0,0);navState();document.title="Jobs | Don Jose's Mexican Grill"}else{document.title="Don Jose's Mexican Grill | Seffner, FL";navState()}}
addEventListener('hashchange',jobsRoute);
/* leaving the jobs page through a site link */
document.addEventListener('click',e=>{const t=e.target.closest('[data-go]');if(!t||!document.body.classList.contains('jobs-on'))return;e.stopImmediatePropagation();const tgt=t.dataset.go;closeSheet&&closeSheet();history.pushState(null,'',location.pathname+location.search);route();jobsRoute();setTimeout(()=>{const el=document.getElementById(tgt);if(el)el.scrollIntoView({behavior:'auto'})},60)},true);
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.jpick){readJ();JA.job=d.jpick;JA.err='';renderJobs();const f=document.getElementById('jform');if(f)f.scrollIntoView({behavior:RM()?'auto':'smooth'});setTimeout(()=>{const n=document.getElementById('jName');if(n&&!n.value)n.focus({preventScroll:true})},500);return}
  if(t.id==='jRm'){e.preventDefault();readJ();JA.resume='';renderJobs();return}
  if(t.id==='jAgain'){JA=null;renderJobs();window.scrollTo(0,0);return}
  if(t.id==='jGo'){readJ();const bad=(m,id)=>{JA.err=m;const er=document.getElementById('jErr');if(er)er.textContent=m;const f=document.getElementById(id);if(f){f.classList.add('bad');f.focus()}};document.querySelectorAll('#jobsv .bad').forEach(x=>x.classList.remove('bad'));
    if(JA.name.length<2)return bad('Add your name.','jName');if(JA.phone.replace(/\D/g,'').length<10)return bad('Add a phone number so we can call you.','jPhone');if(!/^\S+@\S+\.\S+$/.test(JA.email))return bad('Add your email address.','jEmail');if(JA.exp.length<2)return bad('Tell us a little about your experience.','jExp');if(!JA.job)return bad('Pick the job you\'re applying for.','jJob');
    const a={id:uid(),name:JA.name,phone:JA.phone,email:JA.email,exp:JA.exp,job:JA.job,cover:JA.cover,resume:JA.resume,sms:JA.sms,status:'new',created:Date.now()};S.apps.unshift(a);sendMail('job_rec',a.email,a,a.id);save();JA.done=a;VT(()=>renderJobs(),'fwd');window.scrollTo({top:0,behavior:RM()?'auto':'smooth'});return}
});
document.addEventListener('change',e=>{if(e.target.id==='jFile'){const f=e.target.files[0];if(!f)return;if(f.size>5e6){toast('That file is over 5 MB');return}readJ();JA.resume=f.name;renderJobs()}});
/* ---------- owner: Hiring ---------- */
let hFilt='all';
const APST=[['new','New'],['interview','Interview'],['hired','Hired'],['pass','Not a fit']];
function hiringHTML(){const A=S.apps.filter(a=>hFilt==='all'||a.status===hFilt),nNew=S.apps.filter(a=>a.status==='new').length;
  return head('Hiring','Applications from your jobs page. Open or close positions any time.','<button class="btn btn-g" data-route="jobs" id="hView">View jobs page &#8599;</button>')+
  '<div class="stats s3"><div class="stat'+(nNew?' hot':'')+'"><small>New applications</small><b>'+nNew+'</b></div><div class="stat"><small>Open positions</small><b>'+S.jobs.filter(j=>j.open).length+'</b></div><div class="stat"><small>In interviews</small><b>'+S.apps.filter(a=>a.status==='interview').length+'</b></div></div>'+
  '<div class="hgrid"><div class="panel"><div class="ctool"><h3>Applications</h3><div class="filt">'+[['all','All'],...APST].map(([k,l])=>'<button class="'+(hFilt===k?'on':'')+'" data-hf="'+k+'">'+l+'</button>').join('')+'</div></div>'+
  (A.length?A.map(a=>'<div class="appc '+a.status+'"><div class="apph"><div><b>'+esc(a.name)+'</b><span>'+esc(a.job)+' · applied '+agoL(a.created)+'</span></div><select data-ast="'+a.id+'" aria-label="Status">'+APST.map(([k,l])=>'<option value="'+k+'"'+(a.status===k?' selected':'')+'>'+l+'</option>').join('')+'</select></div><p class="appx"><small>Experience</small>'+esc(a.exp)+'</p>'+(a.cover?'<p class="appx"><small>Cover letter</small>'+esc(a.cover)+'</p>':'')+
    '<div class="appf"><a class="btn btn-g" href="tel:'+esc(a.phone.replace(/[^\d+]/g,''))+'">Call '+esc(a.phone)+'</a><a class="btn btn-g" href="mailto:'+esc(a.email)+'">Email</a>'+(a.resume?'<button class="btn btn-g" data-ares="'+a.id+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/></svg>'+esc(a.resume)+'</button>':'<span class="muted" style="font-size:14px">No resume</span>')+'</div></div>').join(''):'<div class="qempty">No applications here yet.</div>')+'</div>'+
  '<div class="panel"><div class="ctool"><h3>Positions</h3><button class="btn btn-g" id="jAdd" style="min-height:40px;font-size:14px">+ Add</button></div>'+S.jobs.map((j,i)=>'<div class="jrow'+(j.open?'':' off')+'"><div class="jf"><input data-jf="'+i+'.title" value="'+esc(j.title)+'" aria-label="Job title"><input data-jf="'+i+'.type" value="'+esc(j.type)+'" aria-label="Type" class="jty"><textarea data-jf="'+i+'.desc" rows="2" aria-label="Description">'+esc(j.desc)+'</textarea></div><div class="ja"><label class="sw green"><input type="checkbox" data-jopen="'+i+'"'+(j.open?' checked':'')+'><span>'+(j.open?'Open':'Closed')+'</span></label><button class="pkb" data-jdel="'+i+'" aria-label="Delete position">&times;</button></div></div>').join('')+'</div></div>'}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.hf){hFilt=d.hf;VT(()=>renderOwner(),'soft');return}
  if(d.ares){toast('Resume preview opens here once file storage is set up');return}
  if(t.id==='jAdd'){snap();S.jobs.push({id:'j'+uid(),title:'New position',type:'Part time',desc:'What the job involves.',open:false});save();return}
  if(d.jdel!=null){snap();S.jobs.splice(Number(d.jdel),1);save();toast('Position removed',['Undo',undo]);return}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset&&t.dataset.ast){const a=S.apps.find(x=>x.id===t.dataset.ast);snap();a.status=t.value;save();toast(first(a.name)+' moved to '+APST.find(x=>x[0]===t.value)[1],['Undo',undo]);return}
  if(t.dataset&&t.dataset.jopen!=null){snap();S.jobs[Number(t.dataset.jopen)].open=t.checked;save();return}
  if(t.dataset&&t.dataset.jf){save();return}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.jf){const [i,f]=t.dataset.jf.split('.');S.jobs[Number(i)][f]=t.value;clearTimeout(wsT);wsT=setTimeout(sync,250)}});
const _ns=navState;window.navState=function(){_ns();if(document.body.classList.contains('jobs-on'))document.getElementById('nav').classList.add('solid')};
addEventListener('scroll',()=>{if(document.body.classList.contains('jobs-on'))document.getElementById('nav').classList.add('solid')},{passive:true});
