/* The motor: 21 coils (the 21 topics) under 28 magnets. The same angle turns the rotor, lights the coils and draws the three phases. */
const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d'),panel=$('#panel'),hub=$('#hub');
const N=L.topics.length,PP=14,TAU=Math.PI*2,SP=TAU/N,CU='#dcb450',SILK='#f3f4ee';
let W,H,D,mobile,cam={x:0,y:0,R:0,a:0},goal={...cam},th=0,om=.12,hover=-1,sel=-1,open=false,drag=null,first=true,stator,trace=Array.from({length:221},()=>[0,0,0]);
const lerp=(a,b,t)=>a+(b-a)*t;
/* pages and pads */
$('#pads').innerHTML=Object.entries(PAGES).map(([k,p])=>`<a href="#${k}" data-p="${k}">${p[0]}</a>`).join('');
$('#coils').innerHTML=L.areas.map(a=>`<a href="#a/${a.key}">${e(a.name)}</a>`).join('')+L.topics.map(t=>`<a href="#t/${t.key}">${e(t.name)}</a>`).join('');
/* a coil: loops of copper track that follow the edge of a ring sector */
function coil(c,R,n,col,w){const r2=R*.9,r1=R*.5;for(let j=0;j<n;j++){const d=j*(R*.0135)+R*.006,a=r=>SP/2-d/r-.002;if(a(r1+d)<.004)break;c.beginPath();c.arc(0,0,r2-d,-a(r2-d),a(r2-d));c.arc(0,0,r1+d,a(r1+d),-a(r1+d),true);c.closePath();c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.stroke()}}
function bake(){const R=Math.max(home().R,opened().R),s=Math.ceil(R*2.3*D);stator=document.createElement('canvas');stator.width=stator.height=s;stator.R=R;const c=stator.getContext('2d');c.translate(s/2,s/2);c.scale(D,D);
 /* board edge with mounting ears */
 c.fillStyle='#0d1160';c.beginPath();c.arc(0,0,R*1.0,0,TAU);c.fill();
 for(let i=0;i<9;i++){const a=i*TAU/9;c.beginPath();c.arc(Math.cos(a)*R*1.03,Math.sin(a)*R*1.03,R*.052,0,TAU);c.fillStyle='#0d1160';c.fill()}
 for(let i=0;i<9;i++){const a=i*TAU/9,x=Math.cos(a)*R*1.035,y=Math.sin(a)*R*1.035;c.beginPath();c.arc(x,y,R*.031,0,TAU);c.fillStyle=CU;c.fill();c.beginPath();c.arc(x,y,R*.018,0,TAU);c.fillStyle='#070a3c';c.fill()}
 for(let i=0;i<N;i++){c.save();c.rotate(i*SP);coil(c,R,11,'#c79d3c',R*.0088);c.restore()}
 /* vias between the coils and the inner ring */
 for(let i=0;i<N*3;i++){const a=i*TAU/N/3,x=Math.cos(a)*R*.475,y=Math.sin(a)*R*.475;c.beginPath();c.arc(x,y,R*.0085,0,TAU);c.fillStyle=CU;c.fill();c.beginPath();c.arc(x,y,R*.004,0,TAU);c.fillStyle='#070a3c';c.fill()}
 c.beginPath();c.arc(0,0,R*.452,0,TAU);c.fillStyle='#141a7c';c.fill();c.strokeStyle=SILK;c.lineWidth=1.5;c.stroke()}
