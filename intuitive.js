// Star Tiles CONCEPT: "more intuitive" layer. Web-only experiment, same rules as the real game.
// Adds: guided first game, colored drop preview, live score on PLAY, invalid-drop feedback,
// "no room" dimming, one-time tips, idle hint, simpler HUD labels.
(function(){
const TK='stconcept.tips',LS=()=>{try{return JSON.parse(localStorage.getItem(TK))||{};}catch(e){return {};}},
 seen=k=>!!LS()[k],mark=k=>{const t=LS();t[k]=1;try{localStorage.setItem(TK,JSON.stringify(t));}catch(e){}};
const STI=window.STI={youFirst:()=>!seen('tut')};
const q=s=>document.querySelector(s),mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const myTurn=()=>{try{return !!(g&&!g.over&&human()&&!$('overlay').classList.contains('show'));}catch(e){return false;}};
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}};

// ---------- static UI tweaks ----------
document.body.classList.add('sti');
const badge=mk('div','sti-corner','CONCEPT');badge.title='Experimental "more intuitive" version – not the App Store game';document.body.appendChild(badge);
const info=$('infoBtn');info.textContent='❓';info.setAttribute('aria-label','How to play');info.onclick=e=>{e.stopImmediatePropagation();Tut.open(true);};
$('recall').innerHTML='↩<br>UNDO';
$('power').insertAdjacentHTML('beforeend','<small class="sti-pl">POWER</small>');
$('play').innerHTML='▶ PLAY<small id="stiPlayS">place a piece</small>';
const pot=$('potn');if(pot)pot.textContent='THIS MOVE';
// home screen: big friendly "How to play" + hide online/extras
const howBtn=mk('button','btn big sti-how','👋 How to play (30 sec)');$('vsAI').before(howBtn);
howBtn.onclick=()=>{Tut.reset();$('vsAI').click();};
// hint pill above the tray
const hintB=mk('button','sti-hintb','💡 Hint');hintB.style.display='none';document.body.appendChild(hintB);

// ---------- coach bubble (tutorial + tips) ----------
const bub=mk('div','sti-bub');bub.innerHTML='<div class="sti-dots"></div><h3></h3><p></p><div class="sti-bb"><button class="sti-skip">Skip</button><button class="sti-ok">Got it</button></div>';document.body.appendChild(bub);
let spotEl=null;
function spot(el){if(spotEl)spotEl.classList.remove('sti-spot');spotEl=el||null;if(spotEl)spotEl.classList.add('sti-spot');}
function place(el,pos){const r=el?el.getBoundingClientRect():null,H=innerHeight;bub.classList.remove('top','bot');
 const top=pos==='top';bub.classList.add(top?'top':'bot');}
function showBub(o){bub.querySelector('h3').innerHTML=o.h;bub.querySelector('p').innerHTML=o.p;
 bub.querySelector('.sti-dots').innerHTML=o.n?Array.from({length:o.n},(_,k)=>'<i'+(k===o.i?' class="on"':'')+'></i>').join(''):'';
 const ok=bub.querySelector('.sti-ok'),sk=bub.querySelector('.sti-skip');ok.textContent=o.ok||'Got it';ok.style.display=o.ok===false?'none':'';sk.style.display=o.skip?'':'none';
 ok.onclick=o.onOk||hideBub;sk.onclick=o.onSkip||hideBub;place(o.el,o.pos);spot(o.el);bub.classList.add('show');}
function hideBub(){bub.classList.remove('show');spot(null);}
function tip(k,o){if(seen(k)||Tut.on||bub.classList.contains('show'))return false;mark(k);showBub(Object.assign({},o,{onOk:hideBub}));return true;}

