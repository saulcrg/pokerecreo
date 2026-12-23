/* PokeChess: motor, IA, interfaz y partida en directo */
(function(){
'use strict';
/* ---------- motor (se reutiliza dentro del Worker de la IA) ---------- */
function ENGINE(){
 const P=1,N=2,B=3,R=4,Q=5,K=6,VAL=[0,100,320,330,500,900,0];
 const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],DI=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],ALL=DI.concat(OR);
 const start=()=>{const b=new Array(64).fill(0),back=[R,N,B,Q,K,B,N,R];for(let f=0;f<8;f++){b[f]=-back[f];b[8+f]=-P;b[48+f]=P;b[56+f]=back[f]}return b};
 const on=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
 function attacked(b,sq,by){const x=sq%8,y=sq>>3,py=y+by;
  if(on(x-1,py)&&b[py*8+x-1]===P*by)return true;if(on(x+1,py)&&b[py*8+x+1]===P*by)return true;
  for(const[dx,dy]of KN)if(on(x+dx,y+dy)&&b[(y+dy)*8+x+dx]===N*by)return true;
  for(const[dx,dy]of ALL){let i=x+dx,j=y+dy,d=1;const diag=dx&&dy;while(on(i,j)){const p=b[j*8+i];if(p){if(p*by>0){const t=Math.abs(p);if(t===Q||(diag?t===B:t===R)||(t===K&&d===1))return true}break}i+=dx;j+=dy;d++}}
  return false}
 const kingSq=(b,s)=>b.indexOf(K*s);
 const inCheck=(b,s)=>attacked(b,kingSq(b,s),-s);
 function pseudo(b,s,caps){const out=[];
  for(let f=0;f<64;f++){const p=b[f];if(p*s<=0)continue;const t=Math.abs(p),x=f%8,y=f>>3;
   if(t===P){const dy=-s,ny=y+dy,add=to=>out.push({f,t:to,pr:(to>>3)===(s>0?0:7)?B:0});
    if(!on(x,ny))continue;
    for(const dx of[-1,1])if(on(x+dx,ny)&&b[ny*8+x+dx]*s<0)add(ny*8+x+dx);
    if(!b[ny*8+x]){if(!caps||ny===0||ny===7)add(ny*8+x);if(!caps&&y===(s>0?6:1)&&!b[(y+2*dy)*8+x])add((y+2*dy)*8+x)}
    continue}
   const dirs=t===N?KN:t===B?DI:t===R?OR:ALL,slide=t===B||t===R||t===Q;
   for(const[dx,dy]of dirs){let i=x+dx,j=y+dy;while(on(i,j)){const q=b[j*8+i];if(q*s>0)break;if(q||!caps)out.push({f,t:j*8+i,pr:0});if(q||!slide)break;i+=dx;j+=dy}}}
  return out}
 function make(b,m){const c=b.slice();c[m.t]=m.pr?m.pr*Math.sign(b[m.f]):b[m.f];c[m.f]=0;return c}
 const legal=(b,s,caps)=>pseudo(b,s,caps).filter(m=>!inCheck(make(b,m),s));
 const key=(b,s)=>b.join('')+s;
 /* partida completa a partir de la lista de jugadas "de.a" */
 function replay(list){let b=start(),s=1,half=0,last=null,n=0;const seen={[key(b,1)]:1};let over=null;
  for(const tx of list){if(over)break;const[f,t]=tx.split('.').map(Number),m=legal(b,s).find(m=>m.f===f&&m.t===t);if(!m)break;
   half=(Math.abs(b[f])===P||b[t])?0:half+1;b=make(b,m);s=-s;last=m;n++;const k=key(b,s);seen[k]=(seen[k]||0)+1;
   if(!legal(b,s).length)over=inCheck(b,s)?{win:-s,why:'Jaque mate'}:{win:0,why:'Rey ahogado'};
   else if(seen[k]>=3)over={win:0,why:'Triple repetición'};
   else if(half>=100)over={win:0,why:'50 jugadas sin capturas'};
   else{const r=b.filter(p=>p&&Math.abs(p)!==K).map(Math.abs);if(!r.length||(r.length===1&&(r[0]===B||r[0]===N)))over={win:0,why:'No queda material para dar mate'}}}
  return {b,s,over,last,n,check:inCheck(b,s),seen}}
 /* ---------- IA ---------- */
 function evalB(b,s){let v=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const t=Math.abs(p),c=Math.sign(p),x=i%8,y=i>>3,adv=c>0?7-y:y,cen=3.5-Math.max(Math.abs(x-3.5),Math.abs(y-3.5));
   let w=VAL[t];if(t===P)w+=adv*7+(x>1&&x<6?adv*3:0);else if(t===N)w+=cen*14;else if(t===B)w+=cen*9;else if(t===Q)w+=cen*3;else if(t===R)w+=adv===6?18:0;else w+=(adv===0?18:-adv*6);v+=w*c}
  return v*s}
 const order=(b,ms)=>ms.map(m=>[m,(b[m.t]?10*VAL[Math.abs(b[m.t])]-VAL[Math.abs(b[m.f])]+10000:0)+(m.pr?800:0)]).sort((a,c)=>c[1]-a[1]).map(a=>a[0]);
 let deadline=0,nodes=0;
 function chk(){if(deadline&&(++nodes&1023)===0&&Date.now()>deadline)throw 'time'}
 function quies(b,s,a,beta,d){chk();const st=evalB(b,s);if(st>=beta||d<=0)return st;if(st>a)a=st;
  for(const m of order(b,pseudo(b,s,true))){const c=make(b,m);if(inCheck(c,s))continue;const v=-quies(c,-s,-beta,-a,d-1);if(v>=beta)return v;if(v>a)a=v}return a}
 function nega(b,s,d,a,beta,ply,q){chk();if(d<=0)return q?quies(b,s,a,beta,q):evalB(b,s);let any=false;
  for(const m of order(b,pseudo(b,s))){const c=make(b,m);if(inCheck(c,s))continue;any=true;const v=-nega(c,-s,d-1,-beta,-a,ply+1,q);if(v>=beta)return v;if(v>a)a=v}
  if(!any)return inCheck(b,s)?-100000+ply:0;return a}
 function best(list,level){const g=replay(list),b=g.b,s=g.s;let ms=order(b,legal(b,s));if(!ms.length)return null;
  const score=(d,q)=>ms.map(m=>{const c=make(b,m);let v=-nega(c,-s,d-1,-1e9,1e9,1,q);if(g.seen[key(c,-s)]&&v>-50)v-=60;return[m,v]}).sort((x,y)=>y[1]-x[1]);
  deadline=0;
  if(level==='f'){if(Math.random()<.3)return ms[Math.random()*ms.length|0];const r=score(1,0);const top=r.filter(x=>x[1]>=r[0][1]-90);return top[Math.random()*top.length|0][0]}
  if(level==='n'){const r=score(2,3);const top=r.filter(x=>x[1]>=r[0][1]-20);return top[Math.random()*top.length|0][0]}
  let res=ms[0];deadline=Date.now()+2500;
  try{for(let d=1;d<=6;d++){let a=-1e9,bm=null,sc=[];for(const m of ms){const c=make(b,m);let v=-nega(c,-s,d-1,-1e9,-a,1,4);if(g.seen[key(c,-s)]&&v>-50)v-=60;sc.push([m,v]);if(v>a){a=v;bm=m}}
    res=bm;ms=[bm].concat(ms.filter(m=>m!==bm));if(a>90000)break}}catch(e){if(e!=='time')throw e}
  deadline=0;return res}
 return {start,legal,make,replay,best,inCheck,kingSq,attacked}
}
const E=ENGINE();
let WK=null;
function think(list,level,cb){
 try{if(!WK){const src='const E=('+ENGINE.toString()+')();onmessage=e=>postMessage({id:e.data.id,m:E.best(e.data.list,e.data.level)})';WK=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}
  const id=Math.random();WK.onmessage=e=>{if(e.data.id===id)cb(e.data.m)};WK.onerror=()=>{WK=null;cb(E.best(list,level))};WK.postMessage({id,list,level})}
 catch(e){setTimeout(()=>cb(E.best(list,level)),50)}}