const home=()=>mobile?{x:W/2,y:H*.47,R:Math.min(W*.43,H*.25)}:W<1180?{x:W*.52,y:H/2,R:Math.min(H*.4,W*.215)}:{x:W*.53,y:H/2,R:Math.min(H*.4,W*.24)};
const opened=()=>mobile?{x:W/2,y:20,R:Math.min(W*.42,165)}:{x:W<1180?-90:-70,y:H/2,R:Math.min(H*.46,W<1180?330:400)};
function size(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);mobile=W<=860;cv.width=W*D;cv.height=H*D;bake();aim();if(first){Object.assign(cam,goal);first=false}}
function aim(){const o=open?opened():home();goal.x=o.x;goal.y=o.y;goal.R=o.R;const point=mobile?Math.PI/2:0;let a=-Math.PI/2;if(open&&sel>=0)a=point-sel*SP;else if(open)a=goal.a;while(a-cam.a>Math.PI)a-=TAU;while(a-cam.a<-Math.PI)a+=TAU;goal.a=a}
/* text on a circle, turned over on the lower half so that it can be read */
function arcText(t,r,mid,px,col){g.font=`700 ${px}px Jura`;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';const m=((mid%TAU)+TAU)%TAU,low=m>.15&&m<Math.PI-.15,ws=[...t].map(c=>g.measureText(c).width+px*.07),tot=ws.reduce((a,b)=>a+b,0);let a=mid+(low?1:-1)*tot/2/r;[...t].forEach((c,i)=>{const s=ws[i]/r;a+=(low?-1:1)*s/2;g.save();g.rotate(a);g.translate(r,0);g.rotate(low?-Math.PI/2:Math.PI/2);g.fillText(c,0,0);g.restore();a+=(low?-1:1)*s/2})}
/* tracks under the solder mask, from the motor to the pads */
function tracks(){if(mobile||open&&W<1180)return;const ps=[...document.querySelectorAll('#pads a')],n=ps.length,hot=document.querySelector('#pads a:hover,#pads a:focus-visible,#pads a.on');
 ps.forEach((p,i)=>{const b=p.getBoundingClientRect(),y=b.top+b.height/2,x=b.left+6,a=(i-(n-1)/2)*.155,sx=cam.x+Math.cos(a)*cam.R*.97,sy=cam.y+Math.sin(a)*cam.R*.97,dy=y-sy,ex=x-26-Math.abs(i-(n-1)/2)*0,bx=ex-Math.abs(dy)-(3-Math.abs(i-(n-1)/2))*13,pts=[[sx,sy],[Math.max(sx,bx),sy],[Math.max(sx,bx)+Math.abs(dy),y],[x,y]];
  if(open)return;g.beginPath();pts.forEach((q,j)=>j?g.lineTo(...q):g.moveTo(...q));g.lineJoin='round';g.strokeStyle=p===hot?CU:'#2f39b8';g.lineWidth=9;g.stroke();
  if(!L.calm){g.save();g.setLineDash([2,46]);g.lineDashOffset=-(performance.now()/22+i*17);g.lineCap='round';g.strokeStyle=p===hot?'#fff':'#8f98ff';g.lineWidth=5;g.stroke();g.restore()}})}
const emf=i=>Math.cos(PP*th+i*PP*SP);
function draw(){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);tracks();
 const R=cam.R;g.save();g.translate(cam.x,cam.y);g.rotate(cam.a);
 const s=stator.width/D*R/stator.R;g.drawImage(stator,-s/2,-s/2,s,s);
 const glow=Math.min(1,Math.abs(om)/2.2);
 for(let i=0;i<N;i++){const on=i===hover||i===sel,v=Math.abs(emf(i))*(.1+glow*.75);if(!on&&v<.03)continue;g.save();g.rotate(i*SP);g.globalAlpha=on?1:v;coil(g,R,11,on?'#fff3c9':'#ffe08a',R*.0092);g.restore()}
 /* rotor: 28 magnets, seen through */
 g.save();g.rotate(th);for(let m=0;m<PP*2;m++){const a=m*Math.PI/PP,h=Math.PI/PP/2*.8;g.beginPath();g.arc(0,0,R*.845,a-h,a+h);g.arc(0,0,R*.56,a+h,a-h,true);g.closePath();g.fillStyle=m%2?'rgba(237,28,36,.30)':'rgba(120,150,255,.26)';g.fill();g.strokeStyle=m%2?'rgba(255,120,120,.75)':'rgba(180,200,255,.7)';g.lineWidth=1.3;g.stroke()}
 g.beginPath();g.arc(0,0,R*.93,0,TAU);g.strokeStyle='rgba(243,244,238,.5)';g.lineWidth=1.2;g.setLineDash([R*.05,R*.03]);g.stroke();g.restore();
 /* names of the areas around the board */
 if(!(open&&mobile)){let i=0;const px=Math.max(11,Math.min(17,R*.043));L.areas.forEach(a=>{const n=L.topicsOf(a.key).length,mid=(i+(n-1)/2)*SP,r=R*1.135;if(!open){g.beginPath();g.arc(0,0,R*1.083,(i-.42)*SP,(i+n-.58)*SP);g.strokeStyle=SILK;g.lineWidth=2;g.stroke();g.save();g.rotate(-cam.a);arcText(a.name.replace('Design of ',''),r,mid+cam.a,px,SILK);g.restore()}i+=n})}
 g.restore();
 /* open: the topic names stand next to the coils */
 if(open&&!mobile){g.textBaseline='middle';g.textAlign='left';L.topics.forEach((t,i)=>{let a=(cam.a+i*SP)%TAU;if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;if(Math.abs(a)>1.32)return;const on=i===sel,hv=i===hover,x=cam.x+Math.cos(a)*R*1.09,y=cam.y+Math.sin(a)*R*1.09,ws=t.name.split(' ');g.font=`${on?700:600} ${W<1180?14:16}px Jura`;g.fillStyle=on||hv?CU:SILK;g.globalAlpha=Math.min(1,(1.34-Math.abs(a))*4);let l=[''];ws.forEach(w=>{if((l.at(-1)+' '+w).length>17&&l.at(-1))l.push(w);else l[l.length-1]=(l.at(-1)+' '+w).trim()});l.forEach((q,j)=>g.fillText(q,x,y+(j-(l.length-1)/2)*18));g.globalAlpha=1})}
 if(!open&&!mobile)scope()}
