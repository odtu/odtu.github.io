// The eight letters at the top of the home page: each one is a small experiment. They are not links.
// Order, names and colours are in _data/letters.yml. The faces and the papers of each year come from the page (_layouts/home.html).
(function () {
/* Each letter draws in a box of about 100 x 140 units around 0,0.
   m: the mouse in the same units, on: 0 to 1 while the mouse is over the letter, t: seconds, dt: since the last picture, w: half the width of the tile. */
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches,tile=k=>document.querySelector(`[data-l="${k}"]`).dataset;
const YEARS=tile('publications').years.split('|').map(y=>y.split(':').map(Number)),WORD=tile('publications').word;
/* a portrait is fetched shortly before it is needed */
const FACES=tile('team').faces.split('|'),got={},face=i=>{i%=FACES.length;if(!got[i]){got[i]=new Image;got[i].src=FACES[i]}return got[i]};
const INK='#17152b',TAU=Math.PI*2;
const line=(g,p,w,c)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.lineWidth=w;g.strokeStyle=c;g.stroke()};
const DRAW={
'power-electronics':{draw(g,t,m,on){ /* pulse width modulation: a sine made of on and off */
 g.save();g.beginPath();g.moveTo(-46,-70);g.lineTo(2,-70);g.arc(2,-26,44,-TAU/4,TAU/4);g.lineTo(-12,18);g.lineTo(-12,70);g.lineTo(-46,70);g.closePath();g.moveTo(-12,-41);g.lineTo(0,-41);g.arc(0,-26,15,-TAU/4,TAU/4);g.lineTo(-12,-11);g.closePath();g.clip('evenodd');
 g.fillStyle=INK;g.fillRect(-60,-80,120,160);const T=on?5+Math.max(0,Math.min(1,(m.x+50)/100))*11:7.5;g.fillStyle='#fff';for(let y=-70;y<72;y+=T){const d=.5+.44*Math.sin(y*.052-t*1.6);g.fillRect(-60,y,120,T*d)}g.restore()}},
'electrical-machines':{s:{a:0,v:0},draw(g,t,m,on,dt){ /* a motor: the rotor follows the mouse */
 const S=this.s,goal=on>.3?Math.atan2(m.y,m.x):null;if(goal===null)S.v+=(1.1-S.v)*dt*2;else{let d=(goal-S.a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;S.v+=(d*26-S.v*4.5)*dt}S.a+=S.v*dt;
 g.beginPath();g.arc(0,0,70,0,TAU);g.fillStyle='#ffc928';g.fill();g.beginPath();g.arc(0,0,40,0,TAU);g.fillStyle='#2743e3';g.fill();
 for(let i=0;i<12;i++){g.save();g.rotate(i*TAU/12);const e=Math.cos(2*(S.a-i*TAU/12));g.beginPath();g.roundRect(43,-7,17,14,3);g.fillStyle=INK;g.fill();g.fillStyle=`rgba(255,84,54,${(e+1)/2})`;g.fill();g.restore()}
 g.save();g.rotate(S.a);for(let i=0;i<4;i++){g.beginPath();g.arc(0,0,36,(i-.44)*TAU/4,(i+.44)*TAU/4);g.arc(0,0,20,(i+.44)*TAU/4,(i-.44)*TAU/4,true);g.closePath();g.fillStyle=i%2?'#fff':'#ff5436';g.fill()}g.beginPath();g.arc(0,0,9,0,TAU);g.fillStyle='#fff';g.fill();g.restore()}},
'power-quality':{draw(g,t,m,on){ /* two periods of the grid voltage are a W; harmonics make it sharp */
 const k=on?Math.max(0,Math.min(1,(m.y+70)/140)):.5+.5*Math.sin(t*.8),tri=u=>{const f=((u%1)+1)%1;return 1-4*Math.min(f,1-f)},f=(u,h)=>(1-k)*Math.cos(u*TAU)+k*tri(u)+h*Math.sin(u*TAU*11+t*9)*.07;
 g.lineJoin='round';g.lineCap='round';for(const[p,c]of[[1/3,'#ff9ec4'],[-1/3,'#ff5436']]){const q=[];for(let i=0;i<=120;i++){const u=i/60;q.push([-66+i*1.1,-52*f(u+p,k)])}line(g,q,5,c)}
 const q=[];for(let i=0;i<=160;i++){const u=i/80;q.push([-66+i*.825,-56*f(u,k*on)])}line(g,q,25,INK)}},
'high-voltage':{s:{b:[],n:0},draw(g,t,m,on){ /* discharges jump where the insulation is thin */
 const S=this.s;g.fillStyle='#ff9ec4';g.fillRect(-46,-70,30,140);g.fillRect(-46,-70,90,28);g.fillRect(-46,-14,76,28);g.fillRect(-46,42,90,28);
 if(t>S.n){S.n=t+(on?.05:.16)+Math.random()*(on?.05:.35);const up=on?m.y<0:Math.random()<.5,x0=on?Math.max(-10,Math.min(26,m.x)):-8+Math.random()*34,y0=up?-42:14,b=[[x0,y0]];for(let i=1;i<8;i++)b.push([Math.max(-13,x0+(Math.random()-.5)*15),y0+i*3.5]);b.push([x0+(Math.random()-.5)*8,y0+28]);S.b.push({p:b,t})}
 S.b=S.b.filter(b=>t-b.t<.3);g.lineJoin='round';S.b.forEach(b=>{const a=1-(t-b.t)/.3;g.globalAlpha=a;line(g,b.p,5.5,'#7cc6ff');line(g,b.p,2,'#fff');g.globalAlpha=1;for(const e of[b.p[0],b.p.at(-1)]){g.beginPath();g.arc(e[0],e[1],3.4*a,0,TAU);g.fillStyle='#fff';g.fill()}})}},
'renewable-energy':{s:{a:0,v:1},draw(g,t,m,on,dt){ /* the bowl is a wind turbine, the leg is a solar panel */
 const S=this.s;S.v+=((on?1.5+(m.x+50)/14:1.2)-S.v)*dt*1.5;S.a+=S.v*dt;g.fillStyle='#fff';g.fillRect(-46,-70,28,140);g.beginPath();g.arc(2,-24,46,0,TAU);g.arc(2,-24,31,0,TAU,true);g.fill();g.fillRect(-46,-70,50,15);
 g.save();g.translate(2,-24);g.rotate(S.a);g.fillStyle=INK;for(let i=0;i<3;i++){g.rotate(TAU/3);g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(8,-9,1.5,-30);g.lineTo(-1.5,-30);g.quadraticCurveTo(-4,-10,-1,0);g.fill()}g.beginPath();g.arc(0,0,5,0,TAU);g.fill();g.restore();
 const a=[2,24],b=[33,24],d=[21,46],P=(u,v)=>[a[0]+(b[0]-a[0])*u+d[0]*v,a[1]+d[1]*v];g.beginPath();[P(0,0),P(1,0),P(1,1),P(0,1)].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle='#2743e3';g.fill();for(let i=0;i<=2;i++)line(g,[P(i/2,0),P(i/2,1)],2.4,'#fff');for(let i=0;i<=4;i++)line(g,[P(0,i/4),P(1,i/4)],2.4,'#fff')}},
'team':{s:{c:[0,1,2,3,4,5],p:[0,1,2,3,4,5],at:[-9,-9,-9,-9,-9,-9],n:0,q:6,i:0},draw(g,t){ /* the people */
 const S=this.s,z=35,C=[[0,0],[0,1],[0,2],[0,3],[1,3],[2,3]];if(t>S.n&&!CALM){const i=S.i=(S.i+5)%6;S.p[i]=S.c[i];S.c[i]=S.q%FACES.length;face(S.q+1);S.q++;S.at[i]=t;S.n=t+1.1}
 C.forEach(([x,y],i)=>{const X=-52+x*z,Y=-70+y*z,k=Math.min(1,(t-S.at[i])/.5),e=1-Math.pow(1-k,3);g.save();g.beginPath();g.rect(X,Y,z+.3,z+.3);g.clip();for(const[f,o]of[[S.p[i],-e*z],[S.c[i],(1-e)*z]]){const im=face(f);if(im.complete&&im.naturalWidth)g.drawImage(im,X,Y+o,z+.3,z+.3)}g.restore()})}},
'smart-grids':{draw(g,t,m,on,dt,w){ /* a pylon with its lines */
 const s=on?m.x*.05:Math.sin(t*.9)*1.5;for(const[x,y]of[[-44,-22],[44,-22],[-30,-50],[30,-50]]){const d=Math.sign(x),X=d*w,q=[];for(let i=0;i<=20;i++){const u=i/20;q.push([x+(X-x)*u+Math.sin(u*Math.PI)*s,y+14+Math.sin(u*Math.PI*.55)*20])}line(g,q,2.6,INK);for(let j=0;j<3;j++){const u=((t*.22*(1+on)+j/3+(y<-30?.17:0))%1),v=d<0?1-u:u,P=[x+(X-x)*v+Math.sin(v*Math.PI)*s,y+14+Math.sin(v*Math.PI*.55)*20];g.beginPath();g.arc(...P,4.2,0,TAU);g.fillStyle='#ff5436';g.fill()}line(g,[[x,y],[x,y+14]],5,'#ff5436')}
 g.lineCap='butt';g.lineJoin='miter';line(g,[[-46,-22],[46,-22]],6,INK);line(g,[[-32,-50],[32,-50]],6,INK);
 const L=y=>-7-(y+70)*39/140;line(g,[[-46,71],[-5,-74]],15,INK);line(g,[[46,71],[5,-74]],15,INK);for(const[a,b]of[[-50,-22],[-22,4],[30,68]]){line(g,[[L(a),a],[-L(b),b]],4,INK);line(g,[[-L(a),a],[L(b),b]],4,INK)}line(g,[[L(20),20],[-L(20),20]],16,INK);line(g,[[-9,-68],[9,-68]],9,INK)}},
'publications':{draw(g,t,m,on,dt){ /* one row per year, longer when we published more */
 g.save();g.beginPath();g.moveTo(-46,-70);g.lineTo(4,-70);g.arc(4,-35,35,-TAU/4,TAU/4);g.lineTo(8,0);g.arc(10,35,35,-TAU/4,TAU/4);g.lineTo(-46,70);g.closePath();g.moveTo(-14,-46);g.lineTo(2,-46);g.arc(2,-35,11,-TAU/4,TAU/4);g.lineTo(-14,-24);g.closePath();g.moveTo(-14,23);g.lineTo(6,23);g.arc(6,35,12,-TAU/4,TAU/4);g.lineTo(-14,47);g.closePath();g.clip('evenodd');
 g.fillStyle='#ffc9bd';g.fillRect(-60,-80,120,160);const n=YEARS.length,h=140/n,mx=Math.max(...YEARS.map(y=>y[1])),hit=on>.3?Math.floor((m.y+70)/h):-1;g.fillStyle='#ff5436';YEARS.forEach(([y,c],i)=>{const k=Math.min(1,Math.max(0,t*1.4-i*.07));g.fillStyle=i===hit?INK:'#ff5436';g.fillRect(-46,-70+i*h,92*c/mx*k,h)});g.fillStyle='#f1f1f4';for(let i=1;i<n;i++)g.fillRect(-60,-70+i*h-.8,120,1.6);g.restore();
 if(hit>=0&&hit<n){g.fillStyle=INK;g.font='800 11px "Darker Grotesque"';g.textAlign='left';g.fillText(`${YEARS[hit][0]}: ${YEARS[hit][1]} ${WORD}`,-46,-76)}}}};
/* one clock draws the letters that are on the screen */
const slots=[...document.querySelectorAll('.tile')].map(el=>({el,cv:el.querySelector('canvas'),l:DRAW[el.dataset.l],m:{x:0,y:0},on:0,hot:false,seen:false}));
const box=(w,h)=>{const lab=h<220?26:46;return{x:w/2,y:(h-lab)/2+6,k:Math.min(w*.74/124,(h-lab)*.86/146)}};
slots.forEach(s=>{s.el.addEventListener('pointermove',v=>{const b=s.el.getBoundingClientRect(),f=box(b.width,b.height);s.m={x:(v.clientX-b.left-f.x)/f.k,y:(v.clientY-b.top-f.y)/f.k};s.hot=true});for(const n of['pointerleave','pointercancel'])s.el.addEventListener(n,()=>s.hot=false)});
const watch=new IntersectionObserver(E=>E.forEach(x=>{slots.find(s=>s.el===x.target).seen=x.isIntersecting}));slots.forEach(s=>watch.observe(s.el));
function paint(s,t,dt){const w=s.el.clientWidth,h=s.el.clientHeight;if(!w||!h)return;const D=Math.min(devicePixelRatio||1,2),W=Math.round(w*D),H=Math.round(h*D);if(s.cv.width!==W||s.cv.height!==H){s.cv.width=W;s.cv.height=H}const g=s.cv.getContext('2d'),f=box(w,h);s.on+=((s.hot?1:0)-s.on)*Math.min(1,dt*9);if(!s.hot&&s.on<.02)s.on=0;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);g.translate(f.x,f.y);g.scale(f.k,f.k);s.l.draw(g,t,s.m,s.on,dt,w/2/f.k+5)}
let last=performance.now();
function tick(n){const dt=Math.min(.05,(n-last)/1000);last=n;slots.forEach(s=>s.seen&&paint(s,CALM?3:n/1000,CALM?0:dt));requestAnimationFrame(tick)}
requestAnimationFrame(tick);
}());
