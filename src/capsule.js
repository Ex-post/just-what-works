/* ---------- the capsule, drawn live ----------
   A tinted gel shell glides open along its length and shows what is inside: beads in layers, sized by each active's weight.
   Plain WebGL, one shared context for every capsule on the site. Where WebGL is off, the still picture stays. */
const MIX={sleep:['#2d747b',[[125,'#205c66'],[100,'#5c9aa3'],[125,'#b4d2d5'],[100,'#c9a77a'],[75,'#efc4b3'],[40,'#f15f22'],[6,'#1e1c20']]],
bio:['#e2561c',[[30,'#8c3315'],[125,'#f5efe4'],[80,'#c9863f'],[100,'#f7b08c'],[100,'#f15f22'],[150,'#ffd9b8']]],
zero:['#3247a6',[[250,'#f1efe6'],[150,'#8fa0e6'],[125,'#3247a6'],[100,'#7a5136'],[6,'#f15f22']]],
mag:['#7273b4',[[340,'#f3f0f7'],[260,'#b9b4e2'],[300,'#7d78c2'],[200,'#e2ddf0'],[200,'#4d4891'],[60,'#e6b980']]],
liver:['#3b8259',[[700,'#eef0e2'],[500,'#4d9a6d'],[200,'#2a2622'],[100,'#e3b43c'],[20,'#9cc7a9']]]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const G3=(()=>{let g,P={},B={},cv;
const VS=`attribute vec3 p,n;uniform mat4 M,V;uniform float s;varying vec3 N,W;varying float X;void main(){vec4 w=M*vec4(p,1.);W=w.xyz;N=mat3(M)*n;X=p.x;gl_Position=V*w;}`;
const FS=`precision highp float;varying vec3 N,W;varying float X;uniform vec3 c,E;uniform float back;
float box(vec3 r,vec3 d,vec3 u,float w,float h){float k=dot(r,d);if(k<=0.)return 0.;vec3 q=r/k-d;vec3 v=cross(d,u);return smoothstep(w,w*.72,abs(dot(q,v)))*smoothstep(h,h*.8,abs(dot(q,u)));}
void main(){vec3 n=normalize(N),v=normalize(E-W);if(dot(n,v)<0.)n=-n;float f=1.-max(dot(n,v),0.);vec3 r=reflect(-v,n);
float rim=pow(f,2.4);float a=mix(.36,.95,rim);float lit=.92+.22*n.y;
vec3 col=c*lit*(1.-.3*rim)+c*pow(f,1.2)*.3;
float s=box(r,normalize(vec3(-.15,.86,.5)),vec3(1.,0.,0.),.15,2.4)*.78+box(r,normalize(vec3(.35,-.75,.55)),vec3(1.,0.,0.),.09,1.8)*.28+box(r,normalize(vec3(0.,.25,1.)),vec3(1.,0.,0.),.05,.9)*.18;
s+=pow(f,5.)*.35;if(back>.5){a=mix(.34,.8,rim);col*=.72;s*=.35;}
gl_FragColor=vec4(min(col*a+s,vec3(1.)),min(a+s*.8,1.));}`;
const VB=`attribute vec4 q;attribute vec4 k;uniform mat4 M,V;uniform float o,t,px;varying vec3 C;varying float D;
void main(){float ph=k.w*6.283;float e=clamp(o*1.5-abs(q.x)*.12-k.w*.3,0.,1.);e=e*e*(3.-2.*e);
float a=e*(.9*sin(t*.35+q.x*1.7)+t*.22)+e*q.x*.8;float R=1.+e*(.12+.62*k.w*k.w);
vec3 p=vec3(q.x*(1.+.05*e)+e*.05*sin(t*.8+ph),q.y*R,q.z*R);p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;p.y+=e*.035*sin(t*1.1+ph*2.);
vec4 w=M*vec4(p,1.);gl_Position=V*w;gl_PointSize=q.w*px/gl_Position.w;C=k.xyz;D=length(p.yz);}`;
const FB=`precision highp float;varying vec3 C;varying float D;void main(){vec2 u=gl_PointCoord*2.-1.;u.y=-u.y;float d=dot(u,u);if(d>1.)discard;float z=sqrt(1.-d);vec3 n=vec3(u,z);
float l=max(dot(n,normalize(vec3(-.3,.85,.55))),0.);float s=pow(max(dot(n,normalize(vec3(-.18,.62,.78))),0.),42.);float ao=mix(.62,1.,smoothstep(.12,.4,D));
vec3 c=C*(.5+.62*l)*ao+C*.12*(1.-z)+s*.5;float a=smoothstep(1.,.86,d);gl_FragColor=vec4(c*a,a);}`;
const prog=(v,f)=>{const p=g.createProgram();[[v,g.VERTEX_SHADER],[f,g.FRAGMENT_SHADER]].forEach(([s,t])=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)});g.linkProgram(p);const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}return{p,u}};
/* half a shell: open end at x0, dome towards +x or -x, thin rolled lip */
function half(r,x0,x1,dir){const pr=[[r-.035,x0+dir*.02,-1,0],[r-.012,x0,-.4,-1],[r,x0+dir*.02,1,-.3],[r,x0+dir*.05,1,0]];const c=x1-dir*r;pr.push([r,c,1,0]);for(let i=1;i<=22;i++){const a=Math.PI/2*i/22;pr.push([r*Math.cos(a),c+dir*r*Math.sin(a),Math.cos(a),Math.sin(a)])}
 const S=84,d=[];const pt=(q,j)=>{const a=j/S*Math.PI*2;d.push(q[1],q[0]*Math.cos(a),q[0]*Math.sin(a),q[3]*dir,q[2]*Math.cos(a),q[2]*Math.sin(a))};
 for(let i=0;i<pr.length-1;i++)for(let j=0;j<S;j++){const A=pr[i],C=pr[i+1];pt(A,j);pt(C,j);pt(C,j+1);pt(A,j);pt(C,j+1);pt(A,j+1)}return new Float32Array(d)}
