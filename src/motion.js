/* ---------- clips ----------
   Every moving slot asks for a clip by name (see clips/manifest.json).
   Standalone file: clips are embedded once as base64 text. Site build: they load from assets/. */
const CL=JSON.parse($('#clip-manifest').textContent),urls={};
function clipURL(n){return urls[n]||(urls[n]=new Promise((ok,no)=>{const e=D.getElementById('clip-'+n);if(!e)return CL[n]?ok(CL[n].url):no();if(n.startsWith('l-'))return ok('data:video/mp4;base64,'+e.textContent);const b=atob(e.textContent),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);e.remove();ok(URL.createObjectURL(new Blob([u],{type:'video/mp4'})))}))}
const go=v=>v.play().catch(()=>{});
/* Transparent films: a packed run of WebP frames drawn on a normal 2D canvas.
   No WebGL, no video codec and no autoplay permission, so it runs with graphics acceleration off too.
   File layout: count, then per frame milliseconds, then per frame byte length, then the frames. */
const seqs={};
function seqOf(n){return seqs[n]||(seqs[n]=(async()=>{const e=D.getElementById('clip-'+n);let u;if(e){const b=atob(e.textContent);u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);e.remove()}else u=new Uint8Array(await(await fetch(CL[n].url)).arrayBuffer());
 const v=new DataView(u.buffer),c=v.getUint32(0,true),f=[];let o=4+c*8,t=0;for(let i=0;i<c;i++){const d=v.getUint32(4+i*4,true),l=v.getUint32(4+c*4+i*4,true);f.push({t,b:new Blob([u.subarray(o,o+l)],{type:'image/webp'})});o+=l;t+=d}return{f,len:t}})())}
const pic=b=>window.createImageBitmap?createImageBitmap(b).catch(()=>pic2(b)):pic2(b),pic2=b=>new Promise((ok,no)=>{const m=new Image,u=URL.createObjectURL(b);m.onload=()=>{URL.revokeObjectURL(u);ok(m)};m.onerror=no;m.src=u});
class Film{constructor(el){this.el=el;this.cv=$('canvas',el);this.mode=el.dataset.mode||'auto';this.n=el.dataset.film;this.kind=this.n.split('-')[1];this.t=0;this.got=new Map;this.last=-1;this.rate=this.mode==='hover'?-1:1}
 async play(){if(this.held)return;this.want=true;this.home=false;if(!CL[this.n])return;if(!this.s)try{this.s=await seqOf(this.n)}catch(e){return}if(!this.want)return;this.on=0;films.add(this);kick()}
 stop(){this.want=false;films.delete(this)}
 settle(){this.want=false;if(films.has(this)){this.home=true}else this.t=0}
 at(t){const f=this.s.f;let a=0,b=f.length-1;while(a<b){const c=(a+b+1)>>1;f[c].t<=t?a=c:b=c-1}return a}
 paint(now){const s=this.s;const dt=Math.min(80,this.on?now-this.on:0);this.on=now;
  if(this.home){let r=this.mode==='hover'?-this.t:this.t<s.len/2?-this.t:s.len-this.t;const k=Math.sign(r)*Math.max(dt*1.2,Math.abs(r)*dt*.004);if(Math.abs(k)>=Math.abs(r)){this.t=0;this.home=false;films.delete(this)}else this.t+=k}else this.t+=dt*this.rate;
  this.t=((this.t%s.len)+s.len)%s.len;const i=this.at(this.t),n=s.f.length,back=this.mode==='hover'||this.home&&this.t<s.len/2?-1:1;
  for(let k=0;k<6;k++){const j=((i+k*back)%n+n)%n;if(!this.got.has(j)){this.got.set(j,null);pic(s.f[j].b).then(p=>{if(this.got.has(j))this.got.set(j,p);if(!films.has(this)&&j===0)this.draw(0)},()=>{})}}
  for(const[j,p]of this.got){const d=((j-i)*back%n+n)%n;if(d>6&&d<n-2&&p){p.close&&p.close();this.got.delete(j)}}
  this.draw(i)}
 draw(i){const p=this.got.get(i);if(!p||i===this.last)return;this.last=i;const c=this.cv,w=p.width,h=p.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(p,0,0);this.el.classList.add('ok')}}