/* ---------- aspecto ---------- */
const DEX=[0,624,78,625,623,763,983],GLY=['','♟','♞','♝','♜','♛','♚'],NM=['','Pawniard','Rapidash','Bisharp','Golurk','Tsareena','Kingambit'];
const CLS=['','Peón','Caballo','Alfil','Torre','Reina','Rey'];
const HELP=['','Avanza 1 (2 desde su salida) y captura en diagonal. Al llegar al final evoluciona a Bisharp.','Salta en L y pasa por encima de otras piezas.','Se mueve en diagonal las casillas que quiera.','Se mueve en línea recta las casillas que quiera.','Se mueve en recto o en diagonal las casillas que quiera.','Se mueve 1 casilla en cualquier dirección. Si le dan jaque mate, pierdes.'];
const LV={f:'Fácil',n:'Normal',d:'Difícil'};
const css=document.createElement('style');
css.textContent=`#pcb{display:grid;grid-template-columns:repeat(8,1fr);width:100%;max-width:430px;margin:8px auto;border:4px solid rgba(22,22,26,.92);border-radius:14px;overflow:hidden;touch-action:manipulation;user-select:none}
.pcq{position:relative;aspect-ratio:1;border:0;padding:0;margin:0;background:#f3e8d2;min-width:0;cursor:pointer}.pcq.dk{background:#b9986f}
.pcq.lm{box-shadow:inset 0 0 0 40px rgba(255,214,64,.38)}.pcq.sel{box-shadow:inset 0 0 0 40px rgba(59,125,221,.5)}.pcq.ck{box-shadow:inset 0 0 0 40px rgba(224,74,58,.7)}
.pcq .pd{position:absolute;inset:9%;border-radius:50%;background:#fff;border:2px solid #d94b3d}.pcq .pd.op{background:#3a3d4a;border-color:#4d8fe8}
.pcq .pi{position:absolute;left:50%;top:46%;display:flex;transform:translate(-50%,-50%);pointer-events:none;line-height:0}.pcq .pi.op{transform:translate(-50%,-50%) scaleX(-1)}.pcq .pi>*{flex:none}
.pcwr{position:relative;display:grid;grid-template-columns:14px minmax(0,1fr);max-width:444px;margin:8px auto}.pcwr #pcb{margin:0;max-width:none}
.pcrk{display:grid;grid-template-rows:repeat(8,1fr);padding:4px 0;font:bold 11px sans-serif;color:#555}.pcrk span{display:flex;align-items:center}
.pcfl{grid-column:2;display:grid;grid-template-columns:repeat(8,1fr);padding:2px 4px 0;font:bold 11px sans-serif;color:#555;text-align:center}
#pctip{position:absolute;display:none;z-index:5;width:180px;background:rgba(22,22,26,.94);color:#fff;border-radius:10px;padding:6px 9px;font-size:12px;line-height:1.3;pointer-events:none;text-align:center}
.pcleg{display:flex;flex-wrap:wrap;gap:2px 10px;justify-content:center;align-items:center;font-size:12px}.pcleg span{display:inline-flex;align-items:center;gap:2px}
.pcq em{position:absolute;right:1px;bottom:0;font:bold 11px/1 sans-serif;font-style:normal;color:#111;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 2px #fff;pointer-events:none}
.pcq.mv:after{content:'';position:absolute;left:36%;top:36%;width:28%;height:28%;border-radius:50%;background:rgba(20,90,40,.65);z-index:2}
.pcq.cp:after{content:'';position:absolute;inset:3%;border-radius:50%;border:4px solid rgba(20,90,40,.75);z-index:2}
#pcst{text-align:center;font-weight:bold;min-height:22px}.pcrow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
#pct{position:fixed;left:12px;right:12px;bottom:90px;z-index:60;max-width:420px;margin:0 auto}`;
document.head.appendChild(css);

