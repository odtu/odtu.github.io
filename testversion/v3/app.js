const L=LAB,e=L.esc,$=s=>document.querySelector(s);
const secs=[['features','Features'],['applications','Applications'],['description','Description'],['pins','Pin configuration'],['typical','Typical characteristics'],['timing','Project timing'],['channels','People'],['use','Application and partners'],['docs','Publications'],['tools','Development tools'],['revision','Revision history'],['ordering','Contact and joining']];
const no=id=>secs.findIndex(s=>s[0]===id)+1,h=(id,t)=>`<h2 id="${id}"><i>${no(id)}</i>${t||secs[no(id)-1][1]}</h2>`;
let pg=0;const sheet=(b,id='')=>`<section class="sheet" ${id&&`id="${id}"`}><div class="strip"><b>METU PowerLab</b><span>Electrical and Electronics Engineering, METU, Ankara</span></div>${b}<div class="foot"><a href="#ordering">Contact the lab</a><span>${++pg}</span></div></section>`;
const paper=i=>{const p=typeof i==='number'?L.pubs[i]:i;return`<li><a href="${e(p.u)}">${e(p.t)}</a><small>${p.a}. ${p.v?e(p.v)+', ':''}${p.y}</small></li>`};

/* 1: features, applications, description, simplified schematic */
const blk=(x,y,w,ht,key,label,sym)=>`<a class="blk" href="#pins" data-area="${key}" aria-label="${label}"><rect class="hit" x="${x}" y="${y}" width="${w}" height="${ht}"/><g class="sym" transform="translate(${x+w/2} ${y+ht/2-9})">${sym}</g><text x="${x+w/2}" y="${y+ht-11}">${label}</text></a>`;
const schem=`<svg id="schem" viewBox="-2 30 894 272" role="group" aria-label="Simplified schematic: from renewable sources through the grid to the machine">
<path class="wire" d="M170 95H240M410 95H480M650 95H720M325 150V200M565 150V200M805 150V200"/>
<path class="flow" d="M170 95H240M410 95H480M650 95H720M805 150V200"/>
${blk(0,40,170,110,'renewable-energy','Renewable energy','<path d="M-34 24V-6M-34-6l0-24M-34-6l21 12M-34-6l-21 12"/><path d="M8 20l10-34h34l-10 34zM13 3h34M30 20l10-34"/>')}
${blk(240,40,170,110,'high-voltage','High voltage','<path d="M0-34V-24M0 14V24M-12-24h24M-20-14h40M-12-4h24M-20 6h40M-10 14h20"/>')}
${blk(480,40,170,110,'smart-grids','Smart grids','<path d="M-50-20V20M50-20V20M-50 0H50M-22 0V-22H10M22 0V20H-6"/><circle cx="-22" cy="0" r="4"/><circle cx="22" cy="0" r="4"/>')}
${blk(720,40,170,110,'power-electronics','Power electronics','<path d="M-24-28V22M-24-3H-44M-16-28V22M-16-16H14V-32M-16 12H14V26M14-16l0 28M-8 12l-8 0"/><path d="M34-14V10M26-6h16l-8 12zM26 6h16"/>')}
${blk(480,200,170,96,'power-quality','Power quality','<path d="M-52 0C-40-38-26-38-14 0-8 16-2 26 4 12 8 4 12 22 18 12 26 0 32-38 48-2"/>')}
${blk(720,200,170,96,'electrical-machines','Electrical machines','<circle r="25"/><path d="M-10 10V-9L0 4 10-9V10"/>')}
<path class="wire" d="M325 200h-0M300 200h50M309 208h32M318 216h14"/></svg>`;
const p1=`<h1>METU PowerLab, a research group for electricity from the source to the shaft</h1><div class="schemwrap">${schem}</div><p class="figcap" style="margin-bottom:34px">Simplified schematic. Select a block to see its topics.</p><div class="two"><div>${h('features')}<ul>
<li>Covers the whole path of electrical energy<ul>${L.areas.map(a=>`<li><a href="#pins" data-area="${a.key}">${e(a.name)}</a>: ${e(a.lead[0].toLowerCase()+a.lead.slice(1))}</li>`).join('')}</ul></li>
<li>Prototypes and tests its own designs</li><li>Shares its design tools as open repositories on <a href="https://github.com/odtu">GitHub</a></li><li>Research taken into products by the spin-off <a href="#use">Novator Enerji</a></li></ul></div>
<div>${h('applications')}<ul><li>Wind, hydro and solar power plants</li><li>Distribution grids, microgrids and storage</li><li>Electric vehicles and subways</li><li>Pumps, steering and gimbals</li><li>Condition monitoring of motors</li></ul>
${h('description')}<p>PowerLab is a research group in Electrical and Electronics Engineering at METU, Ankara. ${L.about}</p></div></div>
`;

