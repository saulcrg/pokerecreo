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
  zoroark:[571,'Zoroark','n',2,380,'Salta en L y copia el movimiento de la última pieza que capturó.'],
  raticate:[20,'Raticate','n',-1,320,'Salta en L.'],
  galvantula:[596,'Galvantula','n',-1,320,'Salta en L.'],
  tsareena:[763,'Tsareena','q',0,900,'Se mueve en recto o en diagonal las casillas que quiera.'],
  gardevoir:[282,'Gardevoir','q',2,800,'Reina de hasta 4 casillas, o cambia de sitio con un aliado (no peón ni rey).'],
  salazzle:[758,'Salazzle','q',3,850,'Salta en L y además alterna cada turno: torre o alfil.'],
  kingambit:[983,'Kingambit','k',0,0,'Mando: un aliado mueve dos veces (no puede acabar dando jaque).',3],
  aegislash:[681,'Aegislash','k',1,0,'Escudo: los peones no te dan jaque durante el turno rival. No gasta turno.',1],
  mimikyu:[778,'Mimikyu','k',1,0,'Disfraz: un aliado no puede ser capturado el próximo turno rival.',2],
  dragonite:[149,'Dragonite','k',2,0,'Vuelo: el rey salta hasta 3 casillas en línea.',3],
  gengarK:[94,'Gengar rey','k',2,0,'Sombra: una pieza rival (no el rey) no puede moverse un turno.',2],
  blissey:[242,'Blissey','k',2,0,'Deseo: recupera tu último peón caído en su fila inicial.',3],
  ditto:[132,'Ditto','k',2,0,'Transformación: el rey copia este turno el movimiento de un aliado.',2],
  mewtwo:[150,'Mewtwo','k',3,0,'Psíquico: intercambia de sitio dos piezas aliadas.',3]};
 const EVO={pawniard:'bisharp',magikarp:'gyarados',ralts:'gardevoir',caterpie:'butterfree',diglett:'dugtrio',wooper:'quagsire',rattata:'raticate',joltik:'galvantula'};
 const BASE={p:'pawniard',b:'bisharp',n:'rapidash',r:'golurk',q:'tsareena',k:'kingambit'};
 const SIZE={p:8,b:2,n:2,r:2,q:1,k:1};
 const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],LONG=[[1,3],[3,1],[3,-1],[1,-3],[-1,-3],[-3,-1],[-3,1],[-1,3]],
  DI=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]],ALL=DI.concat(OR);
 const on=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
 const cl=p=>SP[p.s][2];
 /* alineación válida: completa con las iniciales lo que falte o no encaje */
 function lineup(l){const r={};for(const c in SIZE){r[c]=[];for(let i=0;i<SIZE[c];i++){const v=l&&l[c]&&l[c][i];r[c].push(v&&SP[v]&&SP[v][2]===c&&SP[v][3]>=0?v:BASE[c])}}return r}
 function start(lw,lb){const b=new Array(64).fill(null);
  for(const[c,l,back,pr]of[[-1,lineup(lb),0,1],[1,lineup(lw),7,6]]){const q=[l.r[0],l.n[0],l.b[0],l.q[0],l.k[0],l.b[1],l.n[1],l.r[1]];
   for(let f=0;f<8;f++){b[back*8+f]={s:q[f],c};b[pr*8+f]={s:l.p[f],c}}}
  return {b,t:1,e:{1:2,'-1':2},n:{1:0,'-1':0},fall:{1:[],'-1':[]},sh:{1:false,'-1':false},used:false,frz:-1,prt:-1,half:0}}
 /* casillas a las que llega la pieza de i. Devuelve [destino,extra] ; extra: casilla capturada (Gyarados) o 'W' (intercambio) */
 function reach(S,i,spec,depth){const b=S.b,p=b[i],c=p.c,x=i%8,y=i>>3,s=spec||p.s,out=[],cls=SP[s][2];
  const foe=j=>b[j]&&b[j].c!==c&&cl(b[j])!=='k'&&j!==S.prt;
  const king=j=>b[j]&&b[j].c!==c&&cl(b[j])==='k';
  const add=(j,extra)=>out.push([j,extra]);
  const step=(dirs)=>{for(const[dx,dy]of dirs)if(on(x+dx,y+dy)){const j=(y+dy)*8+x+dx;if(!b[j]||foe(j)||king(j))add(j)}};
  const slide=(dirs,max,o)=>{o=o||{};for(const[dx,dy]of dirs){let X=x+dx,Y=y+dy,d=1,jump=0;while(on(X,Y)&&d<=max){const j=Y*8+X,q=b[j];
     if(!q)add(j);else{if(q.c!==c&&(foe(j)||king(j))){add(j);if(o.over&&foe(j)&&on(X+dx,Y+dy)&&!b[j+dy*8+dx])add(j+dy*8+dx,j)}
       if(o.ghost&&q.c===c){}else if(o.jump&&!jump){jump=1}else break}
     X+=dx;Y+=dy;d++}}};
  if(cls==='p'){const dy=-c,ny=y+dy,start=c>0?6:1,target=j=>(foe(j)&&b[j].s!=='steelix')||king(j);
   if(on(x,ny)){const max=s==='joltik'?2:1;
    for(const dx of[-1,1])for(let d=1;d<=max;d++){const X=x+dx*d,Y=y+dy*d;if(!on(X,Y))break;const j=Y*8+X;if(b[j]){if(target(j))add(j);break}}
    const f=ny*8+x;if(!b[f]){add(f);if(y===start&&!b[f+dy*8])add(f+dy*8)}else if(s==='rattata'&&target(f))add(f)}
   if(s==='diglett')for(const dx of[-1,1])if(on(x+dx,y)&&!b[i+dx])add(i+dx);
   if(s==='wooper'&&on(x,y-dy)&&!b[i-dy*8])add(i-dy*8);
   return out}
  switch(s){
   case 'mismagius':slide(DI,3,{jump:1});break;case 'scizor':slide(DI,2);step(OR);break;case 'gengar':slide(DI,7,{ghost:1});break;
   case 'steelix':slide(OR,3);break;case 'machamp':slide(OR,7);step(DI);break;case 'gyarados':slide(OR,7,{over:1});break;
   case 'arcanine':step(KN);step(OR);break;case 'dragapult':step(LONG);break;
   case 'zoroark':step(KN);if(p.z&&p.z!=='zoroark'&&!depth){const have=new Set(out.map(o=>o[0]));for(const o of reach(S,i,p.z,1))if(!have.has(o[0])&&o[1]===undefined){have.add(o[0]);add(o[0])}}break;
   case 'gardevoir':slide(ALL,4);if(!depth&&!spec)for(let j=0;j<64;j++){const q=b[j];if(j!==i&&q&&q.c===c&&cl(q)!=='p'&&cl(q)!=='k'&&q.s!=='gardevoir')add(j,'W')}break;
   case 'salazzle':step(KN);slide(S.n[c]%2?DI:OR,7);break;
   default:if(cls==='n')step(KN);else if(cls==='b')slide(DI,7);else if(cls==='r')slide(OR,7);else if(cls==='q')slide(ALL,7);else step(ALL)}
  return out}
 const kingAt=(S,c)=>S.b.findIndex(p=>p&&p.c===c&&SP[p.s][2]==='k');
 function attacked(S,sq,by){const prt=S.prt;S.prt=-1;let hit=false;
  for(let i=0;i<64&&!hit;i++){const p=S.b[i];if(!p||p.c!==by)continue;if(cl(p)==='p'&&S.sh[-by])continue;
   for(const o of reach(S,i))if(o[0]===sq&&o[1]===undefined){hit=true;break}}
  S.prt=prt;return hit}
 const inCheck=(S,c)=>attacked(S,kingAt(S,c),-c);
 const clone=S=>({b:S.b.slice(),t:S.t,e:{1:S.e[1],'-1':S.e[-1]},n:{1:S.n[1],'-1':S.n[-1]},fall:{1:S.fall[1],'-1':S.fall[-1]},sh:{1:S.sh[1],'-1':S.sh[-1]},used:S.used,frz:S.frz,prt:S.prt,half:S.half});
 function movePiece(S,f,t,x){const b=S.b,p=b[f],cap=x!==undefined?x:(b[t]?t:-1);let np=p;
  if(cap>=0){const q=b[cap];S.fall[q.c]=S.fall[q.c].concat(q.s);if(p.s==='zoroark')np={s:p.s,c:p.c,z:q.s};b[cap]=null;S.half=0}
  if(cl(p)==='p'){S.half=0;if((t>>3)===(p.c>0?0:7))np={s:EVO[p.s],c:p.c}}
  b[f]=null;b[t]=np}
 function endTurn(S){const c=S.t;S.n[c]++;if(S.n[c]%3===0&&S.e[c]<5)S.e[c]++;S.frz=-1;S.prt=-1;S.sh[-c]=false;S.used=false;S.t=-c}
 /* aplica una acción ya validada */
 function apply(S0,a){const S=clone(S0),b=S.b,c=S.t,k=a[0],v=a.slice(2).split('.').map(Number);S.half++;
  if(k==='m'){const x=v.length>2?v[2]:undefined;movePiece(S,v[0],v[1],x);endTurn(S);return S}
  if(k==='W'){const t=b[v[0]];b[v[0]]=b[v[1]];b[v[1]]=t;endTurn(S);return S}
  const kp=b[kingAt(S,c)],cost=SP[kp.s][6];S.e[c]-=cost;
  if(k==='S'){S.sh[c]=true;S.used=true;S.half--;return S}
  let frz=-1,prt=-1;
  if(k==='K'){movePiece(S,v[0],v[1]);movePiece(S,v[1],v[2])}
  else if(k==='P')prt=v[0];else if(k==='F')frz=v[0];
  else if(k==='V')movePiece(S,v[0],v[1]);
  else if(k==='D')movePiece(S,kingAt(S,c),v[1]);
  else if(k==='R'){const fl=S.fall[c].slice();for(let i=fl.length-1;i>=0;i--)if(SP[fl[i]][2]==='p'){b[v[0]]={s:fl[i],c};fl.splice(i,1);break}S.fall[c]=fl}
  else if(k==='X'){const t=b[v[0]];b[v[0]]=b[v[1]];b[v[1]]=t}
  const sh=S.sh[c];endTurn(S);S.frz=frz;S.prt=prt;S.sh[c]=sh;return S}
 const safe=(S0,a)=>{const S=apply(S0,a),c=S0.t;return !attacked(S,kingAt(S,c),-c)};
 function moves(S){const c=S.t,out=[];
  for(let i=0;i<64;i++){const p=S.b[i];if(!p||p.c!==c||i===S.frz)continue;
   for(const[t,x]of reach(S,i)){if(x!=='W'){const q=S.b[t];if(q&&q.c!==c&&cl(q)==='k')continue}out.push(x==='W'?'W:'+i+'.'+t:x===undefined?'m:'+i+'.'+t:'m:'+i+'.'+t+'.'+x)}}
  return out.filter(a=>safe(S,a))}
 function abilities(S){const c=S.t,ki=kingAt(S,c),kp=S.b[ki],cost=SP[kp.s][6],out=[],b=S.b;
  if(S.e[c]<cost||S.used||ki===S.frz)return out;
  const allies=[];for(let i=0;i<64;i++)if(b[i]&&b[i].c===c&&i!==ki)allies.push(i);
  const foeKing=j=>b[j]&&cl(b[j])==='k';
  switch(kp.s){
   case 'aegislash':{if(S.sh[c])break;const n=apply(S,'S:');if(moves(n).length)out.push('S:');return out}
   case 'mimikyu':for(const i of allies)out.push('P:'+i);break;
   case 'gengarK':for(let i=0;i<64;i++){const q=b[i];if(q&&q.c!==c&&cl(q)!=='k')out.push('F:'+i)}break;
   case 'dragonite':for(const[dx,dy]of ALL)for(let d=2;d<=3;d++){const X=ki%8+dx*d,Y=(ki>>3)+dy*d;if(!on(X,Y))break;const j=Y*8+X;if(!b[j]||(b[j].c!==c&&!foeKing(j)&&j!==S.prt))out.push('V:'+ki+'.'+j)}break;
   case 'blissey':if(S.fall[c].some(s=>SP[s][2]==='p')){const y=c>0?6:1;for(let x=0;x<8;x++)if(!b[y*8+x])out.push('R:'+(y*8+x))}break;
   case 'mewtwo':{const all=allies.concat(ki);for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const p=all[i],q=all[j],bad=(sq,pc)=>cl(pc)==='p'&&((sq>>3)===0||(sq>>3)===7);if(b[p].s!==b[q].s&&!bad(q,b[p])&&!bad(p,b[q]))out.push('X:'+p+'.'+q)}break}
   case 'ditto':{const seen={};for(const i of allies){const sp=b[i].s;if(cl(b[i])==='p'||sp==='zoroark'&&!b[i].z)continue;for(const[t,x]of reach(S,ki,sp,1)){if(x!==undefined||foeKing(t)||seen[t])continue;seen[t]=1;out.push('D:'+i+'.'+t)}}break}
   case 'kingambit':for(const i of allies){if(i===S.frz)continue;for(const[t,x]of reach(S,i)){if(x!==undefined||foeKing(t))continue;
       const n=clone(S);movePiece(n,i,t);for(const[t2,x2]of reach(n,t)){if(x2!==undefined||(n.b[t2]&&cl(n.b[t2])==='k'))continue;out.push('K:'+i+'.'+t+'.'+t2)}}}
     return out.filter(a=>{const n=apply(S,a);return !attacked(n,kingAt(n,c),-c)&&!attacked(n,kingAt(n,-c),c)})}
  return out.filter(a=>safe(S,a))}
 const actions=S=>moves(S).concat(abilities(S));
 const key=S=>S.b.map(p=>p?p.s+p.c+(p.z||''):'').join(',')+S.t+'.'+S.e[1]+'.'+S.e[-1];
 const norm=a=>a.indexOf(':')<0?'m:'+a:a;
 function result(S){
  if(!actions(S).length)return inCheck(S,S.t)?{win:-S.t,why:'Jaque mate'}:{win:0,why:'Rey ahogado'};
  if(S.half>=100)return {win:0,why:'50 jugadas sin capturas'};
  const rest=S.b.filter(p=>p&&cl(p)!=='k'),kings=S.b.filter(p=>p&&cl(p)==='k');
  if((!rest.length||(rest.length===1&&(rest[0].s==='bisharp'||rest[0].s==='rapidash')))&&!kings.some(p=>p.s==='blissey'))return {win:0,why:'No queda material para dar mate'};
  return null}
 function replay(list,lw,lb){let S=start(lw,lb),n=0,over=null,last=[];const seen={[key(S)]:1};
  for(let a of list){if(over)break;a=norm(a);if(actions(S).indexOf(a)<0)break;const turn=S.t;S=apply(S,a);n++;
   if(a!=='S:'){last=a.slice(2).split('.').map(Number).slice(0,a[0]==='m'?2:3);const k=key(S);seen[k]=(seen[k]||0)+1;over=seen[k]>=3?{win:0,why:'Triple repetición'}:result(S)}}
  return {S,over,n,last,seen,check:inCheck(S,S.t)}}
 /* ---------- IA ---------- */
 function evalB(S){let v=(S.e[1]-S.e[-1])*12;for(let i=0;i<64;i++){const p=S.b[i];if(!p)continue;const t=cl(p),c=p.c,x=i%8,y=i>>3,adv=c>0?7-y:y,cen=3.5-Math.max(Math.abs(x-3.5),Math.abs(y-3.5));
   let w=SP[p.s][4];if(t==='p')w+=adv*7+(x>1&&x<6?adv*3:0);else if(t==='n')w+=cen*14;else if(t==='b')w+=cen*9;else if(t==='q')w+=cen*3;else if(t==='r')w+=adv===6?18:0;else w+=(adv===0?18:-adv*6);v+=w*c}
  return v*S.t}
 let deadline=0;
 /* la búsqueda usa jugadas casi legales: capturar el rey marca la anterior como ilegal */
 function pseudo(S,caps){const c=S.t,out=[];for(let i=0;i<64;i++){const p=S.b[i];if(!p||p.c!==c||i===S.frz)continue;
    for(const[t,x]of reach(S,i)){const q=S.b[t];if(caps&&(x==='W'||(!q&&x===undefined)))continue;
      out.push([x==='W'?'W:'+i+'.'+t:x===undefined?'m:'+i+'.'+t:'m:'+i+'.'+t+'.'+x,x!=='W'&&q?10*SP[q.s][4]-SP[p.s][4]+10000+(cl(q)==='k'?1e7:0):(typeof x==='number'?9000:0),x!=='W'&&q&&cl(q)==='k'])}}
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
 function best(list,level,lw,lb){const g=replay(list,lw,lb),S=g.S;let ms=moves(S),ab=abilities(S);
  if(!ms.length&&!ab.length)return null;
  /* habilidades: se preseleccionan las más prometedoras */
  const cost=SP[S.b[kingAt(S,S.t)].s][6];
  if(ab.length>24)ab=ab.map(a=>[a,a==='S:'?0:-evalB(apply(S,a))]).sort((x,y)=>y[1]-x[1]).slice(0,24).map(x=>x[0]);
  if(level==='f'&&Math.random()>.2&&ms.length)ab=[];
  const all=ms.concat(ab);
  const val=(a,d,q,al)=>{const n=apply(S,a);let v=a==='S:'?nega(n,d,-1e9,1e9,q)-10:-nega(n,d-1,-1e9,al===undefined?1e9:-al,q);if(ab.indexOf(a)>=0)v-=35*cost;if(g.seen[key(n)]&&v>-50)v-=60;return v};
  const pick=(d,q,tol)=>{const r=all.map(a=>[a,val(a,d,q)]).sort((x,y)=>y[1]-x[1]);const top=r.filter(x=>x[1]>=r[0][1]-tol);return top[Math.random()*top.length|0][0]};
  deadline=0;
  if(level==='f'){if(Math.random()<.3)return all[Math.random()*all.length|0];return pick(1,0,90)}
  if(level==='n')return pick(2,3,20);
  let res=all[0],order=all.slice();deadline=Date.now()+2500;
  try{for(let d=1;d<=5;d++){let al=-1e9,bm=null;for(const a of order){const v=val(a,d,d>1?4:2,al>-1e9?al:undefined);if(v>al){al=v;bm=a}}res=bm;order=[bm].concat(order.filter(a=>a!==bm));if(al>9e4)break}}catch(e){if(e!=='time')throw e}
  deadline=0;return res}
 return {SP,EVO,BASE,SIZE,lineup,start,reach,apply,moves,abilities,actions,replay,best,inCheck,attacked,kingAt,norm}
}
const E=ENGINE(),SP=E.SP;
let WK=null;
function think(list,level,lw,lb,cb){
 try{if(!WK){const src='const E=('+ENGINE.toString()+')();onmessage=e=>postMessage({id:e.data.id,m:E.best(e.data.list,e.data.level,e.data.lw,e.data.lb)})';WK=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}
  const id=Math.random();WK.onmessage=e=>{if(e.data.id===id)cb(e.data.m)};WK.onerror=()=>{WK=null;cb(E.best(list,level,lw,lb))};WK.postMessage({id,list,level,lw,lb})}
 catch(e){setTimeout(()=>cb(E.best(list,level,lw,lb)),50)}}