// ---------- 4-step interactive tutorial ----------
const Tut={on:false,i:0,t:null,base:null,
 steps:[
  {h:'1 · Drag a piece onto the board',p:'Press and drag any piece from your tray. A <b>colored preview</b> shows exactly where it will land.',el:()=>$('rack'),done:()=>pieces.length>0,ok:false},
  {h:'2 · Tap it to turn it',p:'Tap a piece on the board to <b>rotate</b> it. You can also drag it somewhere else, or <b>UNDO</b> to take everything back.',el:()=>$('board'),done:s=>pieces.some(p=>s.o0&&g.orient[g.turn][p.s]!==s.o0[p.s]),ok:'Next'},
  {h:'3 · Match 3 of a color',p:'<b>3+ same-color tiles touching</b> (up/down/left/right) score and clear. Tiles that will score <b>glow</b>. <b>x2/x3</b> squares multiply, and <b>⭐ stars</b> match any color.',el:()=>$('board'),done:()=>false,ok:'Next'},
  {h:'4 · Press PLAY',p:'Place up to 3 pieces, then press <b>PLAY</b>. The button shows how many points you\'ll get. You each get <b>10 moves</b>, and the higher score wins!',el:()=>$('play'),done:s=>g.moves[0]>s.m0,ok:false}],
 reset(){const t=LS();delete t.tut;try{localStorage.setItem(TK,JSON.stringify(t));}catch(e){}},
 open(force){if(!g||g.over||$('overlay').classList.contains('show')){if(force){Tut.reset();$('vsAI').click();}return;}
  this.on=true;this.i=0;this.s={m0:g.moves[0]};hideHint();this.show();clearInterval(this.t);this.t=setInterval(()=>this.tick(),200);},
 show(){const S=this.steps[this.i];if(S.h.startsWith('2'))this.s.o0=g.orient[g.turn].slice();if(S.h.startsWith('4'))this.s.m0=g.moves[0];
  showBub({h:S.h,p:S.p,el:S.el(),pos:S.pos,n:4,i:this.i,ok:S.ok,skip:true,onOk:()=>this.next(),onSkip:()=>this.end(true)});},
 tick(){if(!this.on)return;if(!g||g.over||$('overlay').classList.contains('show')){this.end(false);return;}
  if(!myTurn()&&this.i<3){bub.classList.add('wait');return;}bub.classList.remove('wait');
  const S=this.steps[this.i];try{if(S.done(this.s))this.next();}catch(e){}},
 next(){if(++this.i>=this.steps.length){this.end(false);say('🎉 You\'re ready! Beat the computer in 10 moves.');return;}this.show();},
 end(skipped){this.on=false;clearInterval(this.t);mark('tut');hideBub();bub.classList.remove('wait');}};
STI.tut=Tut;
// auto-start on the very first game
const _start=start;window.start=start=function(){const r=_start.apply(this,arguments);if(!seen('tut'))setTimeout(()=>Tut.open(),500);return r;};

// ---------- hint ----------
let hint=null,idleT=0,lastAct=Date.now();
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now();},true));
function bestMove(){const rack=g.racks[g.turn],pl=placed();let best=null;
 for(let s=0;s<3;s++){if(!rack[3*s]||usedSet(s))continue;for(let o=0;o<4;o++)for(let r=0;r<BN();r++)for(let c=0;c<BN();c++){const t=L.pieceTiles(rack,s,o,r,c);if(!L.validPiece(g.board,pl,t))continue;
  const sc=L.previewMove(g,pl.concat(t),boost).score;if(!best||sc>best.sc)best={s,o,r,c,t,sc};}}return best;}
function hideHint(){hint=null;document.querySelectorAll('.sti-hintc').forEach(e=>e.classList.remove('sti-hintc'));}
hintB.onclick=()=>{if(!myTurn())return;const b=bestMove();if(!b){say('No room for your pieces – try SWAP');return;}
 if(!b.sc){say('No 3-match this turn – try SWAP, or set up a future match');}
 g.orient[g.turn][b.s]=b.o;sel=b.s;hint=b;render();say(b.sc?'Tap the glowing spot to place it (+'+b.sc+')':'Tap the glowing spot to place it');hintB.classList.remove('nudge');};
document.getElementById('board').addEventListener('click',e=>{if(!hint)return;const c=e.target.closest('.cell');if(!c)return;const r=+c.dataset.r,cc=+c.dataset.c;
 if(hint.t.some(t=>t.r===r&&t.c===cc)){e.stopImmediatePropagation();const h=hint;hideHint();tryPlace(h.s,h.r,h.c);}},true);
setInterval(()=>{document.body.classList.toggle('sti-dragging',!!(drag&&drag.moved));const on=myTurn()&&!Tut.on&&!drag;hintB.style.display=on?'':'none';if(!on)return;
 const r=$('rack').getBoundingClientRect();hintB.style.top=Math.max(4,r.top-34)+'px';
 hintB.classList.toggle('nudge',!pieces.length&&Date.now()-lastAct>12000);},400);

addEventListener('pointermove',()=>document.body.classList.toggle('sti-dragging',!!(drag&&drag.moved)),{passive:true});
addEventListener('pointerup',()=>setTimeout(()=>document.body.classList.remove('sti-dragging'),0));
// ---------- invalid drop feedback ----------
const _try=tryPlace;window.tryPlace=tryPlace=function(s,r,c){const ok=_try.apply(this,arguments);
 if(!ok&&s!=null&&g&&human()){vib(60);const set=q('#rack .set[data-s="'+s+'"]');if(set){set.classList.remove('sti-shake');void set.offsetWidth;set.classList.add('sti-shake');}
  try{tilesAt(s,r,c).forEach(t=>{const el=q('#board .cell[data-r="'+t.r+'"][data-c="'+t.c+'"]');if(el){el.classList.add('sti-bad');setTimeout(()=>el.classList.remove('sti-bad'),450);}});}catch(e){}}
 else if(ok)hideHint();return ok;};