/* 4: pins = the 21 topics and three links out */
const pins=[...L.topics.map(t=>({n:t.name,k:t.key})),...L.social.map(s=>({n:s[0],u:s[1]}))];
const pin=(p,i)=>p.u?`<a class="pin" data-n="${i+1}" href="${p.u}">${p.n}</a>`:`<button class="pin" data-n="${i+1}" data-k="${p.k}">${e(p.n)}</button>`;
const p2=`${h('pins')}<div class="pinout"><div class="pkgwrap"><div class="pkg"><div class="side l">${pins.slice(0,12).map(pin).join('')}</div><div class="side r">${pins.map((p,i)=>pin(p,i)).slice(12).reverse().join('')}</div></div><p class="figcap">24-pin package, top view</p></div><div class="desc" id="desc" aria-live="polite"></div></div>`;
function show(k){const t=L.topic(k),P=L.peopleOf(k),i=L.topics.indexOf(t),pr=L.projectsOf(k);
 document.querySelectorAll('.pin').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 const some=t.papers.slice(0,4),rest=t.papers.slice(4);
 $('#desc').innerHTML=`<h3>${e(t.name)}</h3><p class="type">Pin ${i+1}, ${e(L.area(t.area).name)}</p><p class="lead">${e(t.lead)}</p>${t.figs.length?`<div class="figs">${t.figs.map(f=>`<figure><img loading="lazy" src="../shared/img/${f[0]}" alt=""><figcaption>${e(f[1])}</figcaption></figure>`).join('')}</div>`:''}${t.body}
 ${P.now.length?`<h4>People</h4><ul class="faces">${P.now.map(p=>`<li><img src="${L.src(p)}" alt="" loading="lazy">${e(p.name)}</li>`).join('')}</ul>`:''}
 ${pr.length?`<h4>Projects</h4><ul>${pr.map(p=>`<li>${e(p.name)}${L.years(p)?', '+L.years(p):''}</li>`).join('')}</ul>`:''}
 ${some.length?`<h4>Papers</h4><ul class="papers">${some.map(paper).join('')}</ul>${rest.length?`<button class="more">Show ${rest.length} more</button>`:''}`:''}`;
 const m=$('#desc .more');if(m)m.onclick=()=>{$('#desc .papers').insertAdjacentHTML('beforeend',rest.map(paper).join(''));m.remove()}}