function scope(){const x=52,y=H-150,w=Math.min(290,cam.x-cam.R*1.2-70),h=84,c=['#ffd66b','#7fd0ff','#ff8f8f'];if(w<140||H<620)return;g.save();g.strokeStyle='#2f39b8';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y+h/2);g.lineTo(x+w,y+h/2);g.stroke();for(let k=0;k<3;k++){g.beginPath();trace.forEach((q,i)=>{const X=x+w-(trace.length-1-i)*w/220,Y=y+h/2-q[k]*h/2;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.strokeStyle=c[k];g.lineWidth=2;g.stroke()}
 g.font='500 15px "Hanken Grotesk"';g.fillStyle='#c3c8f0';g.textAlign='left';g.fillText(`Voltage of the three phases at ${Math.abs(om*60/TAU).toFixed(0)} rpm`,x,y+h+28);g.restore()}
let last=performance.now();
function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;const k=L.calm?1:1-Math.pow(.0012,dt);for(const q of['x','y','R','a'])cam[q]=lerp(cam[q],goal[q],k);
 if(!drag){const base=L.calm?0:.12;om+=(base*Math.sign(om||1)-om)*dt*.55;th+=om*dt}
 const A=Math.max(-1,Math.min(1,om/3));trace.push([0,1,2].map(i=>emf(i)*Math.abs(A)));if(trace.length>221)trace.shift();
 draw();if(!open){hub.style.left=cam.x+'px';hub.style.top=cam.y+'px';hub.style.width=cam.R*.76+'px'}requestAnimationFrame(tick)}
function say(i){const t=L.topics[i];hub.innerHTML=t?`<b>${e(t.name)}</b><span>${e(t.lead)}</span>`:`<b>PowerLab</b><span>21 coils, 21 topics</span>`}
/* pointer: drag turns the rotor, a click opens a coil */
const polar=v=>{const x=v.clientX-cam.x,y=v.clientY-cam.y;return[Math.hypot(x,y)/cam.R,Math.atan2(y,x)]};
const pick=v=>{const[r,a]=polar(v);if(r<.47||r>(open?1.0:.96)){if(open&&!mobile&&r<1.55&&r>1){const i=Math.round((a-cam.a)/SP);return((i%N)+N)%N}return-1}return((Math.round((a-cam.a)/SP)%N)+N)%N};
cv.onpointerdown=v=>{const[r,a]=polar(v);if(r<1.6){drag={a,t:performance.now(),m:0,v:0};cv.setPointerCapture(v.pointerId);cv.classList.add('grab')}};
cv.onpointermove=v=>{if(drag){const[,a]=polar(v);let d=a-drag.a;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const n=performance.now(),dt=Math.max(8,n-drag.t)/1000;th+=d;drag.v=lerp(drag.v,d/dt,.4);drag.m+=Math.abs(d);drag.a=a;drag.t=n;om=drag.v}const i=pick(v);if(i!==hover&&!(drag&&drag.m>.04)){hover=i;say(i)}cv.classList.toggle('over',i>=0&&!drag)};
cv.onpointerup=v=>{const d=drag;drag=null;cv.classList.remove('grab');if(!d)return;if(d.m<.04){const i=pick(v);if(i>=0)location.hash='t/'+L.topics[i].key}else om=Math.max(-22,Math.min(22,d.v))};
cv.onpointercancel=()=>{drag=null};cv.onpointerleave=()=>{hover=-1;say(-1)};
$('#coils').addEventListener('focusin',v=>{const k=v.target.hash.slice(3),i=L.topics.findIndex(t=>t.key===k);hover=i;say(i)});
/* addresses: #t/topic, #a/area, #page */
function go(){const h=decodeURIComponent(location.hash.slice(1)),[a,b]=h.split('/');let html='';sel=-1;
 if(a==='t'&&L.topic(b)){sel=L.topics.findIndex(t=>t.key===b);html=topicPage(b)}else if(a==='a'&&L.area(b)){sel=L.topics.findIndex(t=>t.area===b);html=areaPage(b)}else if(PAGES[a])html=PAGES[a][1]();
 open=!!html;document.body.classList.toggle('open',open);panel.hidden=!open;document.querySelectorAll('#pads a').forEach(x=>x.classList.toggle('on',x.dataset.p===a));
 if(open){panel.innerHTML='<button class="back">Back to the motor</button>'+html;panel.scrollTop=0;panel.style.animation='none';panel.offsetWidth;panel.style.animation='';panel.querySelector('.back').onclick=()=>location.hash='';if(!L.calm)om=5;if(a==='publications'){const f=()=>{const r=L.findPubs($('#q').value);$('#cnt').textContent=r.length?`${r.length} papers`:'No paper matches. Try a surname or a shorter word.';$('#pl').innerHTML=r.map(row).join('')};$('#q').oninput=f;f()}if(!first)panel.focus({preventScroll:true})}
 aim()}
panel.addEventListener('click',v=>{const b=v.target.closest('[data-all]');if(b){b.closest('p').previousElementSibling.innerHTML=L.papersOf(b.dataset.all).map(row).join('');b.closest('p').remove()}});
addEventListener('keydown',v=>{if(v.key==='Escape'&&open)location.hash=''});
addEventListener('hashchange',go);addEventListener('resize',size);say(-1);W=innerWidth;H=innerHeight;mobile=W<=860;cam.a=-Math.PI/2;go();size();cam.a=goal.a;if(!L.calm)om=1.6;requestAnimationFrame(tick);
