import {P,ORDER,DAY,SHARE} from './data.js';
import {inr,ic,gallery,day} from './templates.js';
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)],H=D.documentElement;H.classList.add('js');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,small=matchMedia('(max-width:860px)');
const thumbSrc={};$$('.mp .th img').forEach((t,i)=>thumbSrc[ORDER[i]]=t.src);
//@@MOTION@@
/* router */
const EX={science:'Our approach',learn:'Learn',about:'Our story',support:'Support'};
let cur=null;const hd=$('#hd'),sb=$('#sb'),toast=$('#toast');let sel={};ORDER.forEach(h=>sel[h]=1);
function route(push){const[id,qs]=location.hash.slice(1).split('?'),t=P[id]||EX[id]?id:'home';const at=/at=label/.test(qs||'');const sa=/at=([a-z]+)/.exec(qs||'');if(t==='support'&&sa)setTimeout(()=>to('sup-'+sa[1]),300);if(at)setTimeout(()=>to('label-'+P[t].k),260);const wp=+(/pack=([123])/.exec(qs||'')||[])[1];if(P[t]&&(wp||sel[t]))setPack(t,wp||sel[t],1);if(cur&&cur.id===t){if(push)scrollTo({top:0,behavior:calm?'auto':'smooth'});return}stopAll();$$('.page').forEach(p=>p.classList.toggle('on',p.id===t));cur=$('#'+t);closeMenu();
 const p=P[t];D.title=p?`${p.short} | Just What Works`:EX[t]?EX[t]+' | Just What Works':'Just What Works | Precision over pretense';const k='t-'+(p?p.k:'sleep');[hd,$('#menu'),sb].forEach(e=>{e.className=e.className.replace(/\bt-\w+/g,'').trim()+' '+k});
 if(p){$('img',sb).src=thumbSrc[t];$('.sbn',sb).innerHTML=`<span class="sbt"><b>${p.name}</b><small></small></span><button class="ul" data-edit>Edit</button>`;setPack(t,sel[t],1);}scrollTo(0,0);const st0=$('.st',cur);if(st0&&small.matches&&!st0._s){st0._s=1;st0.scrollLeft=250}if(t==='home')setTimeout(()=>{if(!cs._s&&!small.matches){cs._s=1;const k=cs.children[2];cs.scrollLeft=k.offsetLeft-cs.offsetLeft-(cs.clientWidth-k.offsetWidth)/2}markC()});obs();watch(cur);tick()}
