// The drive: a gravel road at night. Scroll is the gas pedal.
{const D=document.querySelector('.drive');if(D){
const stage=D.querySelector('.stage'),gc=D.querySelector('#sky'),oc=D.querySelector('#road'),c=oc.getContext('2d'),openEl=D.querySelector('.open'),hint=D.querySelector('.hint');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)document.documentElement.classList.add('still');
const SIGNS=JSON.parse(D.dataset.signs),GAP=15,FIRST=24,END=FIRST+GAP*(SIGNS.length-1)+4,CAM=1.35;
const FS=`precision highp float;uniform vec2 r;uniform float t,z,pan,dawn,lit,hy,f;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){float x=gl_FragCoord.x-r.x*.5+pan,y=(r.y-gl_FragCoord.y)-hy;vec3 col;
vec3 red=vec3(.80,.045,.10);
if(y<0.){float e=-y/r.y;float cz=.55/(e+.10);vec2 u=vec2(x/r.y*cz*1.5,cz*1.7+t*.012);float c=smoothstep(.36,.78,fb(u+fb(u*.6)*.9));
 float g=exp(-e*4.6);col=mix(vec3(0.),red,g*(.30+.95*c));col+=vec3(1.,.42,.34)*exp(-e*26.)*.42*(.6+c);
 col+=vec3(.9)*step(.9975,h(floor(vec2(x,y)/2.)))*(1.-c)*smoothstep(.16,.42,e)*.7;
 col=mix(col,vec3(.93,.90,.90)*(.55+.55*c)+red*g*.5,dawn);}
else{float d=CAMH*f/max(y,.5),wx=x*d/f,wz=d+z;float edge=smoothstep(2.7,2.35,abs(wx)+.22*n(vec2(wz*.8,3.)));
 float gr=.55*n(vec2(wx*16.,wz*9.))+.45*n(vec2(wx*42.,wz*26.));float rut=smoothstep(.42,.0,abs(abs(wx)-.95));
 vec3 road=vec3(.62,.60,.59)*(.42+.75*gr)*(1.+.28*rut);vec3 grass=vec3(.20,.19,.18)*(.3+n(vec2(wx*9.,wz*5.)));
 vec3 b=mix(grass,road,edge);float cone=smoothstep(1.0,.12,abs(x-pan*.8)/(r.y*.66));float L=lit*cone*exp(-d*.052)*smoothstep(1.,4.2,d)*1.25;
 col=b*(L+.035)+b*red*.30*exp(-abs(d-30.)*.03);col=mix(col,red*.36,smoothstep(26.,120.,d)*.75);col=mix(col,b*.95+.05,dawn*.85);}
col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.05;vec2 v=gl_FragCoord.xy/r-.5;col*=1.-dot(v,v)*.62*(1.-dawn);gl_FragColor=vec4(col,1.);}`.replace('CAMH',CAM.toFixed(2));
let g=gc.getContext('webgl',{antialias:false,powerPreference:'low-power'}),U={};
if(g){const mk=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},p=g.createProgram();
g.attachShader(p,mk(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');const loc=g.getAttribLocation(p,'a');g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
for(const k of['r','t','z','pan','dawn','lit','hy','f'])U[k]=g.getUniformLocation(p,k)}
// corn, painted once per variant: a dark plant and the same plant in headlights
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const corn=[0,1,2,3].map(()=>{const mk=()=>{const k=document.createElement('canvas');k.width=480;k.height=420;return k},A=mk(),B=mk(),a=A.getContext('2d'),b=B.getContext('2d');
for(let i=0;i<8;i++){const x=110+i*34+rnd()*18,top=40+rnd()*70;for(const[k,q]of[[a,0],[b,1]]){k.strokeStyle=q?'#8e8782':'#060304';k.lineWidth=5;k.beginPath();k.moveTo(x,420);k.lineTo(x+3,top);k.stroke()}
for(let j=0;j<9;j++){const y=top+j*36+rnd()*14,d=(j%2?1:-1)*(44+rnd()*44),up=26+rnd()*26,dr=20+rnd()*52,v=90+rnd()*95|0;for(const[k,q]of[[a,0],[b,1]]){k.fillStyle=q?`rgb(${v+12},${v+4},${v-4})`:'#080405';k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+d*.5,y-up,x+d,y+dr);k.quadraticCurveTo(x+d*.45,y-up+13,x,y+12);k.fill()}}
for(const[k,q]of[[a,0],[b,1]]){k.strokeStyle=q?'#aaa39c':'#060304';k.lineWidth=3;for(let j=-2;j<3;j++){k.beginPath();k.moveTo(x+3,top+6);k.lineTo(x+3+j*8,top-30+Math.abs(j)*7);k.stroke()}}}return[A,B]});
const signImg=SIGNS.map(([txt,inv])=>{const k=document.createElement('canvas');k.width=880;k.height=400;return{k,txt,inv}});
function paint(){for(const o of signImg){const q=o.k.getContext('2d');q.fillStyle=o.inv?'#f4f2f1':'#c30f27';q.fillRect(0,0,880,400);q.strokeStyle=o.inv?'#c30f27':'#f4f2f1';q.lineWidth=12;q.strokeRect(20,20,840,360);
q.fillStyle=o.inv?'#c30f27':'#fff';q.textAlign='center';q.textBaseline='middle';const w=o.txt.split(' ');let L=[o.txt];if(w.length>2)L=[w.slice(0,Math.ceil(w.length/2)).join(' '),w.slice(Math.ceil(w.length/2)).join(' ')];else if(w.length==2)L=w;
let s=190;do{s-=4;q.font=`900 ${s}px Overpass,Arial`}while(Math.max(...L.map(l=>q.measureText(l).width))>770);L.forEach((l,i)=>q.fillText(l,440,212+(i-(L.length-1)/2)*s*.92));
q.globalAlpha=.10;q.fillStyle='#000';for(let i=0;i<90;i++)q.fillRect(Math.random()*880,Math.random()*400,Math.random()*70,1.6);q.globalAlpha=1}}
paint();document.fonts?.load('900 40px Overpass').then(paint).catch(()=>{});
let W,H,S,P;function size(){const b=stage.getBoundingClientRect();W=b.width;H=b.height;P=Math.min(devicePixelRatio||1,2);oc.width=W*P;oc.height=H*P;S=Math.min(1,900/Math.max(W,H))*Math.min(P,1.5);gc.width=W*S;gc.height=H*S;g?.viewport(0,0,gc.width,gc.height)}
size();addEventListener('resize',size);
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};let cur=0,t0=performance.now(),on=true;
new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)requestAnimationFrame(frame)}).observe(D);
function horizon(hy,pan,zoom,t){const X=v=>W/2+v*zoom-pan*.9;c.fillStyle='#050102';
c.fillRect(0,hy-3,W,5);let e=X(-W*.30),u=H*.012*zoom;for(let i=0;i<5;i++){c.beginPath();c.roundRect(e+i*u*1.5,hy-u*7,u*1.4,u*7,[u*.7,u*.7,0,0]);c.fill()}c.fillRect(e+u*2,hy-u*10.5,u*2.2,u*10.5);c.fillRect(e,hy-u*7.8,u*7,u*.5);
e=X(W*.34);c.fillRect(e-u*.25,hy-u*8,u*.5,u*8);c.beginPath();c.ellipse(e,hy-u*8.6,u*2,u*1.35,0,0,7);c.fill();
e=X(W*.12);c.beginPath();c.moveTo(e-u*2,hy);c.lineTo(e-u*2,hy-u*2);c.lineTo(e-u*.6,hy-u*3.4);c.lineTo(e+u*.8,hy-u*2);c.lineTo(e+u*.8,hy);c.fill();c.fillStyle='#2c5fe0';c.fillRect(e-u*.9,hy-u*1.7,u*.55,u*.6);
c.strokeStyle='#050102';c.lineWidth=1.4;e=X(-W*.06);c.beginPath();c.moveTo(e,hy);c.lineTo(e,hy-u*17);c.stroke();c.fillStyle=`rgba(255,60,70,${.25+.75*(Math.sin(t*2.2)>.2)})`;c.beginPath();c.arc(e,hy-u*17,2.6,0,7);c.fill()}
function frame(now){if(!on)return;const b=D.getBoundingClientRect(),q=calm?0:Math.min(1,Math.max(0,(60-b.top)/(b.height-H))),t=(now-t0)/1000,intro=calm?1:ss(.3,3.4,t);
cur+=((q*END)-cur)*(calm?1:.13);const z=cur+intro*7-7,p=cur/END,dawn=ss(.93,1,p),lit=calm?1:(t<.9?0:t<1.0?.6:t<1.12?.1:1)*(1-dawn*.7),hy=H*.47+Math.sin(z*1.7)*H*.0016,f=H*1.02;
let pan=0,ws=0;const obj=[];
SIGNS.forEach((s,i)=>{const d=FIRST+i*GAP-z,x=(i%2?-1:1)*2.75;if(d<1||d>75)return;obj.push([d,1,x,i]);const w=ss(21,12.5,d)*ss(1.8,4.6,d);const want=x*f/d,room=Math.max(0,W*.5-1.12*f/d-14);pan+=w*(want-Math.sign(x)*Math.min(Math.abs(want),room*.9));ws+=w});if(ws>1)pan/=ws;
if(g){g.uniform2f(U.r,gc.width,gc.height);g.uniform1f(U.t,t);g.uniform1f(U.z,z);g.uniform1f(U.pan,pan*S);g.uniform1f(U.dawn,dawn);g.uniform1f(U.lit,lit);g.uniform1f(U.hy,hy*S);g.uniform1f(U.f,f*S);g.drawArrays(g.TRIANGLES,0,3)}
c.setTransform(P,0,0,P,0,0);c.clearRect(0,0,W,H);horizon(hy,pan,1+p*.5,t);
const st=1.5;for(let k=Math.ceil((z+1.3)/st);k*st-z<62;k++)for(const s of[-1,1])obj.push([k*st-z,0,s*(5.5+((k*37+s*11)%7)*.09),k*2+(s>0)]);
obj.sort((a,b)=>b[0]-a[0]);for(const[d,k,x,i]of obj){const m=f/d,X=W/2+x*m-pan,Y=hy+CAM*m,L=lit*Math.exp(-d*.075);
if(!k){const w=3.3*m,h=2.9*m;if(X+w<0||X-w>W)continue;const im=corn[((i*7)%4+4)%4],a=ss(1.2,2.6,d);c.globalAlpha=a;c.drawImage(im[0],X-w/2,Y-h,w,h);const l=Math.min(.95,L*.85*ss(1.6,5,d)+dawn*.75);if(l>.03){c.globalAlpha=a*l;c.drawImage(im[1],X-w/2,Y-h,w,h)}c.globalAlpha=1}
else{const w=2.24*m,h=1.02*m,top=Y-2.02*m;c.fillStyle=`rgb(${20+150*L|0},${18+145*L|0},${18+140*L|0})`;c.fillRect(X-w*.36,top,.075*m,2.02*m);c.fillRect(X+w*.33,top,.075*m,2.02*m);c.drawImage(signImg[i].k,X-w/2,top,w,h);const dk=Math.max(0,.93-Math.min(1,L*2.0+dawn));if(dk>0){c.fillStyle=`rgba(4,0,1,${dk})`;c.fillRect(X-w/2-1,top-1,w+2,h+2)}}}
if(lit>.5&&!calm){c.fillStyle='#fff';for(let i=0;i<34;i++){const d=1.6+((i*2.71-z*1.0-t*.35)%13+13)%13,x=Math.sin(i*12.9)*2.2,y=.2+((i*.618)%1)*1.5,m=f/d;c.globalAlpha=.20*ss(13,5,d)*(1-dawn);const r=Math.max(.5,.007*m);c.fillRect(W/2+x*m-pan,hy+(CAM-y)*m,r,r)}c.globalAlpha=1}
if(!calm){const o=1-ss(.012,.055,q);openEl.style.opacity=o;openEl.style.visibility=o?'visible':'hidden';hint.style.opacity=1-ss(.85,.93,q)}
if(!calm||t<1.5)requestAnimationFrame(frame)}
}}
{const $=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,mb=document.getElementById('mb');
const menu=o=>{root.classList.toggle('menu',o);mb.textContent=o?'Close':'Menu';mb.setAttribute('aria-expanded',o)};mb.onclick=()=>menu(!root.classList.contains('menu'));addEventListener('keydown',e=>e.key=='Escape'&&menu(false));$('.top nav a').forEach(a=>a.addEventListener('click',()=>menu(false)));
// preview build: every page lives in one file and the hash picks it
const views=$('main[data-v]');if(views.length>1){const go=()=>{const id=location.hash.slice(1),v=views.find(m=>m.dataset.v==id)||(id&&document.getElementById(id)?null:views[0]);if(!v)return;views.forEach(m=>m.hidden=m!=v);$('.top nav a').forEach(a=>a.getAttribute('href')=='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0);fill()};addEventListener('hashchange',go);setTimeout(go)}
let county='';try{county=sessionStorage.getItem('county')||''}catch{}
const sel=document.getElementById('county');function fill(){if(sel&&county)sel.value=county}fill();
$('[data-map]').forEach(m=>{const out=document.getElementById(m.dataset.map),go=document.getElementById(m.dataset.map+'-go'),ps=$('path',m);const pick=p=>{ps.forEach(q=>q.classList.toggle('on',q==p));county=p.dataset.n;out.textContent=county+' County needs someone to go first.';go.textContent='Start '+county+' County';go.hidden=false;try{sessionStorage.setItem('county',county)}catch{}fill()};ps.forEach(p=>{p.onclick=()=>pick(p);p.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pick(p)}}})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');e.target.dispatchEvent(new Event('seen'));io.unobserve(e.target)}}),{threshold:.45});$('.never,.fence').forEach(e=>io.observe(e));
$('.fence').forEach(f=>f.addEventListener('seen',()=>$('g[data-r]',f).forEach((g,i)=>{g.style.transitionDelay=(i*17)+'ms';g.style.transform=`rotate(${g.dataset.r}deg)`})));
const rec=$('.rec'),chips=$('.chips button');chips.forEach(b=>b.onclick=()=>{chips.forEach(x=>x.setAttribute('aria-pressed',x==b));const k=b.dataset.k;rec.forEach(r=>r.hidden=!(k=='all'||r.dataset.s==k||r.dataset.y==k))});
const form=document.getElementById('join-form');if(form)form.onsubmit=e=>{e.preventDefault();document.getElementById('msg').textContent='This is a draft. Nothing was saved or sent.'}}