const films=new Set,filmOf=new WeakMap;let fr=0;$$('[data-film]').forEach(e=>filmOf.set(e,/-capsule$/.test(e.dataset.film)?new Cap(e):new Film(e)));
function kick(){fr||(fr=requestAnimationFrame(function f(){fr=0;const now=performance.now();films.forEach(x=>x.paint(now));if(films.size)fr=requestAnimationFrame(f)}))}
/* play only what is on screen */
/* the homepage hero has a wide and a phone framing */
const phone=matchMedia('(max-width:699px)'),clipOf=v=>phone.matches&&v.dataset.clipM||v.dataset.clip;phone.addEventListener&&phone.addEventListener('change',()=>{const v=$('video[data-clip-m]');if(!v)return;v.removeAttribute('src');v.load();v.classList.remove('ok');v._in&&playVid(v)});
let wo;async function playVid(v){v._in=true;if(calm&&!v._asked&&!v.dataset.clip.startsWith('l-')||v._held)return;if(!v.src){try{const n=clipOf(v),u=await clipURL(n);if(n!==clipOf(v)||v.src)return;v.src=u}catch(e){return}v.addEventListener('playing',()=>v.classList.add('ok'),{once:true})}v.muted=true;v._in&&go(v)}
function stopAll(){wo&&wo.disconnect();films.forEach(f=>f.stop());$$('video[data-clip]').forEach(v=>{v._in=false;v.pause()})}
function watch(r){stopAll();wo=new IntersectionObserver(es=>es.forEach(({target:t,isIntersecting:i})=>{const f=filmOf.get(t);if(f){if(f.mode==='hover'){i||f.stop();return}if(f.kind==='capsule'&&t.closest('[data-reveal]')&&!t.closest('.in'))return;i?(calm&&!f.asked||f.play()):f.stop()}else i?playVid(t):(t._in=false,t.pause())}),{rootMargin:'80px 0px'});$$('video[data-clip],[data-film]',r).forEach(e=>wo.observe(e))}
D.addEventListener('visibilitychange',()=>{if(!D.hidden&&cur)watch(cur)});
D.addEventListener('touchstart',()=>{$$('video[data-clip]').forEach(v=>v._in&&!v._held&&v.paused&&go(v));},{once:true,passive:true});
function togglePause(b){const fe=$('[data-film]',b.parentNode);let off;if(fe){const f=filmOf.get(fe);off=films.has(f);f.held=off;f.asked=true;off?f.stop():f.play()}else{const v=$('video',b.parentNode);off=!v.paused;v._held=off;v._asked=true;off?v.pause():playVid(v)}b.classList.toggle('off',off);b.setAttribute('aria-label',off?'Play animation':'Pause animation')}
if(calm)$$('.pz').forEach(b=>{if($('video[data-clip^="l-"]',b.parentNode))return;b.classList.add('off');b.setAttribute('aria-label','Play animation')});
/* bottles stand still. While one is touched (finger or cursor on it) it turns from left to right, then comes round to the front and stops */
function spinOn(box,f,on){let id=0;const start=()=>{clearTimeout(id);on&&on(1);f.play()},end=w=>{clearTimeout(id);id=setTimeout(()=>{f.settle();const rest=()=>films.has(f)?setTimeout(rest,60):on&&!f.want&&on(0);rest()},w)};
box.addEventListener('pointerenter',e=>e.pointerType==='touch'||start());box.addEventListener('pointerleave',e=>e.pointerType==='touch'||end(0));
box.addEventListener('touchstart',start,{passive:true});['touchend','touchcancel'].forEach(t=>box.addEventListener(t,()=>end(500),{passive:true}));
box.addEventListener('focus',()=>box.matches(':focus-visible')&&start());box.addEventListener('blur',()=>end(0))}
$$('[data-spin]').forEach(a=>spinOn(a,filmOf.get($('[data-film]',a))));
$$('.g0').forEach(g=>{const h=$('.hovt',g);if(h)spinOn(g,filmOf.get($('[data-film]',h)),v=>g.classList.toggle('hv2',!!v))});
/* capsule panel: capsule and callouts fade up together, and the film starts from closed */
function reveal(e){e.classList.add('in');const f=filmOf.get($('[data-film]',e));f&&!calm&&f.play()}
/* letters and words */
$$('[data-type]').forEach(e=>{const s=e.textContent;e.setAttribute('aria-label',s);e.innerHTML=[...s].map((c,i)=>`<i style="--i:${i}">${c===' '?'&nbsp;':c}</i>`).join('')});
function scrub(vh){steps(vh);if(calm)return;const s=$('.tech',cur);if(s){const r=s.getBoundingClientRect();if(r.bottom>-100&&r.top<vh+100){const q=(r.top+r.height/2-vh/2)/vh;const w=$$('[data-words] .w',s),h=$('[data-words]',s).getBoundingClientRect(),k=(vh*.95-h.top)/(vh*.42);w.forEach((x,i)=>x.style.opacity=Math.max(.22,Math.min(1,.22+(k*(w.length+2)-i)*.5)).toFixed(2));$$('.co',s).forEach((c,i)=>c.style.setProperty('--d',((q*(i?-70:54))).toFixed(1)+'px'))}}

 const st=$('.st',cur);if(st&&!st._used){const r=st.getBoundingClientRect();if(r.top<vh&&r.bottom>0)st.style.setProperty('--d',Math.max(0,(r.top-vh*.25)/vh*70).toFixed(1)+'px')}}