addEventListener('hashchange',()=>{$$('dialog[open]').forEach(d=>d.close());route()});
/* menu */
const menu=$('#menu'),burger=$('[data-burger]');
function openMenu(k){menu.classList.add('on');$$('.mp').forEach(e=>e.classList.toggle('on',e.dataset.p===k));$$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.menu===k));$$('[data-mtab]').forEach(b=>b.classList.toggle('on',b.dataset.mtab===k));burger.setAttribute('aria-expanded','true');tick()}
function closeMenu(){menu.classList.remove('on');$$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));burger.setAttribute('aria-expanded','false');tick()}
if(matchMedia('(hover:hover)').matches){let t;$$('[data-menu]').forEach(b=>b.addEventListener('pointerenter',()=>{clearTimeout(t);openMenu(b.dataset.menu)}));[hd,menu].forEach(e=>{e.addEventListener('pointerleave',()=>{if(!small.matches)t=setTimeout(closeMenu,220)});e.addEventListener('pointerenter',()=>clearTimeout(t))})}
/* accordions */
function acc(d,open){const b=$('.ab',d);d.getAnimations({subtree:true}).forEach(a=>a instanceof CSSTransition||a.cancel());if(open===(d.open&&!d.classList.contains('cls')))return;const opt={duration:calm?1:380,easing:'cubic-bezier(.22,.8,.24,1)'};if(open){d.classList.remove('cls');d.open=true;b.animate([{height:0,opacity:0},{height:b.scrollHeight+'px',opacity:1}],opt);if(d.dataset.g)$$(`details[data-g="${d.dataset.g}"]`).forEach(o=>o!==d&&o.open&&acc(o,false))}else{d.classList.add('cls');const a=b.animate([{height:b.scrollHeight+'px',opacity:1},{height:0,opacity:0}],opt);a.onfinish=()=>{d.open=false;d.classList.remove('cls')}}}
/* dialogs */
const show=d=>{closeMenu();$$('dialog[open]').forEach(x=>x!==d&&x.close());if(!d.open){d.showModal();H.style.overflow='hidden'}};$$('dialog').forEach(d=>{d.addEventListener('close',()=>{if(!$('dialog[open]'))H.style.overflow='';$$('video',d).forEach(v=>v.remove())});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(d.id==='lb'||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
const say=t=>{toast.textContent=t;const d=$('dialog[open]');(d||D.body).append(toast);requestAnimationFrame(()=>toast.classList.add('on'));clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('on'),2200)};
/* cart: kept in this browser when storage is allowed */
let cart=[];try{cart=(JSON.parse(localStorage.getItem('jww-cart'))||[]).filter(l=>P[l.h]&&!l.free&&pk(l.h,l.q)&&l.n>0)}catch(e){}
function pk(h,q){return P[h].packs.find(x=>x[0]===q)}
const cost=l=>pk(l.h,l.q)[1]*l.n;
function add(h,q,quiet){const l=cart.find(x=>x.h===h&&x.q===q);l?l.n++:cart.push({h,q,n:1});draw();quiet||show($('#cart'))}
function draw(){try{localStorage.setItem('jww-cart',JSON.stringify(cart))}catch(e){}
 const n=cart.reduce((a,l)=>a+l.n*l.q,0),c=$('.cn');c.textContent=n;c.hidden=!n;$('#tot').textContent=inr(cart.reduce((a,l)=>a+cost(l),0));$('.cf').hidden=!n;
 {const rp=repeats([...new Set(cart.map(l=>P[l.h].k))]),e=$('#crep');e.hidden=!rp;e.innerHTML=rp}
 const img=h=>`<span class="th t-${P[h].k}"><img src="${thumbSrc[h]}" alt=""></span>`;
 $('#lines').innerHTML=n?cart.map((l,i)=>{const p=P[l.h];return `<div class="ln">${img(l.h)}<div><p class="l1"><b>${p.name}</b><button class="rm" data-rm="${i}" aria-label="Remove ${p.short}">Remove</button></p><small>${l.q} bottle${l.q>1?'s':''}, ${p.days*l.q} days</small><p class="l2"><b>${inr(cost(l))}</b><span class="qt"><button data-q="${i},-1" aria-label="Remove one ${p.short}">−</button><span>${l.n}</span><button data-q="${i},1" aria-label="Add one ${p.short}">+</button></span></p></div></div>`}).join(''):`<div class="emp"><p>Your list is empty.</p></div>`;
 {const inC=new Set(cart.map(l=>l.h)),first=cart.length?P[cart[cart.length-1].h].pair:'',o=[first,...DAY].filter((h,i,a)=>h&&P[h]&&a.indexOf(h)===i&&!inC.has(h)),e=$('#more');e.innerHTML=o.length?`<h3>${n?'Add to your day':'Start with one of these'}</h3><ul>${o.map(h=>`<li>${img(h)}<div><b>${P[h].name}</b><small>${P[h].line}</small><p><span>${inr(P[h].packs[0][1])} <s>${inr(P[h].packs[0][2])}</s></span><button data-addone="${h}" aria-label="Add ${P[h].short} to your list">Add</button></p></div></li>`).join('')}</ul>`:''}
}
/* packs */
const bot=q=>`${q} bottle${q>1?'s':''}`;
function setPack(h,q,quiet){sel[h]=q;const r=$('#'+h),x=pk(h,q),p=P[h];$(`input[value="${q}"]`,r).checked=true;$('[data-price]',r).textContent=inr(x[1]);const w=$('[data-was]',r);w.textContent=inr(q===1?x[2]:p.packs[0][1]*q);$('[data-pd]',r).textContent=day(p,q)+' a day';
 const end=new Date;end.setDate(end.getDate()+p.days*q-1);$('[data-sup]',r).textContent=`${p.caps*q} capsules. Start today and it lasts to ${end.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}, at ${p.serv} a day.${q>1&&h!=='bio-stack'?'':''}`;
 $('[data-add]',r).textContent=`Add ${bot(q)}, ${inr(x[1])}`;const b=$('.sbt small',sb);if(b&&cur&&cur.id===h)b.textContent=`${bot(q)}, ${inr(x[1])}`;
 if(!quiet)try{history.replaceState(null,'','#'+h+(q>1?'?pack='+q:''))}catch(_){}}
/* compare on a phone: two formulas at a time */
const cmp2=()=>{const v=$$('[data-cmp]').map(s=>+s.value);$$('.tab5 tr').forEach(r=>[...r.children].forEach((e,i)=>{const k=v.indexOf(i-1);e.classList.toggle('sel',i===0||k>-1)}))};
D.addEventListener('change',e=>{const s=e.target;if(!('cmp'in s.dataset))return;const o=$(`[data-cmp="${1-s.dataset.cmp}"]`);if(o.value===s.value)o.value=(+s.value+1)%5;cmp2()});cmp2();
/* actives that appear on more than one chosen label */
const repeats=ks=>{const n=SHARE.filter(([,l])=>ks.filter(k=>l.includes(k)).length>1).map(x=>x[0]);return n.length?`<b>On more than one of these labels:</b> ${n.join(', ')}. Compare the amounts, and ask a pharmacist or doctor if you are unsure.`:''};
/* pick any two */
let bd=[];function bdraw(){const n=bd.length;$$('[data-bn]').forEach(e=>e.textContent=bd.filter(h=>h===e.dataset.bn).length);$$('[data-bld]').forEach(b=>{const[h,d]=b.dataset.bld.split(',');b.disabled=d>0?n>1:!bd.includes(h)});[0,1].forEach(i=>{const e=$(`[data-slot="${i}"]`),h=bd[i];e.className='slot'+(h?' full t-'+P[h].k:'');if(e._h!==h)e._h=h,e.innerHTML=h?`<img src="${$('.rcd.t-'+P[h].k+' .rci img').src}" alt="">`:`<i>${i+1}</i>`});const tot=n===2&&bd[0]===bd[1]?pk(bd[0],2)[1]:bd.reduce((a,h)=>a+pk(h,1)[1],0);$('[data-slotf]').className='slot sum'+(n>1?' full':'');$('[data-bd]').textContent=n===2&&bd[0]===bd[1]?day(P[bd[0]],2):n?'₹'+bd.reduce((a,h)=>a+pk(h,1)[1]/P[h].days,0).toFixed(2):'₹0';$('[data-bc]').textContent=`${n} of 2 chosen`;$('[data-bp]').textContent=inr(tot);const g=$('[data-bgo]');g.disabled=n<2;g.textContent=n<2?(n?'Choose one more':'Choose two bottles'):`Add both, ${inr(tot)}`;const r=$('[data-rep]'),x=n===2?repeats([...new Set(bd.map(h=>P[h].k))]):'';r.hidden=!x;r.innerHTML=x}
function bgo(){bd[0]===bd[1]?add(bd[0],2,1):bd.forEach(h=>add(h,1,1));bd=[];bdraw();draw();show($('#cart'))}

D.addEventListener('change',e=>{if(e.target.matches('.packs input'))setPack(cur.id,+e.target.value)});
/* lightbox */
const lb=$('#lb');let gi=0;
function lbShow(i){const g=gallery(P[cur.id]);gi=(i+g.length)%g.length;const b=$(`[data-lb="${gi}"]`,cur),s=$('.ls',lb);s.innerHTML='';$('.lh',lb).textContent=g[gi][0]==='spin'?'Drag left or right to turn the bottle. Arrow buttons work too.':'';if(g[gi][0]==='spin')s.append(turner(g[gi][1],$('.rci img',D.querySelector(`.t-${P[cur.id].k}.rcd`)).src,g[gi][2]));else{const m=new Image;m.src=($('.fb',b)||$('img',b)).src;m.alt=g[gi][2];s.append(m)}$$('.lt2 button',lb).forEach((t,j)=>{t.classList.toggle('on',j===gi);t.setAttribute('aria-current',j===gi)})}
function turner(n,poster,alt){const v=D.createElement('video');v.className='turner';v.muted=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('role','slider');v.setAttribute('aria-label',alt);v.tabIndex=0;v.preload='auto';let t=0,x=null,s=0,busy=0;const set=k=>{const d=v.duration||6;t=((k%d)+d)%d;v.setAttribute('aria-valuetext',Math.round(t/d*360)+' degrees');if(!busy){busy=1;v.currentTime=Math.min(t,d-.03)}};v.addEventListener('seeked',()=>{busy=0;if(Math.abs(v.currentTime-t)>.06&&t<(v.duration||6)-.05)set(t)});clipURL(n).then(u=>{v.src=u;0});
 v.addEventListener('pointerdown',e=>{x=e.clientX;s=t;v.setPointerCapture(e.pointerId);e.stopPropagation()});v.addEventListener('pointermove',e=>{if(x!==null)set(s-(e.clientX-x)/v.clientWidth*4)});['pointerup','pointercancel'].forEach(k=>v.addEventListener(k,()=>x=null));['touchstart','touchend'].forEach(k=>v.addEventListener(k,e=>e.stopPropagation(),{passive:true}));v.addEventListener('keydown',e=>{if(/^Arrow(Left|Right)$/.test(e.key)){e.stopPropagation();set(t+(e.key==='ArrowRight'?.25:-.25))}});return v}
function lbOpen(i){lb.className='lb t-'+P[cur.id].k;$('.lt2',lb).innerHTML='';$$('[data-lb]',cur).sort((p,q)=>p.dataset.lb-q.dataset.lb).forEach((b,j)=>{const t=D.createElement('button');t.dataset.th=j;t.setAttribute('aria-label',b.getAttribute('aria-label').replace('View larger: ','Show '));const im=$('.fb',b)||$('img',b);if(im){const c=im.cloneNode(true);c.loading='eager';t.append(c)}else{t.textContent='360°';t.style.cssText='font-size:13px;text-align:center'};$('.lt2',lb).append(t)});lbShow(i);show(lb)}
let x0=null,y0=0;lb.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});lb.addEventListener('touchend',e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(y))lbShow(gi+(d<0?1:-1));x0=null});
D.addEventListener('keydown',e=>{if(lb.open&&/^Arrow(Left|Right)$/.test(e.key))lbShow(gi+(e.key==='ArrowRight'?1:-1));if(e.key==='Escape')closeMenu()});
/* supplement facts */
const fx=D.createElement('dialog');fx.className='mod fx';fx.id='m-facts';D.body.append(fx);fx.addEventListener('close',()=>{H.style.overflow=''});
function facts(){const p=P[cur.id];fx.setAttribute('aria-label',p.short+' supplement facts');fx.innerHTML=`<button class="cl" data-close aria-label="Close">${ic('x')}</button><h2>${p.name} supplement facts</h2><p>Serving: ${p.serv}. ${p.caps} capsules per bottle.</p><table class="ftb">${p.ing.map(([n,d,x])=>`<tr><td><b>${n}</b><small>${x}</small></td><td>${d}</td></tr>`).join('')}</table><p class="sm" style="margin-top:14px">${p.other} %RDA per ICMR 2020. Nutraceutical. Not for medicinal use.</p>`;show(fx)}
const to=id=>{const e=$('#'+id);if(!e)return;e.hidden=false;e.scrollIntoView({behavior:calm?'auto':'smooth'})};
/* one click handler */
D.addEventListener('click',e=>{const t=e.target.closest('a,button,summary');if(!t){if(!e.target.closest('#menu'))closeMenu();return}const d=t.dataset;
 if(t.tagName==='SUMMARY'&&$('.ab',t.parentNode)){e.preventDefault();const x=t.parentNode;acc(x,!(x.open&&!x.classList.contains('cls')));return}
 if(d.to){e.preventDefault();to(d.to);return}
 if(t.tagName==='A'&&t.hash){e.preventDefault();const id=t.hash.slice(1);$$('dialog[open]').forEach(x=>x.close());closeMenu();if(location.hash.slice(1)===id||(id==='home'&&!location.hash))route(1);else{try{history.pushState(null,'','#'+id)}catch(_){location.hash=id}if(location.hash.slice(1)!==id)location.hash=id;route(1)}return}
 if(d.menu)t.getAttribute('aria-expanded')==='true'&&e.detail&&!matchMedia('(hover:hover)').matches?closeMenu():openMenu(d.menu);
 else if(d.mtab)openMenu(d.mtab);else if('burger'in d)menu.classList.contains('on')?closeMenu():openMenu('shop');
 else if('cart'in d){draw();show($('#cart'))}else if('close'in d)t.closest('dialog').close();else if(d.modal){if(d.modal==='finder')quizStart();show($('#m-'+d.modal))}
 else if('add'in d||'sbadd'in d)add(cur.id,sel[cur.id]);else if(d.addone)add(d.addone,1);else if('addtwo'in d){add('bio-stack',1,1);add('sleep-reset',1)}
 else if(d.pack)setPack(cur.id,+d.pack);else if('facts'in d)facts();else if(d.lb)lbOpen(+d.lb);else if(d.th)lbShow(+d.th);
 else if(d.q){const[i,n]=d.q.split(',').map(Number);cart[i].n+=n;if(cart[i].n<1)cart.splice(i,1);draw()}else if(d.rm){cart.splice(+d.rm,1);draw()}
 else if('pz'in d)togglePause(t);else if(d.bld){const[h,n]=d.bld.split(',');+n>0?bd.length<2&&bd.push(h):bd.splice(bd.lastIndexOf(h),1);bdraw()}else if('bgo'in d)bgo();else if('edit'in d)$('.packs',cur).scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});else if(d.lt){const s=t.closest('.lbl');$$('[data-lt]',s).forEach(b=>b.setAttribute('aria-pressed',b===t));$$('.lbp',s).forEach(x=>x.hidden=x.dataset.lp!==d.lt)}else if(d.hs){$$('[data-hs]',t.closest('.lbp')).forEach(b=>b.classList.toggle('on',b.dataset.hs===d.hs))}
 else if('qa'in d)quizPick(+d.qa);else if('qback'in d)quizBack();else if('qagain'in d)quizStart();else if('shop'in d){$('#cart').close();closeMenu();if(cur.id!=='home')location.hash='home';setTimeout(()=>to('shop'),90)}else if(d.cstep)stepC(+d.cstep)
 else if('top'in d)scrollTo({top:0,behavior:calm?'auto':'smooth'});else if(d.dot)goC(+d.dot)});