/* ---------- estado ---------- */
const me=()=>slugOf(S.player||'');
let G=wr&&rd('p5pc',null),SEL=-1,BUSY=false,CUR=null;/* CUR = id de la partida en directo abierta */
let NEXT=null,TIP=null,TIPT=null,LASTPT='';
const save=()=>wr('p5pc',G);
const inView=()=>cur==='jue'&&gsel==='pc'&&!!g('gg');
const stats=()=>{const p=S.pc=S.pc||{};['w','l','d','bf','bn','bd'].forEach(k=>p[k]=+p[k]||0);p.done=p.done||[];return p};
function record(id,res,lvl){const p=stats();if(p.done.includes(id))return;p.done.push(id);if(p.done.length>60)p.done.splice(0,p.done.length-60);
 if(lvl){if(res==='w')p['b'+lvl]++}else p[res]++;cn('gam');touch('pokechess')}

/* ---------- menú ---------- */
function menu(){if(!inView())return;const box=g('gg'),p=stats();CUR=null;SEL=-1;
 const resume=G&&!E.replay(G.moves).over;
 box.innerHTML=`<div class="card"><b>PokeChess</b><br><small>Da jaque mate al rey rival. Tus peones Pawniard evolucionan a Bisharp al llegar al final.</small></div>
 <div class="card"><b>Contra la máquina</b><div class="pcrow">${Object.keys(LV).map(k=>`<button class="b" data-bot="${k}">${LV[k]}</button>`).join('')}</div>${resume?`<div class="pcrow"><button class="b" id="pcres">Continuar partida ${G.mode==='bot'?'('+LV[G.lvl]+')':'(2 jugadores)'}</button></div>`:''}<small>Victorias: fácil ${p.bf} · normal ${p.bn} · difícil ${p.bd}</small></div>
 <div class="card"><b>Dos jugadores en este móvil</b><div class="pcrow"><button class="b" id="pc2">Empezar</button></div></div>
 <div class="card"><b>En directo</b><br><small>Victorias ${p.w} · Derrotas ${p.l} · Tablas ${p.d}</small><div id="pcon"><small>Conectando…</small></div></div>`;
 box.querySelectorAll('[data-bot]').forEach(b=>b.onclick=()=>newLocal('bot',b.dataset.bot));
 g('pc2').onclick=()=>newLocal('two');if(resume)g('pcres').onclick=()=>{CUR=null;board()};
 online()}
