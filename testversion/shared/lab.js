/* Lookups over the lab's content (shared/data.js). No looks in here: each theme draws everything itself. */
(function(){
const L=window.LAB,NOW=2026;
L.area=k=>L.areas.find(a=>a.key===k);
L.topic=k=>L.topics.find(t=>t.key===k);
L.topicsOf=a=>L.topics.filter(t=>t.area===a);
L.everyone=[...L.prof,...L.grad,...L.ug];
L.person=n=>L.everyone.find(p=>p.name===n);
L.years=p=>p.frm?(p.until==='present'?`since ${p.frm}`:p.until&&p.until!==p.frm?`${p.frm}–${p.until}`:`${p.frm}`):(p.until==='present'?'ongoing':p.until?`until ${p.until}`:'');
L.projectsOf=k=>{const ks=new Set([k,...L.topicsOf(k).map(t=>t.key)]);return L.proj.filter(p=>p.topics.some(t=>ks.has(t)))};
L.papersOf=k=>L.topic(k)?L.topic(k).papers:[...new Set(L.topicsOf(k).flatMap(t=>t.papers))].sort((a,b)=>a-b);
L.peopleOf=k=>{const ns=L.topic(k)?L.topic(k).people:[...new Set(L.topicsOf(k).flatMap(t=>t.people))];return{now:ns.map(L.person).filter(Boolean),past:ns.filter(n=>!L.person(n))}};
L.src=(p)=>'../shared/people/'+p.photo;
L.esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
L.social=[['GitHub','https://github.com/odtu'],['LinkedIn','https://www.linkedin.com/company/metu-power-lab/'],['Instagram','https://www.instagram.com/metu_powerlab/']];
L.offices=[['C-114','+90 312 210 4402'],['E-101','+90 312 210 4588'],['ARC-300 (Ayaslı Research Center)','+90 312 210 6093']];
L.address=['ODTÜ Elektrik Elektronik Mühendisliği Bölümü','Üniversiteler Mahallesi, 06800 Çankaya/Ankara'];
L.apply='https://keysan.me/blog/pre-powerlab/';
L.about='We design electrical machines and the electronics that drive them, and we study the grid that connects them to wind, sun and water. Most projects end with something we can test: a motor, a converter or a program.';
L.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
L.findPubs=(q,kind)=>{const w=(q||'').toLocaleLowerCase('en').split(/\s+/).filter(Boolean);return L.pubs.filter(p=>(!kind||p.k===kind)&&w.every(x=>(p.t+' '+p.a+' '+(p.v||'')+' '+p.y).toLocaleLowerCase('en').includes(x)))};
})();
