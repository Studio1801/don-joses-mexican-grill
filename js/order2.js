/* ===== order2: pickup ordering, matched to how Don Jose's takes phone orders today ===== */
C.step=C.step||'cart';C.email=C.email||'';C.note=C.note||'';C.mode=C.mode||'asap';if(C.utensils==null)C.utensils=false;if(C.sms==null)C.sms=false;
const UPSELL_NAMES=['Cheese Dip','Guacamole','Tamales','Flautas (4 Taquito Style)','Queso Fundido'];
function upsellItems(){const inCart=new Set(C.lines.map(l=>l.id));return UPSELL_NAMES.map(n=>S.menu.find(i=>i.name===n&&!i.out)).filter(i=>i&&!inCart.has(i.id)).slice(0,3)}
function lineHTML(l,edit){return '<div class="ln"><div><b>'+(edit?'':l.qty+'× ')+esc(l.name)+'</b>'+([l.opt,l.ch].filter(Boolean).length?'<small>'+esc([l.opt,l.ch].filter(Boolean).join(', '))+'</small>':'')+(l.note?'<small>Note: '+esc(l.note)+'</small>':'')+(edit?'<div class="lq"><button data-lq="'+esc(l.key)+'" data-d="-1" aria-label="One fewer">'+(l.qty===1?'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/></svg>':'&minus;')+'</button><span>'+l.qty+'</span><button data-lq="'+esc(l.key)+'" data-d="1" aria-label="One more">+</button></div>':'')+'</div><span class="lp">'+money(l.qty*l.price)+'</span></div>'}
function totHTML(t,g){return '<div class="tot"><span>Subtotal</span><span>'+money(t.sub)+'</span><span>Tax (7.5%)</span><span>'+money(t.tax)+'</span><span class="g">'+(g||'Total')+'</span><span class="g">'+money(t.total)+'</span></div>'}
function stepBar(n){return '<div class="ostep">'+['Your order','Pickup details','Done'].map((x,k)=>'<span class="'+(k<n?'d':k===n?'on':'')+'"><i>'+(k<n?'✓':k+1)+'</i>'+x+'</span>').join('<b></b>')+'</div>'}
window.renderCart=function(){
  let h='<div class="dh"><div class="dht">'+(C.step==='details'&&!C.placed&&C.lines.length?'<button class="dback" id="cBack" aria-label="Back to your order">&#8249;</button>':'')+'<h3 class="wide">Pickup order</h3></div><button class="dx" id="cartX" aria-label="Close">&times;</button></div>';
  const o=C.placed?S.orders.find(x=>x.id===C.placed):null;
  if(o){const si=o.status==='done'?3:STEPS.findIndex(x=>x[0]===o.status);const t=totals(o.items),em=S.emails.find(e=>e.ref===o.id&&e.kind==='order_rec');
    const cx=o.status==='cancelled',due=dueOf(o);
    const sub=cx?'Sorry about that. Call us at '+REST.phone+' and we\'ll sort it out.':o.status==='ready'?'It\'s waiting for you at the counter.':o.status==='done'?'Thanks for ordering with us.':(isSched(o)?'Ready for pickup '+esc(o.when.replace(/^Today at /,'today at ')):'Ready around <b>'+clk(due)+'</b>, in about '+Math.max(1,Math.round((due-Date.now())/6e4))+' min');
    h+='<div class="dbody" id="cbody">'+stepBar(2)+'<div class="tbig'+(cx?' cx':'')+'"><span class="oklbl">Order number</span><div class="no">#'+o.no+'</div><h4>'+(cx?'This order was cancelled':o.status==='ready'?'Your order is ready!':o.status==='done'?'Picked up. ¡Buen provecho!':o.status==='cooking'?'We\'re cooking it now':'Order received')+'</h4><p>'+sub+'</p></div>'+
    (cx?'':'<div class="tsteps">'+STEPS.map((x,k)=>'<div class="'+(k<=si?'on':'')+'"><i></i>'+x[1]+'</div>').join('')+'</div>')+
    (em?'<button class="rcpt" data-mailv="'+em.id+'"><span class="mi">'+mailIcon+'</span><span><b>Receipt sent to '+esc(o.email)+'</b><small>Tap to see the email</small></span><span class="ar">&#8250;</span></button>':'')+
    '<div class="pinfo"><div><small>Pick up at</small><b>2006 S Parsons Ave</b><span>Seffner, FL 33584</span></div><a class="btn btn-g" href="'+REST.maps+'" target="_blank" rel="noopener">Directions</a></div>'+
    o.items.map(l=>lineHTML(l,false)).join('')+totHTML(t,'Total, pay at pickup')+'<p class="callchg">Need to change something? Call <a href="tel:'+REST.tel+'">'+REST.phone+'</a></p></div><div class="dfoot"><button class="btn btn-g" id="cNew" style="width:100%">Start a new order</button></div>';
    drawer.innerHTML=h;return}
  if(!C.lines.length){C.step='cart';h+='<div class="dbody"><div class="cempty"><svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7zM9 7a3 3 0 0 1 6 0"/></svg><p>Your order is empty.<br>Tap any dish on the menu to add it.</p><button class="btn btn-r" id="cBrowse">Browse the menu</button></div></div>';drawer.innerHTML=h;return}
  const t=totals(C.lines);
  if(C.step!=='details'){
    const up=upsellItems();
    h+='<div class="dbody" id="cbody">'+stepBar(0)+(S.accepting?'':'<div class="paused">'+pausedMsg()+'</div>')+
    C.lines.map(l=>lineHTML(l,true)).join('')+
    '<button class="addmore" id="cBrowse"><span>+</span>Add more from the menu</button>'+
    (up.length?'<div class="ups"><p>Goes great with</p><div class="upr">'+up.map(i=>'<button data-up="'+i.id+'"><b>'+esc(i.name)+'</b><small>'+esc(priceLabel(i))+'</small><i>+</i></button>').join('')+'</div></div>':'')+
    totHTML(t)+'</div><div class="dfoot"><button class="btn btn-r" id="cGo" style="width:100%;justify-content:space-between"'+(S.accepting?'':' disabled')+'><span>Continue to pickup details</span><span>'+money(t.total)+'</span></button><p class="dnote">Pickup only, at 2006 S Parsons Ave. Pay when you pick up.</p></div>';
    drawer.innerHTML=h;return}
  const sl=slots(),later=sl.filter(x=>!x.startsWith('ASAP')),canNow=sl.some(x=>x.startsWith('ASAP'));
  if(!canNow)C.mode='later';if(C.mode==='later'&&!later.includes(C.when))C.when=later[0]||sl[0];
  h+='<div class="dbody" id="cbody">'+stepBar(1)+
  '<label class="fl">When do you want it?</label><div class="wseg">'+(canNow?'<button class="'+(C.mode==='asap'?'on':'')+'" data-cmode="asap"><b>As soon as possible</b><small>About '+prepMin()+' minutes</small></button>':'<button disabled><b>As soon as possible</b><small>We\'re closed right now</small></button>')+'<button class="'+(C.mode==='later'?'on':'')+'" data-cmode="later"><b>Schedule it</b><small>Pick a time</small></button></div>'+
  (C.mode==='later'?'<select id="cWhen" aria-label="Pickup time" style="margin-top:10px">'+later.map(x=>'<option'+(x===C.when?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>':'')+
  '<label class="fl" for="cName">Your details</label><input id="cName" autocomplete="name" placeholder="Full name" value="'+esc(C.name)+'">'+
  '<div class="two" style="margin-top:10px"><input id="cPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Phone" value="'+esc(C.phone)+'"><input id="cEmail" type="email" autocomplete="email" placeholder="Email for your receipt" value="'+esc(C.email)+'"></div>'+
  '<label class="fl" for="cNote">Anything the kitchen should know? <span class="fopt">(optional)</span></label><textarea id="cNote" rows="2" placeholder="Allergies, extra salsa, no onions...">'+esc(C.note)+'</textarea>'+
  '<label class="chk"><input type="checkbox" id="cUt"'+(C.utensils?' checked':'')+'><span>Add utensils and napkins</span></label>'+
  '<label class="fl">Payment</label><div class="pay"><label class="on"><input type="radio" name="pay" checked><span><b>Pay at pickup</b><small>Cash or card at the counter</small></span></label><label class="off"><input type="radio" name="pay" disabled><span><b>Pay now with card</b><small>—</small></span><em class="cards"><i>VISA</i><i>MC</i><i>AMEX</i></em></label></div>'+
  '<label class="smsok"><input type="checkbox" id="cSms"'+(C.sms?' checked':'')+'><span><b>'+SMS_TXT+'</b> '+SMS_FINE+'</span></label>'+
  '<details class="sumd"><summary><span>'+t.count+' item'+(t.count>1?'s':'')+' in your order</span><b>'+money(t.total)+'</b></summary>'+C.lines.map(l=>lineHTML(l,false)).join('')+totHTML(t)+'</details>'+
  '<div class="err" id="cErr"></div></div>'+
  '<div class="dfoot"><button class="btn btn-r" id="cPlace" style="width:100%;justify-content:space-between"'+(S.accepting?'':' disabled')+'><span>Place pickup order</span><span>'+money(t.total)+'</span></button><p class="dnote">You\'ll get an email receipt right away.</p></div>';
  drawer.innerHTML=h;
};
window.readCart=function(){const g=id=>document.getElementById(id);if(g('cName')){C.name=g('cName').value.trim();C.phone=g('cPhone').value.trim();C.email=g('cEmail').value.trim();C.note=g('cNote').value.trim();C.utensils=g('cUt').checked;C.sms=g('cSms').checked;if(g('cWhen'))C.when=g('cWhen').value}saveCart()};
window.placeOrder=function(){readCart();const e=document.getElementById('cErr'),bad=(m,id)=>{e.textContent=m;const f=document.getElementById(id);if(f){f.classList.add('bad');f.focus()}};
  document.querySelectorAll('#cbody .bad').forEach(x=>x.classList.remove('bad'));
  if(C.name.length<2)return bad('Add your name for the order.','cName');
  if(C.phone.replace(/\D/g,'').length<10)return bad('Add a phone number in case we need to reach you.','cPhone');
  if(!/^\S+@\S+\.\S+$/.test(C.email))return bad('Add your email so we can send your receipt.','cEmail');
  if(!S.accepting)return bad(pausedMsg());
  const sl=slots();const when=C.mode==='asap'?(sl.find(x=>x.startsWith('ASAP'))||sl[0]):C.when;
  const no=Math.max(100,...S.orders.map(o=>o.no))+1;
  const o={id:uid(),no,name:C.name,phone:C.phone,email:C.email,note:C.note,utensils:C.utensils,sms:C.sms,when,items:C.lines.map(({name,opt,ch,note,qty,price})=>({name,opt,ch,note,qty,price})),status:'new',created:Date.now(),prep:prepMin(),log:[{t:Date.now(),w:'Placed on the website'}]};o.due=dueOf(o);
  S.orders.push(o);sendMail('order_rec',o.email,o,o.id);C.placed=o.id;C.lines=[];C.step='cart';C.note='';saveCart();save();
  VT(()=>{renderCart()},'dfwd');renderFab();setTimeout(()=>confetti(document.getElementById('cbody')),60)};
/* drawer interactions (capture, so they run before the older handler) */
document.addEventListener('click',e=>{const t=e.target.closest('button,a,label');if(!t||!drawer.contains(t))return;const d=t.dataset;
  if(t.id==='cGo'){e.stopImmediatePropagation();if(!S.accepting)return;C.step='details';saveCart();VT(()=>renderCart(),'dfwd');setTimeout(()=>{const n=document.getElementById(C.name?'cPhone':'cName');if(n&&!C.name)n.focus()},400);return}
  if(t.id==='cBack'){e.stopImmediatePropagation();readCart();C.step='cart';saveCart();VT(()=>renderCart(),'dback');return}
  if(d.cmode){e.stopImmediatePropagation();readCart();C.mode=d.cmode;saveCart();renderCart();return}
  if(d.up){e.stopImmediatePropagation();const i=S.menu.find(x=>x.id===d.up);if(!i)return;if(i.opts||(i.ch||secOf(i).ch)){closeAll();setTimeout(()=>openItem(i.id),260);return}
    const ex=C.lines.find(l=>l.key===i.id);if(ex)ex.qty++;else C.lines.push({key:i.id,id:i.id,name:i.name,opt:'',ch:'',note:'',qty:1,price:i.price});saveCart();renderCart();renderMenu();renderFab();toast('Added '+i.name);return}
  if(t.id==='cBrowse'&&C.lines.length){e.stopImmediatePropagation();closeAll();const m=document.getElementById('menu');if(m)m.scrollIntoView({behavior:RM()?'auto':'smooth'});return}
},true);
/* when a placed order changes in the dashboard, keep the drawer live */
const _rf=renderFab;window.renderFab=function(){_rf();if(drawer.classList.contains('on')&&C.placed)renderCart()};