/* drag the image strip with a mouse; touch scrolls natively */
$$('[data-drag]').forEach(e=>{let x=null,s=0,v=0,l=0;e.addEventListener('pointerdown',p=>{if(p.pointerType!=='mouse'||p.target.closest('button'))return;x=p.clientX;s=e.scrollLeft;l=x;v=0;e.classList.add('dg')});addEventListener('pointermove',p=>{if(x===null)return;e.scrollLeft=s-(p.clientX-x);v=p.clientX-l;l=p.clientX});addEventListener('pointerup',()=>{if(x===null)return;x=null;e.classList.remove('dg');(function f(){v*=.93;if(Math.abs(v)<.4||x!==null)return;e.scrollLeft-=v;requestAnimationFrame(f)})()});e.addEventListener('dragstart',p=>p.preventDefault())});
/* footer: small white capsules appear, multiply and join into the wordmark */
(()=>{const w=$('[data-gather]'),b=$('.gt',w),c=$('canvas',b),t=$('span',b);if(calm||!('IntersectionObserver'in window))return;b.classList.add('cv');let raf=0,done=0;
 function run(){const r=b.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),W=c.width=Math.round(r.width*q),H2=c.height=Math.round(r.height*q),x=c.getContext('2d'),m=D.createElement('canvas');m.width=W;m.height=H2;const y=m.getContext('2d'),cs=getComputedStyle(t);y.font=`${cs.fontWeight} ${parseFloat(cs.fontSize)*q}px ${cs.fontFamily}`;try{y.letterSpacing=parseFloat(cs.letterSpacing)*q+'px'}catch(e){}y.fillStyle='#f4f1e9';y.textAlign='center';y.textBaseline='middle';y.fillText(t.textContent,W/2,H2*.52);
  const d=y.getImageData(0,0,W,H2).data,pt=[],u=Math.max(2,Math.round(H2/60));for(let j=0;j<H2;j+=u)for(let i=0;i<W;i+=u)if(d[(j*W+i)*4+3]>200)pt.push([i,j]);let z=5;const R=()=>(z=z*16807%2147483647)/2147483647;const S2=[],gap=H2*.085;for(let n=0;n<4000&&S2.length<240;n++){const p=pt[Math.floor(R()*pt.length)];if(!p)break;if(S2.every(o=>Math.hypot(o.x-p[0],o.y-p[1])>gap))S2.push({x:p[0],y:p[1],a:R()*3.14,l:1+R()*1.3,ox:(R()-.5)*H2*.5,oy:(R()-.5)*H2*.42})}
  const first=Math.round(S2.length*.14);S2.forEach((o,i)=>o.t=i<first?R()*.35:.4+R()*1.25);const t0=performance.now();cancelAnimationFrame(raf);(function f(n){const s=(n-t0)/1000;x.clearRect(0,0,W,H2);x.fillStyle='#f4f1e9';const mg=Math.max(0,Math.min(1,(s-1.5)/1.3));for(const o of S2){const k=s-o.t;if(k<0)continue;const g=1-Math.pow(1-Math.min(1,k/.6),3),h=1-Math.pow(1-Math.min(1,k/1.5),3),rr=H2*.026*g*(1+mg*3.2),l=rr*o.l*(1-mg*.5);x.save();x.translate(o.x+o.ox*(1-h),o.y+o.oy*(1-h));x.rotate(o.a+(1-h)*1.2);x.beginPath();x.moveTo(-l,-rr);x.lineTo(l,-rr);x.arc(l,0,rr,-Math.PI/2,Math.PI/2);x.lineTo(-l,rr);x.arc(-l,0,rr,Math.PI/2,Math.PI*1.5);x.fill();x.restore()}
   if(mg>0){x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);x.globalCompositeOperation='source-over';if(mg>.7){x.globalAlpha=(mg-.7)/.3;x.drawImage(m,0,0);x.globalAlpha=1}}if(s<3)raf=requestAnimationFrame(f);else done=1})(t0)}
 new IntersectionObserver(e=>{if(e[0].isIntersecting)(D.fonts?D.fonts.ready:Promise.resolve()).then(run);else cancelAnimationFrame(raf)},{threshold:.45}).observe(b);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>done&&run(),250)})})();

