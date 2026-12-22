'use strict';
/* Anzeige, Menüs und Start */
let toastTimer=0, toastQueue=[];
function toast(text){
  toastQueue.push(text);
  if(!toastTimer) nextToast();
}
function nextToast(){
  const t=toastQueue.shift();
  $('toast').hidden=!t; if(!t){toastTimer=0;return}
  $('toast').textContent=t; toastTimer=setTimeout(nextToast,2600);
}
function say(text,bad){ $('msg').textContent=text; $('msg').style.color=bad?'var(--alarm)':'var(--ember)' }
const starsText = v => '★'.repeat(Math.round(v))+'☆'.repeat(5-Math.round(v));
const oneDigit = v => v.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});

function renderHud(){
  document.body.dataset.branch=save.branch;
  $('dayLbl').textContent='Tag '+(S&&S.report?S.report.done:save.day);
  $('cash').textContent=Math.floor(save.money)+' €';
  const r=reputation(); $('rep').textContent='★ '+(r?oneDigit(r):'–');
  const left=Math.max(0,Math.ceil(DAY-(S?S.t:0)));
  $('clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  $('mute').textContent=save.sfx||save.music?'♪':'✕';
}
function renderGuests(){
  const box=$('guests'), n=S?S.seats.length:seatCount();
  if(box.children.length!==n){ box.innerHTML=''; for(let i=0;i<n;i++){const b=document.createElement('button');b.onclick=()=>serve(i);box.append(b)} }
  box.classList.toggle('many',n>4);
  const cloth=branch().decor.includes('tuch')?' cloth':'';
  [...box.children].forEach((el,i)=>{
    const g=S&&S.seats[i];
    // Inhalt nur bei Änderung ersetzen, damit Antippen nie ins Leere geht
    const key=g?[S.backup.length,g.id,g.mood,g.done>0].join():'';
    if(el.dataset.key===key && el.className) return;
    el.dataset.key=key;
    if(!g){el.className='seat empty';el.innerHTML='frei';el.disabled=true;el.setAttribute('aria-label','Freier Tisch');return}
    el.disabled=false; el.className='seat'+cloth+(g.done?' bye':'');
    const reg=g.reg&&REGULARS.find(p=>p.id===g.reg);
    const tag={eilig:'⚡ Eilig',kritiker:'Kritiker',stamm:reg?'♥ '+reg.name:''}[g.type];
    el.setAttribute('aria-label',`${tag||'Gast'} bestellt ${MENU[g.m][0]}: ${recipe(g).map(k=>ING[k][0]).join(', ')}`);
    el.innerHTML=(tag?`<span class="tag ${g.type}">${tag}</span>`:'')+faceSvg(g.face,g.mood,g.type==='kritiker')
      +`<span class="ticket">${g.done?`<b>Grazie!</b><span>${'★'.repeat(g.stars)}</span>`:`<b>${MENU[g.m][0]}</b><span class="need">${recipe(g).map(iconSvg).join('')}</span><span class="bar"><i></i></span>`}</span>`;
  });
  markReady();
}
function markReady(){
  [...$('guests').children].forEach((el,i)=>{const g=S&&S.seats[i];el.classList.toggle('ready',!!(g&&!g.done&&S.pass.some(p=>p&&matches(p.tops,g))))});
}
function renderOven(){
  const box=$('oven'), n=S?S.oven.length:slotCount();
  box.style.setProperty('--slots',n);
  if(box.children.length!==n){ box.innerHTML=''; for(let i=0;i<n;i++){const b=document.createElement('button');b.onclick=()=>takeOut(i);
    b.innerHTML='<span class="meter" hidden><em></em><i></i></span><span class="art" style="display:contents"></span><span class="lbl"></span>';box.append(b)} }
  [...box.children].forEach((el,i)=>{
    const p=S&&S.oven[i], st=p?stage(p):-1, late=p&&st===1&&p.bake>burnAt()-2.5;
    el.className='slot'+(late?' late':st===1?' good':'');
    const label=!p?'leer':st===0?'backt …':late?'Raus damit!':st===1?'fertig':'verbrannt';
    el.querySelector('.lbl').textContent=label;
    el.querySelector('.art').innerHTML=p?pizzaSvg(p.tops,tone(p),st===2):'';
    el.querySelector('.meter').hidden=!p;
    el.setAttribute('aria-label',`Ofenkammer ${i+1}: ${label}`);
  });
}
function renderPass(){
  const box=$('pass');
  box.innerHTML='';
  for(let j=0;j<3;j++){
    const p=S&&S.pass[j], b=document.createElement('button');
    b.className='tray'+(p?' full':''); b.disabled=!p;
    b.innerHTML=p?pizzaSvg(p.tops,p.tone)+'<u aria-hidden="true">✕</u>':'Ausgabe';
    b.setAttribute('aria-label',p?'Pizza wegwerfen':'Freier Ausgabeplatz');
    b.onclick=()=>discard(j);
    box.append(b);
  }
}
function renderBoard(){
  const tops=S?S.board:[];
  $('board').innerHTML=pizzaSvg(tops);
  $('bake').disabled=!tops.length;
  [...$('ings').children].forEach(b=>{ b.hidden=!hasIng(b.dataset.k); b.setAttribute('aria-pressed',tops.includes(b.dataset.k)) });
}
function renderBars(){
  if(!S) return;
  [...$('guests').children].forEach((el,i)=>{
    const g=S.seats[i], bar=el.querySelector('.bar i'); if(!g||!bar) return;
    const f=Math.max(0,g.wait/g.max); bar.style.width=f*100+'%'; bar.style.background=f>.55?'var(--basil)':f>.25?'var(--ember)':'var(--alarm)';
  });
  [...$('oven').children].forEach((el,i)=>{
    const p=S.oven[i]; if(!p) return;
    const em=el.querySelector('em');
    em.style.left=bakeAt()/burnAt()*100+'%'; em.style.right='0';
    el.querySelector('.meter i').style.width=Math.min(1,p.bake/burnAt())*100+'%';
  });
  $('daybar').firstElementChild.style.width=Math.min(100,S.t/DAY*100)+'%';
  renderHud();
}
function renderAll(){
  $('decor').innerHTML=decorSvg(branch().decor);
  renderGuests(); renderOven(); renderPass(); renderBoard(); renderHud(); renderBars();
}

/* ---------- Bildschirme ---------- */
function screen(html){
  const v=$('veil'); v.innerHTML=`<div class="card" role="dialog" aria-modal="true">${html}</div>`; v.hidden=false; v.scrollTop=0; $('app').inert=true;
  const b=v.querySelector('.go'); if(b) b.focus({preventScroll:true});
}
function closeScreen(){ $('veil').hidden=true; $('app').inert=false }
const on = (sel,fn) => $('veil').querySelectorAll(sel).forEach(el=>el.onclick=()=>fn(el));
function start(){ Sound.unlock(); newDay() }
function goHub(){ S=null; renderAll(); showHub() }

const toggles = () => `<div class="toggles"><button data-snd="music" aria-pressed="${save.music}">♫ Musik ${save.music?'an':'aus'}</button><button data-snd="sfx" aria-pressed="${save.sfx}">♪ Effekte ${save.sfx?'an':'aus'}</button></div>`;
function setSound(key,value){
  save[key]=value; Sound.on[key]=value; Sound.unlock();
  // Mitten am Tag nur die Ton-Einstellung speichern, nicht den Rest
  if(mode==='play'||mode==='pause'){
    try{ const o=migrate(JSON.parse(localStorage.getItem(SAVE))); o[key]=value; localStorage.setItem(SAVE,JSON.stringify(o)) }catch(e){}
  }else persist();
  Sound.music(save.music&&mode!=='pause'&&mode!=='report');
  renderHud();
}

let tab='laden';
function showHub(){
  mode='menu';
  const b=branch(), B=BRANCHES[save.branch], first=save.day===1&&!save.stats.served&&!b.ups.length;
  const tabs=[['laden','Laden'],['shop','Shop'],['filialen','Filialen'],['erfolge','Erfolge']];
  screen(`<h1>Ofenfeuer</h1><p class="center">Ein Pizzeria-Spiel von <b>Fast-Shift_J Studios</b></p>
  <div class="tabs" role="tablist">${tabs.map(([id,n])=>`<button role="tab" data-tab="${id}" aria-selected="${tab===id}">${n}</button>`).join('')}</div>
  <div class="panel">${{laden:panelHome,shop:panelShop,filialen:panelBranches,erfolge:panelAch}[tab](first)}</div>
  <button class="go" id="play">${first?'Laden öffnen':`Tag ${save.day} öffnen · ${B.name}`}</button>
  ${canStore?'':'<p class="center">Dein Browser blockiert das Speichern. Der Fortschritt geht beim Schließen verloren.</p>'}`);
  $('play').onclick=start;
  on('[data-tab]',el=>{tab=el.dataset.tab;Sound.unlock();Sound.music(true);showHub()});
  on('[data-snd]',el=>{setSound(el.dataset.snd,!save[el.dataset.snd]);showHub()});
  on('[data-buy]',el=>buy(el.dataset.buy,el.dataset.id));
  on('[data-go]',el=>{save.branch=+el.dataset.go;persist();renderAll();showHub()});
  on('#reset',confirmReset);
}
function panelHome(first){
  if(first) return `<ol><li>Tipp die Zutaten an, die auf dem Bon stehen.</li><li>Schieb die Pizza in den Ofen und hol sie raus, wenn die Kammer <b>grün</b> leuchtet.</li><li>Tipp den leuchtenden Gast an. Gute und schnelle Pizzen bringen Sterne und Trinkgeld.</li></ol>${toggles()}`;
  const r=reputation();
  return `<table><tr><td>Kasse</td><td>${euro(save.money)}</td></tr><tr><td>Ruf in ${BRANCHES[save.branch].name}</td><td>${r?starsText(r)+' '+oneDigit(r):'noch keine'}</td></tr>
  <tr><td>Bester Tag</td><td>${euro(save.best)}</td></tr></table>
  <h3>Gäste</h3>
  <p><b>⚡ Eilige</b> warten kurz und geben viel Trinkgeld.<br><b>Kritiker</b> (ab Tag 3) wollen perfekt Gebackenes. Ihre Bewertung zählt fünffach.<br><b>♥ Stammgäste</b> sind geduldig und werden mit jedem Besuch großzügiger.</p>
  ${toggles()}<button class="link" id="reset">Neu anfangen</button>`;
}
function item(name,text,cost,owned,kind,id,lock){
  return `<div class="up${owned?' done':''}${lock?' locked':''}"><div><b>${name}</b><small>${lock||text}</small></div>${owned?'<b>✓</b>':`<button data-buy="${kind}" data-id="${id}" ${lock||save.money<cost?'disabled':''}>${cost} €</button>`}</div>`;
}
function panelShop(){
  const b=branch();
  const ups=g=>UPGRADES.filter(u=>u.group===g).map(u=>item(u.name,u.text,u.cost,b.ups.includes(u.id),'up',u.id,
    u.needs&&!b.ups.includes(u.needs)?'Erst: '+UPGRADES.find(x=>x.id===u.needs).name:'')).join('');
  return `<p>In der Kasse: <b>${euro(save.money)}</b> · Filiale ${BRANCHES[save.branch].name}</p>
  <h3>Ofen</h3>${ups('ofen')}<h3>Tische und Service</h3>${ups('tische')}
  <h3>Neue Zutaten</h3>${Object.entries(EXTRA_INGS).map(([k,c])=>item(ING[k][0],'Pizza '+MENU.find(m=>m[3].split(' ').includes(k))[0]+' · für alle Filialen',c,save.ings.includes(k),'ing',k)).join('')}
  <h3>Deko</h3>${DECOR.map(d=>item(d.name,d.text,d.cost,b.decor.includes(d.id),'deko',d.id)).join('')}`;
}
function panelBranches(){
  return BRANCHES.map((B,i)=>{
    const b=save.branches[i];
    let action, info=B.text;
    if(!b){
      action=`<button data-buy="filiale" data-id="${i}" ${save.money<B.cost||save.day<B.minDay?'disabled':''}>${B.cost} €</button>`;
      info+=save.day<B.minDay?` Ab Tag ${B.minDay}.`:'';
    }else{
      const r=reputation(b); info+=r?` Ruf ${oneDigit(r)} ★.`:' Noch ohne Ruf.';
      action=save.branch===i?'<b>Hier bist du</b>':`<button data-go="${i}">Wechseln</button>`;
    }
    return `<div class="up"><div><b>${B.name}</b><small>${info}</small></div>${action}</div>`;
  }).join('')+'<p>Mit zwei Filialen führst du eine selbst. Die andere läuft mit und liefert jeden Abend Gewinn ab, je besser ausgebaut und bewertet, desto mehr. Jede Filiale hat eigene Ausbauten, Deko und Sterne.</p>';
}
function panelAch(){
  return `<p><b>${save.ach.length} von ${ACHIEVEMENTS.length}</b> freigeschaltet</p>`+ACHIEVEMENTS.map(([id,n,t])=>
    `<div class="up${save.ach.includes(id)?'':' locked'}"><div><b>${n}</b><small>${t}</small></div><b>${save.ach.includes(id)?'✓':'–'}</b></div>`).join('');
}
function buy(kind,id){
  const b=branch();
  let cost, apply;
  if(kind==='up'){ const u=UPGRADES.find(u=>u.id===id); if(b.ups.includes(id)||(u.needs&&!b.ups.includes(u.needs))) return; cost=u.cost; apply=()=>b.ups.push(id) }
  else if(kind==='deko'){ if(b.decor.includes(id)) return; cost=DECOR.find(d=>d.id===id).cost; apply=()=>b.decor.push(id) }
  else if(kind==='ing'){ if(save.ings.includes(id)) return; cost=EXTRA_INGS[id]; apply=()=>save.ings.push(id) }
  else { const B=BRANCHES[id]; if(save.branches[id]||save.day<B.minDay) return; cost=B.cost; apply=()=>{save.branches[id]=newBranch()} }
  if(save.money<cost) return;
  save.money=Math.round((save.money-cost)*100)/100; apply(); Sound.unlock(); Sound.jingle([880,1175]);
  checkAchievements(); persist(); renderAll();
  const y=$('veil').scrollTop; showHub(); $('veil').scrollTop=y;
}
function confirmReset(){
  screen(`<h3>Wirklich neu anfangen?</h3><p>Geld, Filialen, Ausbauten und Erfolge werden gelöscht.</p><button class="go" id="no">Behalten</button><button class="link" id="yes">Fortschritt löschen</button>`);
  $('no').onclick=showHub;
  $('yes').onclick=()=>{save={...fresh(),sfx:save.sfx,music:save.music};persist();tab='laden';goHub()};
}
function showReport(){
  const t=S.st, r=S.report;
  screen(`<h3 class="center">Feierabend, Tag ${r.done}</h3>
  <div class="stars" aria-label="${r.rating?oneDigit(r.rating):0} von 5 Sternen">${starsText(r.rating)}</div>
  <p class="center">${r.rating?`Tagesbewertung ${oneDigit(r.rating)}`:'Keine Bewertungen'}</p>
  <table><tr><td>Zufriedene Gäste</td><td>${t.served}</td></tr><tr><td>Verärgert gegangen</td><td>${t.lost}</td></tr>
  ${r.open?`<tr><td>Bei Ladenschluss noch hungrig</td><td>${r.open}</td></tr>`:''}<tr><td>Verbrannte Pizzen</td><td>${t.burnt}</td></tr>
  <tr><td>Umsatz</td><td>${euro(t.revenue)}</td></tr><tr><td>Trinkgeld</td><td>${euro(t.tips)}</td></tr><tr><td>Wareneinsatz</td><td>−${euro(r.goods)}</td></tr>
  ${r.income?`<tr><td>Andere Filiale</td><td>${euro(r.income)}</td></tr>`:''}
  <tr class="sum"><td>Gewinn</td><td>${euro(r.profit)}</td></tr></table>
  ${r.record&&r.done>1?'<p class="center"><b>Dein bisher bester Tag!</b></p>':''}
  ${r.news.length?`<p class="center">Neu auf der Karte: <b>${r.news.join(', ')}</b></p>`:''}
  <button class="go" id="next">Weiter zum Shop</button>`);
  $('next').onclick=()=>{tab='shop';goHub()};
}
function pause(){
  if(mode!=='play') return;
  mode='pause'; Sound.music(false);
  const draw=()=>{
    screen(`<h3 class="center">Pause</h3><button class="go" id="resume">Weiterbacken</button>${toggles()}<p class="center"><button class="link" id="quit">Tag abbrechen</button></p><p class="center">Ein abgebrochener Tag wird nicht gespeichert.</p>`);
    $('resume').onclick=()=>{closeScreen();mode='play';Sound.unlock();Sound.music(true)};
    $('quit').onclick=()=>{ const {sfx,music}=save; save={...JSON.parse(S.backup),sfx,music}; goHub() };
    on('[data-snd]',el=>{setSound(el.dataset.snd,!save[el.dataset.snd]);draw()});
  };
  draw();
}

/* ---------- Start ---------- */
for(const k in ING){
  const b=document.createElement('button'); b.className='ing'; b.dataset.k=k; b.innerHTML=iconSvg(k)+ING[k][0];
  b.onclick=()=>toggleIng(k); $('ings').append(b);
}
$('bake').onclick=toOven;
$('trash').onclick=()=>{ if(mode==='play'){S.board=[];renderBoard()} };
$('pause').onclick=pause;
$('mute').onclick=()=>{ const v=!(save.sfx||save.music); setSound('sfx',v); setSound('music',v) };
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ pause(); Sound.music(false) } });
// Browser erlauben Ton erst nach der ersten Berührung
addEventListener('pointerdown',()=>{ Sound.unlock(); if(mode!=='pause'&&mode!=='report') Sound.music(true) },{once:true});

let last=performance.now();
function loop(now){
  const dt=Math.min(.1,(now-last)/1000); last=now;
  if(mode==='play'){ update(Math.max(0,dt)); if(mode==='play') renderBars() }
  requestAnimationFrame(loop);
}
function boot(d){
  const resume=d&&d.S&&d.save&&d.save.v===2;
  if(resume){ save=d.save; S=d.S }
  Sound.on.sfx=save.sfx; Sound.on.music=save.music;
  renderAll();
  if(!resume) showHub();
  else if(S.report){ mode='report'; showReport() }
  else { mode='play'; pause() }
  requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot?.(()=>S?{S,save}:{});
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data??{});