$$('.rf input').forEach(i=>i.addEventListener('input',()=>{const r=i.closest('.rev'),q=i.value.trim().toLowerCase();let n=0;$$('.rl article',r).forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(q);n+=!a.hidden});$('.no',r).hidden=!!n}));
/* review carousel */
/* find your stack: matches a goal and routine to label facts. It gives no health advice. */
const QZ=[['What is your main goal?',[['Everyday nutrition',{bio:7}],['Focus, without caffeine',{zero:7}],['Sleep, without melatonin',{sleep:7,mag:3}],['More magnesium in the evening',{mag:7,sleep:3}],['Liver support',{liver:7}]]],
['When would you take it?',[['With breakfast',{bio:2}],['Before I start work',{zero:2}],['After lunch',{liver:1.5}],['In the evening',{sleep:1.5,mag:1.5}]]],
['What matters most to you?',[['One capsule a day',{bio:1,zero:1,sleep:1.5}],['Magnesium in several forms',{mag:3}],['No melatonin',{sleep:2}],['Vitamins in active forms',{bio:1.5,liver:.5}]]],
['Does any of this apply to you?',[['Pregnant or nursing',{}, 1],['I take regular medicine',{},1],['I have a diagnosed condition',{},1],['None of these',{}]]]];
let qi=0,qa=[];const qb=$('#quiz');function quizStart(){qi=0;qa=[];quizDraw()}function quizBack(){qi=Math.max(0,qi-1);qa.length=qi;quizDraw()}function quizPick(n){qa[qi]=n;qi++;quizDraw()}
function quizDraw(){if(qi<QZ.length){const[t,o]=QZ[qi];qb.innerHTML=`<p class="qp">${qi+1} / ${QZ.length}</p><i class="qbar"><b style="width:${(qi+1)/QZ.length*100}%"></b></i><h2>${t}</h2><div class="qo">${o.map(([x],i)=>`<button data-qa="${i}">${x}${ic('arrow')}</button>`).join('')}</div>${qi?'<button class="ul" data-qback>Back</button>':'<p class="sm">Goals follow the wording on the labels.</p>'}`;return}
 const sc={};let warn=0;qa.forEach((n,i)=>{const o=QZ[i][1][n];Object.entries(o[1]).forEach(([k,v])=>sc[k]=(sc[k]||0)+v);warn=warn||o[2]});const top=ORDER.map(h=>[sc[P[h].k]||0,h]).sort((x,y)=>y[0]-x[0]).slice(0,2).map(x=>x[1]);
 qb.innerHTML=`<p class="qp">Your match</p><h2>${P[top[0]].name}</h2><div class="qr">${top.map((h,i)=>{const p=P[h];return `<article class="t-${p.k}"><img src="${thumbSrc[h]}" alt=""><div><small>${i?'Also worth a look':'Closest to your answers'}</small><b>${p.name}</b><p>${p.line}. ${p.use}</p><div><a class="btn" href="#${h}">See ${p.short}</a>${warn?'':`<button class="ul" data-addone="${h}">Add, ${inr(p.packs[0][1])}</button>`}</div></div></article>`}).join('')}</div>${warn?'<p class="qw2"><b>Speak to a doctor or pharmacist first.</b> The labels carry cautions for pregnancy, nursing, regular medicine and existing conditions.</p>':''}<p class="sm">This compares your answers with label facts. It is not medical advice.</p><button class="ul" data-qagain>Start again</button>`}