addEventListener('pointerup',e=>{if(drag&&drag.moved&&!ghost&&!drag.board){const el=document.elementFromPoint(e.clientX,e.clientY);if(!el||!el.closest('#rack'))say('Drop it on the board');}},true);

// ---------- after every render: preview tiles, play button, no-fit dimming, tips ----------
const COLS=['yellow','green','blue','pink','red','orange'];
const _r=render;window.render=render=function(){_r.apply(this,arguments);try{decorate();}catch(e){console.warn(e);}};
function decorate(){if(!g)return;const bd=$('board');
 // colored ghost of the dragged piece
 if(ghost&&ghost.tiles)ghost.tiles.forEach(t=>{const el=bd.querySelector('.cell[data-r="'+t.r+'"][data-c="'+t.c+'"]');if(el&&!el.querySelector('.tile'))el.appendChild(mk('div','tile sti-ghost '+(t.color==='star'?'star':t.color),t.color==='star'?'<span>⭐</span>':''));});
 // hint cells
 if(hint)hint.t.forEach(t=>{const el=bd.querySelector('.cell[data-r="'+t.r+'"][data-c="'+t.c+'"]');if(el){el.classList.add('sti-hintc');if(!el.querySelector('.tile'))el.appendChild(mk('div','tile sti-ghost '+(t.color==='star'?'star':t.color),t.color==='star'?'<span>⭐</span>':''));}});
 // live score on PLAY
 const h=human(),pvT=placed().concat(ghost&&ghost.ok?ghost.tiles:[]),pv=L.previewMove(g,pvT,boost),ps=$('stiPlayS'),pb=$('play');
 if(ps){ps.textContent=!h?'wait…':!pvT.length?(boost?'boost on':'place a piece'):pv.score?'+'+pv.score.toLocaleString()+' pts':'no match yet';}
 if(pb)pb.classList.toggle('sti-ready',h&&placed().length>0&&pv.score>0);
 // banner wording
 const bn=$('banner');const m=/^MOVE (\d+) \/ 10$/.exec(bn.textContent);if(m)bn.textContent=(g.mode==='ai'?(g.turn===0?'Your move ':'Computer · move '):'Move ')+m[1]+' of 10';if(!bn.querySelector('.sti-badge'))bn.insertAdjacentHTML('beforeend','<span class="sti-badge">CONCEPT</span>');
 // tray: dim pieces that can't fit anywhere
 if(h){const rack=g.racks[g.turn],pl=placed();document.querySelectorAll('#rack .set').forEach(el=>{const s=+el.dataset.s;if(el.classList.contains('empty')||!rack[3*s])return;
  let fit=false;for(let o=0;o<2&&!fit;o++)for(let r=0;r<BN()&&!fit;r++)for(let c=0;c<BN()&&!fit;c++)if(L.validPiece(g.board,pl,L.pieceTiles(rack,s,o,r,c)))fit=true;
  if(!fit){el.classList.add('sti-nofit');el.title='No room for this piece';}});}
 // one-time tips
 if(h&&!Tut.on&&seen('tut')){const rack=g.racks[g.turn]||[];
  if(rack.includes('star'))tip('star',{h:'⭐ You got a star!',p:'Stars are <b>wild</b>: they match any color, and they <b>stay on the board</b> after scoring, so one star can help several groups.',el:$('rack')});
  else if(g.moves[0]>=2&&g.power[0]>0)tip('power',{h:'⚡ Power-ups',p:'Tap <b>⚡</b> for <b>Double</b> (x2 this move), <b>Bomb</b> (clear a 3×3) or <b>Cross</b> (clear a row + column). Each one works once per game.',el:$('power')});}
}
// power menu first open
$('power').addEventListener('click',()=>setTimeout(()=>{if($('pmenu').classList.contains('show')&&!seen('pmenu')){mark('pmenu');const c=q('#pmenu .pcard');if(c&&!q('.sti-pnote'))c.insertBefore(mk('div','sti-pnote','💡 Each power-up works <b>once per game</b>. Double = x2 points this move. Bomb and Cross clear crowded areas but score nothing.'),c.children[1]);}},30));
})();
