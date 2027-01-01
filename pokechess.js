/* PokeChess: motor, IA, interfaz y partida en directo */
(function(){
'use strict';
/* ---------- motor (se reutiliza dentro del Worker de la IA) ---------- */
function ENGINE(){
 /* especie: [dex, nombre, clase, rareza(0 inicial,1 rara,2 épica,3 legendaria,-1 solo evolución), valor, ayuda, coste] */
 const SP={
  pawniard:[624,'Pawniard','p',0,100,'Avanza 1 (2 desde su salida) y captura en diagonal. Evoluciona a Bisharp.'],
  magikarp:[129,'Magikarp','p',1,115,'Peón normal. Evoluciona a Gyarados.'],
  ralts:[280,'Ralts','p',2,130,'Peón normal. Evoluciona a Gardevoir.'],
  caterpie:[10,'Caterpie','p',1,100,'Peón normal. Evoluciona a Butterfree (alfil).'],
  diglett:[50,'Diglett','p',1,120,'Peón que puede dar 1 paso lateral sin capturar. Evoluciona a Dugtrio (torre).'],
  wooper:[194,'Wooper','p',1,115,'Peón que puede retroceder 1 sin capturar. Evoluciona a Quagsire (torre).'],
  rattata:[19,'Rattata','p',1,130,'Peón que también captura de frente. Evoluciona a Raticate (caballo).'],
  joltik:[595,'Joltik','p',1,135,'Peón que captura en diagonal hasta 2. Evoluciona a Galvantula (caballo).'],
  bisharp:[625,'Bisharp','b',0,330,'Se mueve en diagonal las casillas que quiera.'],
  mismagius:[429,'Mismagius','b',1,330,'Hasta 3 en diagonal y puede saltar una pieza.'],
  scizor:[212,'Scizor','b',1,300,'Hasta 2 en diagonal, o 1 en recto.'],
  gengar:[94,'Gengar','b',2,380,'Diagonales. Atraviesa a sus aliados.'],
  butterfree:[12,'Butterfree','b',-1,330,'Se mueve en diagonal las casillas que quiera.'],
  golurk:[623,'Golurk','r',0,500,'Se mueve en línea recta las casillas que quiera.'],
  steelix:[208,'Steelix','r',1,450,'Hasta 3 en recto. Los peones no pueden capturarlo.'],
  machamp:[68,'Machamp','r',2,580,'Como una torre, y además 1 paso en diagonal.'],
  gyarados:[130,'Gyarados','r',2,560,'Como una torre. Al capturar puede avanzar 1 casilla más.'],
  dugtrio:[51,'Dugtrio','r',-1,500,'Se mueve en línea recta las casillas que quiera.'],
  quagsire:[195,'Quagsire','r',-1,500,'Se mueve en línea recta las casillas que quiera.'],
  rapidash:[78,'Rapidash','n',0,320,'Salta en L y pasa por encima de otras piezas.'],
  arcanine:[59,'Arcanine','n',1,370,'Salta en L, o da 1 paso en recto.'],
  dragapult:[887,'Dragapult','n',1,320,'Salto largo: 3 en una dirección y 1 de lado.'],
  zoroark:[571,'Zoroark','n',2,380,'Salta en L. Tras capturar, se mueve como la última pieza que capturó (y deja de saltar en L).'],
  raticate:[20,'Raticate','n',-1,320,'Salta en L.'],
  galvantula:[596,'Galvantula','n',-1,320,'Salta en L.'],
  tsareena:[763,'Tsareena','q',0,900,'Se mueve en recto o en diagonal las casillas que quiera.'],
  gardevoir:[282,'Gardevoir','q',2,800,'Reina de hasta 4 casillas, o cambia de sitio con un aliado (no peón ni rey).'],
  salazzle:[758,'Salazzle','q',3,850,'Salta en L y además alterna cada turno: torre o alfil.'],
  kingambit:[983,'Kingambit','k',0,0,'Mando: un aliado mueve dos veces (no puede acabar dando jaque). Gasta el turno.',4],
  aegislash:[681,'Aegislash','k',1,0,'Escudo: hasta tu próximo turno, los peones no te dan jaque y ni tu rey ni las piezas pegadas a él pueden ser capturadas. No gasta turno.',2],
  mimikyu:[778,'Mimikyu','k',1,0,'Disfraz: un aliado no puede ser capturado hasta tu próximo turno. No gasta turno.',4],
  dragonite:[149,'Dragonite','k',2,0,'Vuelo: el rey salta hasta 3 casillas en línea. Solo gasta turno si captura.',2],
  fluttermane:[987,'Melenaleteo','k',2,0,'Sombra: una pieza rival (no el rey) no puede moverse en su próximo turno. No gasta turno.',3],
  blissey:[242,'Blissey','k',2,0,'Deseo: recupera tu última pieza caída (no la reina) en tu lado. No gasta turno.',3],
  ditto:[132,'Ditto','k',2,0,'Transformación: el rey se mueve como un aliado. Solo gasta turno si captura.',2],
  mewtwo:[150,'Mewtwo','k',4,0,'Psíquico: intercambia de sitio dos piezas aliadas. No gasta turno.',3],
  terapagos:[1024,'Terapagos','k',4,0,'Teracristal: un aliado (no el rey) se cristaliza y desde entonces puede además dar 1 paso en cualquier dirección. No gasta turno.',3,1],
  regice:[378,'Regice','k',4,0,'Congelación: congela una pieza rival (no el rey). No se mueve ni ataca hasta que su dueño gaste un turno en descongelarla. No gasta turno.',4,1]};
 Object.assign(SP,{
  pidgey:[16,'Pidgey','p',1,130,'Peón que puede avanzar 2 casillas desde cualquier fila. Evoluciona a Pidgeot (alfil).'],
  farfetchd:[83,'Farfetch’d','n',1,365,'Salta en L, o da 1 paso en diagonal.'],
  dodrio:[85,'Dodrio','r',1,440,'Hasta 3 en recto, o 1 paso en diagonal.'],
  aerodactyl:[142,'Aerodactyl','n',2,400,'Salta en L, o salta 2 casillas en recto.'],
  skarmory:[227,'Skarmory','r',2,570,'Como una torre, y además puede saltar una pieza.'],
  staraptor:[398,'Staraptor','b',2,390,'Diagonales. También puede saltar en L a una casilla vacía.'],
  honchkrow:[430,'Honchkrow','q',3,850,'Hasta 3 casillas en recto o en diagonal, o salta en L.'],
  articuno:[144,'Articuno','b',4,430,'Diagonales, y además 1 paso en recto.'],
  zapdos:[145,'Zapdos','n',4,450,'Salta en L, o da un salto largo: 3 en una dirección y 1 de lado.'],
  moltres:[146,'Moltres','r',4,650,'Como una torre, y además hasta 2 en diagonal.'],
  regirock:[377,'Regirock','r',4,620,'Como una torre. Los peones no pueden capturarlo.'],
  pidgeot:[18,'Pidgeot','b',-1,330,'Se mueve en diagonal las casillas que quiera.']});
 const EVO={pidgey:'pidgeot',pawniard:'bisharp',magikarp:'gyarados',ralts:'gardevoir',caterpie:'butterfree',diglett:'dugtrio',wooper:'quagsire',rattata:'raticate',joltik:'galvantula'};
 const BASE={p:'pawniard',b:'bisharp',n:'rapidash',r:'golurk',q:'tsareena',k:'kingambit'};
 const SIZE={p:8,b:2,n:2,r:2,q:1,k:1};
 const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],LONG=[[1,3],[3,1],[3,-1],[1,-3],[-1,-3],[-3,-1],[-3,1],[-1,3]],
  DI=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],ALL=DI.concat(OR);
 const on=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
 const cl=p=>SP[p.s][2];
 /* alineación válida: completa con las iniciales lo que falte o no encaje */
 function lineup(l){const r={};for(const c in SIZE){r[c]=[];for(let i=0;i<SIZE[c];i++){let v=l&&l[c]&&l[c][i];if(v==='gengarK')v='fluttermane';r[c].push(v&&SP[v]&&SP[v][2]===c&&SP[v][3]>=0?v:BASE[c])}}return r}
 function start(lw,lb,eb){const b=new Array(64).fill(null);
  for(const[c,l,back,pr]of[[-1,lineup(lb),0,1],[1,lineup(lw),7,6]]){const q=[l.r[0],l.n[0],l.b[0],l.q[0],l.k[0],l.b[1],l.n[1],l.r[1]];
   for(let f=0;f<8;f++){b[back*8+f]={s:q[f],c};b[pr*8+f]={s:l.p[f],c}}}
  return {b,t:1,e:{1:2,'-1':eb||2},n:{1:0,'-1':0},fall:{1:[],'-1':[]},sh:{1:false,'-1':false},used:false,frz:-1,prt:-1,ep:-1,nep:-1,half:0}}
 /* casillas a las que llega la pieza de i. Devuelve [destino,extra] ; extra: casilla capturada (Gyarados) o 'W' (intercambio) */
 function reach0(S,i,spec,depth){const b=S.b,p=b[i],c=p.c,x=i%8,y=i>>3,s=spec||p.s,out=[],cls=SP[s][2];
  if(p.f&&!spec)return out;
  const shd=j=>{if(!S.sh[b[j].c])return false;const k=kingAt(S,b[j].c);return Math.abs(k%8-j%8)<=1&&Math.abs((k>>3)-(j>>3))<=1};
  const foe=j=>b[j]&&b[j].c!==c&&cl(b[j])!=='k'&&j!==S.prt&&!shd(j);
  const king=j=>b[j]&&b[j].c!==c&&cl(b[j])==='k';
  const add=(j,extra)=>out.push([j,extra]);
  const step=(dirs)=>{for(const[dx,dy]of dirs)if(on(x+dx,y+dy)){const j=(y+dy)*8+x+dx;if(!b[j]||foe(j)||king(j))add(j)}};
  const slide=(dirs,max,o)=>{o=o||{};for(const[dx,dy]of dirs){let X=x+dx,Y=y+dy,d=1,jump=0;while(on(X,Y)&&d<=max){const j=Y*8+X,q=b[j];
     if(!q)add(j);else{if(q.c!==c&&(foe(j)||king(j))){add(j);if(o.over&&foe(j)&&on(X+dx,Y+dy)&&!b[j+dy*8+dx])add(j+dy*8+dx,j)}
       if(o.ghost&&q.c===c){}else if(o.jump&&!jump){jump=1}else break}
     X+=dx;Y+=dy;d++}}};
  if(cls==='p'){const dy=-c,ny=y+dy,start=c>0?6:1,target=j=>(foe(j)&&b[j].s!=='steelix'&&b[j].s!=='regirock')||king(j);
   if(on(x,ny)){const max=s==='joltik'?2:1;
    for(const dx of[-1,1])for(let d=1;d<=max;d++){const X=x+dx*d,Y=y+dy*d;if(!on(X,Y))break;const j=Y*8+X;if(b[j]){if(target(j))add(j);break}}
    const f=ny*8+x;if(!b[f]){add(f);if((y===start||s==='pidgey')&&on(x,ny+dy)&&!b[f+dy*8])add(f+dy*8)}else if(s==='rattata'&&target(f))add(f)}
   if(s==='diglett')for(const dx of[-1,1])if(on(x+dx,y)&&!b[i+dx])add(i+dx);
   if(s==='wooper'&&on(x,y-dy)&&!b[i-dy*8])add(i-dy*8);
   /* captura al paso */
   const ep=S.ep;if(ep>=0&&(ep>>3)===y&&Math.abs(ep%8-x)===1&&b[ep]&&cl(b[ep])==='p'&&foe(ep)){const j=(y+dy)*8+ep%8;if(!b[j])add(j,ep)}
   return out}
  switch(s){
   case 'mismagius':slide(DI,3,{jump:1});break;case 'scizor':slide(DI,2);step(OR);break;case 'gengar':slide(DI,7,{ghost:1});break;
   case 'steelix':slide(OR,3);break;case 'regirock':slide(OR,7);break;case 'machamp':slide(OR,7);step(DI);break;case 'gyarados':slide(OR,7,{over:1});break;
   case 'farfetchd':step(KN);step(DI);break;case 'dodrio':slide(OR,3);step(DI);break;
   case 'aerodactyl':step(KN);step([[2,0],[-2,0],[0,2],[0,-2]]);break;case 'skarmory':slide(OR,7,{jump:1});break;
   case 'staraptor':slide(DI,7);for(const[dx,dy]of KN)if(on(x+dx,y+dy)&&!b[(y+dy)*8+x+dx])add((y+dy)*8+x+dx);break;
   case 'honchkrow':slide(ALL,3);step(KN);break;
   case 'articuno':slide(DI,7);step(OR);break;case 'zapdos':step(KN);step(LONG);break;case 'moltres':slide(OR,7);slide(DI,2);break;
   case 'arcanine':step(KN);step(OR);break;case 'dragapult':step(LONG);break;
   case 'zoroark':{/* tras capturar, se mueve SOLO como la pieza copiada */
     if(p.z&&p.z!=='zoroark'&&!depth){const cp=reach(S,i,p.z,1);if(cp.length||SP[p.z][2]!=='p'||(y>0&&y<7))return cp}
     step(KN);break}
   case 'gardevoir':slide(ALL,4);if(!depth&&!spec)for(let j=0;j<64;j++){const q=b[j];if(j!==i&&q&&q.c===c&&cl(q)!=='p'&&cl(q)!=='k'&&q.s!=='gardevoir')add(j,'W')}break;
   case 'salazzle':step(KN);slide(S.n[c]%2?DI:OR,7);break;
   default:if(cls==='n')step(KN);else if(cls==='b')slide(DI,7);else if(cls==='r')slide(OR,7);else if(cls==='q')slide(ALL,7);else step(ALL)}
  return out}
 /* las piezas cristalizadas suman 1 paso en cualquier dirección */
 function reach(S,i,spec,depth){const out=reach0(S,i,spec,depth),b=S.b,p=b[i];if(!p.x||spec||p.f)return out;const x=i%8,y=i>>3;
  for(const[dx,dy]of ALL){if(!on(x+dx,y+dy))continue;const j=(y+dy)*8+x+dx,q=b[j];
   if(q){if(q.c===p.c)continue;if(cl(q)!=='k'){if(j===S.prt||(cl(p)==='p'&&(q.s==='steelix'||q.s==='regirock')))continue;if(S.sh[q.c]){const k=kingAt(S,q.c);if(Math.abs(k%8-j%8)<=1&&Math.abs((k>>3)-(j>>3))<=1)continue}}}
   if(!out.some(o=>o[0]===j&&o[1]===undefined))out.push([j,undefined])}
  return out}
 const kingAt=(S,c)=>S.b.findIndex(p=>p&&p.c===c&&SP[p.s][2]==='k');
 function attacked(S,sq,by){const prt=S.prt;S.prt=-1;let hit=false;
  for(let i=0;i<64&&!hit;i++){const p=S.b[i];if(!p||p.c!==by)continue;if(cl(p)==='p'&&S.sh[-by])continue;
   for(const o of reach(S,i))if(o[0]===sq&&o[1]===undefined){hit=true;break}}
  S.prt=prt;return hit}
 const inCheck=(S,c)=>attacked(S,kingAt(S,c),-c);
 const clone=S=>({b:S.b.slice(),t:S.t,e:{1:S.e[1],'-1':S.e[-1]},n:{1:S.n[1],'-1':S.n[-1]},fall:{1:S.fall[1],'-1':S.fall[-1]},sh:{1:S.sh[1],'-1':S.sh[-1]},used:S.used,frz:S.frz,prt:S.prt,ep:S.ep,nep:S.nep,half:S.half});
 /* rey y torres recuerdan si ya se han movido (para el enroque) */
 const moved=p=>(cl(p)==='k'||cl(p)==='r')&&!p.m?Object.assign({},p,{m:1}):p;
 function movePiece(S,f,t,x){const b=S.b,p=b[f],cap=x!==undefined?x:(b[t]?t:-1);let np=moved(p);
  if(cap>=0){const q=b[cap];S.fall[q.c]=S.fall[q.c].concat(q.s);if(p.s==='zoroark')np={s:p.s,c:p.c,z:q.s};b[cap]=null;S.half=0;if(cap===S.frz)S.frz=-1}
  if(cl(p)==='p'){S.half=0;if((t>>3)===(p.c>0?0:7)){np={s:EVO[p.s],c:p.c};if(p.x)np.x=1;if(SP[np.s][2]==='r')np.m=1}else if(Math.abs(t-f)===16)S.nep=t}
  if(f===S.prt)S.prt=t;
  b[f]=null;b[t]=np}
 function swap(S,i,j){const b=S.b,t=b[i];b[i]=moved(b[j]);b[j]=moved(t);if(S.prt===i)S.prt=j;else if(S.prt===j)S.prt=i}
 function endTurn(S){const c=S.t;S.n[c]++;if(S.n[c]%3===0&&S.e[c]<5)S.e[c]++;
  if(S.frz>=0&&(!S.b[S.frz]||S.b[S.frz].c===c))S.frz=-1;if(S.prt>=0&&(!S.b[S.prt]||S.b[S.prt].c!==c))S.prt=-1;
  S.sh[-c]=false;S.used=false;S.ep=S.nep;S.nep=-1;S.t=-c}
 const lastPiece=(S,c)=>{for(let i=S.fall[c].length-1;i>=0;i--)if('pbnr'.indexOf(SP[S.fall[c][i]][2])>=0)return i;return -1};
 /* aplica una acción ya validada. Las habilidades que no gastan turno dejan S.t igual */
 function apply(S0,a){const S=clone(S0),b=S.b,c=S.t,k=a[0],v=a.slice(2).split('.').map(Number);S.half++;
  if(k==='m'){movePiece(S,v[0],v[1],v.length>2?v[2]:undefined);endTurn(S);return S}
  if(k==='W'){swap(S,v[0],v[1]);endTurn(S);return S}
  if(k==='O'){movePiece(S,v[0],v[1]);movePiece(S,v[2],v[3]);endTurn(S);return S}
  if(k==='T'){const p=Object.assign({},b[v[0]]);delete p.f;b[v[0]]=p;endTurn(S);return S}
  const ki=kingAt(S,c);S.e[c]-=SP[b[ki].s][6];S.used=true;let spend=false;
  if(k==='S')S.sh[c]=true;
  else if(k==='K'){movePiece(S,v[0],v[1]);movePiece(S,v[1],v[2]);spend=true}
  else if(k==='P')S.prt=v[0];else if(k==='F')S.frz=v[0];
  else if(k==='G')b[v[0]]=Object.assign({},b[v[0]],{f:1});
  else if(k==='C')b[v[0]]=Object.assign({},b[v[0]],{x:1});
  else if(k==='V'){spend=!!b[v[1]];movePiece(S,v[0],v[1])}
  else if(k==='D'){spend=!!b[v[1]];movePiece(S,ki,v[1])}
  else if(k==='R'){const fl=S.fall[c].slice(),i=lastPiece(S,c);if(i>=0){b[v[0]]={s:fl[i],c};if(SP[fl[i]][2]==='r')b[v[0]].m=1;fl.splice(i,1)}S.fall[c]=fl}
  else if(k==='X')swap(S,v[0],v[1]);
  if(spend)endTurn(S);else S.half--;
  return S}
 const safe=(S0,a)=>{const S=apply(S0,a),c=S0.t;return !attacked(S,kingAt(S,c),-c)};
 function castles(S){const c=S.t,back=c>0?56:0,kf=back+4,k=S.b[kf],out=[];
  if(!k||k.c!==c||cl(k)!=='k'||k.m||kf===S.frz)return out;
  for(const[rf,empty,kt,rt]of[[back+7,[5,6],6,5],[back,[1,2,3],2,3]]){const r=S.b[rf];
   if(!r||r.c!==c||cl(r)!=='r'||r.m||r.f||rf===S.frz||empty.some(f=>S.b[back+f]))continue;
   if(attacked(S,kf,-c))break;
   const mid=clone(S);movePiece(mid,kf,back+rt);if(attacked(mid,back+rt,-c))continue;
   out.push('O:'+kf+'.'+(back+kt)+'.'+rf+'.'+(back+rt))}
  return out}
 function candidates(S){const c=S.t,out=[];
  for(let i=0;i<64;i++){const p=S.b[i];if(!p||p.c!==c||i===S.frz)continue;
   if(p.f){out.push('T:'+i);continue}
   for(const[t,x]of reach(S,i)){if(x!=='W'){const q=S.b[t];if(q&&q.c!==c&&cl(q)==='k')continue}out.push(x==='W'?'W:'+i+'.'+t:x===undefined?'m:'+i+'.'+t:'m:'+i+'.'+t+'.'+x)}}
  return out}
 const moves=S=>candidates(S).filter(a=>safe(S,a)).concat(castles(S).filter(a=>safe(S,a)));
 const hasMove=S=>candidates(S).some(a=>safe(S,a));
 function abilities(S){const c=S.t,ki=kingAt(S,c),kp=S.b[ki],cost=SP[kp.s][6],out=[],b=S.b;
  if(S.e[c]<cost||S.used||ki===S.frz)return out;
  const allies=[];for(let i=0;i<64;i++)if(b[i]&&b[i].c===c&&i!==ki)allies.push(i);
  const foeKing=j=>b[j]&&cl(b[j])==='k';
  /* no se puede congelar a la pieza que te está dando jaque */
  const targets=()=>{const l=[];for(let i=0;i<64;i++){const q=b[i];if(q&&q.c!==c&&cl(q)!=='k'&&!q.f&&!reach(S,i).some(o=>o[0]===ki&&o[1]===undefined))l.push(i)}return l};
  switch(kp.s){
   case 'aegislash':if(!S.sh[c])out.push('S:');break;
   case 'mimikyu':for(const i of allies)out.push('P:'+i);break;
   case 'fluttermane':for(const i of targets())out.push('F:'+i);break;
   case 'regice':for(const i of targets())out.push('G:'+i);break;
   case 'terapagos':for(const i of allies)if(!b[i].x&&!b[i].f&&i!==S.frz)out.push('C:'+i);break;
   case 'dragonite':for(const[dx,dy]of ALL)for(let d=2;d<=3;d++){const X=ki%8+dx*d,Y=(ki>>3)+dy*d;if(!on(X,Y))break;const j=Y*8+X;if(!b[j]||(b[j].c!==c&&!foeKing(j)&&j!==S.prt))out.push('V:'+ki+'.'+j)}break;
   case 'blissey':{const i=lastPiece(S,c);if(i<0)break;const pawn=SP[S.fall[c][i]][2]==='p',y=pawn?(c>0?6:1):(c>0?7:0);for(let x=0;x<8;x++)if(!b[y*8+x])out.push('R:'+(y*8+x));break}
   case 'mewtwo':{const all=allies.concat(ki);for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const p=all[i],q=all[j],bad=(sq,pc)=>cl(pc)==='p'&&((sq>>3)===0||(sq>>3)===7);if(b[p].s!==b[q].s&&!bad(q,b[p])&&!bad(p,b[q]))out.push('X:'+p+'.'+q)}break}
   case 'ditto':{const seen={};for(const i of allies){const sp=b[i].s==='zoroark'?b[i].z:b[i].s;if(cl(b[i])==='p'||!sp||SP[sp][2]==='p')continue;for(const[t,x]of reach(S,ki,sp,1)){if(x!==undefined||foeKing(t)||seen[t])continue;seen[t]=1;out.push('D:'+i+'.'+t)}}break}
   case 'kingambit':for(const i of allies){if(i===S.frz)continue;for(const[t,x]of reach(S,i)){if(x!==undefined||foeKing(t))continue;
       const n=clone(S);movePiece(n,i,t);for(const[t2,x2]of reach(n,t)){if(x2!==undefined||(n.b[t2]&&cl(n.b[t2])==='k'))continue;out.push('K:'+i+'.'+t+'.'+t2)}}}
     return out.filter(a=>{const n=apply(S,a);return !attacked(n,kingAt(n,c),-c)&&!attacked(n,kingAt(n,-c),c)})}
  return out.filter(a=>{const n=apply(S,a);return n.t===c?hasMove(n):!attacked(n,kingAt(n,c),-c)})}
 const actions=S=>moves(S).concat(abilities(S));
  const legal=(S,a)=>('mWOT'.indexOf(a[0])>=0?moves(S):abilities(S)).indexOf(a)>=0;
 const key=S=>S.b.map(p=>p?p.s+p.c+(p.z||'')+(p.m?'m':'')+(p.f?'f':'')+(p.x?'x':''):'').join(',')+S.t+'.'+S.e[1]+'.'+S.e[-1]+'.'+S.ep;
 const norm=a=>a.indexOf(':')<0?'m:'+a:a;
 function result(S){
  if(!hasMove(S)&&!castles(S).length&&!abilities(S).length)return inCheck(S,S.t)?{win:-S.t,why:'Jaque mate'}:{win:0,why:'Rey ahogado'};
  if(S.half>=100)return {win:0,why:'50 jugadas sin capturas'};
  const rest=S.b.filter(p=>p&&cl(p)!=='k'),kings=S.b.filter(p=>p&&cl(p)==='k');
  if((!rest.length||(rest.length===1&&(rest[0].s==='bisharp'||rest[0].s==='rapidash')))&&!kings.some(p=>p.s==='blissey'))return {win:0,why:'No queda material para dar mate'};
  return null}
 function replay(list,lw,lb,eb){let S=start(lw,lb,eb),n=0,over=null,last=[];const seen={[key(S)]:1};
  for(let a of list){if(over)break;a=norm(a);if(!legal(S,a))break;const turn=S.t;S=apply(S,a);n++;
   if(S.t!==turn){last=a.slice(2).split('.').map(Number).slice(0,a[0]==='m'?2:3);const k=key(S);seen[k]=(seen[k]||0)+1;over=seen[k]>=3?{win:0,why:'Triple repetición'}:result(S)}}
  return {S,over,n,last,seen,check:inCheck(S,S.t)}}
 /* ---------- IA ---------- */
 function evalB(S){let v=(S.e[1]-S.e[-1])*12;for(let i=0;i<64;i++){const p=S.b[i];if(!p)continue;const t=cl(p),c=p.c,x=i%8,y=i>>3,adv=c>0?7-y:y,cen=3.5-Math.max(Math.abs(x-3.5),Math.abs(y-3.5));
   let w=SP[p.s][4]*(p.f?.55:1)+(p.x?70:0);if(t==='p')w+=adv*7+(x>1&&x<6?adv*3:0);else if(t==='n')w+=cen*14;else if(t==='b')w+=cen*9;else if(t==='q')w+=cen*3;else if(t==='r')w+=adv===6?18:0;else w+=(adv===0?18:-adv*6);v+=w*c}
  return v*S.t}
 let deadline=0;
 /* manías de cada rival: atacar (se acerca a tu rey) o defender (arropa al suyo) */
 function taste(n,c,st){const ek=kingAt(n,-c),ok=kingAt(n,c),d=(a,b)=>Math.max(Math.abs(a%8-b%8),Math.abs((a>>3)-(b>>3)));let v=0;
  for(let i=0;i<64;i++){const p=n.b[i];if(!p||p.c!==c||i===ok)continue;const t=cl(p);
   if(st==='atk')v+=t==='p'?(c>0?6-(i>>3):(i>>3)-1)*5:(7-d(i,ek))*6;else if(st==='def'&&d(i,ok)<=2)v+=14}
  return v}
 /* la búsqueda usa jugadas casi legales: capturar el rey marca la anterior como ilegal */
 function pseudo(S,caps){const c=S.t,out=[];for(let i=0;i<64;i++){const p=S.b[i];if(!p||p.c!==c||i===S.frz)continue;
    if(p.f){if(!caps)out.push(['T:'+i,5,false]);continue}
    for(const[t,x]of reach(S,i)){const q=S.b[t];if(caps&&(x==='W'||(!q&&x===undefined)))continue;
      out.push([x==='W'?'W:'+i+'.'+t:x===undefined?'m:'+i+'.'+t:'m:'+i+'.'+t+'.'+x,x!=='W'&&q?10*SP[q.s][4]-SP[p.s][4]+10000+(cl(q)==='k'?1e7:0):(typeof x==='number'?9000:0),x!=='W'&&q&&cl(q)==='k'])}}
  if(!caps)for(const a of castles(S))out.push([a,50,false]);
  return out.sort((a,b)=>b[1]-a[1])}
 const chk=()=>{if(deadline&&Date.now()>deadline)throw 'time'};
 const hitsKing=list=>list.length&&list[0][2];
 function quies(S,a,beta,d){chk();const ms=pseudo(S,true);if(hitsKing(ms))return 1e6;const st=evalB(S);if(st>=beta||d<=0)return st;if(st>a)a=st;
  for(const m of ms){const v=-quies(apply(S,m[0]),-beta,-a,d-1);if(v>=beta)return v;if(v>a)a=v}return a}
 function nega(S,d,a,beta,q){chk();if(d<=0){if(q)return quies(S,a,beta,q);return hitsKing(pseudo(S,true))?1e6:evalB(S)}
  const ms=pseudo(S);if(hitsKing(ms))return 1e6;let best=-1e9;
  for(const m of ms){const v=-nega(apply(S,m[0]),d-1,-beta,-Math.max(a,best),q);if(v>best)best=v;if(best>=beta)return best}
  if(best<=-9e5)return inCheck(S,S.t)?-100000-d:0;
  return best}
 function best(list,level,lw,lb,o){const g=replay(list,lw,lb,o&&o.eb),S=g.S;let ms=moves(S),ab=abilities(S);
  if(!ms.length&&!ab.length)return null;
  /* habilidades: se preseleccionan las más prometedoras */
  const cost=SP[S.b[kingAt(S,S.t)].s][6];
  if(ab.length>24)ab=ab.map(a=>{const n=apply(S,a);return [a,n.t===S.t?evalB(n):-evalB(n)]}).sort((x,y)=>y[1]-x[1]).slice(0,24).map(x=>x[0]);
  if(level==='f'&&Math.random()>.2&&ms.length)ab=[];
  const all=ms.concat(ab);
  const val=(a,d,q,al)=>{const n=apply(S,a);let v=n.t===S.t?nega(n,d,-1e9,1e9,q)-10:-nega(n,d-1,-1e9,al===undefined?1e9:-al,q);if(ab.indexOf(a)>=0)v-=(o&&o.abp!==undefined?o.abp:35)*cost;if(g.seen[key(n)]&&v>-50)v-=60;if(o&&o.style&&v>-9e4&&v<9e4)v+=taste(n,S.t,o.style);return v};
  const pick=(d,q,tol)=>{const r=all.map(a=>[a,val(a,d,q)]).sort((x,y)=>y[1]-x[1]);const top=r.filter(x=>x[1]>=r[0][1]-tol);return top[Math.random()*top.length|0][0]};
  deadline=0;
  if(level==='c'&&o.d<4){if(Math.random()<o.noise&&ms.length)return ms[Math.random()*ms.length|0];return pick(o.d,o.q,o.tol)}
  if(level==='f'){if(Math.random()<.3)return all[Math.random()*all.length|0];return pick(1,0,90)}
  if(level==='n')return pick(2,3,20);
  let res=all[0],order=all.slice();deadline=Date.now()+2500;
  try{for(let d=1;d<=5;d++){let al=-1e9,bm=null;for(const a of order){const v=val(a,d,d>1?4:2,al>-1e9?al:undefined);if(v>al){al=v;bm=a}}res=bm;order=[bm].concat(order.filter(a=>a!==bm));if(al>9e4)break}}catch(e){if(e!=='time')throw e}
  deadline=0;return res}
 return {SP,EVO,BASE,SIZE,lineup,start,reach,apply,moves,abilities,actions,legal,replay,best,inCheck,attacked,kingAt,norm}
}
const E=ENGINE(),SP=E.SP;
let WK=null;
function think(list,level,lw,lb,o,cb){
 try{if(!WK){const src='const E=('+ENGINE.toString()+')();onmessage=e=>postMessage({id:e.data.id,m:E.best(e.data.list,e.data.level,e.data.lw,e.data.lb,e.data.o)})';WK=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}
  const id=Math.random();WK.onmessage=e=>{if(e.data.id===id)cb(e.data.m)};WK.onerror=()=>{WK=null;cb(E.best(list,level,lw,lb,o))};WK.postMessage({id,list,level,lw,lb,o})}
 catch(e){setTimeout(()=>cb(E.best(list,level,lw,lb,o)),50)}}

