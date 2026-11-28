/* ===== 1. STATE: koul el données fi objet S, w save() t7ottha fil localStorage ===== */
const K='studyflow.v1',D={subjects:[],tasks:[],notes:[],grades:[],sessions:[],theme:'dark',focus:25,brk:5,sound:true};
let S=Object.assign({},D);try{S=Object.assign({},D,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=d=>new Date(d).toISOString().slice(0,10),today=()=>day(Date.now());
const fmt=l=>String(Math.floor(l/60)).padStart(2,'0')+':'+String(l%60).padStart(2,'0'); // 90 -> 01:30
/* ===== 2. VIEWS: koul page fonction traja3 texte HTML ===== */
const V=[['dash','Lawha'],['tasks','mehemme'],['subs','il 5idma'],['timer','il wa9it'],['grades','Ni9at'],['notes','moula7dhat']];
let view='dash',q='',flt='all',T={mode:'focus',left:S.focus*60,run:false,end:0,iv:null};
const sub=id=>S.subjects.find(s=>s.id===id),sopts=(sel)=>'<option value="">Bla madda</option>'+S.subjects.map(s=>`<option value="${s.id}" ${s.id===sel?'selected':''}>${esc(s.name)}</option>`).join('');
const mins=(from)=>S.sessions.filter(x=>x.d>=from).reduce((a,x)=>a+x.m,0);
function weekStart(){const d=new Date();d.setDate(d.getDate()-6);return day(d)}
const emp=t=>`<div class="emp">${t}</div>`;
const views={
dash(){const done=S.tasks.filter(t=>t.done).length,tot=S.tasks.length,pct=tot?Math.round(done/tot*100):0,h=new Date().getHours();
const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{d:day(d),l:d.toLocaleDateString('fr',{weekday:'short'})}});
const vals=days.map(x=>S.sessions.filter(s=>s.d===x.d).reduce((a,s)=>a+s.m,0)),mx=Math.max(30,...vals);
const up=S.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).slice(0,5);
return`<h1>${h<12?'Sbeh el khir':h<18?'Nharek zin':'tri9 il nje7'}</h1><div class="g g4">
<div class="c"><div class="n">${tot}</div><div class="mu">Kol el mhemmet</div></div><div class="c"><div class="n">${done}</div><div class="mu">Kmelt</div></div>
<div class="c"><div class="n">${tot-done}</div><div class="mu">Mazelet</div></div><div class="c"><div class="n">${(mins(weekStart())/60).toFixed(1)}h</div><div class="mu">Tarkiz el jem3a</div></div></div>
<div class="c" style="margin-top:14px"><div class="row" style="justify-content:space-between;margin:0 0 6px"><b>ta9doum</b><span>${pct}%</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
<div class="g g2" style="margin-top:14px"><div class="c"><h3>Dqayeq tarkiz fi akhir 7 iyem</h3><div class="chart">${vals.map((v,i)=>`<div><i style="height:${v/mx*100}px"></i>${days[i].l}</div>`).join('')}</div></div>
<div class="c"><h3>Mawe3id jeya</h3>${up.length?up.map(t=>`<div class="it"><div>${esc(t.title)}<div class="mu">${t.due||'Ma famma mawe3id'}</div></div></div>`).join(''):emp('Ma famma chay mazel. Zid mohemma bech tebda.')}</div></div>`},
tasks(){let L=S.tasks.filter(t=>(flt==='all'||(flt==='done')===t.done)&&t.title.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
return`<h1>Mhemmet</h1><form class="c row" data-f="task"><input type="text" name="title" placeholder="Mohemma jdida" required maxlength="120"><select name="sub">${sopts()}</select><select name="pri"><option value="hi">3ali</option><option value="md" selected>Moutawasset</option><option value="lo">Ta7t</option></select><input type="date" name="due"><button class="btn p">Zid mohemma</button></form>
<div class="row"><input type="text" id="q" placeholder="Lawej fil mhemmet" value="${esc(q)}" aria-label="Lawej fil mhemmet"><select id="flt">${['all','pending','done'].map(o=>`<option value="${o}" ${o===flt?'selected':''}>${{all:'Lkol',pending:'Mazelet',done:'Kmelt'}[o]}</option>`).join('')}</select></div>
<div class="c">${L.length?L.map(t=>{const s=sub(t.sub),late=!t.done&&t.due&&t.due<today();return`<div class="it ${t.done?'done':''}"><input type="checkbox" data-a="tog" data-id="${t.id}" ${t.done?'checked':''} aria-label="Kmelt"><span class="dot" style="background:${s?s.color:'var(--mu)'}"></span><div><div class="t">${esc(t.title)}</div><div class="mu">${s?esc(s.name)+' · ':''}<span class="${t.pri}">${{hi:'3ali',md:'Moutawasset',lo:'Ta7t'}[t.pri]}</span>${t.due?' · '+t.due:''}${late?' · <b class="hi">Fet wa9tha</b>':''}</div></div><button class="btn" data-a="et" data-id="${t.id}">Beddel</button><button class="btn" data-a="dt" data-id="${t.id}">Fassakh</button></div>`}).join(''):emp('Ma famma hata mohemma. Zid wa7da fou9.')}</div>`},
subs(){return`<h1>El mawad</h1><form class="c row" data-f="sub"><input type="text" name="name" placeholder="Esm el madda" required maxlength="40"><input type="color" name="color" value="#8b5cf6" aria-label="Color"><input type="number" name="goal" min="1" max="60" value="5" aria-label="Hadaf el jem3a bil sa3at" title="Hadaf el jem3a (sa3at)"><button class="btn p">Zid madda</button></form>
<div class="g g2">${S.subjects.length?S.subjects.map(s=>{const ts=S.tasks.filter(t=>t.sub===s.id),dn=ts.filter(t=>t.done).length,hr=S.sessions.filter(x=>x.sub===s.id&&x.d>=weekStart()).reduce((a,x)=>a+x.m,0)/60,p=Math.min(100,Math.round(hr/s.goal*100));
return`<div class="c"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b><span class="dot" style="background:${s.color};display:inline-block"></span> ${esc(s.name)}</b><button class="btn" data-a="ds" data-id="${s.id}">Fassakh</button></div><div class="mu">Mhemmet ${dn}/${ts.length} · Tarkiz ${hr.toFixed(1)}h men ${s.goal}h</div><div class="bar" style="margin-top:8px"><i style="width:${p}%"></i></div></div>`}).join(''):`<div class="c">${emp('Ma famma hata madda. Zid lowla fou9.')}</div>`}</div>`},
timer(){const m=String(Math.floor(T.left/60)).padStart(2,'0'),s=String(T.left%60).padStart(2,'0'),tm=S.sessions.filter(x=>x.d===today()),sid=T.sub||'';
return`<h1>Chrono</h1><div class="c"><div class="mu" style="text-align:center">${T.mode==='focus'?'Wa9t tarkiz':'Raha'}</div><div class="clock" id="clk">${m}:${s}</div>
<div class="row" style="justify-content:center"><button class="btn p" data-a="${T.run?'pause':'start'}">${T.run?'Wa9ef':(T.left<(T.mode==='focus'?S.focus:S.brk)*60?'Kamel':'Ibda')}</button><button class="btn" data-a="reset">3awid mil louwil</button><button class="btn" data-a="mode">Rouh lil ${T.mode==='focus'?'ra7a':'tarkiz'}</button></div>
<div class="row" style="justify-content:center"><select id="tsub" aria-label="Subject">${sopts(sid)}</select><label class="mu">Tarkiz <input type="number" id="fo" min="1" max="120" value="${S.focus}" style="width:70px"></label><label class="mu">Raha <input type="number" id="br" min="1" max="60" value="${S.brk}" style="width:70px"></label><label class="mu"><input type="checkbox" id="snd" ${S.sound?'checked':''}> Sout</label></div></div>
<div class="g g4" style="margin-top:14px"><div class="c"><div class="n">${tm.length}</div><div class="mu">Jalsat lyoum</div></div><div class="c"><div class="n">${tm.reduce((a,x)=>a+x.m,0)}</div><div class="mu">Dqayeq lyoum</div></div></div>`},
grades(){let w=0,sc=0;S.grades.forEach(g=>{w+=g.coef;sc+=g.grade*g.coef});const avg=w?sc/w:null,tg=S.target||0;
return`<h1>Ne9at</h1><form class="c row" data-f="grade"><input type="text" name="name" placeholder="El madda" required maxlength="40"><input type="number" name="grade" min="0" max="20" step="0.01" placeholder="Note /20" required><input type="number" name="coef" min="0.1" step="0.1" value="1" aria-label="Mo3amel"><button class="btn p">Zid note</button></form>
<div class="g g4"><div class="c"><div class="n">${avg===null?'–':avg.toFixed(2)}</div><div class="mu">El moyenne /20</div></div><div class="c"><label class="mu">El moyenne el matlouba<br><input type="number" id="tg" min="0" max="20" step="0.1" value="${tg||''}" style="width:100%"></label>${avg!==null&&tg?`<div class="mu" style="margin-top:6px">${avg>=tg?'Wsalt lil hadaf':'Na9sek '+(tg-avg).toFixed(2)+' ne9a'}</div>`:''}</div></div>
<div class="c" style="margin-top:14px">${S.grades.length?S.grades.map(g=>`<div class="it"><div>${esc(g.name)}<div class="mu">Mo3amel ${g.coef}</div></div><b>${g.grade}</b><button class="btn" data-a="dg" data-id="${g.id}">Fassakh</button></div>`).join(''):emp('Zid ne9at bech tchouf el moyenne.')}</div>`},
notes(){const L=S.notes.filter(n=>(n.title+n.body).toLowerCase().includes(q.toLowerCase()));
return`<h1>Mlo7dhat</h1><form class="c" data-f="note"><div class="row"><input type="text" name="title" placeholder="Aanwen el mlo7dha" required maxlength="80"><select name="sub">${sopts()}</select></div><textarea name="body" placeholder="Okteb mlo7dhatek" aria-label="Note"></textarea><div class="row" style="margin:10px 0 0"><button class="btn p">A7fedh</button></div></form>
<div class="row" style="margin-top:14px"><input type="text" id="q" placeholder="Lawej fil mlo7dhat" value="${esc(q)}" aria-label="Lawej fil mlo7dhat"></div>
<div class="g g2">${L.length?L.map(n=>`<div class="c"><div class="row" style="justify-content:space-between;margin-bottom:4px"><b>${esc(n.title)}</b><button class="btn" data-a="dn" data-id="${n.id}">Fassakh</button></div><div class="mu">${sub(n.sub)?esc(sub(n.sub).name):'Bla madda'}</div><p style="white-space:pre-wrap;margin:8px 0 0">${esc(n.body)}</p></div>`).join(''):`<div class="c">${emp('Ma famma hata mlo7dha.')}</div>`}</div>`}};
/* ===== 3. RENDER: t3awed trassem el menu w el page ba3d koul taghyir ===== */
function nav(){$('#nav').innerHTML=`<div class="logo"><i>Study</i>Flow</div><div class="sl">Khattet. Rakkez. N7a99a9.</div>`+V.map(([k,l])=>`<button data-v="${k}" class="${k===view?'on':''}">${l}</button>`).join('')+`<button data-a="exp" style="margin-top:auto">7ammel el données</button><button data-a="theme">Mode ${S.theme==='dark'?'nhar':'lil'}</button>`}
function render(){document.documentElement.dataset.theme=S.theme;nav();$('#m').innerHTML=views[view]();}
function go(v){view=v;q='';render()}
/* ===== 4. TIMER: yesta3mel waqt el fin (Date.now) bech yebqa s7i7 7atta ki tab tnam ===== */
const chime=()=>{if(!S.sound)return;try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.2,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+1);o.start();o.stop(a.currentTime+1)}catch(e){}};
function tick(){const l=Math.max(0,Math.round((T.end-Date.now())/1000));T.left=l;const c=$('#clk');if(c)c.textContent=String(Math.floor(l/60)).padStart(2,'0')+':'+String(l%60).padStart(2,'0');document.title=(T.run?c?.textContent+' · ':'')+'StudyFlow';
if(l<=0){clearInterval(T.iv);T.run=false;if(T.mode==='focus'){S.sessions.push({d:today(),m:S.focus,sub:T.sub||''});save()}chime();T.mode=T.mode==='focus'?'break':'focus';T.left=(T.mode==='focus'?S.focus:S.brk)*60;if(view==='timer')render()}}
function stop(){clearInterval(T.iv);T.run=false}
/* ===== 5. EVENTS: listener wa7ed lkol noo3 (click/submit/input) y9ra data-a / data-f ===== */
document.addEventListener('click',e=>{const b=e.target.closest('[data-v],[data-a]');if(!b)return;if(b.dataset.v)return go(b.dataset.v);const a=b.dataset.a,id=b.dataset.id;
if(a==='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='studyflow-backup.json';l.click();URL.revokeObjectURL(u);return}
if(a==='theme')S.theme=S.theme==='dark'?'light':'dark';
else if(a==='tog'){const t=S.tasks.find(t=>t.id===id);t.done=!t.done}
else if(a==='dt')S.tasks=S.tasks.filter(t=>t.id!==id);
else if(a==='et'){const t=S.tasks.find(t=>t.id===id),n=prompt('Beddel el mohemma',t.title);if(n&&n.trim())t.title=n.trim().slice(0,120)}
else if(a==='ds'){S.subjects=S.subjects.filter(s=>s.id!==id);S.tasks.forEach(t=>t.sub===id&&(t.sub=''));S.notes.forEach(t=>t.sub===id&&(t.sub=''))}
else if(a==='dg')S.grades=S.grades.filter(g=>g.id!==id);
else if(a==='dn')S.notes=S.notes.filter(n=>n.id!==id);
else if(a==='start'){T.end=Date.now()+T.left*1000;T.run=true;T.iv=setInterval(tick,250)}
else if(a==='pause')stop();
else if(a==='reset'){stop();T.left=(T.mode==='focus'?S.focus:S.brk)*60}
else if(a==='mode'){stop();T.mode=T.mode==='focus'?'break':'focus';T.left=(T.mode==='focus'?S.focus:S.brk)*60}
save();render()});
document.addEventListener('submit',e=>{const f=e.target.dataset.f;if(!f)return;e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
if(f==='task')S.tasks.push({id:uid(),title:d.title.trim(),sub:d.sub,pri:d.pri,due:d.due,done:false});
if(f==='sub')S.subjects.push({id:uid(),name:d.name.trim(),color:d.color,goal:+d.goal||5});
if(f==='grade')S.grades.push({id:uid(),name:d.name.trim(),grade:Math.min(20,Math.max(0,+d.grade)),coef:+d.coef||1});
if(f==='note')S.notes.unshift({id:uid(),title:d.title.trim(),body:d.body,sub:d.sub});
save();render()});
document.addEventListener('input',e=>{const t=e.target;
if(t.id==='q'){q=t.value;const p=t.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)}
else if(t.id==='flt'){flt=t.value;render()}
else if(t.id==='tg'){S.target=+t.value;save()}
else if(t.id==='fo'||t.id==='br'){const v=Math.min(120,Math.max(1,+t.value||25));t.id==='fo'?S.focus=v:S.brk=v;save();if(!T.run){T.left=(T.mode==='focus'?S.focus:S.brk)*60;const c=$('#clk');if(c)c.textContent=fmt(T.left)}}
else if(t.id==='snd'){S.sound=t.checked;save()}
else if(t.id==='tsub')T.sub=t.value});
render(); // awwel rasm ki tet7al el page
