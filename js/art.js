'use strict';
/* ---------- Zeichnen ---------- */
const piece = {
  sosse:'<path d="M0-11C7-12 12-6 11 1S4 12-3 11-12 4-11-3-6-10 0-11Z" fill="#c23a22"/>',
  kaese:'<path d="M-9-4C-7-11 3-11 6-6S13 4 6 8-7 11-10 5-11 1-9-4Z" fill="#fff0b8"/>',
  basilikum:'<path d="M-9 6C-10-4-1-10 9-8 10 2 2 10-9 6Z" fill="#3f8f35"/><path d="M-8 6 6-5" stroke="#9fd17e" stroke-width="1.5"/>',
  salami:'<circle r="9" fill="#a92a20"/><circle r="9" fill="none" stroke="#7b1c15" stroke-width="2"/><g fill="#f2c9b5"><circle cx="-3" cy="-2" r="1.6"/><circle cx="3" cy="2" r="1.3"/><circle cx="1" cy="-5" r="1"/></g>',
  pilze:'<path d="M-10 0C-10-13 10-13 10 0H4L3 9H-3L-4 0Z" fill="#e8d3b0" stroke="#8a6a48" stroke-width="2"/>',
  schinken:'<path d="M-9-7 6-9 10 3 1 10-10 5Z" fill="#ee8f8f"/><path d="M-6 0 5-3" stroke="#ffd4d0" stroke-width="2" fill="none"/>',
  paprika:'<path d="M-9 4C-6-9 7-9 9 3" fill="none" stroke="#e8b414" stroke-width="5" stroke-linecap="round"/>',
  zwiebeln:'<circle r="8" fill="none" stroke="#a05a9c" stroke-width="3"/><circle r="4" fill="none" stroke="#e8c9e6" stroke-width="1.5"/>',
  rucola:'<path d="M-10 8C-6 4-8 0-4-1-7-5-3-7 0-5 0-10 6-11 10-9 9-4 9-1 5 0 7 4 3 6 0 4-1 8-6 9-10 8Z" fill="#2f6b2a"/>',
  thunfisch:'<path d="M-10-2-3-8 8-5 10 3 1 9-8 6Z" fill="#c9a08c"/><path d="M-6-1 6-3M-5 4 5 3" stroke="#8d6456" stroke-width="1.5" fill="none"/>',
  gorgonzola:'<path d="M-9-3-2-9 9-5 8 6-3 9Z" fill="#f4efd6"/><g fill="#5d7f8c"><circle cx="-2" cy="-2" r="2"/><circle cx="4" cy="3" r="1.6"/><circle cx="-4" cy="4" r="1.2"/></g>',
  chili:'<path d="M-9-6C-8 6 2 10 10 6 2 4-2-1-4-8Z" fill="#e0261b"/><path d="M-6-8-9-11" stroke="#3f8f35" stroke-width="3"/>',
  oliven:'<circle r="7" fill="#2e2b22"/><circle r="2.6" fill="#8d8a6a"/>',
  ananas:'<path d="M-9 6 0-10 9 6Q0 11-9 6Z" fill="#ffcf2e" stroke="#c98d00" stroke-width="1.5"/>'
};
const iconSvg = k => `<svg viewBox="-13 -13 26 26" aria-label="${ING[k][0]}" role="img">${k==='kaese'?'<circle r="12.5" fill="#d99a3d"/>':''}${piece[k]}</svg>`;

// Zustand: 0 roh, 1 fertig gebacken, 2 verbrannt. tone 0..1 = Bräunung
function pizzaSvg(tops, tone=0, burnt=false){
  const mix=(a,b)=>'#'+[0,2,4].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-tone)+parseInt(b.substr(i,2),16)*tone).toString(16).padStart(2,'0')).join('');
  let s=`<circle r="96" fill="${mix('f3dfb4','c9822f')}"/><circle r="80" fill="${mix('f7e7c2','e0a44c')}"/>`;
  if(tops.includes('sosse')) s+='<circle r="79" fill="#c23a22"/>';
  const at=(k,n,r,off,sc)=>{for(let i=0;i<n;i++){const a=off+i/n*6.283;s+=`<g transform="translate(${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}) rotate(${(i*71)%360}) scale(${sc})">${piece[k]}</g>`}};
  if(tops.includes('kaese')){at('kaese',9,56,.2,2.2);at('kaese',4,24,.9,2.4)}
  Object.keys(ING).filter(k=>k!=='sosse'&&k!=='kaese'&&tops.includes(k)).forEach((k,j)=>{
    const big = k==='basilikum'?1.5:1.35; at(k,6,54,j*.62,big); at(k,3,23,j*.9+.5,big);
  });
  if(tone>.6) s+=`<g fill="#7a3d10" opacity="${(tone-.6)}"><circle cx="-62" cy="-58" r="9"/><circle cx="70" cy="44" r="7"/><circle cx="-20" cy="86" r="6"/></g>`;
  if(burnt) s+='<circle r="96" fill="#140a06" opacity=".82"/>';
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true">${s}</svg>`;
}