/* ---------- aspecto ---------- */
const GLY={p:'P',n:'C',b:'A',r:'T',q:'D',k:'R'},CLS={p:'Peón',n:'Caballo',b:'Alfil',r:'Torre',q:'Reina',k:'Rey'};
const RAR=['Inicial','Rara','Épica','Mítica','Legendaria'],RCOL=['#6e6e6e','#2f6fd0','#8e44ad','#c08a00','#d01818'];
const rarName=s=>SP[s][3]<0?'Evolución':RAR[SP[s][3]],rarCol=s=>RCOL[Math.max(0,SP[s][3])];
/* estrellas como las de los encargos */
const stars=s=>SP[s][3]>0?eStars(SP[s][3]+2):'';
const PRICE=200,DUP=50,DAYCAP=5;
/* energía: icono de Revivir */
const nrg=(on,z)=>`<img class="pcnrg ${on?'':'off'}" alt="" src="${ITM}revive.png" style="width:${z||28}px;height:${z||28}px">`;
const cost=n=>`<span class="pccost" aria-label="${n} de energía">${n}${nrg(1,26)}</span>`;
const LV={f:'Fácil',n:'Normal',d:'Difícil'};
const css=document.createElement('style');
css.textContent=`#pcb{display:grid;grid-template-columns:repeat(8,1fr);width:100%;max-width:430px;margin:8px auto;border:4px solid rgba(22,22,26,.92);border-radius:14px;overflow:hidden;touch-action:manipulation;user-select:none}
.pcq{position:relative;aspect-ratio:1;border:0;padding:0;margin:0;background:#f3e8d2;min-width:0;cursor:pointer}.pcq.dk{background:#b9986f}
.pcq.lm{box-shadow:inset 0 0 0 40px rgba(255,214,64,.38)}.pcq.sel{box-shadow:inset 0 0 0 40px rgba(59,125,221,.5)}.pcq.ck{box-shadow:inset 0 0 0 40px rgba(224,74,58,.7)}.pcq.ab{box-shadow:inset 0 0 0 40px rgba(142,68,173,.55)}
.pcq .pd{position:absolute;inset:9%;border-radius:50%;background:#fff;border:2px solid #d94b3d}.pcq .pd.op{background:#3a3d4a;border-color:#4d8fe8}
.pcq .pi{position:absolute;left:50%;top:46%;display:flex;transform:translate(-50%,-50%);pointer-events:none;line-height:0}.pcq .pi.op{transform:translate(-50%,-50%) scaleX(-1)}.pcq .pi>*,.pcic>*{flex:none}
.pcwr{position:relative;display:grid;grid-template-columns:14px minmax(0,1fr);max-width:444px;margin:8px auto}.pcwr #pcb{margin:0;max-width:none}
.pcrk{display:grid;grid-template-rows:repeat(8,1fr);padding:4px 0;font:bold 11px sans-serif;color:#555}.pcrk span{display:flex;align-items:center}
.pcfl{grid-column:2;display:grid;grid-template-columns:repeat(8,1fr);padding:2px 4px 0;font:bold 11px sans-serif;color:#555;text-align:center}
.pcinf{min-height:52px;max-width:444px;margin:6px auto;background:rgba(22,22,26,.92);color:#fff;border-radius:14px;padding:7px 10px;font-size:12px;line-height:1.3;display:flex;align-items:center;justify-content:center;text-align:center}
.pccoin{width:28px;height:28px;margin:-6px -2px;image-rendering:pixelated;vertical-align:middle;object-fit:contain}
.pcmoney{display:inline-flex;align-items:center;gap:2px;background:rgba(255,255,255,.94);border-radius:99px;padding:3px 14px 3px 6px;font-weight:bold;box-shadow:0 2px 0 rgba(120,30,30,.18);color:var(--h2)}
.pcmoney .pccoin{width:36px;height:36px;margin:-4px 0}.lgi .pccoin{width:42px;height:42px;margin:0}
.pctop{display:flex;justify-content:flex-end;margin:6px 0}
.pchero{display:flex;justify-content:center;align-items:flex-end;height:190px;line-height:0;overflow:hidden;filter:drop-shadow(0 5px 0 rgba(0,0,0,.18))}.pchero>*{flex:none}
.pchm{display:flex;gap:10px;align-items:center;max-width:420px;margin:12px auto}
.pchm button.b{margin:0}.pcplay{flex:1;position:relative;font-size:26px!important;padding:20px 10px!important}
.pcplay i{position:absolute;right:-4px;top:-6px;background:#fff;color:#d9433b;border:2px solid #d9433b;border-radius:99px;font-style:normal;font-size:13px;min-width:22px;line-height:22px}
.pcban{position:relative;overflow:hidden;border-radius:20px;height:210px;margin:8px 0;background:linear-gradient(120deg,#f4eefc 0 34%,#b79adf 34% 36%,#6d46a8 60%,#2b1650);box-shadow:0 3px 0 rgba(0,0,0,.25);color:#fff}
.pcban:before{content:'';position:absolute;right:-40px;top:-60px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(255,170,255,.55),rgba(255,170,255,0) 65%)}
.pcban h3{position:absolute;left:12px;top:10px;margin:0;width:46%;font-size:22px;line-height:1.05;color:#4b2a82;z-index:2}
.pcban .tg{position:absolute;left:12px;top:64px;font-size:11px;background:#c08a00;border-radius:6px;padding:2px 7px;z-index:2}
.pcban .mw{position:absolute;left:64%;transform:translateX(-50%);bottom:30px;height:160px;image-rendering:pixelated;z-index:1}
.pcban .nm{position:absolute;left:46%;bottom:10px;z-index:2;background:rgba(22,22,26,.85);border-radius:10px;padding:4px 14px;text-align:center;font-weight:bold;font-size:17px;line-height:1.15}
.pcban .nm small{display:block;color:#ffd23f;letter-spacing:2px;font-size:12px}
.pcban .nm .est{font-size:14px;text-shadow:0 0 1px #fff,0 0 2px #fff,0 0 3px #fff}
.pcban.pxhz{background:linear-gradient(120deg,#e8fff8 0 34%,#7fd8c8 34% 36%,#1f6f78 62%,#0b1830)}.pcban.pxhz h3{color:#0c5058}
.pcban.av{background:linear-gradient(120deg,#eef8ff 0 30%,#9fd4f5 30% 32%,#f0b429 62%,#c0392b)}.pcban.av h3{color:#14497a;width:60%}.pcban .trio{position:absolute;left:0;right:0;bottom:48px;height:110px;display:flex;justify-content:space-around;align-items:flex-end;z-index:1}.pcban .trio img{max-height:110px;max-width:33%;image-rendering:pixelated}.pcban.av .nm{left:50%;transform:translateX(-50%);white-space:nowrap;font-size:14px;bottom:6px}
.pcbp{max-width:420px;margin:10px auto}.pcbar{height:10px;background:#eadbd8;border-radius:99px;overflow:hidden;margin:6px 0}.pcbar i{display:block;height:100%;background:linear-gradient(90deg,#f0b429,#d94b3d)}
.pctr{display:flex;gap:6px;overflow-x:auto;padding:4px 2px;scroll-behavior:smooth}.pctr button{flex:none;width:74px;display:flex;flex-direction:column;align-items:center;gap:3px;border:2px solid #d8cbc8;border-radius:12px;background:#fff;color:#1a1a1e;padding:5px 2px;font-size:11px;line-height:1.2}
.pctr button.rd{border-color:#f0a020;background:#fff4d6;box-shadow:0 0 0 2px rgba(240,160,32,.4)}.pctr button.ok{background:#e3f3e6;border-color:#2e8b57}.pctr button:disabled:not(.rd):not(.ok){opacity:.6}.pctr .r{height:36px;display:flex;align-items:center;justify-content:center;line-height:0}
.pcbp{padding:8px 10px}.pcbp .pcbar{height:7px;margin:4px 0}.pcbp .pctr{gap:5px;padding:3px 1px}.pcbp .pctr button{width:60px;gap:1px;padding:3px 1px;font-size:10px;border-radius:10px}.pcbp .pctr .r{height:26px}
.pcban.av .mw{left:61%;height:150px;width:52%;object-fit:contain;object-position:center bottom;transition:opacity .25s}.pcban.av .nm{left:61%;bottom:10px;font-size:17px}
.pcban .fr{position:absolute;right:6px;top:8px;bottom:8px;display:flex;flex-direction:column;justify-content:space-around;align-items:center;z-index:2;line-height:0}
.pchi{display:flex;gap:4px;overflow-x:auto;max-width:444px;margin:4px auto;padding:3px 0;scrollbar-width:none;min-height:32px;align-items:center}.pchi::-webkit-scrollbar{display:none}
.pchi button{flex:none;display:flex;align-items:center;gap:3px;border:0;border-bottom:3px solid #d94b3d;background:#f1e9e7;color:#1a1a1e;border-radius:8px;padding:2px 7px;font-size:12px;cursor:pointer;line-height:1.2}
.pchi button.az{border-bottom-color:#4d8fe8}.pchi button.on{background:#ffe27a}.pchi b{color:#888;font-size:11px;flex:none}
.pchi .pcic{height:20px}
.pcchap{background:linear-gradient(90deg,#ff8a3d,#e8542f);color:#fff;border:2px solid #fff;border-radius:99px;padding:6px 16px;text-align:center;box-shadow:0 3px 0 rgba(0,0,0,.2);font-size:14px}.pcchap small{display:block;font-size:11px}
.pcmap{position:relative;max-width:440px;margin:10px auto;border-radius:20px;border:4px solid #fff;overflow:hidden;box-shadow:0 3px 0 rgba(0,0,0,.2);
 background:radial-gradient(circle,#fff 1.2px,transparent 1.8px) 0 0/46px 52px,radial-gradient(circle,rgba(255,220,120,.9) 1.5px,transparent 2.2px) 23px 17px/71px 83px,linear-gradient(0deg,#2f7d6b,#2d4f9a 38%,#3c2a78 68%,#22123f)}
.pcmap svg{position:absolute;inset:0;width:100%;height:100%}.pcmap path{fill:none;stroke:#ffe27a;stroke-width:9;stroke-linecap:round;stroke-dasharray:0 17;vector-effect:non-scaling-stroke}
.pcsep{position:absolute;left:8px;right:8px;text-align:center;background:rgba(255,255,255,.92);color:#2d2a5a;border-radius:99px;padding:3px 8px;font-size:12px;font-weight:bold}
.pcnd{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:0;cursor:pointer;color:#fff;width:130px}
.pcnd .o{position:relative;display:flex;border-radius:50%;border:4px solid #fff;background:radial-gradient(circle at 35% 30%,#fff,#ffd9a0);box-shadow:0 4px 0 rgba(0,0,0,.35);padding:3px}
.pcnd .pcav{border-radius:50%}.pcav{display:inline-block;image-rendering:pixelated;flex:none}
.pcnd.boss .o{border-color:#ffcc33;background:radial-gradient(circle at 35% 30%,#fff,#ff8d8d);box-shadow:0 0 0 4px #d01818,0 6px 0 rgba(0,0,0,.35)}
.pcnd.lock .pcav{filter:brightness(0) opacity(.55)}.pcnd.lock .o{background:#8c88a8}
.pcnd .nm{background:rgba(22,22,26,.85);border-radius:99px;padding:1px 10px;font-size:12px;white-space:nowrap}.pcnd .nm b{color:#ffd23f}.pcnd .est{font-size:11px;text-shadow:0 0 2px #000,0 0 2px #000}
.pcnd i{position:absolute;font-style:normal;line-height:1}.pcnd .ok{right:-6px;bottom:-2px;background:#1b9e4b;color:#fff;border:2px solid #fff;border-radius:50%;width:22px;height:22px;line-height:22px;font-size:13px}
.pcnd .lk{right:-6px;bottom:-2px;font-size:18px}.pcnd .new{left:50%;top:-16px;transform:translateX(-50%);background:#ffd23f;color:#5a2a00;border:2px solid #fff;border-radius:99px;padding:2px 8px;font-size:11px;font-weight:bold;white-space:nowrap}
.pcnd.next .o{animation:pcbob 1.1s ease-in-out infinite}@keyframes pcbob{50%{transform:translateY(-6px)}}
@media(prefers-reduced-motion:reduce){.pcnd.next .o{animation:none}}
.pcsh{position:fixed;inset:0;z-index:110;background:rgba(20,10,30,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px 10px 72px}.pcsh .card{width:100%;max-width:420px;max-height:100%;overflow:auto;margin:0;text-align:center}
.pcwho{display:flex;align-items:center;justify-content:center;gap:8px;text-align:left}.pcwho>span{line-height:1.25}
.pcsay{background:#f1e9e7;border-radius:12px;padding:6px 10px;margin:6px 0;font-size:13px;font-style:italic;color:#1a1a1e}.pcwho .pcsay{flex:1;margin:0;text-align:left}
.pcteam{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:6px 0;line-height:0}.pcteam>span{display:flex}.pcteam>span>*{flex:none}.pcprize{font-weight:bold;margin-top:6px}
.pcgr10{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:8px 0}.pcgr10 .pctl{font-size:10px;cursor:default;overflow:hidden}.pcst5 .est{font-size:9px;letter-spacing:0}
.pcq em{position:absolute;right:1px;bottom:0;font:bold 11px/1 sans-serif;font-style:normal;color:#111;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 2px #fff;pointer-events:none}
.pcq u{position:absolute;left:0;top:0;font-size:11px;line-height:1;text-decoration:none;pointer-events:none}
.pcq.mv:after{content:'';position:absolute;left:36%;top:36%;width:28%;height:28%;border-radius:50%;background:rgba(20,90,40,.65);z-index:2}
.pcq.cp:after{content:'';position:absolute;inset:3%;border-radius:50%;border:4px solid rgba(20,90,40,.75);z-index:2}
.pcq.sw:after{content:'⇄';position:absolute;right:0;top:0;font:bold 14px/1 sans-serif;color:#145a28;text-shadow:0 0 3px #fff,0 0 3px #fff;z-index:2}
#pcst{text-align:center;font-weight:bold;min-height:22px}.pcrow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
#gpop{position:fixed;inset:0;z-index:200;background:rgba(14,8,28,.82);display:flex;align-items:center;justify-content:center;padding:14px;animation:gpfade .2s}@keyframes gpfade{from{opacity:0}}
.gpball{position:absolute;line-height:0}.gpball img{width:120px;height:120px;image-rendering:pixelated;animation:gpshake .42s ease-in-out infinite}@keyframes gpshake{25%{transform:rotate(-22deg)}75%{transform:rotate(22deg)}}
.gpflash{position:absolute;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle,#fff 30%,var(--c) 60%,transparent 70%);opacity:0;pointer-events:none}
#gpop.open .gpball{display:none}#gpop.open .gpflash{animation:gpboom .6s ease-out}@keyframes gpboom{0%{transform:scale(1);opacity:1}100%{transform:scale(30);opacity:0}}
.gpbox{display:none;position:relative;width:100%;max-width:420px;max-height:100%;overflow:auto;text-align:center;color:#fff}#gpop.open .gpbox{display:block}
.gpt{font-size:22px;text-shadow:0 2px 0 rgba(0,0,0,.4)}
.gpgr{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0}
.gpc{width:calc(33.3% - 6px);display:flex;flex-direction:column;align-items:center;gap:3px;background:#fff;color:#1a1a1e;border:3px solid var(--c);border-radius:14px;padding:8px 3px;font-size:12px;line-height:1.2;animation:gpin .45s cubic-bezier(.2,1.6,.4,1) backwards}
.gpgr.one .gpc{width:76%;padding:16px 12px;font-size:18px;gap:6px}.gpc small{font-size:12px;line-height:1.35}
.gpc.r3,.gpc.r4{box-shadow:0 0 14px 3px var(--c)}.gpc.r4{background:linear-gradient(160deg,#fff8d8,#fff 45%,#ffd9d9)}
.gpi{display:flex;justify-content:center;align-items:center;min-height:36px;line-height:0}.gpc em{font-style:normal;font-weight:bold;color:#fff;border-radius:99px;padding:1px 8px;font-size:11px;white-space:nowrap}.gpc em .pccoin{width:18px;height:18px;margin:-3px 0}
.gpc .pcst5 .est{font-size:10px}
#gpop.open .gpbox:before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#ffe27a 2px,transparent 3px) 0 0/53px 61px,radial-gradient(circle,#fff 1.5px,transparent 2.5px) 27px 31px/71px 67px;animation:gpspark 1.4s ease-out forwards}@keyframes gpspark{from{transform:translateY(20px);opacity:1}to{transform:translateY(-30px);opacity:0}}
.pcen{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;max-width:444px;margin:4px auto}
.pcnrg{image-rendering:pixelated;vertical-align:middle;object-fit:contain;margin:-4px -1px}.pcnrg.off{filter:grayscale(1) opacity(.3)}.pccost{white-space:nowrap;font-weight:bold}
.pcxm{border:3px solid #fff!important;background:linear-gradient(150deg,#e8f8ff,#9fd4f5 55%,#2f6fa8)!important;color:#10243a!important;text-align:center;box-shadow:0 0 0 3px #c0392b}.pcxm h3{margin:2px 0;color:#b32d20;font-size:20px}.pcxm .sp{display:flex;justify-content:center;align-items:flex-end;height:120px;line-height:0;overflow:hidden}.pcxm .sp>*{flex:none}
.pcgr{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;margin:8px 0}
.pctl{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid #999;border-radius:10px;background:#fff;color:#1a1a1e;padding:4px 2px;font-size:12px;cursor:pointer;min-width:0}
.pctl.no{opacity:.45}.pctl.no .pcic{filter:brightness(0)}.pctl.on{box-shadow:0 0 0 3px rgba(59,125,221,.7)}
.pcic{display:flex;justify-content:center;align-items:center;height:34px;line-height:0}
.pceq{display:grid;grid-template-columns:repeat(8,1fr);gap:2px}.pceq .pctl{padding:2px 0;border-width:2px;overflow:hidden;font-size:11px}
.pcfo{border:2px solid #999;border-radius:12px;padding:8px;margin:8px 0;background:#fff;color:#1a1a1e;text-align:center}
#pct{position:fixed;left:12px;right:12px;bottom:90px;z-index:60;max-width:420px;margin:0 auto}`;
document.head.appendChild(css);