function init(){if(g!==undefined)return g;cv=document.createElement('canvas');g=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true})||null;if(!g)return g;
 try{P.s=prog(VS,FS);P.b=prog(VB,FB)}catch(e){console.warn(e);return g=null}
 cv.addEventListener('webglcontextlost',()=>{g=null});
 const mk=d=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);return b};
 let h=half(.5,.42,-1.5,-1);B.body=mk(h);B.nb=h.length/6;h=half(.525,-.22,1.5,1);B.cap=mk(h);B.nc=h.length/6;
 for(const k in MIX){const L=MIX[k][1],T=L.reduce((s,l)=>s+l[0],0),n=3600,d=new Float32Array(n*8);let z=7;const R=()=>(z=z*16807%2147483647)/2147483647;let i=0;
  /* x is spread by volume so that every layer has its true share */
  const X=[],W=600;let sum=0;for(let j=0;j<=W;j++){const x=-1.42+2.84*j/W,rr=Math.abs(x)<1?.43:Math.sqrt(Math.max(0,.43*.43-(Math.abs(x)-.99)**2));sum+=rr*rr;X.push([x,sum,rr])}
  while(i<n){const f=(i+R()*.9)/n,j=X.findIndex(e=>e[1]>=f*sum),x=X[j][0]+(R()-.5)*.02,rr=X[j][2]*Math.pow(R(),.42),a=R()*6.283;let s=0,m=0,ff=Math.min(.999,Math.max(0,f+(R()-.5)*.018))*T;while(ff>s+L[m][0])s+=L[m++][0];const c=hex(L[m][1]),v=.93+R()*.1;d.set([x,rr*Math.cos(a),rr*Math.sin(a),.05+R()*.03,c[0]*v,c[1]*v,c[2]*v,R()],i*8);i++}
  B[k]=mk(d);B[k+'n']=n}
 return g}
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=b[i*4+k]*a[k*4+j];return o};
const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},ry=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},rz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},tr=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
/* o: 0 closed to 1 open. t: seconds. wide: lies on its side */
function draw(out,k,o,t,wide,spin,w,h,up){if(!init())return false;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 g.viewport(0,0,w,h);g.depthMask(true);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 const asp=w/h,ez=11,f=Math.max(wide?.62/1:0,0),span=2.95,half2=wide?Math.max(span/asp,1.02):Math.max(span,(up?.92:1.15)/asp),fl=ez/half2;
 const n=1,fa=30,V=mul([fl/asp,0,0,0,0,fl,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0],tr(0,0,-ez));
 const sway=Math.sin(t*.45),base=mul(mul(rz((up?-1.5:wide?-.09:1.36)+.05*Math.sin(t*.6)),ry(.2*sway)),rx(t*.35+spin));const d=1.24*o;
 const mb=mul(base,mul(tr(-d,.06*o,0),rz(.05*o))),mc=mul(base,mul(tr(d,-.05*o,0),rz(.05*o))),tint=hex(MIX[k][0]);
 g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 const shell=back=>{g.useProgram(P.s.p);g.depthMask(false);g.enable(g.CULL_FACE);g.cullFace(back?g.FRONT:g.BACK);g.uniformMatrix4fv(P.s.u.V,false,V);g.uniform3f(P.s.u.E,0,0,ez);g.uniform1f(P.s.u.back,back?1:0);
  [[B.body,B.nb,mb,1],[B.cap,B.nc,mc,1.06]].forEach(([b,c,m,l])=>{g.bindBuffer(g.ARRAY_BUFFER,b);const p=g.getAttribLocation(P.s.p,'p'),nn=g.getAttribLocation(P.s.p,'n');for(let i=0;i<4;i++)g.disableVertexAttribArray(i);g.enableVertexAttribArray(p);g.enableVertexAttribArray(nn);g.vertexAttribPointer(p,3,g.FLOAT,false,24,0);g.vertexAttribPointer(nn,3,g.FLOAT,false,24,12);g.frontFace(b===B.cap?g.CW:g.CCW);g.uniform3f(P.s.u.c,...tint.map(v=>Math.min(1,v*l)));g.uniformMatrix4fv(P.s.u.M,false,m);g.drawArrays(g.TRIANGLES,0,c)})};
 shell(1);
 g.useProgram(P.b.p);g.depthMask(true);g.disable(g.CULL_FACE);g.bindBuffer(g.ARRAY_BUFFER,B[k]);const q=g.getAttribLocation(P.b.p,'q'),kk=g.getAttribLocation(P.b.p,'k');for(let i=0;i<4;i++)g.disableVertexAttribArray(i);g.enableVertexAttribArray(q);g.enableVertexAttribArray(kk);g.vertexAttribPointer(q,4,g.FLOAT,false,32,0);g.vertexAttribPointer(kk,4,g.FLOAT,false,32,16);
 g.uniformMatrix4fv(P.b.u.M,false,base);g.uniformMatrix4fv(P.b.u.V,false,V);g.uniform1f(P.b.u.o,o);g.uniform1f(P.b.u.t,t);g.uniform1f(P.b.u.px,fl*h/2);g.drawArrays(g.POINTS,0,B[k+'n']);
 shell(0);
 if(out.width!==w||out.height!==h){out.width=w;out.height=h}const x=out.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(cv,0,0);return true}
