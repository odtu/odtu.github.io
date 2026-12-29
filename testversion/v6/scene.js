/* The landscape. draw(hour, seconds) paints everything; the hour moves the camera, the light, the windows and the sun. */
const TAU=Math.PI*2,cv=document.getElementById('scene'),c=cv.getContext('2d');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,k)=>{const x=typeof a==='string'?hex(a):a,y=typeof b==='string'?hex(b):b;return x.map((v,i)=>v+(y[i]-v)*k)};
const css=a=>`rgb(${a.map(Math.round)})`;
const rnd=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
/* a value between the rows [hour, value] of a table */
const along=(T,t)=>{let i=0;while(i<T.length-2&&T[i+1][0]<t)i++;const[a,x]=T[i],[b,y]=T[i+1];return x+(y-x)*(t-a)/(b-a)};
/* hour, top of the sky, foot of the sky, darkness of the land */
const SKY=[[0,'#0b1030','#1f2c60',1],[4.5,'#121740','#3b3a78',.95],[6.4,'#33418c','#f59d7c',.62],[7.6,'#5a9bd8','#ffdcae',.2],[10,'#49a3e4','#cdeaf6',0],[13,'#3b98e0','#c4eafb',0],[16.5,'#4f9bd6','#ffe7b5',.06],[18.4,'#43408f','#ff8f5e',.45],[19.6,'#231f5e','#a34e7c',.8],[21.5,'#0f1440','#33366f',.97],[24,'#0b1030','#1f2c60',1]];
const at=t=>{let i=0;while(i<SKY.length-2&&SKY[i+1][0]<t)i++;const a=SKY[i],b=SKY[i+1],k=(t-a[0])/(b[0]-a[0]);return{top:mix(a[1],b[1],k),low:mix(a[2],b[2],k),dark:a[3]+(b[3]-a[3])*k}};
const STOPS=[3,7,10,13,17,20,22.5],GAP=1060;
const camX=t=>along([[0,-.45],...STOPS.map((h,i)=>[h,i]),[24,6.4]],t)*GAP;
/* share of windows that are lit at an hour */
const lit=t=>along([[0,.3],[3,.06],[6,.16],[7,.42],[8.5,.12],[16.5,.08],[19,.7],[20.5,.86],[22.5,.62],[24,.3]],t);
let W,H,S,X0,G,dark,low,now,hr,camNow=0;
/* a daylight colour, as it looks at this hour */
const col=(d,k=1)=>css(mix(mix(d,'#0d1540',dark*.82*k),low,.1+.12*(1-Math.abs(dark-.5)*2)));
const path=p=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]))};
const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const P=(p,f)=>{path(p);c.closePath();c.fillStyle=f;c.fill()};
const Ln=(p,w,s)=>{path(p);c.lineWidth=w;c.strokeStyle=s;c.stroke()};
const O=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()};
const RR=(x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const win=(x,y,w,h,s)=>R(x,y,w,h,rnd(s)<lit(hr)?css(mix('#ffd27a','#fff1c9',rnd(s+9)*.6)):col('#5f7f9e'));
function block(x,w,h,d,s,cw=15,ch=20){R(x,-h,w,h,col(d));R(x+w-10,-h,10,h,'rgba(10,16,60,.12)');
 const nx=Math.floor((w-14)/(cw+11)),ny=Math.floor((h-24)/(ch+15)),ox=(w-nx*(cw+11)+11)/2;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)win(x+ox+i*(cw+11),-h+18+j*(ch+15),cw,ch,s*97+i*13.3+j*7.7)}
const pine=(x,h,s=1)=>{R(x-3,-h*.2,6,h*.2,col('#6b4a3a'));for(let i=0;i<3;i++){const y=-h*.16-i*h*.24,w=h*(.27-i*.06);P([[x-w,y],[x+w,y],[x,y-h*.4]],col(s?'#2f7a58':'#3b8a5f'))}};
const tree=(x,h)=>{R(x-3,-h*.4,6,h*.4,col('#6b4a3a'));O(x,-h*.62,h*.34,col('#58a05f'));O(x-h*.2,-h*.48,h*.22,col('#4c9458'));O(x+h*.2,-h*.5,h*.23,col('#66ad68'))};
/* the grid runs through the whole day */
function pylon(x,h){const k=col('#5b6480'),w=h*.13;Ln([[x-w,0],[x-3,-h]],3.4,k);Ln([[x+w,0],[x+3,-h]],3.4,k);
 for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6,A=w-(w-3)*a,B=w-(w-3)*b;Ln([[x-A,-h*a],[x+B,-h*b]],1.7,k);Ln([[x+A,-h*a],[x-B,-h*b]],1.7,k)}
 for(const y of[.72,.88])Ln([[x-h*.17,-h*y],[x+h*.17,-h*y]],3.6,k)}