/* ---------- estado ---------- */
const me=()=>slugOf(S.player||'');
let G=wr&&rd('p5pc',null);if(G&&G.r!==2)G=null;/* partidas con las reglas antiguas */
let SEL=-1,BUSY=false,CUR=null;/* CUR = id de la partida en directo abierta */
let NEXT=null,TIP=null,TIPT=null,LASTPT='',ABIL=null,PICK=[],SLOT=null,FOCUS=null,LAST_PULL=null;const REW={},REWP={};
const save=()=>wr('p5pc',G);
const inView=()=>cur==='jue'&&gsel==='pc'&&!!g('gg');
const stats=()=>{const p=S.pc=S.pc||{};['w','l','d','bf','bn','bd','ce','cs','dn'].forEach(k=>p[k]=+p[k]||0);p.done=p.done||[];p.own=p.own||{};if(p.own.gengarK){p.own.fluttermane=1;delete p.own.gengarK}p.camp=p.camp||{};return p};
const coins=()=>{const p=stats();return Math.max(0,p.ce-p.cs)};
const has=s=>SP[s][3]===0||!!stats().own[s];
function myLineup(){const l=E.lineup(stats().lu);for(const c in l)l[c]=l[c].map(s=>has(s)?s:E.BASE[c]);return l}
const today=()=>new Date().toISOString().slice(0,10);
function record(id,res,lvl,len){const p=stats();if(p.done.includes(id))return;p.done.push(id);if(p.done.length>60)p.done.splice(0,p.done.length-60);
 let gain=0;
 const N=lvl==='c'&&G&&G.id===id?node(G.camp):null;
 if(N){if(res==='w'&&!p.camp[N.id]){p.camp[N.id]=1;gain=N.coins;if(N.prize){if(p.own[N.prize])gain+=200;else p.own[N.prize]=1}}}
 else if(lvl){if(res==='w'){p['b'+lvl]++;if(p.day!==today()){p.day=today();p.dn=0}if(p.dn<DAYCAP){p.dn++;gain=50}}}
 else{p[res]++;if(len>=4)gain=res==='w'?100:20}
 REWP[id]=bpAdd(N?(res==='w'?(gain?100:30):10):lvl?(res==='w'?{f:30,n:50,d:70}[lvl]||30:len>=4?10:0):len>=4?(res==='w'?100:40):0);
 p.ce+=gain;REW[id]=gain;cn('gam');touch('pokechess')}