function newLocal(mode,lvl){if(G&&G.moves.length>1&&!E.replay(G.moves).over&&!confirm('Hay una partida sin terminar. ¿Empezar otra?'))return;
 G={id:'l'+Date.now().toString(36),mode,lvl:lvl||null,moves:[]};CUR=null;SEL=-1;BUSY=false;save();board()}

/* ---------- tablero ---------- */
function ctx(){
 if(CUR){const x=LIVE[CUR];if(!x)return null;const side=x.w===me()?1:-1;return {live:x,moves:mv(x),side,flip:side<0,rival:side>0?x.bn:x.wn}}
 if(!G)return null;return {moves:G.moves,side:G.mode==='bot'?1:0,flip:false,rival:G.mode==='bot'?'Máquina ('+LV[G.lvl]+')':null}}
function board(){if(!inView())return;const c=ctx();if(!c)return menu();const st=E.replay(c.moves),x=c.live;
 let over=st.over;if(x&&x.st==='end')over={win:x.win==='w'?1:x.win==='b'?-1:0,why:x.why};
 const turnMine=!over&&(c.side===0||st.s===c.side);
 const targets=SEL>=0&&turnMine?E.legal(st.b,st.s).filter(m=>m.f===SEL):[];
 const z=Math.min(1.25,Math.max(.6,(Math.min(430,(g('gg').clientWidth||360)-50)/8)/42));
 let h='';for(let i=0;i<64;i++){const sq=c.flip?63-i:i,p=st.b[sq],t=Math.abs(p),mine=c.side===0?p>0:p*c.side>0,m=targets.find(m=>m.t===sq);
  const cl=['pcq',((sq%8)+(sq>>3))%2?'dk':'',st.last&&(st.last.f===sq||st.last.t===sq)?'lm':'',SEL===sq?'sel':'',st.check&&p===6*st.s?'ck':'',m?(p?'cp':'mv'):''].join(' ');
  h+=`<button class="${cl}" data-sq="${sq}" aria-label="${p?CLS[t]+' '+NM[t]:'casilla'}">${p?`<span class="pd ${mine?'':'op'}"></span><span class="pi ${mine?'':'op'}">${ic(DEX[t],z)}</span><em>${GLY[t]}</em>`:''}</button>`}
 let msg;
 if(x&&x.st==='inv')msg='Esperando a que '+esc(c.rival)+' acepte…';
 else if(over)msg=over.win===0?'Tablas: '+over.why:c.side===0?'Gana el bando '+(over.win>0?'rojo':'azul')+': '+over.why:(over.win===c.side?'¡Has ganado! ':'Has perdido. ')+over.why;
 else msg=(c.side===0?'Turno del bando '+(st.s>0?'rojo (abajo)':'azul (arriba)'):turnMine?'Tu turno':'Turno de '+esc(c.rival))+(st.check?' · ¡Jaque!':'');
 g('gg').innerHTML=`<div class="card"><b>${c.rival?'Contra '+esc(c.rival):'Dos jugadores'}</b><div id="pcst">${msg}</div><div class="pcwr"><div class="pcrk">${[0,1,2,3,4,5,6,7].map(i=>`<span>${c.flip?i+1:8-i}</span>`).join('')}</div><div id="pcb">${h}</div><div class="pcfl">${[0,1,2,3,4,5,6,7].map(i=>`<span>${'abcdefgh'[c.flip?7-i:i]}</span>`).join('')}</div><div id="pctip"></div></div>
 <div class="pcrow"><button class="b" id="pcm">Menú PokeChess</button>${!over&&c.side!==0&&!(x&&x.st==='inv')?'<button class="b red" id="pcx">Rendirse</button>':''}${x&&x.st==='inv'?'<button class="b red" id="pcx">Cancelar reto</button>':''}${!x&&!over&&c.moves.length?'<button class="b" id="pcu">Deshacer</button>':''}</div>
 <div class="pcleg">${[1,2,3,4,5,6].map(t=>`<span>${ic(DEX[t],.7)}${GLY[t]} ${NM[t]}</span>`).join('')}</div></div>`;
 const tip=(sq,ms)=>{const e=g('pctip'),q=g('pcb').querySelector(`[data-sq="${sq}"]`),p=st.b[sq];clearTimeout(TIPT);if(!p||!q){e.style.display='none';return}const t=Math.abs(p),w=e.parentNode,r=q.getBoundingClientRect(),o=w.getBoundingClientRect();
  e.innerHTML=`<b>${NM[t]} · ${CLS[t]}</b><br>${HELP[t]}`;e.style.display='block';e.style.left=Math.max(0,Math.min(o.width-180,r.left-o.left+r.width/2-90))+'px';
  e.style.top=(r.top-o.top<o.height/2?r.bottom-o.top+4:r.top-o.top-e.offsetHeight-4)+'px';if(ms)TIPT=setTimeout(()=>e.style.display='none',ms)};
 g('pcb').onpointerover=ev=>{if(ev.pointerType!=='mouse')return;const q=ev.target.closest('.pcq');if(q)tip(+q.dataset.sq)};
 g('pcb').onpointerleave=ev=>{if(ev.pointerType==='mouse')g('pctip').style.display='none'};
 g('pcb').onpointerup=ev=>{LASTPT=ev.pointerType};
 if(TIP!=null){tip(TIP,3500);TIP=null}
 g('pcb').onclick=ev=>{const q=ev.target.closest('.pcq');if(!q)return;const sq=+q.dataset.sq,m=targets.find(m=>m.t===sq),touched=LASTPT!=='mouse';
  if(!turnMine||BUSY||(x&&x.st!=='play')){if(touched)tip(sq,3500);return}
  if(!m&&touched&&st.b[sq])TIP=sq;
  if(m){SEL=-1;play(c,m.f+'.'+m.t);return}SEL=st.b[sq]*st.s>0&&SEL!==sq?sq:-1;board()};
 g('pcm').onclick=menu;
 const bx=g('pcx');if(bx)bx.onclick=()=>{if(x){if(x.st==='inv'){if(confirm('¿Cancelar el reto?'))FB.remove(gref(CUR)).then(()=>{CUR=null;menu()})}else if(confirm('¿Rendirte?'))finish(CUR,c.side>0?'b':'w','Rendición')}else if(confirm('¿Rendirte?')){G=null;save();menu()}};
 const bu=g('pcu');if(bu)bu.onclick=()=>{if(BUSY)return;G.moves.pop();if(G.mode==='bot'&&G.moves.length%2)G.moves.pop();SEL=-1;save();board()};
 if(over&&!x&&G.mode==='bot')record(G.id,over.win>0?'w':over.win<0?'l':'d',G.lvl);
 if(!x&&!over&&G.mode==='bot'&&st.s<0&&!BUSY)bot()}