const WIRE=560,PH=270;
function grid(){const a=Math.floor((X0-300)/WIRE),b=Math.ceil((X0+W/S+300)/WIRE);
 for(let i=a;i<b;i++){const x=i*WIRE+230;
  for(const[o,h]of[[-.17,.72],[.17,.72],[-.17,.88],[.17,.88]]){const y=u=>-PH*h+7+Math.sin(u*Math.PI)*36,p=[];for(let j=0;j<=16;j++)p.push([x+PH*o+WIRE*j/16,y(j/16)]);Ln(p,1.5,col('#4a5270'));const u=((now*.16+i*.37+h+o)%1+1)%1;O(x+PH*o+WIRE*u,y(u),3.1,'#ffd27a')}
  pylon(x,PH)}}
function turbine(x,h,r,s){P([[x-7,0],[x+7,0],[x+3,-h],[x-3,-h]],col('#f7f8fb'));c.save();c.translate(x,-h);c.rotate(now*.75*s+x);for(let i=0;i<3;i++){c.rotate(TAU/3);P([[-2,0],[r*.07,-r*.2],[1.5,-r],[-1.5,-r]],col('#ffffff',.9))}c.restore();O(x,-h,7,col('#e6e9f2'))}
/* one scene per stop of the day */
const SC=[
/* 03:00 the substation */
x=>{const k=col('#7b86a6'),b=col('#c9cfdf');R(x-330,-14,650,14,col('#9aa3b5'));Ln([[x-300,0],[x-300,-250],[x+290,-250],[x+290,0]],9,k);Ln([[x-5,-250],[x-5,0]],9,k);
 for(const X of[x-220,x-110,x+90,x+200]){for(let i=0;i<7;i++){c.beginPath();c.ellipse(X,-238+i*13,17-(i%2)*4,5.5,0,0,TAU);c.fillStyle=col(i%2?'#a9553c':'#c56d4b');c.fill()}Ln([[X,-148],[X,-120]],4,k);O(X,-146,6,b);
  if(dark>.6&&Math.sin(now*5+X*3)>.7){const p=[[X,-146]];for(let j=1;j<6;j++)p.push([X+(Math.random()-.5)*24,-146+j*6]);Ln(p,2.6,'#bfe3ff')}}
 for(const X of[x-190,x+130]){R(X-62,-96,124,82,col('#8d9ab8'));for(let i=0;i<8;i++)R(X-56+i*15,-88,7,66,col('#73809f'));for(const o of[-36,0,36])for(let i=0;i<4;i++)R(X+o-8+(i%2)*2,-122+i*7,16-(i%2)*4,5,col('#c56d4b'))}},
/* 07:00 the city wakes: trains, lifts and pumps */
x=>{[[-400,110,250,'#f3dfc6'],[-280,90,330,'#e9a98a'],[-170,130,220,'#cdd9ec'],[-20,96,380,'#f6ead7'],[90,120,270,'#d9b6d2'],[230,100,340,'#f0c59a'],[345,110,210,'#c8dfe3']].forEach((b,i)=>block(x+b[0],b[1],b[2],b[3],i+3));
 for(let i=-460;i<560;i+=130)P([[x+i-12,0],[x+i+12,0],[x+i+20,-62],[x+i-20,-62]],col('#9aa0ad'));R(x-520,-76,1080,16,col('#b7bcc7'));
 const q=((now*95)%1700)-1100;c.save();c.beginPath();c.rect(x-520,-150,1080,90);c.clip();
 for(let i=0;i<4;i++){const X=x+q+i*138;RR(X,-122,133,44,i===3?[4,20,4,4]:4,col('#e23b3b'));for(let j=0;j<4;j++)R(X+10+j*30,-112,22,17,dark>.3?'#ffe5a6':col('#dff0fa'));R(X,-88,133,4,col('#ffffff'))}c.restore()},
/* 10:00 the factory, with its voltage and harmonics on the wall */
x=>{for(const[X,h]of[[x-250,310],[x-190,270]]){P([[X-17,0],[X+17,0],[X+12,-h],[X-12,-h]],col('#c96f52'));R(X-13,-h+14,26,12,col('#fff1e2'));
  for(let i=0;i<6;i++){const u=(now*.11+i/6+h)%1;c.globalAlpha=(1-u)*.55*(1-dark*.6);O(X+u*120,-h-10-u*110,12+u*34,'#fff')}c.globalAlpha=1}
 for(let i=0;i<5;i++){const X=x-130+i*96;P([[X,-120],[X,-196],[X+96,-120]],col('#dfe5ee'));P([[X+7,-128],[X+7,-180],[X+72,-128]],hr>17||hr<7?'#ffd27a':col('#8fc0dd'))}
 R(x-130,-122,480,122,col('#e8b58f'));R(x-320,-90,190,90,col('#d79a78'));for(let i=0;i<7;i++)win(x-106+i*64,-104,42,28,i+700);
 const p=[];for(let i=0;i<=150;i++){const a=i/150*TAU*3+now*2;p.push([x-104+i*2.8,-38-17*(Math.sin(a)+.24*Math.sin(5*a)+.15*Math.sin(7*a))])}Ln(p,5,col('#fff7ec',.5))},
/* 13:00 sun and wind */
x=>{turbine(x-330,330,150,1);turbine(x+60,400,180,.85);turbine(x+390,300,135,1.15);
 for(let r=0;r<3;r++)for(let i=0;i<7;i++){c.save();c.translate(x-400+i*128+r*22,-34+r*26);const s=.8+r*.16;c.scale(s,s);Ln([[44,0],[44,30]],5,col('#8a90a3'));P([[0,0],[100,0],[122,-46],[22,-46]],col('#24479e'));for(let j=1;j<4;j++)Ln([[j*25,0],[22+j*25,-46]],1.6,col('#a9c6f0'));Ln([[11,-23],[111,-23]],1.6,col('#a9c6f0'));Ln([[0,0],[100,0],[122,-46],[22,-46],[0,0]],2.4,col('#eef4ff'));c.restore()}},
/* 17:00 the cars come home */
x=>{[[-390,'#f3e2c8','#b5523f'],[-120,'#dfe8ee','#46557f'],[170,'#f0c9a8','#8c4a5e']].forEach(([o,w,r],i)=>{const X=x+o;R(X,-128,190,128,col(w));P([[X-18,-126],[X+95,-218],[X+208,-126]],col(r));
  if(i<2)P([[X+117,-191],[X+172,-146],[X+160,-131],[X+105,-176]],col('#2a4fae'));win(X+22,-98,40,40,i+50);win(X+80,-98,40,40,i+60);R(X+138,-78,34,78,col('#7c5a4a'))});
 for(const[X,f]of[[x+20,'#2f8f86'],[x-280,'#e2553f'],[x+330,'#f2b134']]){RR(X+118,-58,15,58,3,col('#f7f8fb'));O(X+125,-47,4,'#7dffb0');Ln([[X+118,-34],[X+108,-8],[X+97,-26]],3.4,col('#2b2f45'));
  RR(X-20,-36,120,24,9,col(f));P([[X,-35],[X+18,-60],[X+62,-60],[X+82,-35]],col(f));P([[X+8,-37],[X+21,-55],[X+38,-55],[X+38,-37]],col('#d5ecf7'));P([[X+43,-37],[X+43,-55],[X+60,-55],[X+73,-37]],col('#d5ecf7'));for(const o of[8,72]){O(X+o,-11,12,col('#23263a'));O(X+o,-11,5,col('#c9cede'))}}},
/* 20:00 everything at once */
x=>[[-470,120,300,'#cdbfe0'],[-340,100,420,'#f0cba8'],[-225,140,340,'#bcd3e6'],[-70,110,480,'#f3e3cd'],[55,130,360,'#e4a78f'],[200,104,440,'#cfe0dc'],[318,130,300,'#e9c1c9'],[460,96,360,'#d8d2ea']].forEach((b,i)=>block(x+b[0],b[1],b[2],b[3],i+31,14,17)),
/* 22:30 the lab */
x=>{const k='#c9c3ba',l=col('#aca69d');for(let i=0;i<5;i++)P([[x-330+i*96,-186],[x-256+i*96,-186],[x-238+i*96,-214],[x-312+i*96,-214]],col('#24479e'));R(x-360,-168,700,168,col(k));R(x-380,-186,740,20,l);R(x-360,-92,700,12,l);
 for(let i=0;i<14;i++){win(x-338+i*49,-154,34,50,i+900);win(x-338+i*49,-72,34,44,i+930);R(x-354+i*49,-168,7,168,col('#b8b2a8'))}
 R(x+110,-120,132,120,col('#8f2f2c'));R(x+146,-66,60,66,'#ffd27a');c.fillStyle='#fff';c.font='800 24px Alegreya';c.textAlign='center';c.fillText('PowerLab',x+176,-84);pine(x-420,190);pine(x-470,140,0);pine(x+400,210);pine(x+452,150,0);pine(x+500,180)}];
