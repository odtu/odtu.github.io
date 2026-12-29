const L=LAB,e=L.esc,$=s=>document.querySelector(s),panel=$('#panel'),slider=$('#t'),root=document.documentElement.style;
/* what happens at each hour */
const DAY=[
{h:3,k:'high-voltage',s:'The city sleeps. The insulation of the grid does not: it holds the voltage back all night.'},
{h:7,k:'electrical-machines',s:'Trains, lifts and pumps start to move. Each of them has an electrical machine inside.'},
{h:10,k:'power-quality',s:'Factories switch on, and the voltage is no longer a clean wave.'},
{h:13,k:'renewable-energy',s:'The sun stands high over the panels, and the wind turns the blades.'},
{h:17,k:'power-electronics',s:'Cars come home and plug in. Between each battery and the grid sits a converter.'},
{h:20,k:'smart-grids',s:'Lights, ovens and screens, all at once. The grid has to see this coming.'},
{h:22.5,k:'team',s:'A few windows are still lit. These are the people behind the research.'}];
const nm=d=>d.k==='team'?'The lab':L.area(d.k).name.replace('Design of E','E');
const fmt=h=>{const m=Math.round(h*60)%1440;return`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
$('#stops').innerHTML=DAY.map((d,i)=>`<a href="#" data-i="${i}" style="left:${d.h/24*100}%">${fmt(d.h)}<br><span>${e(nm(d))}</span></a>`).join('');
root.setProperty('--strip',`linear-gradient(90deg,${SKY.map(s=>`${css(mix(s[1],s[2],.6))} ${s[0]/24*100}%`).join(',')})`);
/* the page opens at the present hour in Ankara */
const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date()),part=q=>+parts.find(x=>x.type===q).value;
let goal=(part('hour')%24)+part('minute')/60,t=goal,near=-1,off=0,offGoal=0;slider.value=t;
const set=h=>{goal=Math.max(0,Math.min(24,h))};
slider.oninput=()=>set(+slider.value);
$('#stops').onclick=x=>{const a=x.target.closest('a');if(a){x.preventDefault();set(DAY[a.dataset.i].h)}};
/* dragging the landscape or turning the wheel moves the time */
let d=null;const sc=$('#scene');
sc.onpointerdown=x=>{d={x:x.clientX,g:goal};sc.setPointerCapture(x.pointerId);sc.classList.add('grab')};
sc.onpointermove=x=>{if(d)set(d.g-(x.clientX-d.x)/innerWidth*6)};
sc.onpointerup=sc.onpointercancel=()=>{d=null;sc.classList.remove('grab')};
addEventListener('wheel',x=>{if(panel.hidden)set(goal+(x.deltaY+x.deltaX)*.0028)},{passive:true});
addEventListener('keydown',x=>{if(x.key==='Escape')location.hash='';if(!panel.hidden||x.target===slider)return;
 if(x.key==='ArrowRight'){const n=DAY.find(q=>q.h>goal+.01);n&&set(n.h)}
 if(x.key==='ArrowLeft'){const n=[...DAY].reverse().find(q=>q.h<goal-.01);n&&set(n.h)}});
/* dark or white text, whichever stands out more against this sky */
const lum=a=>a.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),light=c=>1.05/(lum(c)+.05)>(lum(c)+.05)/(lum([23,24,74])+.05);
let last=performance.now();
function tick(n){const dt=Math.min(.05,(n-last)/1000);last=n;t+=(goal-t)*(L.calm?1:1-Math.pow(.01,dt));off+=(offGoal-off)*(L.calm?1:1-Math.pow(.004,dt));if(Math.abs(goal-t)<.002)t=goal;
 const A=draw(Math.min(t,23.999),L.calm?2:n/1000,off),night=light(mix(A.top,A.low,.26));$('#clock').textContent=fmt(t);if(Math.abs(+slider.value-goal)>.03)slider.value=goal;
 root.setProperty('--fg',night?'#fff':'#17184a');root.setProperty('--inv',night?'#17184a':'#fff');root.setProperty('--orb',t>6.3&&t<18.6?'#ffc24a':'#f4efd9');
 let i=0;DAY.forEach((q,j)=>{if(Math.abs(q.h-t)<Math.abs(DAY[i].h-t))i=j});
 if(i!==near){near=i;const q=DAY[i];$('#title').textContent=nm(q);$('#line').textContent=q.s;$('#read').textContent=q.k==='team'?'Meet the team':'See our work';$('#read').href='#'+q.k;document.querySelectorAll('#stops a').forEach((a,j)=>a.classList.toggle('on',j===i))}
 requestAnimationFrame(tick)}
/* ---- pages ---- */
const row=i=>{const p=typeof i==='number'?L.pubs[i]:i;return`<li><a href="${e(p.u)}">${e(p.t)}</a><small>${p.a}. ${p.v?e(p.v)+', ':''}${p.y}</small></li>`};
const prow=p=>`<li><time>${L.years(p)||'&nbsp;'}</time><div>${e(p.name)}${p.by?`<small>${e(p.by)}</small>`:''}</div></li>`;
const who=(p,s)=>`<li><img src="${L.src(p)}" alt="" loading="lazy"><b>${e(p.name)}</b><small>${s??e(p.role)}</small></li>`;
const logos=g=>`<ul class="logos">${g.map(c=>`<li>${c.logo?`<img src="../shared/logos/${c.logo}" alt="">`:''}<b>${e(c.name)}</b>${e(c.text||'')}</li>`).join('')}</ul>`,co=L.home.company;
const head=s=>`<div class="head"><h2>${s}</h2><button class="btn" data-x>Close</button></div>`;
const art=k=>{const t=L.topic(k),P=L.peopleOf(k).now,pr=L.projectsOf(k);return`<h3>${e(t.name)}</h3><p class="lead">${e(t.lead)}</p>
${t.figs.length?`<div class="figs">${t.figs.map(f=>`<figure><img src="../shared/img/${f[0]}" alt=""><figcaption>${e(f[1])}</figcaption></figure>`).join('')}</div>`:''}${t.body}
${P.length?`<h3>People</h3><ul class="people">${P.map(p=>who(p)).join('')}</ul>`:''}${pr.length?`<h3>Projects</h3><ul class="rows hours">${pr.map(prow).join('')}</ul>`:''}
${t.papers.length?`<h3>Papers</h3><ul class="rows">${t.papers.slice(0,6).map(row).join('')}</ul>${t.papers.length>6?`<button class="btn" data-all="${k}">Show all ${t.papers.length}</button>`:''}`:''}`};
const area=(k,o)=>{const a=L.area(k),T=L.topicsOf(k);o=o||T[0].key;const own=L.proj.filter(p=>p.topics.includes(k));
 return head(e(a.name))+`<p class="lead">${e(a.lead)}</p>${a.body}<div class="topics"><nav aria-label="Topics">${T.map(t=>`<a href="#${k}/${t.key}" class="${t.key===o?'on':''}">${e(t.name)}</a>`).join('')}</nav><article>${art(o)}</article></div>${own.length?`<h3>More projects in this area</h3><ul class="rows hours">${own.map(prow).join('')}</ul>`:''}`};
const PG={
team:()=>head('Team')+`<ul class="people big">${L.prof.map(p=>who(p,`${e(p.role)}, ${e(p.office)}<br>${p.areas.map(a=>e(L.area(a).name)).join(', ')}`)).join('')}</ul>${['PhD student','MSc student','Undergraduate'].map(r=>`<h3>${r}s</h3><ul class="people">${L.everyone.filter(p=>p.role===r).map(p=>who(p,p.edu.map(e).at(-1))).join('')}</ul>`).join('')}<h3>Alumni</h3><ul class="rows hours">${L.alum.map(a=>`<li><time>${e(a.year)}</time><div>${a.link?`<a href="${a.link}">${e(a.name)}</a>`:e(a.name)}<small>${[a.degree,a.pos].filter(Boolean).map(e).join(', ')}</small></div></li>`).join('')}</ul>`,
projects:()=>head('Projects')+`<h3 style="margin-top:10px">Running now</h3><ul class="rows hours">${L.proj.filter(p=>p.active).map(prow).join('')}</ul><h3>Finished</h3><ul class="rows hours">${L.proj.filter(p=>!p.active).map(prow).join('')}</ul>`,
publications:()=>head('Publications')+`<input id="q" type="search" placeholder="Title, author, venue or year" aria-label="Search publications"><p id="cnt"></p><ul class="rows" id="pl"></ul>`,
tools:()=>head('Tools')+`<p class="lead">Design tools we made for our own work and share on GitHub.</p><ul class="rows">${L.tools.map(t=>`<li><a href="${t.site||'https://github.com/odtu/'+t.repo}">${e(t.name)}</a><small>${e(t.text)}</small></li>`).join('')}</ul>`,
news:()=>head('News')+`<ul class="rows hours">${L.news.slice(0,14).map(n=>`<li><time>${n.date}</time><div>${e(n.t)}</div></li>`).join('')}</ul><h3>Photos</h3><div class="photos">${L.home.photos.map(p=>`<figure><img src="../shared/img/${p.image}" alt="" loading="lazy"><figcaption>${e(p.text)}</figcaption></figure>`).join('')}</div>`,
about:()=>head('About the lab')+`<p class="lead">PowerLab is a research group in Electrical and Electronics Engineering at METU, Ankara.</p><p>We are ${L.prof.length} professors, ${L.grad.length} graduate students and ${L.ug.length} undergraduates. ${L.about}</p><h3>Companies we have worked with</h3>${logos(L.partners.companies)}<h3>Public funding</h3>${logos(L.partners.funders)}<h3>${e(co.name)}, our spin-off</h3><p>${e(co.text)}</p><ul class="rows">${co.products.map(p=>`<li><a href="${p.link}">${e(p.name)}</a><small>${e(p.text)}</small></li>`).join('')}</ul><h3>Partners of Novator</h3>${logos(L.partners.novator)}`,
contact:()=>head('Contact')+`<p class="lead">Interested in an MSc or PhD? Write to the faculty member whose work is closest to your interest, with your CV and transcript.</p><p><a class="btn" href="${L.apply}">How to apply</a></p><div class="two"><div><h3>Faculty</h3><ul class="rows">${L.prof.map(p=>`<li>${e(p.name)}, ${e(p.office)}<small><a href="mailto:${p.mail}">${p.mail}</a></small></li>`).join('')}</ul></div><div><h3>Student offices</h3><ul class="rows">${L.offices.map(o=>`<li>${o[0]}<small>${o[1]}</small></li>`).join('')}</ul><h3>Address</h3><p>${L.address.join('<br>')}</p><p>${L.social.map(s=>`<a href="${s[1]}">${s[0]}</a>`).join(' &nbsp; ')}</p></div></div>`};
$('#links').innerHTML=['about','team','projects','publications','tools','news','contact'].map(k=>`<a href="#${k}">${k[0].toUpperCase()+k.slice(1)}</a>`).join('');
let ready=false,was='';
function go(){let[k,o]=location.hash.slice(1).split('/');if(L.topic(k)){o=k;k=L.topic(o).area}const h=L.area(k)?area(k,o):PG[k]&&PG[k](),stop=DAY.find(q=>q.k===k);
 if(h){if(stop)goal=stop.h;const A=at(Math.min(goal,23.9)),n=A.dark>.32;root.setProperty('--sheet',css(n?mix(A.top,A.low,.3):mix(A.low,'#ffffff',.72)));root.setProperty('--tx',n?'#f6f4ff':'#17184a')}
 document.body.classList.toggle('open',!!h);panel.hidden=!h;offGoal=h?innerHeight*(innerWidth<=860?.68:.555):0;document.querySelectorAll('#links a').forEach(a=>a.classList.toggle('on',a.hash==='#'+k));
 if(h){const y=panel.scrollTop,same=was===k&&!!L.area(k);panel.innerHTML=h;panel.scrollTop=same?Math.min(y,panel.querySelector('.topics').offsetTop):0;panel.style.animation='none';if(!same){panel.offsetWidth;panel.style.animation=''}
  if(k==='publications'){const f=()=>{const r=L.findPubs($('#q').value);$('#cnt').textContent=r.length?`${r.length} papers`:'No paper matches. Try a surname or a shorter word.';$('#pl').innerHTML=r.map(row).join('')};$('#q').oninput=f;f()}
  if(ready&&!same)panel.focus({preventScroll:true})}
 was=h?k:'';ready=true}
panel.addEventListener('click',x=>{if(x.target.closest('[data-x]'))location.hash='';const b=x.target.closest('[data-all]');if(b){b.previousElementSibling.innerHTML=L.papersOf(b.dataset.all).map(row).join('');b.remove()}});
addEventListener('hashchange',go);go();requestAnimationFrame(tick);