function bot(){BUSY=true;const id=G.id,n=G.moves.length,t0=Date.now();g('pcst').textContent='La máquina piensa…';
 think(G.moves.slice(),G.lvl,m=>setTimeout(()=>{BUSY=false;if(!G||G.id!==id||G.moves.length!==n||!m)return;G.moves.push(m.f+'.'+m.t);save();if(inView()&&!CUR&&g('pcb'))board()},Math.max(0,500-(Date.now()-t0))))}
function play(c,tx){if(!c.live){G.moves.push(tx);save();board();return}
 const id=CUR,n=c.moves.length;BUSY=true;
 FB.runTransaction(gref(id),x=>{if(!x)return x;if(x.st!=='play'||mv(x).length!==n)return;const list=mv(x).concat(tx),r=E.replay(list);if(r.n!==list.length)return;x.m=list.join(' ');x.ts=Date.now();if(r.over){x.st='end';x.win=r.over.win>0?'w':r.over.win<0?'b':'d';x.why=r.over.why}return x})
  .then(()=>{BUSY=false;board()}).catch(()=>{BUSY=false;alert('No se pudo enviar la jugada. Revisa la conexión.')})}

/* ---------- en directo (Firebase) ---------- */
const CFG={apiKey:"AIzaSyCLNpOGDyveMysafVISTdinNz7yJJMc8gw",authDomain:"pokechess-ce098.firebaseapp.com",databaseURL:"https://pokechess-ce098-default-rtdb.europe-west1.firebasedatabase.app",projectId:"pokechess-ce098",storageBucket:"pokechess-ce098.firebasestorage.app",messagingSenderId:"1049527971224",appId:"1:1049527971224:web:408cf19389258dd0c98fed"};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
let FB=null,DB=null,LIVE={},CONN=null,ERR='',READY=false;const NOTED={};
const mv=x=>x.m?x.m.split(' '):[];
const gref=id=>FB.ref(DB,'pokechess/g/'+id);
function connect(){if(CONN)return CONN;
 CONN=(async()=>{const[a,au,d]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-database.js'].map(f=>import(SDK+f)));
  const app=a.initializeApp(CFG);await au.signInAnonymously(au.getAuth(app));DB=d.getDatabase(app);FB=d;
  FB.onValue(FB.ref(DB,'pokechess/g'),s=>{LIVE=s.val()||{};READY=true;ERR='';changed()},e=>{ERR=msgErr(e);changed()})})()
  .catch(e=>{ERR=msgErr(e);CONN=null;changed()});
 return CONN}