/* routine steps light up one by one as the page moves, and the line fills between them */
function steps(vh){if(!calm)$$('.sub li,.sub .fin',cur).forEach(l=>l.classList.toggle('cut',l.getBoundingClientRect().top<vh*.7));const o=$('.tl2 ol',cur);if(!o||calm)return;$$('li',o).forEach(l=>l.classList.toggle('in',l.getBoundingClientRect().top<vh*.72))}
/* phone card row markers */

/* sections arrive as they are scrolled to; anything arriving together is staggered */
(()=>{const q='.ofs,.glh,.glw,.suit article,.docs li,.rl article,.lg2 a,.rst>.rbg,.rcd,.cpg,.cpb,.cpl li,.lbs,.bxl li,.fml li,.ab3 li,.hf1,.hf2,.fnd li';if(calm||!('IntersectionObserver'in window))return;
const io=new IntersectionObserver(es=>{let i=0;es.forEach(({target:t,isIntersecting:v})=>{if(!v)return;io.unobserve(t);if(t.matches('.rcd')){[...t.parentNode.children].forEach((e,k)=>{if(e.classList.contains('go'))return;io.unobserve(e);e.style.setProperty('--n',k);e.classList.add('go')});return}t.style.setProperty('--n',i++);t.classList.add('go')})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
$$(q).forEach(e=>{e.classList.add('wait');io.observe(e)})})();
/* phone range: dots follow the card in view */
{const r=$('.rgn'),d=$$('[data-rdt] i');r.addEventListener('scroll',()=>{const w=r.children[1].offsetLeft-r.children[0].offsetLeft,n=Math.round(r.scrollLeft/w);d.forEach((e,i)=>e.classList.toggle('on',i===n))},{passive:true})}