const icon=(s,z)=>ic(SP[s][0],z||1);
const info=s=>`<b>${SP[s][1]} · ${CLS[SP[s][2]]}</b> <small style="color:${rarCol(s)};font-weight:bold">${rarName(s)}</small> ${stars(s)}<br><small>${SP[s][5]}${SP[s][6]?' Cuesta '+cost(SP[s][6])+'.':''}${E.EVO[s]&&s!=='pawniard'&&SP[s][5].indexOf('Evoluciona')<0?' Evoluciona a '+SP[E.EVO[s]][1]+'.':''}</small>`;

/* ---------- pase de batalla ---------- */
const BP={id:'bp1',name:'Mewtwo Contraataca',to:new Date(2027,1,1).getTime(),step:100,cap:500};
/* [tipo, cantidad o pieza] por nivel: m monedas, p pieza (nunca P: es el dinero de la web) */
const BPR=[['m',40],['m',30],['m',40],['m',30],['m',100],['m',50],['m',50],['m',50],['m',50],['p','aerodactyl'],['m',60],['m',70],['m',60],['m',70],['m',200],['m',80],['m',100],['m',80],['m',100],['p','zapdos']];
const bpOn=()=>Date.now()<BP.to;
const bpData=()=>{const p=stats();return p.bp&&p.bp.id===BP.id?p.bp:(p.bp={id:BP.id,pts:0,day:'',dp:0})};
function bpAdd(n){if(!bpOn()||!n)return 0;const b=bpData();if(b.day!==today()){b.day=today();b.dp=0}b.dp+=n;b.pts+=n;return n}
const bpKey=i=>BP.id+'_'+i,bpGot=i=>!!(S.claims||{})[bpKey(i)];
async function bpClaim(i){const[t,v]=BPR[i];if(!bpOn()||bpGot(i)||bpData().pts<(i+1)*BP.step)return;
 await claimOnce(bpKey(i),()=>{if(bpData().pts<(i+1)*BP.step)return false;const p=stats();if(t==='m')p.ce+=v;else if(t==='d')addEarn(v);else if(p.own[v])p.ce+=200;else p.own[v]=1});
 if(inView()&&g('pchome'))home()}
function bpCard(){if(!bpOn())return '';const b=bpData(),lvl=Math.min(BPR.length,Math.floor(b.pts/BP.step)),d=Math.ceil((BP.to-Date.now())/864e5);
 return `<div class="card pcbp"><b>Pase · ${BP.name}</b><br><small>Nv. ${lvl}/${BPR.length} · ${d} días · ${b.pts} pts</small><div class="pcbar"><i style="width:${lvl>=BPR.length?100:b.pts%BP.step}%"></i></div>
 <div class="pctr">${BPR.map(([t,v],i)=>{const got=bpGot(i),rd=!got&&i<lvl;return `<button class="${got?'ok':rd?'rd':''}" data-bp="${i}" ${rd?'':'disabled'}><b>Nv. ${i+1}</b><span class="r">${t==='p'?icon(v,1.1):coin()}</span><span>${t==='p'?SP[v][1]:v+' monedas'}</span><b>${got?'✓':rd?'Reclamar':(i+1)*BP.step+' pts'}</b></button>`}).join('')}</div></div>`}

/* ---------- inicio y subpestañas ---------- */
const coin=()=>`<img class="pccoin" alt="monedas" src="${ITM}amulet-coin.png" onerror="this.onerror=null;this.src='${ITM}relic-gold.png'">`;
const money=()=>`<div class="pctop">${TAB===0?`<span class="pcmoney" style="margin-right:8px">${dinero()}P</span>`:''}<span class="pcmoney">${coin()}${coins()}</span></div>`;
const tabs=()=>bagTabs(['Tienda','Inicio','Gacha'],TAB,'PokeChess.tab');
let TAB=1,SHOPM='';
function tab(i){TAB=i;SHOPM='';LAST_PULL=null;menu()}
const pending=()=>Object.values(LIVE).filter(x=>x&&!x.g&&x.st!=='end'&&(x.w===me()||x.b===me())&&(x.st==='inv'?x.from!==me():replayLive(x).S.t===(x.w===me()?1:-1))).length;
function menu(){if(!inView())return;CUR=null;SEL=-1;ABIL=null;VIEW=null;if(TAB===0)shop();else if(TAB===2)gacha();else home();if(S.player&&!READY&&!ERR)connect()}
function home(){const k=myLineup().k[0],n=pending();
 g('gg').innerHTML=`<div id="pchome">${tabs()}${money()}<div class="pchero" role="img" aria-label="Tu rey: ${SP[k][1]}">${icon(k,6)}</div>
 <div class="pchm"><button class="b pcplay" id="pcjug">Jugar${n?`<i>${n}</i>`:''}</button><button class="b" id="pcq">Equipo</button></div>${xmasOn()?`<div class="pcrow"><button class="b red" id="pcxgo"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/never-melt-ice.png"> Pack de Navidad</button></div>`:''}${bpCard()}</div>`;
 g('gg').querySelectorAll('[data-bp]').forEach(b=>b.onclick=()=>bpClaim(+b.dataset.bp));
 {const t=g('gg').querySelector('.pctr'),r=t&&(t.querySelector('.rd')||t.querySelector('button:not(.ok)'));if(r)t.scrollLeft=r.offsetLeft-t.offsetLeft-4}
 g('pcjug').onclick=modes;if(g('pcxgo'))g('pcxgo').onclick=()=>tab(0);g('pcq').onclick=()=>{SLOT=null;team()}}
function modes(){if(!inView())return;CUR=null;SEL=-1;ABIL=null;VIEW=null;const p=stats(),box=g('gg');
 const resume=G&&!E.replay(G.moves,G.lw,G.lb,G.eb).over,left=DAYCAP-(p.day===today()?p.dn:0);
 box.innerHTML=`<div class="card"><b>Campaña</b><br><small>${CHAP.length} capítulos · ${CAMP.filter(n=>beaten(n.id)).length} de ${CAMP.length} rivales superados${bpOn()?'<br>Pase: victoria +100 pts (30 si ya no da monedas) · derrota +10':''}</small><div class="pcrow"><button class="b" id="pccp">Ver el mapa</button></div></div>
 <div class="card"><b>Contra la máquina</b><br><small>+50 ${coin()} por victoria · ${left>0?left+' con premio hoy':'sin más premios hoy'}${bpOn()?'<br>Pase: fácil +30 · normal +50 · difícil +70 · derrota +10':''}</small><div class="pcrow">${Object.keys(LV).map(k=>`<button class="b" data-bot="${k}">${LV[k]}</button>`).join('')}</div>${resume?`<div class="pcrow"><button class="b" id="pcres">Continuar partida ${G.camp?'('+node(G.camp).n+')':G.mode==='bot'?'('+LV[G.lvl]+')':'(2 jugadores)'}</button></div>`:''}<small>Victorias: fácil ${p.bf} · normal ${p.bn} · difícil ${p.bd}</small></div>
 <div class="card"><b>En directo</b><br><small>Ganar 100 ${coin()} · perder o empatar 20 ${coin()}<br>${bpOn()?'Pase: ganar +100 pts · perder o empatar +40<br>':''}Victorias ${p.w} · Derrotas ${p.l} · Tablas ${p.d}</small><div id="pcon"><small>Conectando…</small></div></div>
 <div class="card"><b>Dos jugadores en este móvil</b><br><small>Los dos usan tu equipo. Sin premio.</small><div class="pcrow"><button class="b" id="pc2">Empezar</button></div></div>${back()}`;
 box.querySelectorAll('[data-bot]').forEach(b=>b.onclick=()=>newLocal('bot',b.dataset.bot));
 g('pc2').onclick=()=>newLocal('two');g('pccp').onclick=()=>campMap();if(resume)g('pcres').onclick=()=>{CUR=null;board()};
 g('pcm').onclick=menu;online()}
const back=()=>'<div class="pcrow"><button class="b" id="pcm">Volver</button></div>';