const msgErr=e=>{const c=String((e&&(e.code||e.message))||e);return /admin-restricted|operation-not-allowed|configuration-not-found/.test(c)?'En Firebase falta activar el acceso anónimo (Authentication).':/permission/i.test(c)?'Las reglas de Firebase no permiten el acceso. Revisa que estén publicadas.':'No se pudo conectar. Revisa tu conexión.'};
const mine=()=>Object.entries(LIVE).filter(([,x])=>x&&(x.w===me()||x.b===me()));
function changed(){const m=me();if(!m)return;
 for(const[id,x]of mine()){
  if(x.st==='end'&&!stats().done.includes(id)){const side=x.w===m?'w':'b';record(id,x.win==='d'?'d':x.win===side?'w':'l')}
  const age=Date.now()-(x.ts||0);if((x.st==='end'&&age>3*864e5)||(x.st==='inv'&&age>2*864e5)){FB.remove(gref(id)).catch(()=>{});continue}
  if(x.st==='inv'&&x.from!==m&&!NOTED[id]){NOTED[id]=1;toast(id,x)}}
 const t=g('pct');if(t&&(!LIVE[t.dataset.id]||LIVE[t.dataset.id].st!=='inv'))t.remove();
 if(!inView())return;
 if(CUR){if(!LIVE[CUR]){CUR=null;menu()}else board()}else if(g('pcon'))online()}
