/* PokeExplorers: mazmorra por turnos con gacha. Usa las monedas del PokeChess (S.pc). */
(function(){
'use strict';
const PA='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const ITM='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/';
const PRICE=200,DUP=50,DAYCOINS=150,N=6,MAXST=5;
const RAR=['','Rara','Épica','Mítica','Legendaria'],RCOL=['','#2f6fd0','#8e44ad','#c08a00','#d01818'];
const TY={normal:['Normal','#8a8a6a'],fire:['Fuego','#d8662a'],water:['Agua','#4a78d8'],grass:['Planta','#4f9a3c'],electric:['Eléctrico','#c9a10f'],ice:['Hielo','#5aacb0'],fighting:['Lucha','#a8322a'],poison:['Veneno','#8a3a92'],ground:['Tierra','#b8964a'],flying:['Volador','#8270c8'],psychic:['Psíquico','#d8487a'],bug:['Bicho','#849418'],rock:['Roca','#98842c'],ghost:['Fantasma','#5c4a84'],dragon:['Dragón','#5a32d0'],dark:['Siniestro','#5c4a3c'],steel:['Acero','#80809a'],fairy:['Hada','#c86a98']};
/* tipo atacante: [fuerte contra, flojo contra] */
const EF={normal:['','rock steel ghost'],fire:['grass ice bug steel','fire water rock dragon'],water:['fire ground rock','water grass dragon'],grass:['water ground rock','fire grass poison flying bug dragon steel'],electric:['water flying','electric grass dragon ground'],ice:['grass ground flying dragon','fire water ice steel'],fighting:['normal ice rock dark steel','poison flying psychic bug fairy ghost'],poison:['grass fairy','poison ground rock ghost steel'],ground:['fire electric poison rock steel','grass bug flying'],flying:['grass fighting bug','electric rock steel'],psychic:['fighting poison','psychic steel dark'],bug:['grass psychic dark','fire fighting poison flying ghost steel fairy'],rock:['fire ice flying bug','fighting ground steel'],ghost:['psychic ghost','dark normal'],dragon:['dragon','steel fairy'],dark:['psychic ghost','fighting dark fairy'],steel:['ice rock fairy','fire water electric steel'],fairy:['fighting dragon dark','fire poison steel']};
const eff=(a,d)=>{const e=EF[a];return e[0].split(' ').includes(d)?1.5:e[1].split(' ').includes(d)?.66:1};
/* clase de habilidad especial */
const KD={hit:['Golpe fuerte: daño x2',2],stun:['Daño x1,4 y el rival pierde su turno',1.4],drain:['Daño x1,5 y recupera la mitad',1.5],guard:['Daño x1 y el siguiente golpe recibido se reduce a la mitad',1],heal:['Cura un 30 % a todo el equipo',0]};
/* id: [dex, nombre, tipo, rareza, especial, clase] */
const H={
 charmander:[4,'Charmander','fire',1,'Lanzallamas','hit'],squirtle:[7,'Squirtle','water',1,'Refugio','guard'],bulbasaur:[1,'Bulbasaur','grass',1,'Drenadoras','drain'],
 pikachu:[25,'Pikachu','electric',1,'Onda trueno','stun'],geodude:[74,'Geodude','rock',1,'Rizo defensa','guard'],machop:[66,'Machop','fighting',1,'Tajo cruzado','hit'],
 abra:[63,'Abra','psychic',1,'Confusión','stun'],gastly:[92,'Gastly','ghost',1,'Come sueños','drain'],cubone:[104,'Cubone','ground',1,'Huesomerang','hit'],
 clefairy:[35,'Clefairy','fairy',1,'Luz lunar','heal'],sneasel:[215,'Sneasel','ice',1,'Puño hielo','stun'],
 lucario:[448,'Lucario','steel',2,'Esfera aural','hit'],gengar:[94,'Gengar','ghost',2,'Hipnosis','stun'],dragonite:[149,'Dragonite','dragon',2,'Enfado','hit'],
 scizor:[212,'Scizor','bug',2,'Puño bala','hit'],absol:[359,'Absol','dark',2,'Tajo umbrío','hit'],roserade:[407,'Roserade','grass',2,'Aromaterapia','heal'],
 greninja:[658,'Greninja','water',3,'Shuriken de agua','stun'],decidueye:[724,'Decidueye','flying',3,'Sombra trampa','drain'],
 raikou:[243,'Raikou','electric',4,'Trueno','stun'],entei:[244,'Entei','fire',4,'Fuego sagrado','hit'],suicune:[245,'Suicune','water',4,'Manto aurora','heal']};
const START=['charmander','squirtle','bulbasaur'];
const BASE=[0,[46,10],[58,13],[70,15],[84,18]];
/* enemigos: [dex, nombre, tipo] */
const Z=[
 {n:'Cueva Granito',floors:4,mul:1,first:150,col:'#8a7a66',mob:[[41,'Zubat','poison'],[50,'Diglett','ground'],[74,'Geodude','rock'],[293,'Whismur','normal']],boss:[95,'Onix','rock']},
 {n:'Bosque Umbrío',floors:5,mul:1.35,first:250,col:'#4f7a45',mob:[[10,'Caterpie','bug'],[43,'Oddish','grass'],[163,'Hoothoot','flying'],[167,'Spinarak','bug'],[355,'Duskull','ghost']],boss:[709,'Trevenant','ghost']},
 {n:'Volcán Ceniza',floors:6,mul:1.5,first:400,col:'#a4482c',mob:[[218,'Slugma','fire'],[322,'Numel','ground'],[228,'Houndour','dark'],[240,'Magby','fire'],[324,'Torkoal','fire']],boss:[467,'Magmortar','fire']}];
const BOONS={atk:['Proteína','+20 % de daño en toda la expedición'],hp:['Más PS','+20 % de PS máximos'],heal:['Descanso','Cura a todo el equipo al completo'],rev:['Revivir','Revive a los debilitados con la mitad de PS'],cd:['Éter','Las especiales tardan un turno menos'],def:['Hierro','Recibes un 20 % menos de daño']};

const g=i=>document.getElementById(i);
const inView=()=>cur==='jue'&&gsel==='ex'&&!!g('gg');
const rnd=n=>Math.random()*n|0,any=a=>a[rnd(a.length)];
const today=()=>new Date().toISOString().slice(0,10);
const pc=()=>{const p=S.pc=S.pc||{};p.ce=+p.ce||0;p.cs=+p.cs||0;p.own=p.own||{};p.done=p.done||[];p.camp=p.camp||{};return p};
const ex=()=>{const p=pc(),e=p.ex=p.ex||{};e.own=e.own||{};START.forEach(k=>e.own[k]=e.own[k]||1);e.team=(e.team||[]).filter(k=>e.own[k]&&H[k]);if(!e.team.length)e.team=START.slice();e.clr=e.clr||{};e.end=e.end||[];if(e.run&&e.end.includes(e.run.id))e.run=null;return e};
const coins=()=>{const p=pc();return Math.max(0,p.ce-p.cs)};
const coin=()=>`<img class="pxcoin" alt="monedas" src="${ITM}amulet-coin.png" onerror="this.onerror=null;this.src='${ITM}relic-gold.png'">`;
const spr=(d,cls='')=>`<img class="pxs ${cls}" alt="" src="${PA}versions/generation-v/black-white/animated/${d}.gif" onerror="this.onerror=null;this.src='${PA}${d}.png'">`;
const tchip=t=>`<span class="pxty" style="background:${TY[t][1]}">${TY[t][0]}</span>`;
const stars=k=>{const e=ex();return '★'.repeat(Math.min(MAXST,e.own[k]||1))};
const lvMul=k=>1+.1*(Math.min(MAXST,ex().own[k]||1)-1);
const save=()=>{if(S.pc&&S.pc.ex)S.pc.ex.ts=Date.now();touch()};
/* monedas con tope diario */
function earn(n){const p=pc(),e=ex();if(e.day!==today()){e.day=today();e.dc=0}n=Math.max(0,Math.min(n,DAYCOINS-(e.dc||0)));e.dc=(e.dc||0)+n;p.ce+=n;return n}
const leftToday=()=>{const e=ex();return DAYCOINS-(e.day===today()?e.dc||0:0)};

/* ---------- mazmorra ---------- */
const adj=i=>[i%N?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N].filter(x=>x>=0&&x<N*N);
function floor(z,f){
 const open=new Set([rnd(N*N)]),start=[...open][0];let at=start;
 const size=f===Z[z].floors?12:23;
 while(open.size<size){at=any(adj(at));open.add(at)}
 /* la casilla más lejana es la escalera (o el jefe) */
 const dist={[start]:0},q=[start];for(const c of q)adj(c).forEach(n=>{if(open.has(n)&&dist[n]==null){dist[n]=dist[c]+1;q.push(n)}});
 const far=q[q.length-1],t={};t[far]=f===Z[z].floors?'B':'>';
 const free=q.filter(c=>c!==start&&c!==far),take=(k,n)=>{for(let i=0;i<n&&free.length;i++)t[free.splice(rnd(free.length),1)[0]]=k};
 take('e',f===Z[z].floors?2:4);take('c',2);take('b',1);
 return {open:[...open],t,pos:start,seen:[start,...adj(start)]}}
function begin(z){const e=ex(),team=e.team.map(k=>({k,dmg:0,cd:0}));
 e.run={id:'x'+Date.now().toString(36)+rnd(1e4),z,f:1,team,a:0,bo:{},map:floor(z,1),fight:null,boon:null,got:0,log:''};save();draw()}
const maxHp=(r,m)=>Math.round(BASE[H[m.k][3]][0]*lvMul(m.k)*(1+.2*(r.bo.hp||0)));
const hpOf=(r,m)=>Math.max(0,maxHp(r,m)-m.dmg);
const healM=(r,m,x)=>{if(hpOf(r,m)>0)m.dmg=Math.max(0,m.dmg-Math.round(maxHp(r,m)*x))};
function finish(msg){const e=ex();if(!e.run)return;e.end=e.end.concat(e.run.id).slice(-40);e.run=null;END=msg;save();draw()}
let END='';

function step(i){const e=ex(),r=e.run;if(!r||r.fight||r.boon)return;const m=r.map;
 if(!adj(m.pos).includes(i)||!m.open.includes(i))return;
 m.pos=i;[i,...adj(i)].forEach(x=>{if(!m.seen.includes(x))m.seen.push(x)});
 const t=m.t[i];r.log='';
 if(t==='c'){delete m.t[i];const n=earn(10+rnd(3)*5);r.got+=n;r.log=n?'Cofre: +'+n+' monedas.':'Cofre vacío: ya has llegado al tope de monedas de hoy.'}
 else if(t==='b'){delete m.t[i];r.team.forEach(x=>healM(r,x,.35));r.log='Bayas: el equipo recupera un 35 % de PS.'}
 else if(t==='e'||t==='B'){const Zn=Z[r.z],b=t==='B',s=b?Zn.boss:any(Zn.mob),k=Zn.mul*(1+.1*(r.f-1));
  r.fight={d:s[0],n:s[1],ty:s[2],boss:b,max:Math.round((b?110:30)*k),atk:Math.round((b?10:7)*k),stun:0,guard:0,turn:0};r.fight.hp=r.fight.max;r.log=(b?'¡Jefe! ':'¡')+s[1]+' salvaje!'}
 else if(t==='>'){r.boon=Object.keys(BOONS).sort(()=>Math.random()-.5).filter(b=>b!=='rev'||r.team.some(x=>!hpOf(r,x))).slice(0,3)}
 save();draw()}
function boon(k){const r=ex().run;if(!r||!r.boon||!r.boon.includes(k))return;
 if(k==='heal')r.team.forEach(x=>healM(r,x,1));
 else if(k==='rev')r.team.forEach(x=>{if(!hpOf(r,x))x.dmg=Math.round(maxHp(r,x)/2)});
 else r.bo[k]=(r.bo[k]||0)+1;
 r.boon=null;r.f++;r.team.forEach(x=>{x.cd=0;healM(r,x,.3)});r.map=floor(r.z,r.f);r.log='Bajas al piso '+r.f+'.';save();draw()}

/* ---------- combate ---------- */
function enemyTurn(r){const F=r.fight,m=r.team[r.a],h=H[m.k];
 if(F.stun){F.stun=0;return F.n+' no puede moverse.'}
 F.turn++;const big=F.boss&&F.turn%3===0;
 let d=F.atk*(big?1.7:1)*eff(F.ty,h[2])*(.9+Math.random()*.2)*Math.pow(.8,r.bo.def||0);
 if(F.guard){d/=2;F.guard=0}d=Math.max(1,Math.round(d));m.dmg+=d;
 return F.n+(big?' usa su golpe más fuerte':' ataca')+': -'+d+' PS.'}
function act(kind,to){const e=ex(),r=e.run;if(!r||!r.fight)return;const F=r.fight,m=r.team[r.a],h=H[m.k];let log='';
 if(kind==='swap'){if(to===r.a||!hpOf(r,r.team[to]))return;r.a=to;log='¡Adelante, '+H[r.team[to].k][1]+'! '+enemyTurn(r)}
 else{const sp=kind==='sp';if(sp&&m.cd)return;
  const kd=sp?h[5]:'',pow=sp?KD[kd][1]:1,x=eff(h[2],F.ty);
  if(pow){const d=Math.max(1,Math.round(BASE[h[3]][1]*lvMul(m.k)*pow*x*(1+.2*(r.bo.atk||0))*(.9+Math.random()*.2)));F.hp=Math.max(0,F.hp-d);
   log=h[1]+' usa '+(sp?h[4]:'ataque de tipo '+TY[h[2]][0])+': -'+d+(x>1?' ¡muy eficaz!':x<1?' (poco eficaz)':'');
   if(kd==='drain')m.dmg=Math.max(0,m.dmg-Math.round(d/2))}
  else{r.team.forEach(y=>healM(r,y,.3));log=h[1]+' usa '+h[4]+': el equipo se cura.'}
  if(kd==='stun'&&!F.boss)F.stun=1;else if(kd==='stun'&&Math.random()<.5)F.stun=1;
  if(kd==='guard')F.guard=1;
  r.team.forEach(y=>{if(y.cd)y.cd--});if(sp)m.cd=Math.max(1,3-(r.bo.cd||0));
  if(!F.hp){const b=F.boss;r.fight=null;delete r.map.t[r.map.pos];
   let n=earn(b?30:4);r.got+=n;
   if(b){const Zn=Z[r.z];let first=0;if(!e.clr[r.z]){e.clr[r.z]=1;first=Zn.first;pc().ce+=first;r.got+=first}
    return finish('¡Has superado '+Zn.n+'! Monedas conseguidas: '+r.got+(first?' (incluye '+first+' por completarla la primera vez)':'')+'.')}
   r.log=log+' · '+F.n+' se debilita'+(n?' (+'+n+' monedas)':'')+'.';save();return draw()}
  log+=' · '+enemyTurn(r)}
 if(!hpOf(r,r.team[r.a])){const next=r.team.findIndex(y=>hpOf(r,y));
  if(next<0)return finish('Tu equipo se ha debilitado en el piso '+r.f+'. Conservas las '+r.got+' monedas recogidas.');
  log+=' · '+H[r.team[r.a].k][1]+' se debilita. ¡Sale '+H[r.team[next].k][1]+'!';r.a=next}
 r.log=log;save();draw()}

/* ---------- pantallas ---------- */
let TAB=0,PULL=null;
const head=()=>`${bagTabs(['Expedición','Equipo','Gacha'],TAB,'PokeExp.tab')}<div class="pxtop"><span class="pxmoney">${coin()}${coins()}</span></div>`;
const bar=(v,max)=>`<div class="pxbar"><i style="width:${Math.round(v/max*100)}%;background:${v/max>.5?'#3fb65a':v/max>.2?'#d8a520':'#d9433b'}"></i></div>`;
const chipM=(r,m,i,swap)=>`<button class="pxm ${i===r.a?'on':''} ${hpOf(r,m)?'':'ko'}" ${swap&&i!==r.a&&hpOf(r,m)?`onclick="PokeExp.act('swap',${i})"`:''}>${ic(H[m.k][0])}<span>${H[m.k][1]}</span>${bar(hpOf(r,m),maxHp(r,m))}<small>${hpOf(r,m)}/${maxHp(r,m)}</small></button>`;
function zones(){const e=ex();
 return `${END?`<div class="card"><b>${END}</b></div>`:''}
 ${Z.map((z,i)=>{const lock=i>0&&!e.clr[i-1];return `<div class="card pxzone" style="border-left:8px solid ${z.col}"><b>${z.n}</b> ${e.clr[i]?'<small>✔ superada</small>':''}<div class="pxrow">${spr(z.boss[0],'mini')}<small>${z.floors} pisos · Jefe: ${z.boss[1]} ${tchip(z.boss[2])}<br>${e.clr[i]?'':'Primera vez: '+z.first+' '+coin()}</small></div><button class="b" ${lock?'disabled style="opacity:.5"':''} onclick="PokeExp.begin(${i})">${lock?'Supera la anterior':'Explorar'}</button></div>`}).join('')}
 <div style="text-align:center"><small>Monedas de exploración que puedes ganar hoy: ${leftToday()} de ${DAYCOINS}.</small></div>`}
function mapHtml(r){const m=r.map,z=Z[r.z];let h='';
 for(let i=0;i<N*N;i++){const seen=m.seen.includes(i),open=m.open.includes(i),me=m.pos===i,near=adj(m.pos).includes(i)&&open,t=m.t[i];
  let c='';if(me)c=ic(H[r.team[r.a].k][0]);else if(seen&&open&&t)c={e:'❗',c:'💰',b:'🍓','>':'🪜',B:ic(z.boss[0])}[t];
  h+=`<button class="pxc ${!seen?'fog':open?'fl':'wall'} ${near?'near':''}" ${open&&!seen?'':''} ${near?`onclick="PokeExp.step(${i})"`:''}>${c}</button>`}
 return `<div class="pxmap" style="--z:${z.col}">${h}</div>`}
function runView(r){const z=Z[r.z],hd=`<div class="card"><b>${z.n}</b> <small>Piso ${r.f} de ${z.floors} · ${r.got} ${coin()}</small></div>`,log=`<div class="pxlog">${r.log||'&nbsp;'}</div>`,team=swap=>`<div class="pxteam">${r.team.map((m,i)=>chipM(r,m,i,swap)).join('')}</div>`;
 if(r.boon)return `${hd}<div class="card"><b>Has encontrado la escalera</b><br><small>Elige una bendición antes de bajar.</small>${r.boon.map(k=>`<button class="b pxwide" onclick="PokeExp.boon('${k}')"><b>${BOONS[k][0]}</b><br><small>${BOONS[k][1]}</small></button>`).join('')}</div>${team()}`;
 if(r.fight){const F=r.fight,m=r.team[r.a],h=H[m.k];
  return `${hd}<div class="card pxfight" style="--z:${z.col}"><div class="pxfoe"><div><b>${F.n}</b> ${tchip(F.ty)}${bar(F.hp,F.max)}<small>${F.hp}/${F.max}</small></div>${spr(F.d,F.boss?'boss':'')}</div><div class="pxally">${spr(h[0])}<div><b>${h[1]}</b> ${tchip(h[2])}${bar(hpOf(r,m),maxHp(r,m))}<small>${hpOf(r,m)}/${maxHp(r,m)}</small></div></div></div>${log}
  <div class="pxact"><button class="b" onclick="PokeExp.act('at')"><b>Atacar</b><br><small>Tipo ${TY[h[2]][0]}</small></button><button class="b" ${m.cd?'disabled style="opacity:.5"':''} onclick="PokeExp.act('sp')"><b>${h[4]}</b><br><small>${m.cd?'Lista en '+m.cd+' turno'+(m.cd>1?'s':''):KD[h[5]][0]}</small></button></div>
  <div style="text-align:center"><small>Toca a un compañero para cambiar (gasta el turno).</small></div>${team(1)}`}
 return `${hd}${mapHtml(r)}${log}${team()}<div style="text-align:center"><small>Toca una casilla iluminada para moverte. ❗ rival · 💰 cofre · 🍓 bayas · 🪜 escalera</small><br><button class="b" onclick="PokeExp.quit()">Abandonar expedición</button></div>`}
function teamView(){const e=ex(),ids=Object.keys(H).sort((a,b)=>(e.own[b]?1:0)-(e.own[a]?1:0)||H[b][3]-H[a][3]);
 return `<div class="card"><b>Tu equipo (${e.team.length}/3)</b><br><small>El primero sale a combatir. ${e.run?'Los cambios se aplican en la próxima expedición.':'Toca para poner o quitar.'}</small></div>
 ${ids.map(k=>{const h=H[k],has=e.own[k],i=e.team.indexOf(k);return `<div class="lgr" style="cursor:default;${has?'':'opacity:.45'}"><span class="lgi">${ic(h[0])}</span><span class="lgx"><b style="color:${RCOL[h[3]]}">${h[1]} ${has?stars(k):''}</b><small>${tchip(h[2])} ${RAR[h[3]]} · PS ${Math.round(BASE[h[3]][0]*(has?lvMul(k):1))} · Ataque ${Math.round(BASE[h[3]][1]*(has?lvMul(k):1))}<br>${h[4]}: ${KD[h[5]][0]}</small></span>${has?`<button class="b" onclick="PokeExp.pick('${k}')">${i>=0?'Quitar':'Elegir'}</button>`:''}</div>`}).join('')}`}
function pick(k){const e=ex();if(!e.own[k])return;const i=e.team.indexOf(k);if(i>=0){if(e.team.length>1)e.team.splice(i,1)}else{if(e.team.length>=3)e.team.pop();e.team.push(k)}save();draw()}
const pool=r=>Object.keys(H).filter(k=>H[k][3]===r);
/* mismas probabilidades que el gacha del PokeChess */
function roll(){const x=Math.random();return any(pool(x<.72?1:x<.97?2:x<.99?3:4))}
function pull(n){const p=pc(),e=ex(),cost=PRICE*n;if(coins()<cost)return;p.cs+=cost;
 const got=Array.from({length:n},roll);if(n===10&&got.every(k=>H[k][3]<2))got[rnd(10)]=any(pool(2));
 PULL=got.map(k=>{const c=e.own[k]||0;if(c>=MAXST){p.ce+=DUP;return[k,'+'+DUP]}e.own[k]=c+1;return[k,c?c+1+'★':'¡Nuevo!']});save();draw()}
function gachaView(){const all=Object.keys(H),e=ex();
 return `<div class="card pxban"><h3>Expedición<br>Bestial</h3><div class="pxrow" style="justify-content:center">${['raikou','entei','suicune'].map(k=>spr(H[k][0])).join('')}</div><small>Raikou · Entei · Suicune ★</small></div>
 <div class="pxact"><button class="b" ${coins()<PRICE?'disabled style="opacity:.5"':''} onclick="PokeExp.pull(1)">Tirar ×1 · ${PRICE} ${coin()}</button><button class="b" ${coins()<PRICE*10?'disabled style="opacity:.5"':''} onclick="PokeExp.pull(10)">Tirar ×10 · ${PRICE*10} ${coin()}</button></div>
 <div style="text-align:center"><small>Rara 72 % · Épica 25 % · Mítica 2 % · Legendaria 1 %.<br>La tirada ×10 asegura al menos una Épica o mejor.<br>Repetido: sube una estrella (+10 % PS y ataque, máx. ${MAXST}); con ${MAXST}★ devuelve ${DUP} ${coin()}.<br>Tienes ${all.filter(k=>e.own[k]).length} de ${all.length}.</small></div>
 ${PULL?`<div class="card" id="pxres"><b>Resultado</b><div class="pxgot">${PULL.map(([k,t])=>`<div style="border-color:${RCOL[H[k][3]]}">${ic(H[k][0])}<span>${H[k][1]}</span><b>${t}</b></div>`).join('')}</div></div>`:''}`}
function draw(){if(!inView())return;const e=ex();g('gg').innerHTML=head()+(TAB===1?teamView():TAB===2?gachaView():e.run?runView(e.run):zones())}

const css=document.createElement('style');css.textContent=`
.pxtop{text-align:right;margin:4px 0}.pxmoney{background:#fff;border:2px solid #eadbd8;border-radius:20px;padding:2px 10px;font-weight:700;display:inline-flex;align-items:center;gap:4px}.pxcoin{width:22px;height:22px;image-rendering:pixelated;vertical-align:middle}
.pxty{color:#fff;border-radius:8px;padding:1px 6px;font-size:11px}.pxrow{display:flex;gap:8px;align-items:center;margin:4px 0}.pxs{image-rendering:pixelated;height:72px;object-fit:contain}.pxs.mini{height:48px}.pxs.boss{height:108px}
.pxmap{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;max-width:380px;margin:0 auto;background:#2b2430;padding:6px;border-radius:12px}
.pxc{aspect-ratio:1;border:0;border-radius:6px;padding:0;font-size:22px;display:flex;align-items:center;justify-content:center;overflow:hidden;min-width:0;background:#4a414f}
.pxc.fog{background:#3a3240}.pxc.wall{background:#2b2430}.pxc.fl{background:var(--z);box-shadow:inset 0 0 0 40px rgba(255,255,255,.35)}.pxc.near{outline:3px solid #ffe36e;outline-offset:-3px;cursor:pointer}
.pxlog{min-height:34px;text-align:center;font-size:13px;margin:6px 0;font-weight:600}
.pxteam{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}.pxm{background:#fff;border:2px solid #eadbd8;border-radius:10px;padding:4px;display:flex;flex-direction:column;align-items:center;font:inherit;font-size:12px;color:inherit;min-width:0}.pxm.on{border-color:#d9433b}.pxm.ko{filter:grayscale(1);opacity:.5}
.pxbar{width:100%;min-width:80px;height:7px;background:#ddd;border-radius:6px;overflow:hidden;margin:2px 0}.pxbar i{display:block;height:100%}
.pxfight{background:linear-gradient(#fff 30%,color-mix(in srgb,var(--z) 45%,#fff))}.pxfoe,.pxally{display:flex;align-items:center;gap:10px}.pxfoe{justify-content:space-between}.pxfoe>div,.pxally>div{min-width:130px}
.pxact{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}.pxwide{display:block;width:100%;margin:6px 0;text-align:left}
.pxban{text-align:center}.pxgot{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px;margin-top:6px}.pxgot div{border:3px solid;border-radius:10px;display:flex;flex-direction:column;align-items:center;font-size:12px;padding:4px;background:#fff}`;
document.head.appendChild(css);
window.PokeExp={tab:i=>{TAB=i;PULL=null;END='';draw()},open:()=>{TAB=0;PULL=null;draw()},begin:z=>{const e=ex();if(e.run||(z>0&&!e.clr[z-1]))return;END='';begin(z)},step,boon,act,pick,pull,quit:()=>{const r=ex().run;if(r&&confirm('¿Abandonar? Conservas las monedas ya recogidas.'))finish('Has salido de la mazmorra con '+r.got+' monedas.')},_h:H,_z:Z,_ex:ex};
})();