/* ---------- aspecto ---------- */
const GLY={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'},CLS={p:'Peón',n:'Caballo',b:'Alfil',r:'Torre',q:'Reina',k:'Rey'};
const RAR=['Inicial','Rara','Épica','Legendaria'],RCOL=['#6e6e6e','#2f6fd0','#8e44ad','#c08a00'];
const rarName=s=>SP[s][3]<0?'Evolución':RAR[SP[s][3]],rarCol=s=>RCOL[Math.max(0,SP[s][3])];
const PRICE=200,DUP=50,DAYCAP=5;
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
#pctip{position:absolute;display:none;z-index:5;width:190px;background:rgba(22,22,26,.94);color:#fff;border-radius:10px;padding:6px 9px;font-size:12px;line-height:1.3;pointer-events:none;text-align:center}
.pcq em{position:absolute;right:1px;bottom:0;font:bold 11px/1 sans-serif;font-style:normal;color:#111;text-shadow:0 0 2px #fff,0 0 2px #fff,0 0 2px #fff;pointer-events:none}
.pcq u{position:absolute;left:0;top:0;font-size:11px;line-height:1;text-decoration:none;pointer-events:none}
.pcq.mv:after{content:'';position:absolute;left:36%;top:36%;width:28%;height:28%;border-radius:50%;background:rgba(20,90,40,.65);z-index:2}
.pcq.cp:after{content:'';position:absolute;inset:3%;border-radius:50%;border:4px solid rgba(20,90,40,.75);z-index:2}
.pcq.sw:after{content:'⇄';position:absolute;right:0;top:0;font:bold 14px/1 sans-serif;color:#145a28;text-shadow:0 0 3px #fff,0 0 3px #fff;z-index:2}
#pcst{text-align:center;font-weight:bold;min-height:22px}.pcrow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}
.pcen{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;max-width:444px;margin:4px auto}
.pcpip{display:inline-block;width:13px;height:13px;border-radius:50%;border:2px solid #c99700;margin-right:2px;vertical-align:-2px}.pcpip.on{background:#ffd23f}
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
let G=wr&&rd('p5pc',null),SEL=-1,BUSY=false,CUR=null;/* CUR = id de la partida en directo abierta */
let NEXT=null,TIP=null,TIPT=null,LASTPT='',ABIL=null,PICK=[],SLOT=null,FOCUS=null,LAST_PULL=null;const REW={};
const save=()=>wr('p5pc',G);
const inView=()=>cur==='jue'&&gsel==='pc'&&!!g('gg');
const stats=()=>{const p=S.pc=S.pc||{};['w','l','d','bf','bn','bd','ce','cs','dn'].forEach(k=>p[k]=+p[k]||0);p.done=p.done||[];p.own=p.own||{};return p};
const coins=()=>{const p=stats();return Math.max(0,p.ce-p.cs)};
const has=s=>SP[s][3]===0||!!stats().own[s];
function myLineup(){const l=E.lineup(stats().lu);for(const c in l)l[c]=l[c].map(s=>has(s)?s:E.BASE[c]);return l}
const today=()=>new Date().toISOString().slice(0,10);
function record(id,res,lvl,len){const p=stats();if(p.done.includes(id))return;p.done.push(id);if(p.done.length>60)p.done.splice(0,p.done.length-60);
 let gain=0;
 if(lvl){if(res==='w'){p['b'+lvl]++;if(p.day!==today()){p.day=today();p.dn=0}if(p.dn<DAYCAP){p.dn++;gain=50}}}
 else{p[res]++;if(len>=4)gain=res==='w'?100:20}
 p.ce+=gain;REW[id]=gain;cn('gam');touch('pokechess')}
const icon=(s,z)=>ic(SP[s][0],z||1);
const info=s=>`<b>${SP[s][1]} · ${CLS[SP[s][2]]}</b> <small style="color:${rarCol(s)};font-weight:bold">${rarName(s)}</small><br><small>${SP[s][5]}${SP[s][6]?' Cuesta '+SP[s][6]+' ⚡.':''}${E.EVO[s]&&s!=='pawniard'&&SP[s][5].indexOf('Evoluciona')<0?' Evoluciona a '+SP[E.EVO[s]][1]+'.':''}</small>`;

/* ---------- menú ---------- */
function menu(){if(!inView())return;const box=g('gg'),p=stats();CUR=null;SEL=-1;ABIL=null;
 const resume=G&&!E.replay(G.moves,G.lw,G.lb).over,left=DAYCAP-(p.day===today()?p.dn:0);
 box.innerHTML=`<div class="card"><b>PokeChess</b><br><small>Da jaque mate al rey rival. Cada rey tiene una habilidad que gasta energía ⚡.</small>
 <div style="margin-top:8px;text-align:center"><b>🪙 ${coins()} monedas de PokeChess</b></div><div class="pcrow"><button class="b" id="pcg">Gacha</button><button class="b" id="pcq">Mi equipo</button><button class="b" id="pcc">Colección</button></div></div>
 <div class="card"><b>Contra la máquina</b><br><small>+50 🪙 por victoria. ${left>0?'Te quedan '+left+' con premio hoy.':'Hoy ya no quedan victorias con premio.'}</small><div class="pcrow">${Object.keys(LV).map(k=>`<button class="b" data-bot="${k}">${LV[k]}</button>`).join('')}</div>${resume?`<div class="pcrow"><button class="b" id="pcres">Continuar partida ${G.mode==='bot'?'('+LV[G.lvl]+')':'(2 jugadores)'}</button></div>`:''}<small>Victorias: fácil ${p.bf} · normal ${p.bn} · difícil ${p.bd}</small></div>
 <div class="card"><b>En directo</b><br><small>Ganar da 100 🪙; perder o empatar, 20 🪙.<br>Victorias ${p.w} · Derrotas ${p.l} · Tablas ${p.d}</small><div id="pcon"><small>Conectando…</small></div></div>
 <div class="card"><b>Dos jugadores en este móvil</b><br><small>Los dos usan tu equipo. Sin premio.</small><div class="pcrow"><button class="b" id="pc2">Empezar</button></div></div>`;
 box.querySelectorAll('[data-bot]').forEach(b=>b.onclick=()=>newLocal('bot',b.dataset.bot));
 g('pc2').onclick=()=>newLocal('two');if(resume)g('pcres').onclick=()=>{CUR=null;board()};
 g('pcg').onclick=()=>{LAST_PULL=null;gacha()};g('pcq').onclick=()=>{SLOT=null;team()};g('pcc').onclick=()=>{FOCUS=null;collection()};
 online()}
const back=()=>'<div class="pcrow"><button class="b" id="pcm">Volver</button></div>';

/* ---------- gacha y colección ---------- */
const pool=r=>Object.keys(SP).filter(s=>SP[s][3]===r);
function pull(){const p=stats();if(coins()<PRICE)return;const x=Math.random(),r=x<.7?1:x<.95?2:3,l=pool(r),s=l[Math.random()*l.length|0];
 p.cs+=PRICE;const dup=!!p.own[s];if(dup)p.ce+=DUP;else p.own[s]=1;LAST_PULL={s,dup};touch('pokechess');gacha()}
function gacha(){if(!inView())return;const s=LAST_PULL&&LAST_PULL.s,all=Object.keys(SP).filter(k=>SP[k][3]>0),n=all.filter(has).length;
 g('gg').innerHTML=`<div class="card" style="text-align:center"><b>Gacha PokeChess</b><br><b>🪙 ${coins()}</b><br><small>Rara 70 % · Épica 25 % · Legendaria 5 %. Si sale repetida recuperas ${DUP} 🪙.<br>Tienes ${n} de ${all.length}.</small>
 ${s?`<div class="pcfo" style="border-color:${rarCol(s)}"><div class="pcic" style="height:56px">${icon(s,1.6)}</div>${info(s)}<br><b>${LAST_PULL.dup?'Repetida: +'+DUP+' 🪙':'¡Nueva!'}</b></div>`:''}
 <div class="pcrow"><button class="b" id="pcpl" ${coins()<PRICE?'disabled style="opacity:.5"':''}>Tirar (${PRICE} 🪙)</button>${s&&!LAST_PULL.dup?'<button class="b" id="pceqp">Ir a Mi equipo</button>':''}</div>${back()}</div>`;
 g('pcpl').onclick=pull;g('pcm').onclick=menu;if(g('pceqp'))g('pceqp').onclick=()=>{SLOT=null;team()}}
function collection(){if(!inView())return;const ids=Object.keys(SP).filter(s=>SP[s][3]>=0);
 g('gg').innerHTML=`<div class="card"><b>Colección</b><br><small>Toca una ficha para ver qué hace.</small><div id="pcfo">${FOCUS?`<div class="pcfo" style="border-color:${rarCol(FOCUS)}">${info(FOCUS)}${has(FOCUS)?'':'<br><small>Aún no la tienes.</small>'}</div>`:''}</div>
 ${['k','q','r','b','n','p'].map(c=>`<b>${CLS[c]}</b><div class="pcgr">${ids.filter(s=>SP[s][2]===c).map(s=>`<button class="pctl ${has(s)?'':'no'} ${FOCUS===s?'on':''}" data-s2="${s}" style="border-color:${rarCol(s)}"><span class="pcic">${icon(s)}</span>${SP[s][1]}</button>`).join('')}</div>`).join('')}${back()}</div>`;
 g('gg').querySelectorAll('[data-s2]').forEach(b=>b.onclick=()=>{FOCUS=b.getAttribute('data-s2');collection();g('pcfo').scrollIntoView({block:'nearest'})});g('pcm').onclick=menu}
function team(){if(!inView())return;const l=myLineup(),order=[['r',0],['n',0],['b',0],['q',0],['k',0],['b',1],['n',1],['r',1]];
 const cell=(c,i)=>`<button class="pctl ${SLOT&&SLOT[0]===c&&SLOT[1]===i?'on':''}" data-sl="${c}.${i}" style="border-color:${rarCol(l[c][i])}" aria-label="${CLS[c]} ${SP[l[c][i]][1]}"><span class="pcic">${icon(l[c][i],.8)}</span>${GLY[c]}</button>`;
 let pick='';if(SLOT){const[c,i]=SLOT,opts=Object.keys(SP).filter(s=>SP[s][2]===c&&SP[s][3]>=0&&has(s));
  pick=`<div class="pcfo">${info(l[c][i])}</div><small>Elige ${CLS[c].toLowerCase()}:</small><div class="pcgr">${opts.map(s=>`<button class="pctl ${l[c][i]===s?'on':''}" data-pk="${s}" style="border-color:${rarCol(s)}"><span class="pcic">${icon(s)}</span>${SP[s][1]}</button>`).join('')}</div>${E.SIZE[c]>1?`<div class="pcrow"><button class="b" id="pcall">Poner ${SP[l[c][i]][1]} en los ${E.SIZE[c]} huecos</button></div>`:''}${opts.length<2?'<small>Consigue más en el gacha.</small>':''}`}
 g('gg').innerHTML=`<div class="card"><b>Mi equipo</b><br><small>Toca un hueco para cambiarlo. Los cambios valen para las partidas nuevas.</small><div class="pceq" style="margin-top:8px">${[0,1,2,3,4,5,6,7].map(i=>cell('p',i)).join('')}${order.map(([c,i])=>cell(c,i)).join('')}</div><div id="pcpick">${pick}</div>${back()}</div>`;
 const set=(c,i,s)=>{const p=stats(),n=myLineup();if(i<0)n[c]=n[c].map(()=>s);else n[c][i]=s;p.lu=n;p.lts=Date.now();touch('pokechess');team()};
 g('gg').querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{const[c,i]=b.dataset.sl.split('.');SLOT=[c,+i];team();g('pcpick').scrollIntoView({block:'nearest'})});
 g('gg').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>set(SLOT[0],SLOT[1],b.dataset.pk));
 if(g('pcall'))g('pcall').onclick=()=>set(SLOT[0],-1,l[SLOT[0]][SLOT[1]]);g('pcm').onclick=menu}

/* ---------- partidas ---------- */
/* la máquina: en fácil usa las iniciales; en normal mezcla raras; en difícil, cualquiera */
function botLineup(lvl){const l=E.lineup();if(lvl==='f')return l;const max=lvl==='n'?1:3;
 for(const c in l){const o=Object.keys(SP).filter(s=>SP[s][2]===c&&SP[s][3]>0&&SP[s][3]<=max);if(o.length&&Math.random()<(lvl==='n'?.5:.8)){const s=o[Math.random()*o.length|0];if(c==='p'){const at=Math.random()*5|0;for(let i=at;i<at+3;i++)l.p[i]=s}else l[c]=l[c].map(()=>s)}}
 return l}
function newLocal(mode,lvl){if(G&&G.moves.length>1&&!E.replay(G.moves,G.lw,G.lb).over&&!confirm('Hay una partida sin terminar. ¿Empezar otra?'))return;
 const mineL=myLineup();G={id:'l'+Date.now().toString(36),mode,lvl:lvl||null,lw:mineL,lb:mode==='bot'?botLineup(lvl):mineL,moves:[]};CUR=null;SEL=-1;ABIL=null;BUSY=false;save();board()}
const parse=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const replayLive=x=>E.replay(mv(x),parse(x.lw),parse(x.lb));
function ctx(){
 if(CUR){const x=LIVE[CUR];if(!x)return null;const side=x.w===me()?1:-1;return {live:x,moves:mv(x),side,flip:side<0,rival:side>0?x.bn:x.wn}}
 if(!G)return null;return {moves:G.moves,side:G.mode==='bot'?1:0,flip:false,rival:G.mode==='bot'?'Máquina ('+LV[G.lvl]+')':null}}
const parts=a=>{const v=a.slice(2)?a.slice(2).split('.').map(Number):[];return a[0]==='V'?v.slice(1):v};
function energyRow(S,c,name){const k=S.b[E.kingAt(S,c)],e=S.e[c];
 return `<div class="pcen"><span><b>${esc(name)}</b> · ${SP[k.s][1]}</span><span aria-label="Energía ${e} de 5">${[0,1,2,3,4].map(i=>`<i class="pcpip ${i<e?'on':''}"></i>`).join('')} <small>${e>=5?'máx.':'+1 en '+(3-S.n[c]%3)}</small></span></div>`}
function board(){if(!inView())return;const c=ctx();if(!c)return menu();
 const x=c.live,st=x?replayLive(x):E.replay(c.moves,G.lw,G.lb),S0=st.S;
 let over=st.over;if(x&&x.st==='end')over={win:x.win==='w'?1:x.win==='b'?-1:0,why:x.why};
 const turnMine=!over&&!(x&&x.st!=='play')&&(c.side===0||S0.t===c.side);
 if(!turnMine){ABIL=null;SEL=-1}
 const acts=turnMine?E.actions(S0):[],abil=acts.filter(a=>!/^[mW]/.test(a));
 if(ABIL!==c.moves.length){ABIL=null;PICK=[]}
 const marks={};let shown=S0.b;
 if(ABIL!==null){
  if(PICK.length>1&&abil[0][0]==='K'){shown=shown.slice();shown[PICK[1]]=shown[PICK[0]];shown[PICK[0]]=null}
  for(const a of abil){const p=parts(a);if(PICK.every((v,i)=>p[i]===v)){if(p.length>PICK.length)marks[p[PICK.length]]='ab'}
   if(a[0]==='X'&&PICK.length===1&&p[1]===PICK[0])marks[p[0]]='ab'}}
 else if(SEL>=0)for(const a of acts)if(a[0]==='m'||a[0]==='W'){const p=parts(a);if(p[0]===SEL)marks[p[1]]=a[0]==='W'?'sw':shown[p[1]]?'cp':'mv';else if(a[0]==='W'&&p[1]===SEL)marks[p[0]]='sw'}
 const z=Math.min(1.25,Math.max(.6,(Math.min(430,(g('gg').clientWidth||360)-50)/8)/42));
 const ck=st.check?E.kingAt(S0,S0.t):-1;
 let h='';for(let i=0;i<64;i++){const sq=c.flip?63-i:i,p=shown[sq],mine=p&&(c.side===0?p.c>0:p.c===c.side),t=p&&SP[p.s][2];
  const cl=['pcq',((sq%8)+(sq>>3))%2?'dk':'',st.last.includes(sq)?'lm':'',SEL===sq||PICK.includes(sq)&&ABIL!==null?'sel':'',ck===sq?'ck':'',marks[sq]||''].join(' ');
  h+=`<button class="${cl}" data-sq="${sq}" aria-label="${p?CLS[t]+' '+SP[p.s][1]:'casilla'}">${p?`<span class="pd ${mine?'':'op'}"></span><span class="pi ${mine?'':'op'}">${icon(p.s,z)}</span><em>${GLY[t]}</em>${S0.frz===sq?'<u>❄️</u>':S0.prt===sq?'<u>🛡️</u>':''}`:''}</button>`}
 const myC=c.side||1,names=c.side===0?{1:'Rojo','-1':'Azul'}:{[c.side]:'Tú',[-c.side]:c.rival};
 let msg;
 if(x&&x.st==='inv')msg='Esperando a que '+esc(c.rival)+' acepte…';
 else if(over){const id=x?CUR:G.id,gain=REW[id];msg=(over.win===0?'Tablas: '+over.why:c.side===0?'Gana el bando '+(over.win>0?'rojo':'azul')+': '+over.why:(over.win===c.side?'¡Has ganado! ':'Has perdido. ')+over.why)+(gain?' · +'+gain+' 🪙':'')}
 else msg=(c.side===0?'Turno del bando '+(S0.t>0?'rojo (abajo)':'azul (arriba)'):turnMine?'Tu turno':'Turno de '+esc(c.rival))+(st.check?' · ¡Jaque!':'');
 if(ABIL!==null){const k=abil[0][0];msg={P:'Elige a qué aliado proteger',F:'Elige qué pieza rival congelar',R:'Elige dónde vuelve tu peón',V:'Elige dónde vuela tu rey',X:PICK.length?'Elige la segunda pieza':'Elige la primera pieza',D:PICK.length?'Elige dónde va tu rey':'Elige de qué aliado copiar',K:PICK.length===0?'Elige el aliado':PICK.length===1?'Primer movimiento':'Segundo movimiento'}[k]}
 const tk=turnMine?S0.t:myC,king=S0.b[E.kingAt(S0,tk)],K=SP[king.s];
 const can=turnMine&&abil.length>0;
 g('gg').innerHTML=`<div class="card"><b>${c.rival?'Contra '+esc(c.rival):'Dos jugadores'}</b><div id="pcst">${msg}</div>${energyRow(S0,-myC,names[-myC])}<div class="pcwr"><div class="pcrk">${[0,1,2,3,4,5,6,7].map(i=>`<span>${c.flip?i+1:8-i}</span>`).join('')}</div><div id="pcb">${h}</div><div class="pcfl">${[0,1,2,3,4,5,6,7].map(i=>`<span>${'abcdefgh'[c.flip?7-i:i]}</span>`).join('')}</div><div id="pctip"></div></div>${energyRow(S0,myC,names[myC])}
 ${!over&&!(x&&x.st==='inv')?`<div class="pcrow">${ABIL!==null?'<button class="b red" id="pcab">Cancelar habilidad</button>':`<button class="b" id="pcab" ${can?'':'disabled style="opacity:.45"'}>✨ ${K[5].split(':')[0]} (${K[6]} ⚡)</button>`}</div>`:''}
 <div class="pcrow"><button class="b" id="pcm">Menú PokeChess</button>${!over&&c.side!==0&&!(x&&x.st==='inv')?'<button class="b red" id="pcx">Rendirse</button>':''}${x&&x.st==='inv'?'<button class="b red" id="pcx">Cancelar reto</button>':''}${!x&&!over&&c.moves.length?'<button class="b" id="pcu">Deshacer</button>':''}</div>
 <div style="text-align:center"><small>Toca una pieza para ver qué hace.<br><b>${SP[king.s][1]}</b>: ${K[5]}${S0.sh[1]||S0.sh[-1]?'<br>🛡️ Escudo activo: los peones no dan jaque.':''}</small></div></div>`;
 const tip=(sq,ms)=>{const e=g('pctip'),q=g('pcb').querySelector(`[data-sq="${sq}"]`),p=shown[sq];clearTimeout(TIPT);if(!p||!q){e.style.display='none';return}const t=SP[p.s][2],w=e.parentNode,r=q.getBoundingClientRect(),o=w.getBoundingClientRect();
  let extra='';if(p.s==='zoroark')extra=p.z?' Ahora copia a '+SP[p.z][1]+'.':' Aún no ha capturado nada.';if(p.s==='salazzle')extra=' Este turno: '+(S0.n[p.c]%2?'alfil':'torre')+'.';
  if(S0.frz===sq)extra+=' ❄️ Congelada este turno.';if(S0.prt===sq)extra+=' 🛡️ No se puede capturar este turno.';
  e.innerHTML=`<b>${SP[p.s][1]} · ${CLS[t]}</b><br>${SP[p.s][5]}${extra}`;e.style.display='block';e.style.left=Math.max(0,Math.min(o.width-190,r.left-o.left+r.width/2-95))+'px';
  e.style.top=(r.top-o.top<o.height/2?r.bottom-o.top+4:r.top-o.top-e.offsetHeight-4)+'px';if(ms)TIPT=setTimeout(()=>e.style.display='none',ms)};
 g('pcb').onpointerover=ev=>{if(ev.pointerType!=='mouse')return;const q=ev.target.closest('.pcq');if(q)tip(+q.dataset.sq)};
 g('pcb').onpointerleave=ev=>{if(ev.pointerType==='mouse')g('pctip').style.display='none'};
 g('pcb').onpointerup=ev=>{LASTPT=ev.pointerType};
 if(TIP!=null){tip(TIP,3500);TIP=null}
 g('pcb').onclick=ev=>{const q=ev.target.closest('.pcq');if(!q)return;const sq=+q.dataset.sq,touched=LASTPT!=='mouse';
  if(!turnMine||BUSY){if(touched)tip(sq,3500);return}
  if(ABIL!==null){if(!marks[sq]){if(touched)tip(sq,3500);return}
   const seq=PICK.concat(sq),done=abil.find(a=>{const p=parts(a);return p.length===seq.length&&(p.every((v,i)=>v===seq[i])||a[0]==='X'&&p[0]===seq[1]&&p[1]===seq[0])});
   if(done){ABIL=null;PICK=[];play(c,done);return}PICK=seq;if(touched&&shown[sq])TIP=sq;board();return}
  if(touched&&shown[sq]&&!marks[sq])TIP=sq;
  if(marks[sq]){const a=acts.find(a=>{const p=parts(a);return a[0]==='m'?p[0]===SEL&&p[1]===sq:a[0]==='W'&&(p[0]===SEL&&p[1]===sq||p[1]===SEL&&p[0]===sq)});SEL=-1;play(c,a);return}
  if(!shown[sq]&&touched)g('pctip').style.display='none';
  SEL=shown[sq]&&shown[sq].c===S0.t&&SEL!==sq?sq:-1;board()};
 g('pcm').onclick=menu;
 const ba=g('pcab');if(ba)ba.onclick=()=>{if(BUSY)return;if(ABIL!==null){ABIL=null;PICK=[];board();return}
  if(abil[0]==='S:'){if(confirm(K[5]+' ¿Usarlo?'))play(c,'S:');return}ABIL=c.moves.length;PICK=[];SEL=-1;board()};
 const bx=g('pcx');if(bx)bx.onclick=()=>{if(x){if(x.st==='inv'){if(confirm('¿Cancelar el reto?'))FB.remove(gref(CUR)).then(()=>{CUR=null;menu()})}else if(confirm('¿Rendirte?'))finish(CUR,c.side>0?'b':'w','Rendición')}else if(confirm('¿Rendirte?')){G=null;save();menu()}};
 const bu=g('pcu');if(bu)bu.onclick=()=>{if(BUSY)return;G.moves.pop();if(G.mode==='bot')while(G.moves.length&&E.replay(G.moves,G.lw,G.lb).S.t!==1)G.moves.pop();SEL=-1;ABIL=null;save();board()};
 if(over&&!x&&G.mode==='bot'&&!stats().done.includes(G.id)){record(G.id,over.win>0?'w':over.win<0?'l':'d',G.lvl);if(REW[G.id])board()}
 if(!x&&!over&&G.mode==='bot'&&S0.t<0&&!BUSY)bot()}
function bot(){BUSY=true;const id=G.id,n=G.moves.length,t0=Date.now();g('pcst').textContent='La máquina piensa…';
 think(G.moves.slice(),G.lvl,G.lw,G.lb,m=>setTimeout(()=>{BUSY=false;if(!G||G.id!==id||G.moves.length!==n||!m)return;G.moves.push(m);save();if(inView()&&!CUR&&g('pcb'))board()},Math.max(0,500-(Date.now()-t0))))}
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
const mine=()=>Object.entries(LIVE).filter(([,x])=>x&&(x.w===me()||x.b===me()));
function changed(){const m=me();if(!m)return;
 for(const[id,x]of mine()){
  if(x.st==='end'&&!stats().done.includes(id)){const side=x.w===m?'w':'b';record(id,x.win==='d'?'d':x.win===side?'w':'l',null,mv(x).length)}
  const age=Date.now()-(x.ts||0);if((x.st==='end'&&age>3*864e5)||(x.st==='inv'&&age>2*864e5)){FB.remove(gref(id)).catch(()=>{});continue}
  if(x.st==='inv'&&x.from!==m&&!NOTED[id]){NOTED[id]=1;toast(id,x)}}
 const t=g('pct');if(t&&(!LIVE[t.dataset.id]||LIVE[t.dataset.id].st!=='inv'))t.remove();
 if(!inView())return;
 if(CUR){if(!LIVE[CUR]){CUR=null;menu()}else board()}else if(g('pcon'))online()}
function toast(id,x){const old=g('pct');if(old)old.remove();const d=document.createElement('div');d.id='pct';d.dataset.id=id;
 d.innerHTML=`<div class="card" style="margin:0;border:2px solid #d94b3d"><b>${esc(x.w===x.from?x.wn:x.bn)} te reta a PokeChess</b><div class="pcrow"><button class="b" id="pcya">Aceptar</button><button class="b" id="pcna">Ahora no</button></div></div>`;
 document.body.appendChild(d);g('pcya').onclick=()=>{d.remove();accept(id)};g('pcna').onclick=()=>d.remove()}
function accept(id){const x=LIVE[id];if(!x)return;FB.update(gref(id),{st:'play',ts:Date.now(),[x.w===me()?'lw':'lb']:JSON.stringify(myLineup())}).then(()=>{CUR=id;SEL=-1;if(inView())board();else{NEXT=id;go('jue');gsel='pc';jue()}}).catch(()=>alert('No se pudo aceptar el reto.'))}
function finish(id,win,why){FB.update(gref(id),{st:'end',win,why,ts:Date.now()}).catch(()=>alert('No se pudo enviar. Revisa la conexión.'))}
function challenge(name){const k=slugOf(name),m=me();if(mine().some(([,x])=>x.st!=='end'&&(x.w===k||x.b===k)))return alert('Ya tenéis un reto o una partida abierta.');
 const white=Math.random()<.5,r=FB.push(FB.ref(DB,'pokechess/g'));
 const data={w:white?m:k,b:white?k:m,wn:white?S.player:name,bn:white?name:S.player,from:m,st:'inv',m:'',ts:Date.now()};data[white?'lw':'lb']=JSON.stringify(myLineup());
 FB.set(r,data).then(()=>{LIVE[r.key]=LIVE[r.key]||data;CUR=r.key;board()}).catch(()=>alert('No se pudo enviar el reto.'))}
function online(){const el=g('pcon');if(!el)return;
 if(!S.player){el.innerHTML='<small>Entra con tu nombre y código para jugar en directo.</small>';return}
 if(ERR){el.innerHTML=`<small>⚠ ${ERR}</small><div class="pcrow"><button class="b" id="pcrt">Reintentar</button></div>`;g('pcrt').onclick=()=>{ERR='';el.innerHTML='<small>Conectando…</small>';if(FB)location.reload();else connect()};return}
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

window.PokeChess={open:()=>{CUR=NEXT;NEXT=null;SEL=-1;ABIL=null;CUR?board():menu()},watch:()=>{if(S.player)connect()},_e:E};
})();