/* ---------- tienda (cambio pensado para salir caro) ---------- */
const PACKS=[['Puñado de monedas','',1000,35],['Saco de monedas','¡Más popular!',2500,100],['Cofre de monedas','¡Oferta única!',6000,260],['Cámara acorazada','Mejor valor*',15000,700]];
const ROTPRICE=400;
const XFROM=new Date(2026,11,25).getTime(),XTO=new Date(2027,0,1).getTime(),XPRICE=1000,XCOINS=2000;
const xmasOn=()=>{const n=Date.now();return n>=XFROM&&n<XTO&&!stats().xmas&&!(S.claims||{}).xmas};
const xmasDays=()=>Math.ceil((XTO-Date.now())/864e5);
function xmasCard(din){if(!xmasOn())return '';const d=xmasDays();
 return `<div class="card pcxm"><h3><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/never-melt-ice.png"> Pack de Navidad</h3><div class="sp">${icon('regice',3.4)}</div><b>Regice, rey legendario</b> ${stars('regice')}<br><small>${SP.regice[5]} Cuesta ${cost(SP.regice[6])}.</small><div style="margin:4px 0;font-weight:bold">+ ${XCOINS} ${coin()}</div><div class="pcrow"><button class="b" id="pcxmas" ${din<XPRICE?'disabled style="opacity:.5"':''}>Comprar por ${XPRICE}P</button></div><small>Uno por jugador · ${d>1?'quedan '+d+' días':'último día'}</small></div>`}
async function buyXmas(){if(!xmasOn()||dinero()<XPRICE||!confirm('¿Comprar el Pack de Navidad por '+XPRICE+'P?'))return;
 if(await claimOnce('xmas',()=>{if(!xmasOn()||dinero()<XPRICE)return false;addEarn(-XPRICE);const p=stats();p.xmas=1;p.ce+=XCOINS;p.own.regice=1}))SHOPM='¡Regice se une a tu equipo! +'+XCOINS+' monedas.';
 if(inView()&&g('pcxmas'))shop()}
/* tres piezas raras que cambian cada semana, iguales para todos */
function rotation(){const l=pool(1).slice();let h=Math.floor(Date.now()/864e5/7)*2654435761%4294967296;const out=[];while(out.length<3){h=(h*1664525+1013904223)%4294967296;out.push(l.splice(Math.floor(h/4294967296*l.length),1)[0])}return out}
function shop(){const p=stats(),din=dinero();
 g('gg').innerHTML=`${tabs()}${money()}<div style="min-height:20px;text-align:center"><small>${SHOPM}</small></div>${xmasCard(din)}
 <div class="card"><b>Piezas de la semana</b></div>${rotation().map(s=>`<div class="lgr" style="cursor:default"><span class="lgi">${icon(s)}</span><span class="lgx"><b>${SP[s][1]} · ${CLS[SP[s][2]]}</b><small>${SP[s][5]}</small></span><button class="b" data-buy="${s}" ${has(s)||coins()<ROTPRICE?'disabled style="opacity:.5"':''}>${has(s)?'Tuya':ROTPRICE+' '+coin()}</button></div>`).join('')}
 <div class="card"><b>Comprar monedas</b></div>${PACKS.map(([n,tag,pr,q],i)=>`<div class="lgr" style="cursor:default"><span class="lgi">${coin()}</span><span class="lgx"><b>${q} monedas</b><small>${n}${tag?' · <b style="color:#d9433b">'+tag+'</b>':''}</small></span><button class="b" data-pack="${i}" ${din<pr?'disabled style="opacity:.5"':''}>${pr}P</button></div>`).join('')}
 <div style="text-align:center"><small>*Según nosotros. No se admiten devoluciones.</small></div>`;
 if(g('pcxmas'))g('pcxmas').onclick=buyXmas;
 g('gg').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const s=b.dataset.buy;if(has(s)||coins()<ROTPRICE||!confirm('¿Comprar '+SP[s][1]+' por '+ROTPRICE+' monedas?'))return;p.cs+=ROTPRICE;p.own[s]=1;SHOPM=SP[s][1]+' ya está en tu colección.';touch('pokechess');shop()});
 g('gg').querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{const[,,pr,q]=PACKS[+b.dataset.pack];if(dinero()<pr||!confirm('¿Cambiar '+pr+'P por '+q+' monedas?'))return;addEarn(-pr);stats().ce+=q;SHOPM='Has recibido '+q+' monedas.';touch('pokechess');hmny();shop()})}

/* ---------- gacha y colección ---------- */
const pool=r=>Object.keys(SP).filter(s=>SP[s][3]===r);
/* cada banner: destacado y piezas de cada rareza (1 rara, 2 épica, 3 mítica, 4 legendaria; solo Pokémon legendarios en la 4).
   Las piezas que se añadan en el futuro no entran solas en un banner ya publicado. */
const HZ=new Date(2027,0,28).getTime(),avail=s=>s!=='terapagos'||Date.now()>=HZ||!!stats().own[s];
const BANNERS=[{id:'mewtwo',to:HZ,name:'Mewtwo<br>Contraataca',feat:'mewtwo',art:'gengar mimikyu gyarados'.split(' '),
 1:'magikarp caterpie diglett wooper rattata joltik mismagius scizor steelix arcanine dragapult aegislash mimikyu'.split(' '),
 2:'ralts gengar machamp gyarados zoroark gardevoir dragonite fluttermane blissey ditto'.split(' '),3:['salazzle'],4:['mewtwo']},
 {id:'horizontes',from:HZ,name:'Horizontes:<br>Laqua',feat:'terapagos',art:'dragapult aerodactyl gardevoir'.split(' '),
 1:'magikarp ralts caterpie wooper joltik scizor steelix farfetchd dodrio pidgey'.split(' ').filter(s=>s!=='ralts'),
 2:'ralts gengar aerodactyl skarmory zoroark gardevoir dragonite blissey'.split(' '),3:['salazzle'],4:['terapagos']},
 {id:'aves',name:'Cielos<br>Legendarios',perm:1,feats:['articuno','zapdos','moltres'],art:['honchkrow','aerodactyl','skarmory'],
 1:['pidgey','farfetchd','dodrio'],2:['aerodactyl','skarmory','staraptor'],3:['honchkrow'],4:['articuno','zapdos','moltres']}];
const any=l=>l[Math.random()*l.length|0];
/* el ave grande del banner permanente cambia cada pocos segundos */
let BIRD=0,PLIST=null;
const live=()=>BANNERS.filter(b=>(!b.from||Date.now()>=b.from)&&(!b.to||Date.now()<b.to));
setInterval(()=>{const b=document.querySelector('.pcban.av:not(.pxperm)');if(!b||document.hidden)return;const bn=BANNERS.find(x=>x.perm),id=bn.feats[++BIRD%3],im=b.querySelector('.mw');
 im.style.opacity=0;setTimeout(()=>{im.onerror=()=>{im.onerror=null;im.src=PA+SP[id][0]+'.png'};im.src=PA+'versions/generation-v/black-white/animated/'+SP[id][0]+'.gif';im.alt=SP[id][1];b.querySelector('.nm span').textContent=SP[id][1];im.style.opacity=1},260)},3500);
function roll(bn){const x=Math.random();if(x<.72)return any(bn[1]);if(x<.97)return any(bn[2]);if(x<.99)return any(bn[3]);return any(bn[4])}
function pull(i,times){const p=stats(),cost=PRICE*times;if(coins()<cost)return;p.cs+=cost;LAST_PULL=[];
 const bn=live()[i];if(!bn)return;const got=Array.from({length:times},()=>roll(bn));
 /* la tirada de 10 asegura al menos una épica o mejor */
 if(times===10&&got.every(s=>SP[s][3]<2))got[Math.random()*10|0]=any(bn[2]);
 for(const s of got){const dup=!!p.own[s];if(dup)p.ce+=DUP;else p.own[s]=1;LAST_PULL.push({s,dup})}
 touch('pokechess');gacha();
 window.gachaPop(LAST_PULL.map(({s,dup})=>({r:SP[s][3],col:rarCol(s),img:icon(s,times===1?2.4:1.2),name:SP[s][1],stars:stars(s),desc:times===1?CLS[SP[s][2]]+'. '+SP[s][5]:'',tag:dup?'+'+DUP+' '+coin():'¡Nueva!',tagCol:dup?'#6b6b73':''})),
  {label:`Tirar ×${times} · ${PRICE*times} ${coin()}`,ok:coins()>=PRICE*times,fn:()=>pull(i,times)})}
/* ventana emergente con lo que sale en una tirada (la usan también PokeExplorers y el cofre) */
const BALLS=['poke-ball','poke-ball','great-ball','ultra-ball','master-ball'];
window.gachaPop=function(list,again){
 const old=g('gpop');if(old)old.remove();
 const best=list.reduce((m,x)=>x.r>m?x.r:m,1),one=list.length===1,d=document.createElement('div');d.id='gpop';d.setAttribute('role','dialog');d.setAttribute('aria-label','Resultado de la tirada');
 d.innerHTML=`<div class="gpball"><img alt="" src="${ITM}${BALLS[best]}.png"></div><div class="gpflash" style="--c:${RCOL[best]}"></div>
  <div class="gpbox"><b class="gpt">${one?'Te ha tocado':'Resultado'}</b><div class="gpgr ${one?'one':''}">${list.map((x,i)=>`<div class="gpc r${x.r}" style="--c:${x.col};animation-delay:${(one?0:i*.09).toFixed(2)}s"><span class="gpi">${x.img}</span><b>${x.name}</b><span class="pcst5">${x.stars}</span>${x.desc?`<small>${x.desc}</small>`:''}<em style="background:${x.tagCol||'#1b8a3a'}">${x.tag}</em></div>`).join('')}</div>
  <div class="pcrow">${again&&again.ok?`<button class="b" data-again>${again.label}</button>`:''}<button class="b" data-ok>Aceptar</button></div></div>`;
 document.body.appendChild(d);
 const open=()=>d.classList.add('open'),t=setTimeout(open,matchMedia('(prefers-reduced-motion:reduce)').matches?0:850);
 d.onclick=e=>{if(!d.classList.contains('open')){clearTimeout(t);open();return}
  if(e.target.closest('[data-again]')){d.remove();again.fn()}else if(e.target===d||e.target.closest('[data-ok]'))d.remove()}};
const prizes=bn=>`<div class="card">${[4,3,2,1].map(n=>bn[n].map(s=>`<div class="lgr" style="cursor:default"><span class="lgi">${icon(s)}</span><span class="lgx"><b style="color:${rarCol(s)}">${SP[s][1]}</b><small>${stars(s)} ${CLS[SP[s][2]]}${has(s)?' · ✓ Tuya':''}<br>${SP[s][5]}</small></span><b>${String(Math.round([0,72,25,2,1][n]/bn[n].length*100)/100).replace('.',',')} %</b></div>`).join('')).join('')}</div>`;
function gacha(){if(!inView())return;
 const gif=id=>`src="${PA}versions/generation-v/black-white/animated/${SP[id][0]}.gif" onerror="this.onerror=null;this.src='${PA}${SP[id][0]}.png'"`;
 const art=bn=>bn.perm?`<div class="pcban av"><h3>${bn.name}</h3><span class="tg">★ Banner permanente</span><img class="mw" alt="${SP[bn.feats[BIRD%3]][1]}" ${gif(bn.feats[BIRD%3])}><div class="nm"><span>${SP[bn.feats[BIRD%3]][1]}</span><small>${stars(bn.feats[BIRD%3])}</small></div><div class="fr">${bn.art.map(s=>icon(s,1.3)).join('')}</div></div>`
  :`<div class="pcban ${bn.id==='horizontes'?'pxhz':''}"><h3>${bn.name}</h3><span class="tg">★ Banner de evento</span><img class="mw" alt="${SP[bn.feat][1]}" ${gif(bn.feat)}><div class="nm">${SP[bn.feat][1]}<small>${stars(bn.feat)}</small></div><div class="fr">${bn.art.map(s=>icon(s,1.3)).join('')}</div></div>`;
 g('gg').innerHTML=`${tabs()}${money()}${live().map((bn,i)=>{const all=bn[1].concat(bn[2],bn[3],bn[4]);return `${art(bn)}
 <div class="pcrow"><button class="b" data-p1="${i}" ${coins()<PRICE?'disabled style="opacity:.5"':''}>Tirar ×1 · ${PRICE} ${coin()}</button><button class="b" data-p10="${i}" ${coins()<PRICE*10?'disabled style="opacity:.5"':''}>Tirar ×10 · ${PRICE*10} ${coin()}</button></div>
 <div style="text-align:center"><small>Rara 72 % · Épica 25 % · Mítica 2 % · Legendaria 1 % (${bn.perm?'Articuno, Zapdos o Moltres':SP[bn.feat][1]}).<br>La tirada ×10 asegura al menos una Épica o mejor.<br>Repetida: +${DUP} ${coin()} · Tienes ${all.filter(has).length} de ${all.length}.</small></div><div class="pcrow"><button class="b" data-pl="${i}">Premios ${PLIST===i?'▴':'▾'}</button></div>${PLIST===i?prizes(bn):''}`}).join('')}`;
 g('gg').querySelectorAll('[data-p1]').forEach(b=>b.onclick=()=>pull(+b.dataset.p1,1));
 g('gg').querySelectorAll('[data-p10]').forEach(b=>b.onclick=()=>pull(+b.dataset.p10,10));
 g('gg').querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pl;PLIST=PLIST===i?null:i;LAST_PULL=null;gacha()});}
function collection(){if(!inView())return;const ids=Object.keys(SP).filter(s=>SP[s][3]>=0&&avail(s));
 g('gg').innerHTML=`<div class="card"><b>Colección</b><br><small>Toca una ficha para ver qué hace.</small><div id="pcfo">${FOCUS?`<div class="pcfo" style="border-color:${rarCol(FOCUS)}">${info(FOCUS)}${has(FOCUS)?'':'<br><small>Aún no la tienes.</small>'}</div>`:''}</div>
 ${['k','q','r','b','n','p'].map(c=>`<b>${CLS[c]}</b><div class="pcgr">${ids.filter(s=>SP[s][2]===c).map(s=>`<button class="pctl ${has(s)?'':'no'} ${FOCUS===s?'on':''}" data-s2="${s}" style="border-color:${rarCol(s)}"><span class="pcic">${icon(s)}</span>${SP[s][1]}</button>`).join('')}</div>`).join('')}${back()}</div>`;
 g('gg').querySelectorAll('[data-s2]').forEach(b=>b.onclick=()=>{FOCUS=b.getAttribute('data-s2');collection();g('pcfo').scrollIntoView({block:'nearest'})});g('pcm').onclick=()=>{SLOT=null;team()}}
function team(){if(!inView())return;const l=myLineup(),order=[['r',0],['n',0],['b',0],['q',0],['k',0],['b',1],['n',1],['r',1]];
 const cell=(c,i)=>`<button class="pctl ${SLOT&&SLOT[0]===c&&SLOT[1]===i?'on':''}" data-sl="${c}.${i}" style="border-color:${rarCol(l[c][i])}" aria-label="${CLS[c]} ${SP[l[c][i]][1]}"><span class="pcic">${icon(l[c][i],.8)}</span>${GLY[c]}</button>`;
 let pick='';if(SLOT){const[c,i]=SLOT,opts=Object.keys(SP).filter(s=>SP[s][2]===c&&SP[s][3]>=0&&has(s));
  pick=`<div class="pcfo">${info(l[c][i])}</div><small>Elige ${CLS[c].toLowerCase()}:</small><div class="pcgr">${opts.map(s=>`<button class="pctl ${l[c][i]===s?'on':''}" data-pk="${s}" style="border-color:${rarCol(s)}"><span class="pcic">${icon(s)}</span>${SP[s][1]}</button>`).join('')}</div>${E.SIZE[c]>1?`<div class="pcrow"><button class="b" id="pcall">Poner ${SP[l[c][i]][1]} en los ${E.SIZE[c]} huecos</button></div>`:''}${opts.length<2?'<small>Consigue más en el gacha.</small>':''}`}
 g('gg').innerHTML=`<div class="card"><b>Mi equipo</b><br><small>Toca un hueco para cambiarlo. Los cambios valen para las partidas nuevas.</small><div class="pceq" style="margin-top:8px">${[0,1,2,3,4,5,6,7].map(i=>cell('p',i)).join('')}${order.map(([c,i])=>cell(c,i)).join('')}</div><div id="pcpick">${pick}</div><div class="pcrow"><button class="b" id="pccol">Colección</button></div>${back()}</div>`;
 const set=(c,i,s)=>{const p=stats(),n=myLineup();if(i<0)n[c]=n[c].map(()=>s);else n[c][i]=s;p.lu=n;p.lts=Date.now();touch('pokechess');team()};
 g('gg').querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{const[c,i]=b.dataset.sl.split('.');SLOT=[c,+i];team();g('pcpick').scrollIntoView({block:'nearest'})});
 g('gg').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>set(SLOT[0],SLOT[1],b.dataset.pk));
 if(g('pcall'))g('pcall').onclick=()=>set(SLOT[0],-1,l[SLOT[0]][SLOT[1]]);g('pccol').onclick=()=>{FOCUS=null;collection()};g('pcm').onclick=menu}

