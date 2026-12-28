/* hero film: one whole clip. A second copy starts as the first ends, so the loop dissolves and no part is cut. Starts by itself; the small button pauses it */
{const hero=$('.flm'),box=$('.fls'),V=$$('[data-fv]',box),btn=$('[data-flp]'),FD=.9,tall=matchMedia('(max-aspect-ratio:1/1)');let k=0,held=false,seen=true,busy=false,raf=0;V[1].src=V[0].src;V[1].load();
const on=()=>seen&&!held&&!D.hidden&&(!cur||cur.id==='home'),run=v=>{v.muted=true;v.defaultMuted=true;return v.play()};
/* on a phone the frame follows her as she walks to the window */
const PT=[[0,.48],[2,.46],[5.7,.41],[6.4,.5],[7.1,.68],[7.9,.85],[8.5,.9]],px=t=>{let i=1;while(i<PT.length-1&&PT[i][0]<t)i++;const[a,x]=PT[i-1],[b,y]=PT[i],q=Math.min(1,Math.max(0,(t-a)/(b-a)));return x+(y-x)*q};
const place=v=>{if(!tall.matches){v.style.objectPosition='';return}const f=box.offsetWidth/(box.offsetHeight*16/9);v.style.objectPosition=Math.min(100,Math.max(0,(px(v.currentTime)-f/2)/(1-f)*100)).toFixed(2)+'% 50%'};
function frame(){raf=0;if(!on())return;V.forEach(v=>v.paused||place(v));const v=V[k],d=v.duration;if(d&&!busy&&v.currentTime>d-FD){busy=true;const w=V[1-k],o=v;try{w.currentTime=0}catch(e){}run(w).then(()=>{o.loop=false;w.loop=true;place(w);k=1-k;w.classList.add('on');w.style.zIndex=2;o.style.zIndex=1;setTimeout(()=>{o.classList.remove('on');o.pause();busy=false},FD*1000+80)}).catch(()=>{busy=false})}raf=requestAnimationFrame(frame)}
const sync=()=>{if(on()){const v=V[k];if(v.paused&&!v.ended||v.ended)run(v).catch(()=>{});raf||(raf=requestAnimationFrame(frame))}else V.forEach(v=>v.pause())},set=()=>{btn.classList.toggle('off',held);btn.setAttribute('aria-label',held?'Play video':'Pause video')};
btn.addEventListener('click',()=>{held=!held;set();sync()});set();sync();V[0].addEventListener('canplay',sync);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;sync()}).observe(box);D.addEventListener('visibilitychange',sync);addEventListener('hashchange',()=>setTimeout(sync,60));addEventListener('pageshow',sync);
['pointerdown','pointermove','touchstart','keydown','wheel'].forEach(t=>D.addEventListener(t,()=>{if(on()&&V[k].paused&&!busy)sync()},{passive:true}));
/* scrolling away draws the film into a rounded frame */
const sc=()=>{if(cur&&cur.id!=='home')return;const p=Math.min(1,Math.max(0,scrollY/((hero.offsetHeight||innerHeight)*.7)));hero.style.setProperty('--s',p.toFixed(4))};addEventListener('scroll',sc,{passive:true});sc()}
/* live Instagram: the profile embed is Instagram's own page, so it always holds the newest posts. The plain tiles stay if it cannot load */
{const b=$('[data-ig]');let no=!navigator.onLine;D.addEventListener('securitypolicyviolation',e=>{if(/instagram/.test(e.blockedURI)){no=true;b.classList.remove('ok')}});
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting||no)return;o.disconnect();const f=D.createElement('iframe');f.title='Latest Instagram posts from @justwhatworks';f.src='https://www.instagram.com/justwhatworks/embed/';f.setAttribute('scrolling','no');f.allow='encrypted-media; clipboard-write; picture-in-picture';f.addEventListener('load',()=>setTimeout(()=>no||!navigator.onLine||b.classList.add('ok'),700));b.append(f)},{rootMargin:'500px'}).observe(b)}

/* capsule window: the O in "works" opens to full screen on scroll, then each part of the day opens from its own capsule */
{const w=$('[data-win]'),st=$('.wst',w),hole=$('[data-hole]',w),S=$$('[data-wsc]',w),wd=$('.wwd',w),cl=(x)=>Math.min(1,Math.max(0,x)),es=x=>x*x*(3-2*x);let on=false,raf=0;
const draw=()=>{raf=0;const R=w.getBoundingClientRect(),H=st.offsetHeight,W=st.offsetWidth,p=cl(-R.top/(R.height-H)),h=hole.getBoundingClientRect(),t=st.getBoundingClientRect(),n=S.length,u=p*(n+.35);let live=-1;
S.forEach((e,i)=>{const q=es(cl(i?(u-i)/.55:u/.75));let T,Rr,B,L;if(i){const cw=Math.min(W*.34,300),ch=cw*.42;T=H*.5-ch/2;B=T;L=(W-cw)/2;Rr=L}else{T=h.top-t.top;L=h.left-t.left;B=H-(T+h.height);Rr=W-(L+h.width)}
const k=1-q,vis=i===0||u>i;e.style.visibility=vis?'visible':'hidden';if(!vis)return;if(calm&&i){e.style.clipPath='none';e.style.opacity=q}else{e.style.opacity=i?cl((u-i)/.08):1;e.style.clipPath=`inset(${T*k}px ${Rr*k}px ${B*k}px ${L*k}px round ${k*Math.min(H,400)+.01}px)`}
if(!calm)e.firstElementChild.style.transform=`scale(${1.22-.2*cl((u-i)/1.3)})`;const x=e.lastElementChild;x.style.opacity=cl((q-.72)/.28);x.style.transform=`translateY(${calm?0:(1-cl((q-.6)/.4))*40}px)`;if(q>.6)live=i});
S.forEach((e,i)=>{e.style.pointerEvents=i===live?'auto':'none';e.tabIndex=i===live?0:-1});wd.style.opacity=1-cl(u/.45)};
const ask=()=>{if(on&&!raf)raf=requestAnimationFrame(draw)};new IntersectionObserver(e=>{on=e[0].isIntersecting;ask()},{rootMargin:'100px'}).observe(w);addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask)}