return{draw}})();
/* one slot on the page. Same handles as Film, so play, pause and on-screen checks are shared */
class Cap{constructor(el){this.el=el;this.cv=el.querySelector('canvas');this.kind='capsule';this.mode='auto';this.k=el.dataset.film.split('-')[0];this.t=0;this.on=0;this.spin=0;this.v=0;this.wide=!!el.closest('[data-wide]');this.up=!!el.closest('[data-up]');
  let x=null;el.style.touchAction='pan-y';el.addEventListener('pointerdown',e=>{x=e.clientX+e.clientY;el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(x===null)return;const n=e.clientX+e.clientY;this.v=(n-x)*.012;this.spin+=this.v;x=n});const up=()=>x=null;el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
 play(){if(this.held)return;this.on=0;films.add(this);kick()}
 stop(){films.delete(this)}
 settle(){this.stop()}
 static open(t){const c=t%11,s=u=>u*u*u*(u*(u*6-15)+10);return c<1.1?0:c<4?s((c-1.1)/2.9):c<8?1:c<10.6?1-s((c-8)/2.6):0}
 paint(now){const dt=Math.min(60,this.on?now-this.on:0)/1000;this.on=now;this.t+=dt;this.spin+=this.v;this.v*=.95;
  const r=Math.min(2,devicePixelRatio||1),w=Math.round(this.cv.clientWidth*r),h=Math.round(this.cv.clientHeight*r);if(!w||!h)return;
  if(G3.draw(this.cv,this.k,Cap.open(this.t),this.t,this.wide,this.spin,w,h,this.up))this.el.classList.add('ok');else films.delete(this)}}