/* ---------- partidas ---------- */
/* ---------- campaña ---------- */
const eight=(a,b)=>[a,b,a,b,b,a,b,a];
const CAMP=[
 {id:'c1n1',t:'Cazabichos',n:'Leo',av:37,st:1,coins:100,lb:{p:eight('caterpie','caterpie')},ai:{d:1,q:0,noise:.3,tol:90,style:'atk',abp:70},
  tip:'Ataca con lo que tiene, sin pensarlo mucho.',say:['¡Mis Caterpie llevan toda la mañana entrenando!','¡Gané! ¡Verás cuando se lo cuente a mis bichos!','Jo... Me vuelvo a la hierba alta.']},
 {id:'c1n2',t:'Montañero',n:'Bruno',av:35,st:2,coins:120,lb:{p:eight('diglett','pawniard'),r:['steelix','steelix'],k:['aegislash']},ai:{d:1,q:2,noise:.1,tol:45,style:'def',abp:30},
  tip:'Se atrinchera. Sus Steelix no temen a los peones.',say:['Una montaña no se mueve. Yo tampoco.','¡Firme como la roca!','Has abierto un túnel en mi defensa.']},
 {id:'c1n3',t:'Nadador',n:'Marino',av:47,st:3,coins:150,lb:{p:eight('magikarp','wooper'),r:['gyarados','gyarados'],n:['arcanine','arcanine'],k:['mimikyu']},ai:{d:2,q:2,noise:.08,tol:35,style:'atk',abp:30},
  tip:'Agresivo. Cuidado si un Magikarp llega al final.',say:['¡Al agua! Aquí no se hace pie.','¡Te ha arrastrado la marea!','Vale, hoy había resaca.']},
 {id:'c1n4',t:'Médium',n:'Morgana',av:48,st:4,coins:180,lb:{p:eight('ralts','pawniard'),b:['gengar','mismagius'],q:['gardevoir'],k:['fluttermane']},ai:{d:2,q:3,noise:0,tol:15,abp:8},
  tip:'Usa la habilidad de su rey en cuanto puede.',say:['Sabía que vendrías. También sé cómo acaba.','Te lo dije. Bueno, lo pensé.','Esto... no salía en mis visiones.']},
 {id:'c1jefe',t:'Gran Maestro',n:'Aldric',av:13,st:6,coins:300,boss:1,eb:4,prize:'dragonite',lb:{p:eight('rattata','pawniard'),b:['scizor','scizor'],n:['dragapult','dragapult'],r:['machamp','machamp'],q:['salazzle'],k:['dragonite']},ai:{d:5,q:4,noise:0,tol:0},
  tip:'Jefe: empieza con 4 de energía y piensa a fondo.',say:['Cuatro pruebas has superado. La quinta soy yo.','Vuelve cuando tus piezas vuelen como las mías.','Magnífico. Mi Dragonite quiere irse contigo.']},
 {id:'c2n6',t:'Pajarero',n:'Celso',av:5,st:4,coins:190,lb:{p:eight('pidgey','pawniard'),n:['farfetchd','farfetchd'],r:['dodrio','dodrio'],k:['aegislash']},ai:{d:2,q:2,noise:.05,tol:30,style:'atk',abp:25},
  tip:'Ataca por los flancos con sus aves.',say:['Las alturas son mías.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c2n7',t:'Karateka',n:'Kira',av:9,st:4,coins:200,lb:{p:eight('rattata','diglett'),r:['machamp','machamp'],n:['arcanine','arcanine'],k:['dragonite']},ai:{d:3,q:2,noise:.04,tol:25,style:'atk',abp:25},
  tip:'Golpea de frente y sin pausa.',say:['¡En guardia!','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c2n8',t:'Científica',n:'Vera',av:21,st:4,coins:210,lb:{p:eight('joltik','ralts'),b:['mismagius','gengar'],n:['zoroark','zoroark'],k:['ditto']},ai:{d:3,q:3,noise:.02,tol:20,abp:15},
  tip:'Sus piezas copian y engañan.',say:['Todo está calculado.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c2n9',t:'Enfermera',n:'Alma',av:25,st:5,coins:220,eb:3,lb:{p:eight('wooper','magikarp'),r:['steelix','gyarados'],b:['scizor','staraptor'],k:['blissey']},ai:{d:3,q:3,noise:0,tol:15,style:'def',abp:12},
  tip:'Recupera las piezas que le quites.',say:['Aquí nadie se queda fuera.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c2n10',t:'Líder',n:'Ícaro',av:11,st:6,coins:400,boss:1,eb:3,prize:'skarmory',lb:{p:eight('pidgey','joltik'),n:['aerodactyl','aerodactyl'],r:['skarmory','skarmory'],b:['staraptor','staraptor'],q:['honchkrow'],k:['fluttermane']},ai:{d:4,q:3,noise:0,tol:5},
  tip:'Jefe del capítulo 2: su bandada llega a todo el tablero.',say:['Prepárate para volar.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c3n11',t:'Guardabosques',n:'Teo',av:16,st:5,coins:240,eb:3,lb:{p:eight('caterpie','joltik'),b:['scizor','mismagius'],r:['dodrio','steelix'],q:['gardevoir'],k:['mimikyu']},ai:{d:4,q:3,noise:0,tol:20,style:'def'},
  tip:'Paciente: espera tu error.',say:['El bosque escucha.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c3n12',t:'Ocultista',n:'Nyx',av:31,st:5,coins:250,eb:4,lb:{p:eight('ralts','rattata'),b:['gengar','gengar'],n:['zoroark','dragapult'],q:['salazzle'],k:['fluttermane']},ai:{d:4,q:3,noise:0,tol:10,abp:8},
  tip:'Paraliza tu mejor pieza y ataca.',say:['Las sombras juegan conmigo.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c3n13',t:'Domadragones',n:'Draco',av:41,st:5,coins:260,eb:4,lb:{p:eight('magikarp','rattata'),r:['machamp','gyarados'],n:['dragapult','aerodactyl'],q:['salazzle'],k:['dragonite']},ai:{d:4,q:4,noise:0,tol:5,style:'atk'},
  tip:'Su rey vuela y sus piezas presionan.',say:['Siente el aliento del dragón.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c3n14',t:'Aristócrata',n:'Elisa',av:27,st:5,coins:280,eb:4,lb:{p:eight('wooper','diglett'),b:['staraptor','gengar'],r:['skarmory','machamp'],q:['honchkrow'],k:['kingambit']},ai:{d:4,q:4,noise:0,tol:0},
  tip:'Mueve dos veces con su Kingambit.',say:['Qué encantador que lo intentes.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c3n15',t:'Líder',n:'Ferro',av:29,st:6,coins:500,boss:1,eb:4,prize:'gengar',lb:{p:eight('diglett','magikarp'),r:['moltres','machamp'],b:['articuno','scizor'],n:['dragapult','aerodactyl'],q:['salazzle'],k:['aegislash']},ai:{d:5,q:4,noise:0,tol:0,abp:15},
  tip:'Jefe del capítulo 3: fortaleza con piezas legendarias.',say:['Nadie ha pasado de aquí.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c4n16',t:'Veterano',n:'Román',av:33,st:6,coins:300,eb:4,lb:{p:eight('rattata','joltik'),r:['moltres','skarmory'],n:['zapdos','zoroark'],b:['staraptor','gengar'],q:['salazzle'],k:['ditto']},ai:{d:5,q:4,noise:0,tol:0,style:'atk'},
  tip:'No regala una sola jugada.',say:['He visto mil partidas.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c4n17',t:'Alto Mando',n:'Selene',av:45,st:6,coins:320,eb:5,lb:{p:eight('ralts','wooper'),b:['articuno','gengar'],r:['machamp','gyarados'],n:['zapdos','dragapult'],q:['gardevoir'],k:['mewtwo']},ai:{d:5,q:4,noise:0,tol:0,abp:10},
  tip:'Intercambia piezas cuando menos lo esperas.',say:['La mente mueve las piezas.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c4n18',t:'Alto Mando',n:'Gael',av:51,st:6,coins:340,eb:5,lb:{p:eight('magikarp','diglett'),r:['moltres','moltres'],b:['articuno','scizor'],n:['aerodactyl','dragapult'],q:['honchkrow'],k:['regice']},ai:{d:5,q:4,noise:0,tol:0,abp:10},
  tip:'Congela tus defensas.',say:['El frío no perdona.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c4n19',t:'Alto Mando',n:'Iria',av:53,st:6,coins:360,eb:5,lb:{p:eight('rattata','ralts'),r:['moltres','machamp'],b:['articuno','articuno'],n:['zapdos','zapdos'],q:['salazzle'],k:['fluttermane']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Las tres aves juegan de su lado.',say:['Última puerta antes del campeón.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c4n20',t:'Campeón',n:'Orión',av:55,st:6,coins:1000,boss:1,eb:5,prize:'moltres',lb:{p:eight('rattata','joltik'),r:['moltres','moltres'],b:['articuno','articuno'],n:['zapdos','zapdos'],q:['honchkrow'],k:['mewtwo']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Jefe final: empieza con la energía al máximo.',say:['Has llegado lejos. Demuéstralo.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c5n21',t:'As del Frente',n:'Vera',av:57,st:6,coins:400,eb:5,lb:{p:eight('rattata','joltik'),r:['skarmory','machamp'],b:['staraptor','staraptor'],n:['aerodactyl','aerodactyl'],q:['honchkrow'],k:['aegislash']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Blinda a su rey y ataca por los flancos.',say:['El Frente no perdona despistes.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c5n22',t:'As del Frente',n:'Bastián',av:58,st:6,coins:420,eb:5,lb:{p:eight('diglett','wooper'),r:['steelix','moltres'],b:['articuno','scizor'],n:['zapdos','arcanine'],q:['tsareena'],k:['blissey']},ai:{d:5,q:4,noise:0,tol:0,abp:10},
  tip:'Recupera las piezas que pierde.',say:['Lo que me quites, volverá.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c5n23',t:'As del Frente',n:'Noa',av:59,st:6,coins:440,eb:5,lb:{p:eight('ralts','rattata'),r:['gyarados','machamp'],b:['gengar','gengar'],n:['zoroark','zoroark'],q:['salazzle'],k:['ditto']},ai:{d:5,q:4,noise:0,tol:0,abp:5,style:'atk'},
  tip:'Sus Zoroark copian lo que capturan.',say:['Nunca sabrás qué pieza soy.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c5n24',t:'As del Frente',n:'Teo',av:60,st:6,coins:460,eb:5,lb:{p:eight('pidgey','joltik'),r:['moltres','skarmory'],b:['articuno','staraptor'],n:['zapdos','aerodactyl'],q:['honchkrow'],k:['fluttermane']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Paraliza y remata con las aves.',say:['Quieto ahí.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c5n25',t:'Jefa del Frente',n:'Casandra',av:61,st:6,coins:900,boss:1,prize:'articuno',eb:5,lb:{p:eight('ralts','joltik'),r:['moltres','moltres'],b:['articuno','gengar'],n:['zapdos','zoroark'],q:['salazzle'],k:['terapagos']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Jefa del capítulo 5: cristaliza sus piezas.',say:['Brilla o rómpete.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c6n26',t:'Leyenda',n:'Aitana',av:62,st:6,coins:520,eb:5,lb:{p:eight('rattata','ralts'),r:['moltres','machamp'],b:['articuno','articuno'],n:['zapdos','zapdos'],q:['honchkrow'],k:['kingambit']},ai:{d:5,q:4,noise:0,tol:0,abp:5,style:'atk'},
  tip:'Mueve dos veces con un ejército de aves.',say:['Dos golpes y se acabó.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c6n27',t:'Leyenda',n:'Hugo',av:63,st:6,coins:540,eb:5,lb:{p:eight('joltik','joltik'),r:['moltres','moltres'],b:['articuno','staraptor'],n:['zapdos','aerodactyl'],q:['salazzle'],k:['mimikyu']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Disfraza sus amenazas en el momento justo.',say:['Lo que ves no es lo que hay.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c6n28',t:'Leyenda',n:'Irene',av:64,st:6,coins:560,eb:5,lb:{p:eight('ralts','rattata'),r:['moltres','skarmory'],b:['articuno','articuno'],n:['zapdos','zapdos'],q:['honchkrow'],k:['mewtwo']},ai:{d:5,q:4,noise:0,tol:0,abp:5},
  tip:'Cambia sus piezas de sitio para sorprenderte.',say:['Ya sé cuál va a ser tu jugada.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c6n29',t:'Leyenda',n:'Ulises',av:65,st:6,coins:580,eb:5,lb:{p:eight('ralts','joltik'),r:['moltres','moltres'],b:['articuno','articuno'],n:['zapdos','zapdos'],q:['salazzle'],k:['regice']},ai:{d:5,q:4,noise:0,tol:0,abp:0},
  tip:'Congela tu mejor pieza en cuanto puede.',say:['Aquí termina tu viaje.','¡Victoria para mí!','Me has ganado con todas las de la ley.']},
 {id:'c6n30',t:'Gran Maestro',n:'Aurelio',av:66,st:6,coins:2000,boss:1,prize:'regirock',eb:5,lb:{p:eight('ralts','ralts'),r:['moltres','moltres'],b:['articuno','articuno'],n:['zapdos','zapdos'],q:['tsareena'],k:['terapagos']},ai:{d:5,q:4,noise:0,tol:0,abp:0},
  tip:'El último rival: todo legendario y sin errores.',say:['Nadie me ha ganado todavía.','¡Victoria para mí!','Me has ganado con todas las de la ley.']}];
const CHAP=['La senda del aprendiz','Vientos cruzados','La noche larga','La liga','El Frente de Batalla','Las leyendas'];
const node=id=>CAMP.find(n=>n.id===id);
const beaten=id=>!!stats().camp[id];
const open_=i=>i===0||beaten(CAMP[i-1].id);
const face=(n,px)=>{const u=typeof avURL==='function'?avURL(n.av):'';return u?`<img class="pcav" alt="" src="${u}" style="width:${px}px;height:${px}px">`:`<span class="pcav" style="width:${px}px;height:${px}px"></span>`};
function campMap(focus){if(!inView())return;CUR=null;SEL=-1;ABIL=null;VIEW=null;const box=g('gg'),done=CAMP.filter(n=>beaten(n.id)).length;
 const H=CAMP.length*135+CHAP.length*50,pos=CAMP.map((n,i)=>[[28,70,30,68,50][i%5],H-75-i*135-Math.floor(i/5)*50-(n.boss?15:0)]),now=Math.floor(Math.min(done,CAMP.length-1)/5);
 const path=pos.map((p,i)=>i?`C${pos[i-1][0]} ${pos[i-1][1]-70} ${p[0]} ${p[1]+70} ${p[0]} ${p[1]}`:`M${p[0]} ${p[1]}`).join(' ');
 box.innerHTML=`<div id="pccamp"><div class="pcrow" style="justify-content:space-between;align-items:center"><button class="b" id="pcm">Volver</button>${money()}</div>
 <div class="pcchap"><b>Capítulo ${now+1}</b> · ${CHAP[now]}<small>${done} de ${CAMP.length} superados</small></div>
 <div class="pcmap" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>
 ${CHAP.slice(1).map((c,i)=>`<div class="pcsep" style="top:${pos[(i+1)*5][1]+80}px">Capítulo ${i+2} · ${c}</div>`).join('')}
 ${CAMP.map((n,i)=>{const d=beaten(n.id),o=open_(i);return `<button class="pcnd ${n.boss?'boss':''} ${d?'done':o?'next':'lock'}" data-n="${i}" style="left:${pos[i][0]}%;top:${pos[i][1]}px" aria-label="${n.t} ${n.n}${d?', superado':o?'':', bloqueado'}"><span class="o">${face(n,n.boss?86:66)}${d?'<i class="ok">✓</i>':o?'<i class="new">¡Nuevo!</i>':'<i class="lk"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/card-key.png"></i>'}</span><span class="nm"><b>${i+1}</b> ${o?n.n:'???'}</span>${eStars(n.st)}</button>`}).join('')}
 </div></div><div id="pcov"></div>`;
 g('pcm').onclick=modes;
 box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>sheet(+b.dataset.n));
 if(!(typeof AVK!=='undefined'&&AVK))setTimeout(()=>{if(g('pccamp')&&typeof AVK!=='undefined'&&AVK)campMap()},900);
 const at=box.querySelector(focus!=null?`[data-n="${focus}"]`:'.pcnd.next');if(at)at.scrollIntoView({block:'center'})}
function sheet(i){const n=CAMP[i],o=g('pcov');if(!o)return;const d=beaten(n.id),op=open_(i),l=E.lineup(n.lb),sp=[...new Set([].concat(l.k,l.q,l.r,l.b,l.n,l.p))];
 o.innerHTML=`<div class="pcsh"><div class="card">${op?`<div class="pcwho">${face(n,64)}<span><small>${n.t}</small><br><b>${n.n}</b><br>${eStars(n.st)}</span></div>
 <div class="pcsay">«${n.say[0]}»</div><small>${n.tip}</small><div class="pcteam">${sp.map(s=>`<span title="${SP[s][1]}">${icon(s)}</span>`).join('')}</div>
 <small>Rey: <b>${SP[l.k[0]][1]}</b> · ${SP[l.k[0]][5]}</small>
 <div class="pcprize">${d?'Premio ya cobrado':'Premio: '+n.coins+' '+coin()+(n.prize?' y '+SP[n.prize][1]+' '+stars(n.prize):'')}</div>`:`<b>Rival bloqueado</b><br><small>Gana a ${CAMP[i-1].n} para descubrirlo.</small>`}
 <div class="pcrow">${op?`<button class="b" id="pcgo">${d?'Revancha':'Combatir'}</button>`:''}<button class="b" id="pcno">Cerrar</button></div></div></div>`;
 g('pcno').onclick=()=>o.innerHTML='';o.firstChild.onclick=ev=>{if(ev.target===o.firstChild)o.innerHTML=''};
 if(g('pcgo'))g('pcgo').onclick=()=>fight(n)}
function fight(n){if(G&&G.moves.length>1&&!E.replay(G.moves,G.lw,G.lb,G.eb).over&&!confirm('Hay una partida sin terminar. ¿Empezar otra?'))return;
 G={r:2,id:'l'+Date.now().toString(36),mode:'bot',lvl:'c',camp:n.id,eb:n.eb||0,lw:myLineup(),lb:E.lineup(n.lb),moves:[]};CUR=null;SEL=-1;ABIL=null;INFO=null;BUSY=false;save();board()}

/* la máquina: en fácil usa las iniciales; en normal mezcla raras; en difícil, cualquiera */
function botLineup(lvl){const l=E.lineup();if(lvl==='f')return l;const max=lvl==='n'?1:4;
 for(const c in l){const o=Object.keys(SP).filter(s=>SP[s][2]===c&&SP[s][3]>0&&SP[s][3]<=max&&!SP[s][7]);if(o.length&&Math.random()<(lvl==='n'?.5:.8)){const s=o[Math.random()*o.length|0];if(c==='p'){const at=Math.random()*5|0;for(let i=at;i<at+3;i++)l.p[i]=s}else l[c]=l[c].map(()=>s)}}
 return l}
function newLocal(mode,lvl){if(G&&G.moves.length>1&&!E.replay(G.moves,G.lw,G.lb,G.eb).over&&!confirm('Hay una partida sin terminar. ¿Empezar otra?'))return;
 const mineL=myLineup();G={r:2,id:'l'+Date.now().toString(36),mode,lvl:lvl||null,lw:mineL,lb:mode==='bot'?botLineup(lvl):mineL,moves:[]};CUR=null;SEL=-1;ABIL=null;BUSY=false;save();board()}
const parse=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const replayLive=x=>E.replay(mv(x),parse(x.lw),parse(x.lb));
/* ---------- historial y animaciones ---------- */
let VIEW=null,INFO=null,SHOWN=null;/* VIEW = jugada que se está repasando */
const sqn=i=>'abcdefgh'[i%8]+(8-(i>>3));
/* recorre las jugadas ya validadas y describe cada una */
function walk(moves,lw,lb,n,eb){let S0=E.start(lw,lb,eb);const states=[S0],log=[];
 let num=0,prev=0;
 for(let i=0;i<n;i++){const a=E.norm(moves[i]),k=a[0],v=a.slice(2)?a.slice(2).split('.').map(Number):[],c=S0.t,king=S0.b[E.kingAt(S0,c)];
  let s=king.s,t='',mvs=[],fx=[];
  if(k==='m'){s=S0.b[v[0]].s;const cap=v.length>2||S0.b[v[1]];t=sqn(v[0])+(cap?'×':'→')+sqn(v[1]);mvs=[[v[0],v[1]]]}
  else if(k==='W'){s=S0.b[v[0]].s;t=sqn(v[0])+'⇄'+sqn(v[1]);mvs=[[v[0],v[1]],[v[1],v[0]]]}
  else if(k==='X'){t='Psíquico '+sqn(v[0])+'⇄'+sqn(v[1]);mvs=[[v[0],v[1]],[v[1],v[0]]]}
  else if(k==='K'){s=S0.b[v[0]].s;t='Mando '+sqn(v[0])+'→'+sqn(v[1])+'→'+sqn(v[2]);mvs=[[v[0],v[1],v[2]]]}
  else if(k==='V'){t='Vuelo '+sqn(v[0])+'→'+sqn(v[1]);mvs=[[v[0],v[1]]]}
  else if(k==='D'){const from=E.kingAt(S0,c);t='Transform. '+sqn(from)+'→'+sqn(v[1]);mvs=[[from,v[1]]]}
  else if(k==='S')t='Escudo';
  else if(k==='O'){t=v[1]%8===6?'O-O':'O-O-O';mvs=[[v[0],v[1]],[v[2],v[3]]]}
  else{if(k==='T')s=S0.b[v[0]].s;t={P:'Disfraz ',F:'Sombra ',R:'Deseo ',G:'Congelación ',C:'Teracristal ',T:'Deshielo '}[k]+sqn(v[0]);fx=[v[0]]}
  const head=c!==prev?(c>0?++num:0):0;prev=c;
  S0=E.apply(S0,a);if(S0.t!==c&&E.inCheck(S0,S0.t))t+='+';
  states.push(S0);log.push({s,t,c,mvs,fx,head})}
 return {states,log}}
function animate(e){const b=g('pcb');if(!b||!e)return;const cell=i=>b.querySelector(`[data-sq="${i}"]`);
 const off=(a,z)=>{const p=a.getBoundingClientRect(),q=z.getBoundingClientRect();return (p.left-q.left)+'px '+(p.top-q.top)+'px'};
 for(const path of e.mvs){const end=cell(path[path.length-1]);if(!end)continue;end.style.zIndex=4;
  const frames=path.map(i=>({translate:off(cell(i),end)}));
  end.querySelectorAll('.pd,.pi,em').forEach(x=>x.animate&&x.animate(frames,{duration:260*(path.length-1),easing:'ease-in-out'}));
  setTimeout(()=>end.style.zIndex='',300*(path.length-1))}
 for(const i of e.fx){const x=cell(i);if(x&&x.animate)x.animate([{filter:'brightness(1)'},{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:450})}}
function ctx(){
 if(CUR){const x=LIVE[CUR];if(!x)return null;const side=x.w===me()?1:-1;return {live:x,moves:mv(x),side,flip:side<0,rival:side>0?x.bn:x.wn}}
 if(!G)return null;return {moves:G.moves,side:G.mode==='bot'?1:0,flip:false,rival:G.camp?node(G.camp).n:G.mode==='bot'?'Máquina ('+LV[G.lvl]+')':null}}
const parts=a=>{const v=a.slice(2)?a.slice(2).split('.').map(Number):[];return a[0]==='V'?v.slice(1):v};
function energyRow(S,c,name){const k=S.b[E.kingAt(S,c)],e=S.e[c];
 return `<div class="pcen"><span><b>${esc(name)}</b> · ${SP[k.s][1]}</span><span aria-label="Energía ${e} de 5">${[0,1,2,3,4].map(i=>nrg(i<e)).join('')} <small>${e>=5?'máx.':'+1 en '+(3-S.n[c]%3)}</small></span></div>`}
function board(){if(!inView())return;const c=ctx();if(!c)return menu();
 const x=c.live,st=x?replayLive(x):E.replay(c.moves,G.lw,G.lb,G.eb),S0=st.S;
 let over=st.over;if(x&&x.st==='end')over={win:x.win==='w'?1:x.win==='b'?-1:0,why:x.why};
 if(over&&!x&&G.mode==='bot')record(G.id,over.win>0?'w':over.win<0?'l':'d',G.lvl);
 const gid=x?CUR:G.id,total=st.n,H=walk(c.moves,x?parse(x.lw):G.lw,x?parse(x.lb):G.lb,total,x?0:G.eb);
 if(VIEW!==null&&(VIEW>=total||!SHOWN||SHOWN.id!==gid))VIEW=null;
 const at=VIEW===null?total:VIEW,view=VIEW!==null;
 const turnMine=!view&&!over&&!(x&&x.st!=='play')&&(c.side===0||S0.t===c.side);
 const V=view?H.states[at]:S0;
 if(!turnMine){ABIL=null;SEL=-1}
 const acts=turnMine?E.actions(S0):[],abil=acts.filter(a=>!/^[mWOT]/.test(a));
 if(ABIL!==c.moves.length){ABIL=null;PICK=[]}
 const marks={};let shown=V.b;
 if(ABIL!==null){
  if(PICK.length>1&&abil[0][0]==='K'){shown=shown.slice();shown[PICK[1]]=shown[PICK[0]];shown[PICK[0]]=null}
  for(const a of abil){const p=parts(a);if(PICK.every((v,i)=>p[i]===v)){if(p.length>PICK.length)marks[p[PICK.length]]='ab'}
   if(a[0]==='X'&&PICK.length===1&&p[1]===PICK[0])marks[p[0]]='ab'}}
 else if(SEL>=0)for(const a of acts)if(a[0]==='O'){const p=parts(a);if(p[0]===SEL)marks[p[1]]='mv'}else if(a[0]==='m'||a[0]==='W'){const p=parts(a);if(p[0]===SEL)marks[p[1]]=a[0]==='W'?'sw':shown[p[1]]?'cp':'mv';else if(a[0]==='W'&&p[1]===SEL)marks[p[0]]='sw'}
 const z=Math.min(1.25,Math.max(.6,(Math.min(430,(g('gg').clientWidth||360)-50)/8)/42));
 const ck=(view?E.inCheck(V,V.t):st.check)?E.kingAt(V,V.t):-1;
 const lastm=at?H.log[at-1]:null,last=lastm?lastm.mvs.flatMap(p=>[p[0],p[p.length-1]]).concat(lastm.fx):[];
 let h='';for(let i=0;i<64;i++){const sq=c.flip?63-i:i,p=shown[sq],mine=p&&(c.side===0?p.c>0:p.c===c.side),t=p&&SP[p.s][2];
  const cl=['pcq',((sq%8)+(sq>>3))%2?'dk':'',last.includes(sq)?'lm':'',SEL===sq||PICK.includes(sq)&&ABIL!==null?'sel':'',ck===sq?'ck':'',marks[sq]||''].join(' ');
  h+=`<button class="${cl}" data-sq="${sq}" aria-label="${p?CLS[t]+' '+SP[p.s][1]:'casilla'}">${p?`<span class="pd ${mine?'':'op'}"></span><span class="pi ${mine?'':'op'}">${icon(p.s,z)}</span><em>${GLY[t]}</em>${p.f?'<u><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/never-melt-ice.png"></u>':V.frz===sq?'<u><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/never-melt-ice.png"></u>':V.prt===sq?'<u><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/rocky-helmet.png"></u>':p.x?'<u><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/comet-shard.png"></u>':''}`:''}</button>`}
 const myC=c.side||1,names=c.side===0?{1:'Rojo','-1':'Azul'}:{[c.side]:'Tú',[-c.side]:c.rival};
 let msg;
 if(x&&x.st==='inv')msg='Esperando a que '+esc(c.rival)+' acepte…';
 else if(over){const gain=REW[gid];msg=(over.win===0?'Tablas: '+over.why:c.side===0?'Gana el bando '+(over.win>0?'rojo':'azul')+': '+over.why:(over.win===c.side?'¡Has ganado! ':'Has perdido. ')+over.why)+(gain?' · +'+gain+' '+coin():'')+(REWP[gid]?' · +'+REWP[gid]+' pts de pase':'')+(gain&&!x&&G.camp&&node(G.camp).prize&&over.win>0?' y '+SP[node(G.camp).prize][1]:'')}
 else msg=(c.side===0?'Turno del bando '+(S0.t>0?'rojo (abajo)':'azul (arriba)'):turnMine?'Tu turno':'Turno de '+esc(c.rival))+(st.check?' · ¡Jaque!':'')+(turnMine&&S0.used?' · Habilidad usada, ahora mueve':'');
 if(ABIL!==null){const k=abil[0][0];msg={P:'Elige a qué aliado proteger',F:'Elige qué pieza rival paralizar',G:'Elige qué pieza rival congelar',C:'Elige qué aliado cristalizar',R:'Elige dónde vuelve tu pieza',V:'Elige dónde vuela tu rey',X:PICK.length?'Elige la segunda pieza':'Elige la primera pieza',D:PICK.length?'Elige dónde va tu rey':'Elige de qué aliado copiar',K:PICK.length===0?'Elige el aliado':PICK.length===1?'Primer movimiento':'Segundo movimiento'}[k]}
 const tk=turnMine?S0.t:myC,king=S0.b[E.kingAt(S0,tk)],K=SP[king.s];
 if(view)msg='Repasando la jugada '+at+' de '+total;
 const can=turnMine&&abil.length>0;
 const hi=H.log.map((e,i)=>`${e.head?`<b>${e.head}.</b>`:''}<button class="${e.c<0?'az':''} ${at===i+1?'on':''}" data-ply="${i+1}"><span class="pcic">${icon(e.s,.55)}</span>${e.t}</button>`).join('');
 const N=!x&&G.camp?node(G.camp):null,say=!N?'':over?(over.win>0?N.say[2]:over.win<0?N.say[1]:''):total<5?N.say[0]:'';
 g('gg').innerHTML=`<div class="card">${N?`<div class="pcwho">${face(N,48)}<span><small>${N.t}</small> <b>${N.n}</b></span>${say?`<span class="pcsay">${say}</span>`:''}</div>`:`<b>${c.rival?'Contra '+esc(c.rival):'Dos jugadores'}</b>`}<div id="pcst">${msg}</div><div class="pchi" id="pchi">${hi||'<small style="margin:auto">Aquí aparecerán las jugadas</small>'}</div>${energyRow(V,-myC,names[-myC])}<div class="pcwr"><div class="pcrk">${[0,1,2,3,4,5,6,7].map(i=>`<span>${c.flip?i+1:8-i}</span>`).join('')}</div><div id="pcb">${h}</div><div class="pcfl">${[0,1,2,3,4,5,6,7].map(i=>`<span>${'abcdefgh'[c.flip?7-i:i]}</span>`).join('')}</div></div>${energyRow(V,myC,names[myC])}
 <div class="pcinf" id="pcinf"></div>
 ${view?`<div class="pcrow"><button class="b" id="pcpr" ${at<1?'disabled':''}>◀︎</button><button class="b" id="pcnx">▶︎</button><button class="b" id="pcnow">Volver a la partida</button></div>`:!over&&!(x&&x.st==='inv')?`<div class="pcrow">${ABIL!==null?'<button class="b red" id="pcab">Cancelar habilidad</button>':`${turnMine&&acts.includes('T:'+SEL)?'<button class="b" id="pcth"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/charcoal.png"> Descongelar (gasta turno)</button>':''}<button class="b" id="pcab" ${can?'':'disabled style="opacity:.45"'}>${K[5].split(':')[0]} (${cost(K[6])})</button>`}</div>`:''}
 <div class="pcrow">${N&&over?`${over.win<=0?'<button class="b" id="pcre">Reintentar</button>':''}`:''}<button class="b" id="pcm">${N?'Volver al mapa':'Menú PokeChess'}</button>${!over&&c.side!==0&&!(x&&x.st==='inv')?'<button class="b red" id="pcx">Rendirse</button>':''}${x&&x.st==='inv'?'<button class="b red" id="pcx">Cancelar reto</button>':''}${!x&&!N&&!over&&!view&&c.moves.length?'<button class="b" id="pcu">Deshacer</button>':''}</div></div>`;
 const hb=g('pchi'),on=hb.querySelector('.on');if(on)hb.scrollLeft=Math.max(0,on.offsetLeft-hb.offsetLeft-hb.clientWidth+on.offsetWidth+4);
 /* la ficha se explica debajo del tablero, sin taparlo */
 const tip=sq=>{const e=g('pcinf'),p=sq==null?null:shown[sq];if(!p){e.innerHTML='<span>Toca una pieza para ver qué hace.'+(V.sh[1]||V.sh[-1]?'<br>Escudo activo: el rey y sus vecinas están protegidos.':'')+'</span>';return}
  let extra='';if(p.s==='zoroark')extra=p.z?' Ahora se mueve como '+SP[p.z][1]+'.':' Aún no ha capturado nada.';if(p.s==='salazzle')extra=' Este turno: '+(V.n[p.c]%2?'alfil':'torre')+'.';
  if(V.frz===sq)extra+=' <img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/never-melt-ice.png"> No puede moverse este turno.';if(p.f)extra+=' <img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/never-melt-ice.png"> Congelada: hay que gastar un turno en descongelarla.';if(V.prt===sq)extra+=' <img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/rocky-helmet.png"> No se puede capturar este turno.';
  if(p.x)extra+=' Cristalizada: también puede dar 1 paso en cualquier dirección.';
  e.innerHTML=`<span><b>${SP[p.s][1]} · ${CLS[SP[p.s][2]]}</b><br>${SP[p.s][5]}${SP[p.s][6]?' Cuesta '+cost(SP[p.s][6])+'.':''}${extra}</span>`};
 tip(INFO);
 g('pcb').onpointerover=ev=>{if(ev.pointerType!=='mouse')return;const q=ev.target.closest('.pcq');if(q&&shown[+q.dataset.sq])tip(+q.dataset.sq)};
 g('pcb').onpointerleave=ev=>{if(ev.pointerType==='mouse')tip(INFO)};
 g('pcb').onclick=ev=>{const q=ev.target.closest('.pcq');if(!q)return;const sq=+q.dataset.sq;
  if(!marks[sq]){INFO=shown[sq]?sq:null;tip(INFO)}
  if(!turnMine||BUSY)return;
  if(ABIL!==null){if(!marks[sq])return;
   const seq=PICK.concat(sq),done=abil.find(a=>{const p=parts(a);return p.length===seq.length&&(p.every((v,i)=>v===seq[i])||a[0]==='X'&&p[0]===seq[1]&&p[1]===seq[0])});
   if(done){ABIL=null;PICK=[];INFO=null;play(c,done);return}PICK=seq;board();return}
  if(marks[sq]){const a=acts.find(a=>{const p=parts(a);return a[0]==='m'||a[0]==='O'?p[0]===SEL&&p[1]===sq:a[0]==='W'&&(p[0]===SEL&&p[1]===sq||p[1]===SEL&&p[0]===sq)});SEL=-1;INFO=null;play(c,a);return}
  SEL=shown[sq]&&shown[sq].c===S0.t&&SEL!==sq?sq:-1;board()};
 const go2=n=>{VIEW=n>=total?null:n;SEL=-1;ABIL=null;INFO=null;board()};
 hb.querySelectorAll('[data-ply]').forEach(b=>b.onclick=()=>{const n=+b.dataset.ply;SHOWN={id:gid,n:n-1};VIEW=n>=total?null:n;SEL=-1;ABIL=null;INFO=null;board()});
 if(view){g('pcpr').onclick=()=>go2(at-1);g('pcnx').onclick=()=>go2(at+1);g('pcnow').onclick=()=>go2(total)}
 /* solo se anima cuando se avanza una jugada */
 if(SHOWN&&SHOWN.id===gid&&at>SHOWN.n)animate(lastm);SHOWN={id:gid,n:at};
 g('pcm').onclick=()=>N?campMap(CAMP.indexOf(N)):modes();if(g('pcre'))g('pcre').onclick=()=>fight(N);
 if(g('pcth'))g('pcth').onclick=()=>{if(BUSY)return;const a='T:'+SEL;SEL=-1;INFO=null;play(c,a)};
 const ba=g('pcab');if(ba)ba.onclick=()=>{if(BUSY)return;if(ABIL!==null){ABIL=null;PICK=[];board();return}
  if(abil[0]==='S:'){if(confirm(K[5]+' ¿Usarlo?'))play(c,'S:');return}ABIL=c.moves.length;PICK=[];SEL=-1;board()};
 const bx=g('pcx');if(bx)bx.onclick=()=>{if(x){if(x.st==='inv'){if(confirm('¿Cancelar el reto?'))FB.remove(gref(CUR)).then(()=>{CUR=null;modes()})}else if(confirm('¿Rendirte?'))finish(CUR,c.side>0?'b':'w','Rendición')}else if(confirm('¿Rendirte?')){const camp=G.camp;G=null;save();camp?campMap():modes()}};
 const bu=g('pcu');if(bu)bu.onclick=()=>{if(BUSY)return;G.moves.pop();if(G.mode==='bot')while(G.moves.length&&E.replay(G.moves,G.lw,G.lb).S.t!==1)G.moves.pop();SEL=-1;ABIL=null;save();board()};
 if(!x&&!over&&!view&&G.mode==='bot'&&S0.t<0&&!BUSY)bot()}
function bot(){BUSY=true;const id=G.id,n=G.moves.length,t0=Date.now();g('pcst').textContent='La máquina piensa…';
 think(G.moves.slice(),G.lvl,G.lw,G.lb,G.camp?Object.assign({eb:G.eb},node(G.camp).ai):null,m=>setTimeout(()=>{BUSY=false;if(!G||G.id!==id||G.moves.length!==n||!m)return;G.moves.push(m);save();if(inView()&&!CUR&&g('pcb'))board()},Math.max(0,500-(Date.now()-t0))))}
function play(c,tx){if(!c.live){G.moves.push(tx);save();board();return}
 const id=CUR,n=c.moves.length;BUSY=true;
 FB.runTransaction(gref(id),x=>{if(!x)return x;if(x.st!=='play'||mv(x).length!==n)return;const list=mv(x).concat(tx),r=E.replay(list,parse(x.lw),parse(x.lb));if(r.n!==list.length)return;x.m=list.join(' ');x.ts=Date.now();if(r.over){x.st='end';x.win=r.over.win>0?'w':r.over.win<0?'b':'d';x.why=r.over.why}return x})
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
const mine=()=>Object.entries(LIVE).filter(([,x])=>x&&!x.g&&(x.w===me()||x.b===me()));
function changed(){const m=me();if(!m)return;
 /* invitaciones de PokeExplorers (cooperativo desactivado por ahora) */
 const COOP=false;
 if(COOP)for(const[id,x]of Object.entries(LIVE))if(x&&x.g==='ex'&&x.st==='inv'&&x.co&&x.from!==m&&(x.b===m||x.c===m)&&!NOTED[id]){NOTED[id]=1;toast(id,x)}
 if(window.PXchanged)window.PXchanged();
 for(const[id,x]of mine()){
  if(x.st==='end'&&!stats().done.includes(id)){const side=x.w===m?'w':'b';record(id,x.win==='d'?'d':x.win===side?'w':'l',null,mv(x).length)}
  if(x.r!==2){FB.remove(gref(id)).catch(()=>{});delete LIVE[id];continue}
  const age=Date.now()-(x.ts||0);if((x.st==='end'&&age>3*864e5)||(x.st==='inv'&&age>2*864e5)){FB.remove(gref(id)).catch(()=>{});continue}
  if(x.st==='inv'&&x.from!==m&&!NOTED[id]){NOTED[id]=1;toast(id,x)}}
 const t=g('pct');if(t&&(!LIVE[t.dataset.id]||LIVE[t.dataset.id].st!=='inv'))t.remove();
 if(!inView())return;
 if(CUR){if(!LIVE[CUR]){CUR=null;modes()}else board()}else if(g('pcon'))online();else if(g('pchome'))home()}
function toast(id,x){const old=g('pct');if(old)old.remove();const d=document.createElement('div');d.id='pct';d.dataset.id=id;
 d.innerHTML=`<div class="card" style="margin:0;border:2px solid #d94b3d"><b>${x.g==='ex'?esc(x.wn)+' te invita a una expedición de PokeExplorers':esc(x.w===x.from?x.wn:x.bn)+' te reta a PokeChess'}</b><div class="pcrow"><button class="b" id="pcya">Aceptar</button><button class="b" id="pcna">Ahora no</button></div></div>`;
 document.body.appendChild(d);g('pcya').onclick=()=>{d.remove();if(x.g==='ex'){window.PXNEXT=id;go('jue');gsel='ex';jue()}else accept(id)};g('pcna').onclick=()=>d.remove()}
function accept(id){const x=LIVE[id];if(!x)return;FB.update(gref(id),{st:'play',ts:Date.now(),[x.w===me()?'lw':'lb']:JSON.stringify(myLineup())}).then(()=>{CUR=id;SEL=-1;if(inView())board();else{NEXT=id;go('jue');gsel='pc';jue()}}).catch(()=>alert('No se pudo aceptar el reto.'))}
function finish(id,win,why){FB.update(gref(id),{st:'end',win,why,ts:Date.now()}).catch(()=>alert('No se pudo enviar. Revisa la conexión.'))}
function challenge(name){const k=slugOf(name),m=me();if(mine().some(([,x])=>x.st!=='end'&&(x.w===k||x.b===k)))return alert('Ya tenéis un reto o una partida abierta.');
 const white=Math.random()<.5,r=FB.push(FB.ref(DB,'pokechess/g'));
 const data={w:white?m:k,b:white?k:m,wn:white?S.player:name,bn:white?name:S.player,from:m,st:'inv',m:'',r:2,ts:Date.now()};data[white?'lw':'lb']=JSON.stringify(myLineup());
 FB.set(r,data).then(()=>{LIVE[r.key]=LIVE[r.key]||data;CUR=r.key;board()}).catch(()=>alert('No se pudo enviar el reto.'))}
function online(){const el=g('pcon');if(!el)return;
 if(!S.player){el.innerHTML='<small>Entra con tu nombre y código para jugar en directo.</small>';return}
 if(ERR){el.innerHTML=`<small>Aviso: ${ERR}</small><div class="pcrow"><button class="b" id="pcrt">Reintentar</button></div>`;g('pcrt').onclick=()=>{ERR='';el.innerHTML='<small>Conectando…</small>';if(FB)location.reload();else connect()};return}
 if(!READY){connect();return}
 const m=me(),list=mine().sort((a,b)=>(b[1].ts||0)-(a[1].ts||0)),fr=(so().fr||[]).filter(f=>!npcOf(slugOf(f)));
 let h=list.map(([id,x])=>{const rv=esc(x.w===m?x.bn:x.wn),side=x.w===m?1:-1;
  const lab=x.st==='inv'?(x.from===m?'Reto enviado':'Te ha retado'):x.st==='end'?(x.win==='d'?'Tablas':(x.win==='w')===(side>0)?'Ganada':'Perdida'):replayLive(x).S.t===side?'Tu turno':'Turno rival';
  return `<div class="pcrow" style="justify-content:space-between;align-items:center"><span><b>${rv}</b> <small>${lab}</small></span>${x.st==='inv'&&x.from!==m?`<span><button class="b" data-ac="${id}">Aceptar</button> <button class="b red" data-rj="${id}">Rechazar</button></span>`:`<button class="b" data-op="${id}">${x.st==='end'?'Ver':'Abrir'}</button>`}</div>`}).join('');
 h+=fr.length?`<div style="margin-top:8px"><small>Retar a un amigo:</small></div><div class="pcrow">${fr.map((f,i)=>`<button class="b" data-ch="${i}">${esc(f)}</button>`).join('')}</div>`:'<small>Añade amigos en la pestaña Amigos para retarlos.</small>';
 el.innerHTML=h;
 el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{CUR=b.dataset.op;SEL=-1;board()});
 el.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>accept(b.dataset.ac));
 el.querySelectorAll('[data-rj]').forEach(b=>b.onclick=()=>FB.remove(gref(b.dataset.rj)));
 el.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>challenge(fr[+b.dataset.ch]))}

window.PCNet={connect,get:()=>({FB,DB,LIVE,READY,ERR})};
window.PokeChess={tab,open:()=>{CUR=NEXT;NEXT=null;SEL=-1;ABIL=null;VIEW=null;INFO=null;TAB=1;CUR?board():menu()},watch:()=>{if(S.player)connect()},_e:E};
})();
