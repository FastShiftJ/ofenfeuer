'use strict';
/* Spielstand, Regeln und Aktionen */
const $ = id => document.getElementById(id);
const SAVE = 'ofenfeuer.save.v1';
const newBranch = () => ({ups:[], decor:[], ratings:[]});
const fresh = () => ({v:2, day:1, money:0, best:0, sfx:true, music:true, branch:0, branches:[newBranch(),null], ings:[], ach:[],
  stats:{served:0,perfect:0,rushed:0,critics:0}, regulars:{}});

// Liest auch Spielstände der ersten Version (ohne Filialen)
function migrate(raw){
  if(!raw||!Number.isFinite(raw.day)||!Number.isFinite(raw.money)) return fresh();
  if(raw.v===2) return {...fresh(), ...raw};
  const s=fresh(); s.day=raw.day; s.money=raw.money; s.best=raw.best||0;
  s.sfx=s.music=raw.sound!==false;
  s.branches[0].ups=Array.isArray(raw.ups)?raw.ups:[];
  return s;
}
let save=fresh(), canStore=true;
try{ save=migrate(JSON.parse(localStorage.getItem(SAVE))) }catch(e){ canStore=false }
const persist = () => { try{ localStorage.setItem(SAVE, JSON.stringify(save)); canStore=true }catch(e){ canStore=false } };

let S=null, mode='menu';
const branch = () => save.branches[save.branch];
const has = id => branch().ups.includes(id);
const deco = key => DECOR.filter(d=>branch().decor.includes(d.id)).reduce((a,d)=>a+(d[key]||0),0);
const slotCount = () => has('slot4')?4:has('slot3')?3:2;
const seatCount = () => has('tisch6')?6:has('tisch5')?5:4;
const reputation = (b=branch()) => b.ratings.length?avg(b.ratings):0;
const bakeAt = () => has('turbo')?6.75:9;              // ab hier fertig
const burnAt = () => bakeAt() + (has('stein')?9:6);    // ab hier verbrannt
const euro = v => v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const rnd = a => a[Math.random()*a.length|0];
const hasIng = k => !(k in EXTRA_INGS) || save.ings.includes(k);
const card = (day=save.day) => MENU.filter(m=>m[1]<=day && m[3].split(' ').every(hasIng));
const recipe = g => MENU[g.m][3].split(' ');
const matches = (tops,g) => { const r=recipe(g); return r.length===tops.length && r.every(k=>tops.includes(k)) };
const stage = p => p.bake<bakeAt()?0:p.bake<burnAt()?1:2;
const tone = p => Math.min(1, p.bake/bakeAt()*.85 + Math.max(0,p.bake-bakeAt())/(burnAt()-bakeAt())*.15);

function newDay(){
  const backup=JSON.stringify(save); // für „Tag abbrechen“
  S={t:0, next:1, id:0, board:[], seats:Array(seatCount()).fill(null), oven:Array(slotCount()).fill(null), pass:[null,null,null],
     // Kritiker: ab Tag 3 meistens einer pro Tag, irgendwann in der Mitte
     critic: save.day>=3&&Math.random()<.75 ? 30+Math.random()*90 : Infinity, backup,
     st:{served:0,lost:0,burnt:0,revenue:0,tips:0,goods:0,stars:[]}};
  mode='play'; closeScreen(); say(`${BRANCHES[save.branch].name}: Der Ofen ist heiß.`); renderAll(); Sound.music(true);
}

