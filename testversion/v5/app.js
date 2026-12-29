const L=LAB,e=L.esc,$=s=>document.querySelector(s),svg=$('#net'),panel=$('#panel');
const col=l=>`--c:${l.c}${l.ink?`;--i:${l.ink}`:''}`,round=k=>`<span class="r" style="${col(LINES[k])}">${LINES[k].n}</span>`,short=n=>n.replace('Design of e','E').replace('Design of ','');
/* ---- the map ---- */
$('#lines').innerHTML=L.areas.map(a=>`<a href="#line/${a.key}" data-l="${a.key}" title="${e(a.name)}">${round(a.key)}<span>${short(e(a.name))}</span></a>`).join('');
const lab=(x,y,s,t)=>t.map((w,i)=>`<text x="${x+s[2]}" y="${y+s[3]+i*19}" text-anchor="${s[4]}">${w}</text>`).join('');
const xy=k=>ST[k]||LOOP[k];
let m=`<path d="${RING.d}" fill="#f6f9fa"/><path class="ln ring" d="${RING.d}" stroke="${RING.c}"/>`;
WALK.forEach(([a,b])=>{const p=`x1="${xy(a)[0]}" y1="${xy(a)[1]}" x2="${xy(b)[0]}" y2="${xy(b)[1]}"`;m+=`<line class="walk" ${p}/>`});
for(const k in LINES)m+=`<path class="ln" id="p-${k}" data-l="${k}" d="${LINES[k].d}" stroke="${LINES[k].c}"/>`;
WALK.forEach(([a,b])=>{m+=`<line class="walk2" x1="${xy(a)[0]}" y1="${xy(a)[1]}" x2="${xy(b)[0]}" y2="${xy(b)[1]}"/>`});
m+=`<g id="trains"></g>`;
/* line numbers at the ends of the lines */
const ENDS={'electrical-machines':[60,100],'power-electronics':[1062,80],'renewable-energy':[1362,410],'power-quality':[1342,730],'smart-grids':[910,178],'high-voltage':[72,610]};
for(const k in ENDS){const[x,y]=ENDS[k],l=LINES[k];m+=`<a class="end" href="#line/${k}" aria-label="${e(L.area(k).name)}"><rect x="${x-18}" y="${y-13}" width="36" height="26" rx="5" fill="${l.c}"/><text x="${x}" y="${y+6}" text-anchor="middle" style="fill:${l.ink||'#fff'}">${l.n}</text></a>`}
for(const k in ST){const s=ST[k];m+=`<a href="#t/${k}" data-s="${k}" aria-label="${e(L.topic(k).name)}"><circle class="hit" cx="${s[0]}" cy="${s[1]}" r="26"/><circle class="dot" cx="${s[0]}" cy="${s[1]}" r="10"/>${lab(s[0],s[1],s,s[5])}</a>`}
for(const k in LOOP){const s=LOOP[k];m+=`<a class="loop" href="#${k}" data-s="${k}"><circle class="hit" cx="${s[0]}" cy="${s[1]}" r="26"/><circle class="dot" cx="${s[0]}" cy="${s[1]}" r="12"/>${lab(s[0],s[1],s,[s[5]])}</a>`}
svg.innerHTML=m;
/* trains: they run to the end of the line, wait and come back */
const T=[];if(!L.calm){for(const k in LINES)T.push({p:$('#p-'+k),c:LINES[k].c,v:52+Math.random()*16});T.push({p:$('.ring'),c:RING.c,v:60,loop:1},{p:$('.ring'),c:RING.c,v:60,loop:1,o:.5})}
T.forEach(t=>{t.len=t.p.getTotalLength();t.s=t.len*(t.o??Math.random());t.dir=1;t.wait=0;t.g=document.createElementNS('http://www.w3.org/2000/svg','g');t.g.innerHTML=[-13,0,13].map(()=>`<rect x="-5.5" y="-3.6" width="11" height="7.2" rx="2" fill="#fff"/>`).join('');$('#trains').append(t.g)});
/* camera */
const FULL={x:0,y:12,w:1420,h:790};let cam={...FULL},goal={...FULL},sel=null;
const fit=()=>{const b=$('#map').getBoundingClientRect(),W=b.width,H=b.height,small=innerWidth<=860;if(sel&&!small){const pw=panel.offsetWidth||Math.min(W*.58,900),z=1.25,w=W/z,h=H/z;return{x:sel[0]-w*((W-pw)/2/W),y:sel[1]-h*.5,w,h}}if(small){const w=640;return{x:sel?sel[0]-w/2:380,y:sel?sel[1]-200:112,w,h:w*H/W}}const a=W/H,w=Math.max(FULL.w,FULL.h*a),h=w/a;return{x:FULL.x+(FULL.w-w)/2,y:FULL.y+(FULL.h-h)/2,w,h}};
let last=performance.now();function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;const k=L.calm?1:1-Math.pow(.004,dt);for(const q in cam)cam[q]+=(goal[q]-cam[q])*k;svg.setAttribute('viewBox',`${cam.x} ${cam.y} ${cam.w} ${cam.h}`);
 T.forEach(r=>{if(r.wait>0){r.wait-=dt;return}r.s+=r.v*dt*r.dir;if(r.loop)r.s%=r.len;else if(r.s>r.len-26||r.s<26){r.s=Math.max(26,Math.min(r.len-26,r.s));r.dir*=-1;r.wait=1.6}[...r.g.children].forEach((c,i)=>{const s=((r.s+(i-1)*13)%r.len+r.len)%r.len,a=r.p.getPointAtLength(s),b=r.p.getPointAtLength(Math.min(r.len,s+1));c.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3})`)})});requestAnimationFrame(tick)}
/* drag to move, wheel to zoom */
let d=null;svg.addEventListener('pointerdown',v=>{d={x:v.clientX,y:v.clientY,m:0,id:v.pointerId}});
addEventListener('pointermove',v=>{if(!d)return;const z=cam.w/svg.clientWidth,dx=v.clientX-d.x,dy=v.clientY-d.y;d.m+=Math.abs(dx)+Math.abs(dy);if(d.m>6)svg.classList.add('grab');d.x=v.clientX;d.y=v.clientY;goal.x=cam.x-=dx*z;goal.y=cam.y-=dy*z});
addEventListener('pointerup',()=>{if(d&&d.m>6)addEventListener('click',v=>{v.preventDefault();v.stopPropagation()},{capture:true,once:true});setTimeout(()=>d=null);d&&svg.classList.remove('grab')});
svg.addEventListener('dragstart',v=>v.preventDefault());
svg.addEventListener('wheel',v=>{v.preventDefault();const f=Math.exp(v.deltaY*.0012),w=Math.max(420,Math.min(2200,goal.w*f)),q=w/goal.w,b=svg.getBoundingClientRect(),px=goal.x+(v.clientX-b.left)/b.width*goal.w,py=goal.y+(v.clientY-b.top)/b.height*goal.h;goal={x:px-(px-goal.x)*q,y:py-(py-goal.y)*q,w,h:goal.h*q}},{passive:false});
/* ---- the pages ---- */
const row=i=>{const p=typeof i==='number'?L.pubs[i]:i;return`<li><a href="${e(p.u)}">${e(p.t)}</a><small>${p.a}. ${p.v?e(p.v)+', ':''}${p.y}</small></li>`};
const prow=p=>`<li class="${p.active?'live':''}">${e(p.name)}<small>${[p.by,L.years(p)].filter(Boolean).map(e).join(', ')}</small></li>`;
const rider=(p,t)=>`<li><img src="${L.src(p)}" alt="" loading="lazy"><b>${e(p.name)}</b><small>${t??e(p.role)}</small>${p.areas.length?`<span class="rs">${p.areas.map(a=>`<a class="r" style="${col(LINES[a])}" href="#line/${a}" aria-label="${e(L.area(a).name)}">${LINES[a].n}</a>`).join('')}</span>`:''}</li>`;
const logos=g=>`<ul class="logos">${g.map(c=>`<li>${c.logo?`<img src="../shared/logos/${c.logo}" alt="">`:''}<b>${e(c.name)}</b>${e(c.text||'')}</li>`).join('')}</ul>`;
const more=k=>{const P=L.peopleOf(k),pr=L.projectsOf(k),pa=L.papersOf(k);return`${P.now.length?`<h2>People</h2><ul class="riders">${P.now.map(p=>rider({...p,areas:[]})).join('')}</ul>`:''}${pr.length?`<h2>Projects</h2><ul class="stops">${pr.map(prow).join('')}</ul>`:''}${pa.length?`<h2>Papers</h2><ul class="rows">${pa.slice(0,8).map(row).join('')}</ul>${pa.length>8?`<p><button class="btn" data-all="${k}">Show all ${pa.length}</button></p>`:''}`:''}`};
const co=L.home.company;
const P={
about:()=>`<p class="lead">PowerLab is a research group in Electrical and Electronics Engineering at METU, Ankara.</p><p>We are ${L.prof.length} professors, ${L.grad.length} graduate students and ${L.ug.length} undergraduates. ${L.about}</p><h2>Companies we have worked with</h2>${logos(L.partners.companies)}<h2>Public funding</h2>${logos(L.partners.funders)}<h2>${e(co.name)}, our spin-off</h2><p>${e(co.text)}</p><ul class="stops">${co.products.map(p=>`<li><b><a href="${p.link}">${e(p.name)}</a></b><small>${e(p.text)}</small></li>`).join('')}</ul><h2>Partners of Novator</h2>${logos(L.partners.novator)}`,
team:()=>`<ul class="riders big">${L.prof.map(p=>rider(p,`${e(p.role)}, ${e(p.office)}`)).join('')}</ul>${['PhD student','MSc student','Undergraduate'].map(r=>`<h2>${r}s</h2><ul class="riders">${L.everyone.filter(p=>p.role===r).map(p=>rider(p,p.edu.map(e).at(-1))).join('')}</ul>`).join('')}<h2>Alumni</h2><ul class="rows">${L.alum.map(a=>`<li>${a.link?`<a href="${a.link}">${e(a.name)}</a>`:e(a.name)}<small>${[a.degree,a.year,a.pos].filter(Boolean).map(e).join(', ')}</small></li>`).join('')}</ul>`,
projects:()=>`<h2 style="margin-top:0">Running now</h2><ul class="stops">${L.proj.filter(p=>p.active).map(prow).join('')}</ul><h2>Finished</h2><ul class="stops">${L.proj.filter(p=>!p.active).map(prow).join('')}</ul>`,
publications:()=>`<input id="q" type="search" placeholder="Title, author, venue or year" aria-label="Search publications"><p id="cnt"></p><ul class="rows" id="pl"></ul>`,
tools:()=>`<p class="lead">Design tools we made for our own work and share on GitHub.</p><ul class="stops">${L.tools.map(t=>`<li><b><a href="${t.site||'https://github.com/odtu/'+t.repo}">${e(t.name)}</a></b><small>${e(t.text)}</small></li>`).join('')}</ul>`,
news:()=>`<ul class="board">${L.news.slice(0,12).map(n=>`<li>${n.date}<span>${e(n.t)}</span></li>`).join('')}</ul><h2>Photos</h2><div class="photos">${L.home.photos.map(p=>`<figure><img src="../shared/img/${p.image}" alt="" loading="lazy"><figcaption>${e(p.text)}</figcaption></figure>`).join('')}</div>`,
contact:()=>`<p class="lead">Interested in an MSc or PhD? Write to the faculty member whose work is closest to your interest, with your CV and transcript.</p><p><a class="btn" href="${L.apply}">How to apply</a></p><h2>Faculty</h2><ul class="rows">${L.prof.map(p=>`<li>${e(p.name)}, ${e(p.office)}<small><a href="mailto:${p.mail}">${p.mail}</a></small></li>`).join('')}</ul><h2>Student offices</h2><ul class="rows">${L.offices.map(o=>`<li>${o[0]}<small>${o[1]}</small></li>`).join('')}</ul><h2>Address</h2><p>${L.address.join('<br>')}</p><p class="soc">${L.social.map(s=>`<a href="${s[1]}">${s[0]}</a>`).join('')}</p>`};
const plate=(l,num,sub,name)=>`<div class="plate" style="${col(l)}"><div class="top"><span class="r">${num}</span>${sub}<button data-close>Back to the map</button></div><h1>${e(name)}</h1></div>`;
const step=(a,b)=>`<nav class="next" aria-label="Neighbouring stations">${a?`<a href="${a[0]}">← ${e(a[1])}</a>`:''}${b?`<a class="f" href="${b[0]}">${e(b[1])} →</a>`:''}</nav>`;
function station(k){const t=L.topic(k),l=LINES[t.area],o=ORDER[t.area],i=o.indexOf(k),q=j=>o[j]&&['#t/'+o[j],L.topic(o[j]).name],w=WALK.filter(x=>x.includes(k)).map(x=>x[0]===k?x[1]:x[0]);
 return plate(l,l.n,short(e(L.area(t.area).name)),t.name)+step(q(i-1),q(i+1))+`<div class="in" style="${col(l)}"><p class="lead">${e(t.lead)}</p>${t.figs.length?`<div class="figs">${t.figs.map(f=>`<figure><img src="../shared/img/${f[0]}" alt=""><figcaption>${e(f[1])}</figcaption></figure>`).join('')}</div>`:''}${t.body}${w.length?`<h2>Change here for</h2><ul class="rows">${w.map(x=>`<li>${round(L.topic(x).area)} <a href="#t/${x}">${e(L.topic(x).name)}</a></li>`).join('')}</ul>`:''}${more(k)}</div>`}
const strip=k=>`<ul class="stops" style="${col(LINES[k])}">${ORDER[k].map(s=>`<li><b><a href="#t/${s}">${e(L.topic(s).name)}</a></b><small>${e(L.topic(s).lead)}</small></li>`).join('')}</ul>`;
const line=k=>{const a=L.area(k),l=LINES[k];return plate(l,l.n,'Line',a.name)+`<div class="in" style="${col(l)}"><p class="lead">${e(a.lead)}</p>${a.body}<h2>Stations</h2>${strip(k)}${more(k)}</div>`};
$('#strips').innerHTML=`<p>We design electrical machines and the electronics that drive them, and we study the grid that connects them to wind, sun and water.</p><h2><span class="r" style="${col(RING)}">L</span>The lab</h2><ul class="stops" style="${col(RING)}">${Object.keys(LOOP).map(k=>`<li><b><a href="#${k}">${LOOP[k][5]}</a></b></li>`).join('')}</ul>`+L.areas.map(a=>`<h2>${round(a.key)}${short(e(a.name))}</h2>${strip(a.key)}`).join('');
let ready=false;
function go(){const[a,b]=location.hash.slice(1).split('/');let h='';sel=null;let hl=null;
 if(a==='t'&&ST[b]){h=station(b);sel=ST[b];hl=L.topic(b).area}else if(a==='line'&&LINES[b]){h=line(b);const p=$('#p-'+b),c=p.getPointAtLength(p.getTotalLength()/2);sel=[c.x,c.y];hl=b}
 else if(P[a]){const o=Object.keys(LOOP),i=o.indexOf(a),q=j=>{const k=o[(j+o.length)%o.length];return['#'+k,LOOP[k][5]]};h=plate(RING,'L','The lab',LOOP[a][5])+step(q(i-1),q(i+1))+`<div class="in" style="${col(RING)}">${P[a]()}</div>`;sel=LOOP[a]}
 document.body.classList.toggle('open',!!h);panel.hidden=!h;svg.classList.toggle('dim',!!hl);document.querySelectorAll('.ln').forEach(p=>p.classList.toggle('hl',p.dataset.l===hl));document.querySelectorAll('#net [data-s]').forEach(x=>x.classList.toggle('on',x.dataset.s===(a==='t'?b:a)));
 if(h){panel.innerHTML=h;panel.scrollTop=0;if(a==='publications'){const f=()=>{const r=L.findPubs($('#q').value);$('#cnt').textContent=r.length?`${r.length} papers`:'No paper matches. Try a surname or a shorter word.';$('#pl').innerHTML=r.map(row).join('')};$('#q').oninput=f;f()}if(ready)panel.focus({preventScroll:true})}
 goal=fit();if(!ready)cam={...goal};ready=true}
panel.addEventListener('click',v=>{if(v.target.closest('[data-close]'))location.hash='';const b=v.target.closest('[data-all]');if(b){b.parentNode.previousElementSibling.innerHTML=L.papersOf(b.dataset.all).map(row).join('');b.parentNode.remove()}});
addEventListener('keydown',v=>{if(v.key==='Escape')location.hash=''});addEventListener('hashchange',go);addEventListener('resize',()=>{goal=fit()});go();requestAnimationFrame(tick);