function toast(id,x){const old=g('pct');if(old)old.remove();const d=document.createElement('div');d.id='pct';d.dataset.id=id;
 d.innerHTML=`<div class="card" style="margin:0;border:2px solid #d94b3d"><b>${esc(x.w===x.from?x.wn:x.bn)} te reta a PokeChess</b><div class="pcrow"><button class="b" id="pcya">Aceptar</button><button class="b" id="pcna">Ahora no</button></div></div>`;
 document.body.appendChild(d);g('pcya').onclick=()=>{d.remove();accept(id)};g('pcna').onclick=()=>d.remove()}
function accept(id){FB.update(gref(id),{st:'play',ts:Date.now()}).then(()=>{CUR=id;SEL=-1;if(inView())board();else{NEXT=id;go('jue');gsel='pc';jue()}}).catch(()=>alert('No se pudo aceptar el reto.'))}
function finish(id,win,why){FB.update(gref(id),{st:'end',win,why,ts:Date.now()}).catch(()=>alert('No se pudo enviar. Revisa la conexión.'))}
function challenge(name){const k=slugOf(name),m=me();if(mine().some(([,x])=>x.st!=='end'&&(x.w===k||x.b===k)))return alert('Ya tenéis un reto o una partida abierta.');
 const white=Math.random()<.5,r=FB.push(FB.ref(DB,'pokechess/g'));
 const data={w:white?m:k,b:white?k:m,wn:white?S.player:name,bn:white?name:S.player,from:m,st:'inv',m:'',ts:Date.now()};
 FB.set(r,data).then(()=>{LIVE[r.key]=LIVE[r.key]||data;CUR=r.key;board()}).catch(()=>alert('No se pudo enviar el reto.'))}
function online(){const el=g('pcon');if(!el)return;
 if(!S.player){el.innerHTML='<small>Entra con tu nombre y código para jugar en directo.</small>';return}
 if(ERR){el.innerHTML=`<small>⚠ ${ERR}</small><div class="pcrow"><button class="b" id="pcrt">Reintentar</button></div>`;g('pcrt').onclick=()=>{ERR='';el.innerHTML='<small>Conectando…</small>';if(FB)location.reload();else connect()};return}
 if(!READY){connect();return}
 const m=me(),list=mine().sort((a,b)=>(b[1].ts||0)-(a[1].ts||0)),fr=(so().fr||[]).filter(f=>!npcOf(slugOf(f)));
 let h=list.map(([id,x])=>{const rv=esc(x.w===m?x.bn:x.wn),side=x.w===m?1:-1;
  const lab=x.st==='inv'?(x.from===m?'Reto enviado':'Te ha retado'):x.st==='end'?(x.win==='d'?'Tablas':(x.win==='w')===(side>0)?'Ganada':'Perdida'):E.replay(mv(x)).s===side?'Tu turno':'Turno rival';
  return `<div class="pcrow" style="justify-content:space-between;align-items:center"><span><b>${rv}</b> <small>${lab}</small></span>${x.st==='inv'&&x.from!==m?`<span><button class="b" data-ac="${id}">Aceptar</button> <button class="b red" data-rj="${id}">Rechazar</button></span>`:`<button class="b" data-op="${id}">${x.st==='end'?'Ver':'Abrir'}</button>`}</div>`}).join('');
 h+=fr.length?`<div style="margin-top:8px"><small>Retar a un amigo:</small></div><div class="pcrow">${fr.map((f,i)=>`<button class="b" data-ch="${i}">${esc(f)}</button>`).join('')}</div>`:'<small>Añade amigos en la pestaña Amigos para retarlos.</small>';
 el.innerHTML=h;
 el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{CUR=b.dataset.op;SEL=-1;board()});
 el.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>accept(b.dataset.ac));
 el.querySelectorAll('[data-rj]').forEach(b=>b.onclick=()=>FB.remove(gref(b.dataset.rj)));
 el.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>challenge(fr[+b.dataset.ch]))}

window.PokeChess={open:()=>{CUR=NEXT;NEXT=null;SEL=-1;CUR?board():menu()},watch:()=>{if(S.player)connect()},_e:E};
})();