function pickGuest(){
  const menu=card(), B=BRANCHES[save.branch];
  const here=S.seats.filter(Boolean).map(g=>g.reg);
  let type='normal', reg=null, m=rnd(menu);
  if(S.t>=S.critic){ type='kritiker'; S.critic=Infinity }
  else{
    const r=Math.random(), known=REGULARS.filter(p=>!here.includes(p.id)&&menu.some(m=>m[0]===p.fav));
    if(save.day>=2&&r<B.rush) type='eilig';
    else if(save.day>=2&&r<B.rush+.16&&known.length){ type='stamm'; const p=rnd(known); reg=p.id; m=menu.find(x=>x[0]===p.fav) }
  }
  return {type, reg, m:MENU.indexOf(m)};
}
function spawn(){
  const free=S.seats.map((s,i)=>s?-1:i).filter(i=>i>=0);
  if(!free.length) return false;
  const g=pickGuest();
  const factor={normal:1,eilig:.55,kritiker:.9,stamm:1.3}[g.type];
  const max=Math.max(34,62-save.day*4)*factor*(has('bank')?1.25:1)*(1+deco('wait'));
  const face=g.reg?REGULARS.find(p=>p.id===g.reg).face:
    {skin:rnd(['#f4cda8','#e0a878','#b9774e','#8a5434','#f7dcc4']), col:rnd(['#2a1a14','#6b3f22','#d9a441','#a8432a','#c9c4bc']), shirt:g.type==='kritiker'?'#3b2a55':rnd(['#4f8fb0','#7fb24a','#d65a7c','#e8b414','#8b6cc4']), hair:Math.random()*4|0};
  S.seats[rnd(free)]={...g, id:++S.id, wait:max, max, mood:0, done:0, face};
  if(g.type==='kritiker'){ Sound.jingle([523,415,523]); say('Ein Kritiker ist da! Er verzeiht nur perfekt Gebackenes.') }
  else if(g.type==='eilig'){ Sound.jingle([880,880,1175]) }
  else Sound.jingle([660,880]);
  return true;
}
const arrivalGap = () => {
  const rep=reputation()||4;
  return Math.max(5,12.5-save.day) * (1.6-rep*.15) * (1-.07*(seatCount()-4)) * (1-deco('crowd')) * (.8+Math.random()*.4);
};
function rate(stars, weight=1){
  const b=branch();
  for(let i=0;i<weight;i++){ b.ratings.push(stars); S.st.stars.push(stars) }
  b.ratings=b.ratings.slice(-60);
}
function checkAchievements(report){
  ACHIEVEMENTS.forEach(([id,name,,check])=>{
    if(!save.ach.includes(id) && save.branches.some(b=>b&&check(save,b,report))){
      save.ach.push(id); toast('Erfolg: '+name); Sound.jingle([784,988,1175,1568]);
    }
  });
}

function toggleIng(k){
  if(mode!=='play'||!hasIng(k)) return;
  const i=S.board.indexOf(k); i<0?S.board.push(k):S.board.splice(i,1);
  Sound.sfx(300+Object.keys(ING).indexOf(k)*35,.05); renderBoard();
}
function toOven(){
  if(mode!=='play'||!S.board.length) return;
  const i=S.oven.indexOf(null);
  if(i<0) return say('Alle Ofenkammern sind belegt. Hol erst eine Pizza raus.',true);
  S.st.goods+=.6+S.board.reduce((a,k)=>a+ING[k][1]*.6,0);
  S.oven[i]={tops:S.board, bake:0}; S.board=[];
  Sound.sfx(160,.2); say('Ab in den Ofen.'); renderBoard(); renderOven();
}
function takeOut(i){
  if(mode!=='play') return;
  const p=S.oven[i]; if(!p) return;
  const st=stage(p);
  if(st===0) return say('Noch roh. Warte, bis die Kammer grün leuchtet.',true);
  if(st===2){ S.oven[i]=null; S.st.burnt++; Sound.sfx(110,.3); say('Verbrannt. Die landet im Eimer.',true); return renderOven() }
  const j=S.pass.indexOf(null);
  if(j<0) return say('Die Ausgabe ist voll. Serviere oder wirf eine Pizza weg.',true);
  S.pass[j]={tops:p.tops, perfect:p.bake<bakeAt()+(burnAt()-bakeAt())/2, tone:tone(p)};
  S.oven[i]=null; Sound.sfx(740,.1);
  say(S.seats.some(g=>g&&!g.done&&matches(p.tops,g))?'Duftet! Tipp den leuchtenden Gast an.':'Diese Pizza hat niemand bestellt.');
  renderOven(); renderPass(); markReady();
}
function serve(i){
  if(mode!=='play') return;
  const g=S.seats[i]; if(!g||g.done) return;
  // Kritiker bekommt bevorzugt eine perfekte Pizza
  let j=S.pass.findIndex(p=>p&&p.perfect&&matches(p.tops,g));
  if(j<0) j=S.pass.findIndex(p=>p&&matches(p.tops,g));
  if(j<0) return say(`${MENU[g.m][0]}: ${recipe(g).map(k=>ING[k][0]).join(', ')}`);
  const p=S.pass[j], f=g.wait/g.max, price=MENU[g.m][2]*BRANCHES[save.branch].price;
  let stars=Math.max(2, 3+(f>.5)+p.perfect-(f<.25));
  let factor=.3*f+(p.perfect?.1:0);
  if(g.type==='eilig') factor*=1.8;
  if(g.type==='kritiker'){ stars=p.perfect&&f>.3?5:2; factor=stars===5?1:0 }
  if(g.type==='stamm') factor+=Math.min(.3,(save.regulars[g.reg]||0)*.05);
  const tip=Math.round(price*factor*(has('glas')?1.4:1)*(1+deco('tip'))*10)/10;
  S.pass[j]=null; S.st.served++; S.st.revenue+=price; S.st.tips+=tip; save.money+=price+tip;
  save.stats.served++; if(p.perfect) save.stats.perfect++;
  if(g.type==='eilig') save.stats.rushed++;
  if(g.type==='kritiker'&&stars===5) save.stats.critics++;
  if(g.type==='stamm') save.regulars[g.reg]=(save.regulars[g.reg]||0)+1;
  rate(stars, g.type==='kritiker'?5:1);
  g.done=1.1; g.mood=0; g.stars=stars;
  say(`${'★'.repeat(stars)}  +${euro(price)}${tip?` und ${euro(tip)} Trinkgeld`:''}`, g.type==='kritiker'&&stars<5);
  Sound.jingle([988,1319]);
  checkAchievements(); renderPass(); renderGuests(); renderHud();
}
function discard(j){
  if(mode!=='play') return;
  S.pass[j]=null; say('Pizza weggeworfen.'); renderPass(); markReady();
}