/* 5: characteristics, drawn from the publication list */
function charts(){const W=520,H=300,l=40,b=34,by={};L.pubs.forEach(p=>by[p.y]=(by[p.y]||0)+1);
 const ys=Object.keys(by).map(Number).sort(),x=i=>l+(i+.5)*(W-l-8)/ys.length,y=v=>H-b-v*(H-b-14)/25;
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Papers per year, ${ys[0]} to ${ys.at(-1)}">`;
 for(let v=0;v<=25;v+=5)s+=`<line class="g" x1="${l}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}"/><text class="t" x="${l-8}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
 ys.forEach((q,i)=>{s+=`<g class="b" data-tip="${q}: ${by[q]} papers"><rect class="hitb" x="${x(i)-15}" y="10" width="30" height="${H-b-10}"/><path class="bar" d="M${x(i)-8} ${y(0)}V${y(by[q])+3}q0-3 3-3h10q3 0 3 3V${y(0)}z"/></g>`;if(i%2==0)s+=`<text class="t" x="${x(i)}" y="${H-12}" text-anchor="middle">${q}</text>`});
 s+=`<path class="ax" d="M${l} 10V${y(0)}H${W-8}"/></svg>`;
 const T=[...L.topics].sort((a,b)=>b.papers.length-a.papers.length),r=21,H2=T.length*r+26,mx=20,X=v=>206+v*(W-216)/mx;
 let q=`<svg viewBox="0 0 ${W} ${H2}" role="img" aria-label="Papers listed per topic">`;for(let v=0;v<=20;v+=5)q+=`<line class="g" x1="${X(v)}" x2="${X(v)}" y1="0" y2="${H2-22}"/><text class="t" x="${X(v)}" y="${H2-6}" text-anchor="middle">${v}</text>`;
 T.forEach((t,i)=>q+=`<g class="b" data-tip="${e(t.name)}: ${t.papers.length} papers"><rect class="hitb" y="${i*r}" width="${W}" height="${r}"/><text class="t" x="198" y="${i*r+15}" text-anchor="end">${e(t.name)}</text><path class="bar" d="M206 ${i*r+5}H${X(t.papers.length)-3}q3 0 3 3v5q0 3-3 3H206z"/></g>`);
 q+=`<path class="ax" d="M206 0V${H2-22}"/></svg>`;
 return `${h('typical')}<div class="charts"><div>${s}<p class="figcap">Papers per year</p></div><div>${q}<p class="figcap">Papers listed under each topic</p></div></div>`}

/* 6: projects as a timing diagram: the line is high while the project runs */
function timing(){const P=L.proj.filter(p=>p.frm).sort((a,b)=>b.frm-a.frm||(b.until==='present'?9999:b.until)-(a.until==='present'?9999:a.until)),un=L.proj.filter(p=>!p.frm),nar=innerWidth<861,W=nar?560:1080,lx=nar?0:470,r=nar?50:27,sh=nar?21:0,y0=2014,y1=2030,X=y=>lx+(y-y0)*(W-lx)/(y1-y0),H=P.length*r+34;
 let s=`<svg id="tdiag" viewBox="0 0 ${W} ${H}" role="img" aria-label="Projects by year">`;
 for(let y=y0;y<=y1;y+=2)s+=`<line class="g" x1="${X(y)}" x2="${X(y)}" y1="22" y2="${H}"/><text class="t" x="${X(y)}" y="14" text-anchor="${y==y1?'end':nar&&y==y0?'start':'middle'}">${y}</text>`;
 P.forEach((p,i)=>{const t=i*r+30,lo=t+19+sh,hi=t+4+sh,a=X(p.frm),open=p.until==='present',b=X(open?2026.99:(p.until||p.frm)+1),n=p.name.length>70?p.name.slice(0,68)+'…':p.name;
  s+=`<g class="row" data-tip="${e(p.name)}. ${[p.by,L.years(p)].filter(Boolean).map(e).join(', ')}"><rect class="rowhit" y="${t-2}" width="${W}" height="${r}"/><text class="n" x="0" y="${t+15}">${e(n)}</text><path class="${p.active?'afill':'fill'}" d="M${a} ${lo}l5-15H${b-5}l5 15z"/><path class="sig ${p.active?'act':''}" d="M${lx} ${lo}H${a}l5-15H${b-5}${open?'h5':`l5 15H${W}`}"/></g>`});
 s+=`<line class="now" x1="${X(2026.99)}" x2="${X(2026.99)}" y1="20" y2="${H}"/></svg>`;
 return `${h('timing')}<p class="legend"><span><svg viewBox="0 0 44 16"><path d="M0 14h8l4-12h20l4 12h8" fill="none" stroke="#d3141c" stroke-width="2.4"/></svg>Running now</span><span><svg viewBox="0 0 44 16"><path d="M0 14h8l4-12h20l4 12h8" fill="none" stroke="#16181a" stroke-width="1.7"/></svg>Finished</span></p><div class="scroll">${s}</div><h3>Without dates</h3><ul>${un.map(p=>`<li>${e(p.name)}${p.by?`, ${e(p.by)}`:p.active?', running now':''}</li>`).join('')}</ul>`}

const card=p=>`<div><img src="${L.src(p)}" alt="" loading="lazy">${e(p.name)}<small>${p.edu.map(e).at(-1)||''}</small></div>`;
const people=`${h('channels')}<div class="chan">${L.prof.map(p=>`<div><img src="${L.src(p)}" alt="" loading="lazy"><h3>${e(p.name)}</h3><p>${e(p.role)}, ${e(p.office)}</p><p>${p.areas.map(a=>e(L.area(a).name)).join(', ')}</p><p><a href="${p.scholar}">Scholar</a> <a href="https://orcid.org/${p.orcid}">ORCID</a>${p.link?` <a href="${p.link}">Website</a>`:''}</p></div>`).join('')}</div>
${['PhD student','MSc student','Undergraduate'].map(r=>`<h3>${r}s</h3><div class="grid">${L.everyone.filter(p=>p.role===r).map(card).join('')}</div>`).join('')}
<details><summary>Alumni</summary><div class="scroll"><table><tr><th>Name</th><th>Degree</th><th>Year</th><th>Now</th></tr>${L.alum.map(a=>`<tr><td>${a.link?`<a href="${a.link}">${e(a.name)}</a>`:e(a.name)}</td><td>${e(a.degree)}</td><td>${e(a.year)}</td><td>${e(a.pos)}</td></tr>`).join('')}</table></div></details>`;
const logos=g=>`<div class="logos">${g.map(c=>`<div>${c.logo?`<img src="../shared/logos/${c.logo}" alt="">`:''}<b>${e(c.name)}</b>${e(c.text||'')}</div>`).join('')}</div>`,co=L.home.company;
const use=`${h('use')}<h3>Companies we have worked with</h3>${logos(L.partners.companies)}<h3>Public funding</h3>${logos(L.partners.funders)}<h3>${e(co.name)}, our spin-off</h3><p>${e(co.text)}</p><div class="scroll"><table><tr><th>Product</th><th>What it does</th></tr>${co.products.map(p=>`<tr><td><a href="${p.link}">${e(p.name)}</a></td><td>${e(p.text)}</td></tr>`).join('')}</table></div><h3>Partners of Novator</h3>${logos(L.partners.novator)}`;
const docs=`${h('docs')}<div class="find"><input id="q" type="search" placeholder="Title, author, venue or year" aria-label="Search publications"><select id="kind" aria-label="Kind"><option value="">All kinds</option><option value="journal">Journal</option><option value="conference">Conference</option></select></div><p id="cnt"></p><ul class="papers" id="plist"></ul><button class="more" id="pmore">Show more</button>
${h('tools')}<div class="scroll"><table><tr><th>Tool</th><th>Description</th></tr>${L.tools.map(t=>`<tr><td><a href="${t.site||'https://github.com/odtu/'+t.repo}">${e(t.name)}</a></td><td>${e(t.text)}</td></tr>`).join('')}</table></div>`;
const rev=`${h('revision')}<div class="scroll"><table><tr><th style="width:140px">Date</th><th>Change</th></tr>${L.news.slice(0,12).map(n=>`<tr><td>${n.date}</td><td>${e(n.t)}</td></tr>`).join('')}</table></div>
${h('ordering')}<div class="two"><div><p>Interested in an MSc or PhD? Write to the faculty member whose work is closest to your interest, with your CV and transcript.</p><p><a href="${L.apply}">How to apply for an MSc or PhD</a></p><p>${L.address.join('<br>')}</p></div><div class="scroll"><table><tr><th>Name</th><th>Office</th><th>Email</th></tr>${L.prof.map(p=>`<tr><td>${e(p.name)}</td><td>${e(p.office)}</td><td><a href="mailto:${p.mail}">${p.mail}</a></td></tr>`).join('')}${L.offices.map(o=>`<tr><td>Student office</td><td>${o[0]}</td><td>${o[1]}</td></tr>`).join('')}</table></div></div>`;
$('#doc').innerHTML=sheet(p1,'top')+sheet(p2)+sheet(charts())+sheet(timing())+sheet(people)+sheet(use)+sheet(docs)+sheet(rev);
$('#toc').innerHTML=secs.map((s,i)=>`<li><a href="#${s[0]}"><span>${i+1}</span>${s[1]}</a></li>`).join('');
$('#ext').innerHTML=L.social.map(s=>`<a href="${s[1]}">${s[0]}</a>`).join('');
show('pcb-motors');
document.addEventListener('click',v=>{const a=v.target.closest('[data-area]'),k=v.target.closest('[data-k]');if(a)show(L.topicsOf(a.dataset.area)[0].key);if(k){show(k.dataset.k);if(innerWidth<1100)$('#desc').scrollIntoView()}});
/* publications */
let shown=12;function list(){const r=L.findPubs($('#q').value,$('#kind').value);$('#cnt').textContent=r.length?`${r.length} papers`:'No paper matches. Try a surname or a shorter word.';$('#plist').innerHTML=r.slice(0,shown).map(paper).join('');$('#pmore').hidden=r.length<=shown}
$('#q').oninput=$('#kind').onchange=()=>{shown=12;list()};$('#pmore').onclick=()=>{shown+=30;list()};list();
/* tooltip */
const tip=$('#tip');document.addEventListener('pointermove',v=>{const g=v.target.closest?.('[data-tip]');tip.style.opacity=g?1:0;if(g){tip.textContent=g.dataset.tip;const w=tip.offsetWidth;tip.style.left=Math.min(v.clientX+14,innerWidth-w-8)+'px';tip.style.top=v.clientY+16+'px'}});
/* table of contents follows the page */
const as=[...document.querySelectorAll('#toc a')],hs=secs.map(s=>document.getElementById(s[0]));
const mark=()=>{let i=0;hs.forEach((x,j)=>{if(x.getBoundingClientRect().top<innerHeight*.35)i=j});if(scrollY+innerHeight>document.body.scrollHeight-4)i=hs.length-1;as.forEach((a,j)=>a.classList.toggle('on',i===j))};addEventListener('scroll',mark,{passive:true});mark();