function faceSvg(g, mood, glasses){ // mood 0 froh, 1 wartend, 2 sauer
  const mouth=['M-11 9Q0 20 11 9','M-9 13H9','M-10 17Q0 7 10 17'][mood];
  const brow=mood===2?'M-15-12-6-7M15-12 6-7':'';
  const hair=['<path d="M-24-4C-28-34 28-34 24-4 16-18-10-12-24-4Z"/>','<path d="M-23 14C-34-36 34-36 23 14L19-10Q0-22-19-10Z"/>','<circle cy="-26" r="10"/><path d="M-23-6C-24-30 24-30 23-6 10-20-10-20-23-6Z"/>','<path d="M-22-10C-20-28 0-32 6-24 20-28 25-14 23-6 8-18-8-16-22-10Z"/>'][g.hair];
  return `<svg class="face" viewBox="-32 -36 64 68" aria-hidden="true"><path d="M-28 32C-26 16 26 16 28 32Z" fill="${g.shirt}"/><circle r="23" fill="${mood===2?'#e8806a':g.skin}"/><g fill="${g.col}">${hair}</g><circle cx="-8" cy="-2" r="3" fill="#2a1a14"/><circle cx="8" cy="-2" r="3" fill="#2a1a14"/><path d="${mouth}${brow}" stroke="#2a1a14" stroke-width="2.8" fill="none" stroke-linecap="round"/>${glasses?'<g fill="none" stroke="#2a1a14" stroke-width="2"><circle cx="-8" cy="-2" r="6.5"/><circle cx="8" cy="-2" r="6.5"/><path d="M-1.5-2h3"/></g>':''}</svg>`;
}

/* Deko-Leiste über den Tischen */
function decorSvg(ids){
  if(!ids.length) return '';
  const d={
    licht:'<path d="M0 3Q50 16 100 3T200 3 300 3 400 3" fill="none" stroke="#8a6a48"/>'+Array.from({length:16},(_,i)=>`<circle cx="${12+i*25}" cy="${i%4===1||i%4===2?11:8}" r="3" fill="${['#ffd23f','#ff7a1a','#7fb24a','#ff4a3d'][i%4]}"/>`).join(''),
    pflanze:'<g transform="translate(30 0)"><path d="M-9 26h18l-3 10h-12Z" fill="#b8341f"/><path d="M0 27V16" stroke="#8a6a48" stroke-width="3"/><g fill="#6fa044"><circle cx="-7" cy="17" r="7"/><circle cx="7" cy="17" r="7"/><circle cx="0" cy="12" r="8"/></g></g>',
    bild:'<g transform="translate(120 12)"><rect width="42" height="24" fill="#8fd0e8" stroke="#d9a441" stroke-width="3"/><path d="M4 23 17 8h8l13 15Z" fill="#6b3a24"/><path d="M17 8q4 5 8 0" fill="#ff7a1a"/></g>',
    tuch:'<g transform="translate(225 20)">'+[0,1,2,3,4,5].map(i=>`<rect x="${i*8}" y="${i%2*8}" width="8" height="8" fill="#c23a22"/><rect x="${i*8}" y="${(i+1)%2*8}" width="8" height="8" fill="#f7ecd9"/>`).join('')+'</g>',
    roller:'<g transform="translate(330 12)"><path d="M0 18Q2 6 18 8L26 18H34L30 2h8" fill="none" stroke="#e0261b" stroke-width="6" stroke-linejoin="round"/><g fill="#222" stroke="#ccc" stroke-width="2"><circle cx="6" cy="20" r="5"/><circle cx="36" cy="20" r="5"/></g></g>'
  };
  return `<svg viewBox="0 0 400 38" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${ids.map(i=>d[i]).join('')}</svg>`;
}