function update(dt){
  S.t+=dt;
  let dirty=false;
  // In den letzten 25 Sekunden kommt niemand mehr herein
  if(S.t<DAY-25){
    S.next-=dt;
    if(S.next<=0){ const came=spawn(); dirty=came; S.next=came?arrivalGap():2 }
  }
  S.seats.forEach((g,i)=>{
    if(!g) return;
    if(g.done){ g.done-=dt; if(g.done<=0){S.seats[i]=null;dirty=true} return }
    g.wait-=dt;
    const mood=g.wait>g.max*.55?0:g.wait>g.max*.25?1:2;
    if(mood!==g.mood){g.mood=mood;dirty=true}
    if(g.wait<=0){
      S.seats[i]=null; S.st.lost++; dirty=true; Sound.sfx(130,.25);
      rate(1, g.type==='kritiker'?5:1);
      say(g.type==='kritiker'?'Der Kritiker ist gegangen. Das wird ein Verriss.':'Ein Gast ist verärgert gegangen.',true);
    }
  });
  S.oven.forEach(p=>{
    if(!p) return;
    const before=stage(p); p.bake=Math.min(burnAt()+.01,p.bake+dt);
    const after=stage(p);
    if(after!==before) after===1?Sound.sfx(1046,.2):Sound.sfx(120,.4);
    const late=after===1&&p.bake>burnAt()-2.5, key=Math.floor(tone(p)*10)+after*100+late*1000;
    if(key!==p.shade){p.shade=key; S.ovenDirty=true}
  });
  if(dirty) renderGuests();
  if(S.ovenDirty){S.ovenDirty=false;renderOven()}
  if(S.t>=DAY) endDay();
}

// Die nicht gespielte Filiale läuft mit und liefert Gewinn ab
function branchIncome(){
  const other=save.branches[1-save.branch];
  if(!other) return 0;
  return Math.round((20+9*other.ups.length+4*other.decor.length)*((reputation(other)||4)/4));
}
function endDay(){
  mode='report'; S.t=DAY; renderBars(); Sound.music(false);
  const t=S.st, open=S.seats.filter(g=>g&&!g.done).length;
  const goods=Math.round(t.goods*100)/100, income=branchIncome(), profit=t.revenue+t.tips-goods+income;
  save.money=Math.max(0,Math.round((save.money-goods+income)*100)/100);
  const record=profit>save.best; if(record) save.best=profit;
  const done=save.day; save.day++;
  const news=card().filter(m=>m[1]===save.day).map(m=>m[0]);
  checkAchievements(t);
  S.report={done, open, goods, income, profit, record, news, rating:t.stars.length?avg(t.stars):0};
  persist(); showReport();
}
