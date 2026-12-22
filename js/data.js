'use strict';
/* Alle Zahlen und Listen: hier lässt sich das Spiel balancieren. */
const DAY = 180;

// id: [Name, Wareneinsatz]
const ING = {
  sosse:['Soße',.4], kaese:['Mozzarella',.8], basilikum:['Basilikum',.2], salami:['Salami',.9], pilze:['Pilze',.6],
  schinken:['Schinken',1], paprika:['Paprika',.5], zwiebeln:['Zwiebeln',.3], oliven:['Oliven',.6], ananas:['Ananas',.7],
  rucola:['Rucola',.5], thunfisch:['Thunfisch',1.1], gorgonzola:['Gorgonzola',1.2], chili:['Chili',.4]
};
// Diese Zutaten müssen erst gekauft werden (gelten für beide Filialen)
const EXTRA_INGS = {rucola:80, thunfisch:140, gorgonzola:200, chili:110};

// [Name, ab Tag, Preis, Belag]
const MENU = [
  ['Margherita',1,7,'sosse kaese basilikum'], ['Salami',1,8.5,'sosse kaese salami'], ['Funghi',1,8,'sosse kaese pilze'],
  ['Prosciutto',2,9,'sosse kaese schinken'], ['Diavola',2,10,'sosse kaese salami paprika'],
  ['Hawaii',3,10.5,'sosse kaese schinken ananas'], ['Vegetaria',3,10.5,'sosse kaese pilze paprika zwiebeln'],
  ['Capricciosa',4,12,'sosse kaese schinken pilze oliven'], ['Bianca',5,9.5,'kaese zwiebeln oliven basilikum'],
  ['Rucola',1,11,'sosse kaese schinken rucola'], ['Tonno',1,12,'sosse kaese thunfisch zwiebeln'],
  ['Gorgonzola',1,13,'kaese gorgonzola pilze'], ['Inferno',1,12.5,'sosse kaese salami chili']
];

// Ausbauten gelten pro Filiale
const UPGRADES = [
  {id:'slot3', group:'ofen', name:'Größerer Ofen', text:'Dritte Ofenkammer', cost:90},
  {id:'slot4', group:'ofen', name:'Riesenofen', text:'Vierte Ofenkammer', cost:220, needs:'slot3'},
  {id:'stein', group:'ofen', name:'Schamottstein', text:'Pizzen verbrennen 3 Sekunden später', cost:120},
  {id:'turbo', group:'ofen', name:'Buchenholz', text:'Der Ofen backt 25 % schneller', cost:150},
  {id:'tisch5', group:'tische', name:'Fünfter Tisch', text:'Ein Gast mehr gleichzeitig', cost:130},
  {id:'tisch6', group:'tische', name:'Sechster Tisch', text:'Noch ein Gast mehr', cost:240, needs:'tisch5'},
  {id:'bank',  group:'tische', name:'Gepolsterte Bank', text:'Gäste warten 25 % länger', cost:100},
  {id:'glas',  group:'tische', name:'Trinkgeldglas', text:'40 % mehr Trinkgeld', cost:130}
];
// Deko gilt pro Filiale und ist oben im Laden zu sehen
const DECOR = [
  {id:'pflanze', name:'Olivenbäumchen', text:'Gäste warten 5 % länger', cost:60, wait:.05},
  {id:'tuch', name:'Karierte Tischdecken', text:'5 % mehr Trinkgeld', cost:70, tip:.05},
  {id:'bild', name:'Gemälde vom Vulkan', text:'5 % mehr Trinkgeld', cost:110, tip:.05},
  {id:'licht', name:'Lichterkette', text:'Gäste warten 8 % länger', cost:140, wait:.08},
  {id:'roller', name:'Roter Motorroller', text:'10 % mehr Gäste', cost:260, crowd:.1}
];

const BRANCHES = [
  {name:'Altstadt', price:1, rush:.14, text:'Deine erste Pizzeria.'},
  {name:'Am Hafen', price:1.2, rush:.3, cost:600, minDay:5, text:'20 % höhere Preise, aber viel mehr eilige Gäste.'}
];

const REGULARS = [
  {id:'rosa', name:'Oma Rosa', fav:'Margherita', face:{skin:'#f4cda8',col:'#c9c4bc',shirt:'#8b6cc4',hair:2}},
  {id:'emre', name:'Emre', fav:'Salami', face:{skin:'#b9774e',col:'#2a1a14',shirt:'#4f8fb0',hair:0}},
  {id:'lena', name:'Lena', fav:'Funghi', face:{skin:'#f7dcc4',col:'#d9a441',shirt:'#d65a7c',hair:1}},
  {id:'kofi', name:'Kofi', fav:'Diavola', face:{skin:'#8a5434',col:'#2a1a14',shirt:'#e8b414',hair:3}}
];

// check(save, branch, report)
const ACHIEVEMENTS = [
  ['erste','Erste Pizza','Serviere deine erste Pizza.', s=>s.stats.served>=1],
  ['hundert','Stammladen','Bediene 100 Gäste.', s=>s.stats.served>=100],
  ['perfekt','Goldbraun','Serviere 25 perfekt gebackene Pizzen.', s=>s.stats.perfect>=25],
  ['eilig','Lieferung sofort','Bediene 10 eilige Gäste.', s=>s.stats.rushed>=10],
  ['kritiker','Gedruckt und gelobt','Hol 5 Sterne von einem Kritiker.', s=>s.stats.critics>=1],
  ['stamm','Wie immer?','Ein Stammgast kommt zum fünften Mal zufrieden.', s=>Object.values(s.regulars).some(n=>n>=5)],
  ['sauber','Makellos','Ein Tag mit 10 Gästen, niemand verärgert, nichts verbrannt.', (s,b,r)=>!!r&&r.served>=10&&!r.lost&&!r.burnt],
  ['reich','Volle Kasse','Habe 1000 € in der Kasse.', s=>s.money>=1000],
  ['ofen','Feuermeister','Vier Kammern, Schamottstein und Buchenholz in einer Filiale.', (s,b)=>['slot4','stein','turbo'].every(u=>b.ups.includes(u))],
  ['tische','Volles Haus','Sechs Tische in einer Filiale.', (s,b)=>b.ups.includes('tisch6')],
  ['deko','Schmuckstück','Die komplette Deko in einer Filiale.', (s,b)=>DECOR.every(d=>b.decor.includes(d.id))],
  ['karte','Große Karte','Alle Zutaten freigeschaltet.', s=>Object.keys(EXTRA_INGS).every(k=>s.ings.includes(k))],
  ['filiale','Kette','Eröffne die zweite Filiale.', s=>!!s.branches[1]],
  ['ruhm','Stadtgespräch','Ruf von mindestens 4,5 Sternen nach 30 Bewertungen.', (s,b)=>b.ratings.length>=30&&avg(b.ratings)>=4.5]
];
const avg = a => a.reduce((x,y)=>x+y,0)/a.length;