const cs=$('.cs');let ci=0;function goC(i){const k=cs.children[i];k&&cs.scrollTo({left:k.offsetLeft-cs.offsetLeft-(cs.clientWidth-k.offsetWidth)/2,behavior:calm?'auto':'smooth'})}function stepC(n){goC((ci+n+cs.children.length)%cs.children.length)}
function markC(){const m=cs.getBoundingClientRect(),c=m.left+m.width/2;let b=1e9;[...cs.children].forEach((k,i)=>{const r=k.getBoundingClientRect(),q=Math.abs(r.left+r.width/2-c);if(q<b){b=q;ci=i}});[...cs.children].forEach((k,i)=>k.classList.toggle('on',i===ci));$$('[data-dot]').forEach((k,i)=>{k.classList.toggle('on',i===ci);k.setAttribute('aria-current',i===ci)})}cs.addEventListener('scroll',()=>requestAnimationFrame(markC),{passive:true});markC();
/* phone gallery progress */
$$('.gal').forEach(g=>g.addEventListener('scroll',()=>g.nextElementSibling.style.setProperty('--p',(g.scrollLeft/Math.max(1,g.scrollWidth-g.clientWidth)).toFixed(3)),{passive:true}));
/* scroll work */
let io;function obs(){io&&io.disconnect();if(!('IntersectionObserver'in window)){$$('.rv').forEach(e=>e.classList.add('in'));return}io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);if('reveal'in x.target.dataset)reveal(x.target);if(x.target.dataset.count)count(x.target)}}),{threshold:.35});$$('.rv,[data-count],[data-reveal]',cur).forEach(e=>io.observe(e))}
function count(e){const n=+e.dataset.count,t0=performance.now();if(calm)return;(function f(t){const k=Math.min(1,(t-t0)/900);e.textContent=Math.round(n*k);k<1&&requestAnimationFrame(f)})(t0)}
let raf=0,ext;function tick(){raf=0;if(!cur)return;const y=scrollY,vh=innerHeight;hd.classList.toggle('on',y>24||menu.classList.contains('on'));
 scrub(vh);
 const a=P[cur.id]&&$('[data-add]',cur);const on=a?a.getBoundingClientRect().bottom<60&&$('.fo').getBoundingClientRect().top>vh*.85:false;if(on!==sb.classList.contains('on')){sb.classList.toggle('on',on);sb.setAttribute('aria-hidden',!on);sb.inert=!on;clearTimeout(ext);if(on)ext=setTimeout(()=>sb.classList.add('ex'),calm?0:420);else sb.classList.remove('ex')}}
addEventListener('scroll',()=>raf||(raf=requestAnimationFrame(tick)),{passive:true});addEventListener('resize',tick);

//@@SKY@@
try{history.scrollRestoration='manual'}catch(e){}sb.inert=true;draw();bdraw();route();