function hills(par,base,amp,f,seed){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+12;x+=12){const w=(x/S+camNow*par)/1000;c.lineTo(x,G-(base+amp*(Math.sin(w*3.1+seed)+.5*Math.sin(w*7.3+seed*2)))*S)}c.lineTo(W,H);c.fillStyle=f;c.fill()}
function draw(h,sec,off=0){hr=h;now=sec;const D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
 const small=W<=860,A=at(h);dark=A.dark;low=A.low;S=(small?.62:1)*Math.min(1.15,H/900);G=H*(small?.83:.82)-off;camNow=camX(h);X0=camNow-W/S*(small?.5:.64);c.setTransform(D,0,0,D,0,0);
 const s=c.createLinearGradient(0,0,0,G);s.addColorStop(0,css(A.top));s.addColorStop(.45,css(mix(A.top,A.low,.32)));s.addColorStop(1,css(A.low));c.fillStyle=s;c.fillRect(0,0,W,H);
 if(dark>.4){for(let i=0;i<150;i++){c.globalAlpha=Math.min(1,(dark-.4)*1.8)*(.35+.65*rnd(i+.5))*(.75+.25*Math.sin(sec*1.5+i));O(rnd(i)*W,rnd(i+300)*G*.8,rnd(i+600)*1.5+.5,'#fff')}c.globalAlpha=1}
 /* sun and moon */
 const arc=u=>[W*(small?.12:.42)+u*W*(small?.8:.55),G-Math.sin(u*Math.PI)*(small?.42:.68)*G+30],u=(h-6.3)/12.3,n=((h-18.6+24)%24)/11.8;
 if(u>-.05&&u<1.05){const[x,y]=arc(u),r=46*S+14,g=c.createRadialGradient(x,y,r*.6,x,y,r*5);g.addColorStop(0,'rgba(255,240,190,.75)');g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.fillRect(0,0,W,G+60);O(x,y,r,css(mix('#fff6d0','#ff9a55',Math.pow(Math.abs(u-.5)*2,3))))}
 if(n<1.04){const[x,y]=arc(n),r=34*S+10;O(x,y,r,'#f4efd9');O(x-r*.28,y-r*.2,r*.2,'#ded7bd');O(x+r*.3,y+r*.25,r*.27,'#ded7bd');O(x+r*.2,y-r*.45,r*.12,'#ded7bd')}
 /* clouds */
 for(let i=0;i<7;i++){const x=((rnd(i+40)*2200+sec*7-camNow*.12)%2200+2200)%2200-300,y=G*(small?.5+rnd(i+50)*.14:.12+rnd(i+50)*.34),k=S*(.6+rnd(i+60)*.7);c.globalAlpha=.55*(1-dark*.82)*(small?.4:Math.max(0,Math.min(1,(x/W-.36)*7)));c.fillStyle='#fff';c.beginPath();c.roundRect(x,y,190*k,30*k,15*k);c.fill();c.beginPath();c.roundRect(x+40*k,y-22*k,96*k,44*k,22*k);c.fill()}c.globalAlpha=1;
 hills(.18,92,38,css(mix(mix('#8db7cb','#1c2656',dark*.9),low,.34)),1.3);hills(.42,46,28,css(mix(mix('#79ad92','#162049',dark*.92),low,.18)),4.1);
 R(0,G-1,W,H-G+1,css(mix(mix('#5d9a63','#0e1638',dark*.93),low,.06)));
 c.save();c.translate(-X0*S,G);c.scale(S,S);c.lineCap='round';c.lineJoin='round';grid();
 for(let i=-10;i<76;i++){const x=i*110+rnd(i)*70;if(x>X0-80&&x<X0+W/S+80&&Math.abs(((x+GAP/2)%GAP+GAP)%GAP-GAP/2)>470)(rnd(i+5)>.5?pine:tree)(x,70+rnd(i+8)*60)}
 SC.forEach((f,i)=>{const x=i*GAP;if(x+640>X0&&x-640<X0+W/S)f(x)});c.restore();
 /* the slope in front */
 R(0,G+30*S,W,H,css(mix(mix('#4b8656','#0a1130',dark*.94),low,.04)));return A}
