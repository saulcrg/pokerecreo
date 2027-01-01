/* PokeExplorers: mazmorra por turnos. Usa las monedas del PokeChess (S.pc) y su estilo (pokechess.js se carga antes). */
(function(){
'use strict';
const PA='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const ITM='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/';
const PRICE=200,DUP=50,DAYCOINS=150,N=6,MAXT=5,ROM=['','I','II','III','IV','V','VI'];
/* repetidos que hacen falta en Tier V para subir a VI, según rareza */
const DUP6=[0,30,20,10,5];
const RAR=['','Rara','Épica','Mítica','Legendaria'],RCOL=['','#2f6fd0','#8e44ad','#c08a00','#d01818'];
const TY={normal:['Normal','#8a8a6a'],fire:['Fuego','#d8662a'],water:['Agua','#4a78d8'],grass:['Planta','#4f9a3c'],electric:['Eléctrico','#b8930c'],ice:['Hielo','#4f9ea4'],fighting:['Lucha','#a8322a'],poison:['Veneno','#8a3a92'],ground:['Tierra','#a8883c'],flying:['Volador','#7a68c0'],psychic:['Psíquico','#d8487a'],bug:['Bicho','#748214'],rock:['Roca','#88762a'],ghost:['Fantasma','#5c4a84'],dragon:['Dragón','#5a32d0'],dark:['Siniestro','#4c3c30'],steel:['Acero','#70708a'],fairy:['Hada','#c0608e']};
/* tipo atacante: [fuerte contra, flojo contra] */
const EF={normal:['','rock steel ghost'],fire:['grass ice bug steel','fire water rock dragon'],water:['fire ground rock','water grass dragon'],grass:['water ground rock','fire grass poison flying bug dragon steel'],electric:['water flying','electric grass dragon ground'],ice:['grass ground flying dragon','fire water ice steel'],fighting:['normal ice rock dark steel','poison flying psychic bug fairy ghost'],poison:['grass fairy','poison ground rock ghost steel'],ground:['fire electric poison rock steel','grass bug flying'],flying:['grass fighting bug','electric rock steel'],psychic:['fighting poison','psychic steel dark'],bug:['grass psychic dark','fire fighting poison flying ghost steel fairy'],rock:['fire ice flying bug','fighting ground steel'],ghost:['psychic ghost','dark normal'],dragon:['dragon','steel fairy'],dark:['psychic ghost','fighting dark fairy'],steel:['ice rock fairy','fire water electric steel'],fairy:['fighting dragon dark','fire poison steel']};
const eff=(a,d)=>{const e=EF[a];return e[0].split(' ').includes(d)?1.5:e[1].split(' ').includes(d)?.66:1};
const KD={hit:['Golpe fuerte: daño x2',2],stun:['Daño x1,4 y el rival pierde su turno',1.4],drain:['Daño x1,5 y recupera la mitad',1.5],guard:['Daño x1 y el siguiente golpe recibido se reduce a la mitad',1],heal:['Cura un 30 % a todo el equipo',0]};
/* id: [dex, nombre, tipo, rareza, especial, clase] */
const H={
 charmander:[4,'Charmander','fire',1,'Lanzallamas','hit'],squirtle:[7,'Squirtle','water',1,'Refugio','guard'],bulbasaur:[1,'Bulbasaur','grass',1,'Drenadoras','drain'],
 pikachu:[25,'Pikachu','electric',1,'Onda trueno','stun'],geodude:[74,'Geodude','rock',1,'Rizo defensa','guard'],machop:[66,'Machop','fighting',1,'Tajo cruzado','hit'],
 abra:[63,'Abra','psychic',1,'Confusión','stun'],gastly:[92,'Gastly','ghost',1,'Come sueños','drain'],cubone:[104,'Cubone','ground',1,'Huesomerang','hit'],
 clefairy:[35,'Clefairy','fairy',1,'Luz lunar','heal'],sneasel:[215,'Sneasel','ice',1,'Puño hielo','stun'],
 lucario:[448,'Lucario','steel',2,'Esfera aural','hit'],gengar:[94,'Gengar','ghost',2,'Hipnosis','stun'],dragonite:[149,'Dragonite','dragon',2,'Enfado','hit'],
 scizor:[212,'Scizor','bug',2,'Puño bala','hit'],absol:[359,'Absol','dark',2,'Tajo umbrío','hit'],roserade:[407,'Roserade','grass',2,'Aromaterapia','heal'],
 greninja:[658,'Greninja','water',3,'Shuriken de agua','stun'],decidueye:[724,'Decidueye','grass',3,'Sombra trampa','drain'],mimikyu:[778,'Mimikyu','fairy',3,'Disfraz','guard'],
 raikou:[243,'Raikou','electric',4,'Trueno','stun'],entei:[244,'Entei','fire',4,'Fuego sagrado','hit'],suicune:[245,'Suicune','water',4,'Manto aurora','heal'],
 mew:[151,'Mew','psychic',4,'Poder oculto','drain'],
 sprigatito:[906,'Sprigatito','grass',1,'Follaje','drain'],fuecoco:[909,'Fuecoco','fire',1,'Ascuas','hit'],quaxly:[912,'Quaxly','water',1,'Hidrochorro','stun'],
 chienpao:[1002,'Chien-Pao','ice',4,'Calamidad','hit'],
 hatterene:[858,'Hatterene','psychic',2,'Psicocorte','heal'],ceruledge:[937,'Ceruledge','ghost',3,'Espada lamento','drain'],rayquaza:[384,'Rayquaza negro','dragon',4,'Ascenso draco','hit']};
/* movimiento especial: [nombre, tipo, potencia, texto, efectos] */
const LL=['Lanzallamas','fire',1.75,'x1,75 · 33 % de quemar',[['st','brn',.33]]],GD=['Gigadrenado','grass',1.5,'x1,5 · cura el 50 % del daño',[['drain',.5]]],
 HP_=['Hidropulso','water',1.75,'x1,75 · se cura de quemaduras',[['cure','brn']]],HI=['Hipnosis','psychic',1.4,'x1,4 · 75 % de dormir',[['st','slp',.75]]];
/* genérico de tipo normal, para los Pokémon normales que se añadan */
const GC=['Golpe cuerpo','normal',1.5,'x1,5 · 33 % de paralizar',[['st','par',.33]]];
const MV={charmander:LL,fuecoco:LL,bulbasaur:GD,sprigatito:GD,quaxly:HP_,abra:HI,gengar:HI,
 squirtle:['Refugio','water',1,'x1 · sube su defensa y se cura de estados',[['self','d',1],['cure','all']]],
 pikachu:['Impactrueno','electric',1.75,'x1,75 · 33 % de paralizar',[['st','par',.33]]],
 geodude:['Lanzarrocas','rock',1.5,'x1,5 · 75 % de subir su defensa',[['self','d',1,.75]]],
 machop:['A bocajarro','fighting',2.25,'x2,25 · baja su propia defensa',[['self','d',-1]]],
 gastly:['Pesadilla','ghost',1.5,'x1,5 · x2,5 si el rival duerme',[['vs','slp',2.5]]],
 cubone:['Tierra viva','ground',1.75,'x1,75 · baja la velocidad del rival (no voladores)',[['foe','s',-1,1,'flying']]],
 clefairy:['Brillo mágico','fairy',1,'x1 · cura un 25 % a todo el equipo',[['team',.25]]],
 sneasel:['Esquirla helada','ice',1.75,'x1,75 · 33 % de congelar',[['st','frz',.33]]],
 lucario:['Defensa férrea','steel',1.25,'x1,25 · sube su defensa',[['self','d',1]]],
 dragonite:['Garra dragón','dragon',2.5,'x2,5 · no afecta a las hadas',[['nofairy']]],
 scizor:['Estoicismo','bug',1.25,'x1,25 · baja el ataque del rival',[['foe','a',-1]]],
 absol:['Paliza','dark',1.75,'x1,75 · 10 % de crítico por cada aliado en pie',[['crit',.1]]],
 roserade:['Lanzamugre','poison',1.5,'x1,5 · 75 % de envenenar',[['st','psn',.75]]],
 greninja:['Shuriken de agua','water',.7,'Tres golpes x0,7 · sube su velocidad',[['hits',3],['self','s',1]]],
 decidueye:['Sombra trampa','ghost',1.25,'x1,25 · atrapa al rival, que pierde PS 4 turnos',[['trap',4]]],
 mimikyu:['Carantoña','fairy',1.5,'x1,5 · baja el ataque del rival',[['foe','a',-1]]],
 raikou:['Trueno Bestial','electric',1.75,'x1,75 · sube su velocidad · 50 % de paralizar',[['self','s',1],['st','par',.5]]],
 entei:['Flama Bestial','fire',2,'x2 (x2,5 si está quemado) · 50 % de bajar su defensa',[['vs','brn',2.5],['foe','d',-1,.5]]],
 suicune:['Aurora Bestial','water',1.5,'x1,5 · 5 turnos a mitad de daño · 50 % de congelar',[['veil',5],['st','frz',.5]]],
 mew:['Pulso ADN','psychic',2,'x2 · copia el efecto extra de un aliado',[['copy']]],
 chienpao:['Calamidad','ice',2,'x2 · baja la defensa del rival · 33 % de congelar',[['foe','d',-1],['st','frz',.33]]],
 hatterene:['Psicocorte','psychic',1.75,'x1,75 · sube su ataque',[['self','a',1]]],
 ceruledge:['Espada lamento','ghost',1.75,'x1,75 · cura el 50 % del daño',[['drain',.5]]],
 rayquaza:['Ascenso Teracristal','dragon',3,'x3 · se vuelve de un tipo resistente · baja dos niveles su ataque',[['tera'],['self','a',-2]]]};
Object.keys(MV).forEach(k=>H[k][4]=MV[k][0]);
/* velocidad base de los juegos, por número de Pokédex */
const SPD={};'1:45 4:65 7:43 10:45 25:90 35:35 41:55 43:30 50:95 63:90 66:35 68:55 72:70 74:20 81:45 88:25 90:40 94:110 95:70 100:100 104:35 109:35 130:81 149:80 151:100 163:50 167:30 170:67 175:20 194:15 198:91 200:85 215:115 218:20 220:50 225:75 228:65 240:83 243:115 244:100 245:85 278:85 280:40 282:80 293:28 296:25 304:30 318:65 320:60 322:35 324:20 328:10 331:35 334:80 336:65 343:55 350:81 353:45 355:25 359:75 361:50 366:32 369:55 370:97 371:50 376:70 382:90 383:90 384:95 396:60 403:45 407:90 436:23 442:35 445:102 448:90 449:32 452:95 453:50 458:50 459:40 462:60 467:83 473:80 479:91 487:90 517:24 524:15 532:35 546:66 551:65 554:50 559:48 562:30 563:30 577:20 582:44 587:103 592:40 594:65 599:30 602:60 605:30 607:20 609:80 610:57 613:40 615:105 619:65 621:48 622:35 627:60 631:65 633:38 635:98 636:60 646:95 658:122 709:56 724:70 778:96 858:29 906:65 909:36 912:50 937:75 1002:135 92:80 212:65 305:40 525:20 247:51 437:33 219:30 608:55 229:95 323:40 221:50 364:45 583:65 362:80 64:105 97:67 578:30 356:25 279:65 73:100 171:67 319:95 397:80 164:70 663:126 628:80 93:95 354:65 359:75 461:125 375:50 82:70 600:50 448:90 121:115 148:70 233:60 445:102 248:61 373:100 376:70 379:50 485:77 378:50 488:85 249:110 250:90 491:125 483:90 484:100 493:120'.split(' ').forEach(x=>{const[d,v]=x.split(':');SPD[d]=+v});
/* estados: nombre corto, color, y lo que se anuncia al sufrirlo */
const STS={par:['PAR','#b8930c','paralizado'],slp:['DOR','#6b6b73','dormido'],psn:['VEN','#8a3a92','envenenado'],brn:['QUE','#d8662a','quemado'],frz:['CON','#3f8ea4','congelado']};
const STN={a:'ataque',d:'defensa',s:'velocidad'};
/* los salvajes provocan estados según su tipo: [estado, probabilidad] */
const FST={electric:['par',.2],fire:['brn',.2],ice:['frz',.2],poison:['psn',.25],psychic:['slp',.12]};
/* Horizontes: se desbloquean cuando empieza su banner */
const HZ=new Date(2027,0,28).getTime(),NEWK=['sprigatito','fuecoco','quaxly','hatterene','ceruledge','rayquaza'],SHINY={rayquaza:1};
const avail=k=>k!=='chienpao'&&(!NEWK.includes(k)||Date.now()>=HZ);
/* habilidad pasiva de cada Pokémon: [nombre, efecto] */
const PSV={charmander:['Mar llamas','+40 % de daño con menos de un tercio de PS'],squirtle:['Caparazón','Recibe un 15 % menos de daño'],bulbasaur:['Espesura','Se cura un 5 % de PS cada turno'],
 pikachu:['Electricidad estática','Al recibir un golpe puede paralizar al rival (25 %)'],geodude:['Robustez','Una vez por expedición aguanta con 1 PS un golpe mortal'],machop:['Agallas','+30 % de daño con menos de la mitad de PS'],
 abra:['Sincronía','Si sufre un estado, el rival también lo sufre'],gastly:['Levitación','15 % de esquivar los golpes'],cubone:['Cabeza roca','+15 % de golpe crítico'],clefairy:['Muro mágico','En el banquillo, cura un 3 % por turno al que combate'],
 sneasel:['Rapidez','+30 % de velocidad; si ataca primero hace un 20 % más'],lucario:['Foco interno','Cada ataque básico suma +6 % de daño en ese combate (máx. +30 %)'],gengar:['Cuerpo maldito','Al recibir un golpe puede bajar el ataque del rival (25 %)'],
 dragonite:['Multiescama','Con los PS al máximo recibe la mitad de daño'],scizor:['Experto','Sus ataques básicos hacen un 20 % más'],absol:['Supersuerte','+25 % de golpe crítico'],roserade:['Cura natural','Al ganar un combate, el equipo recupera un 10 % de PS'],
 greninja:['Mutatipo','Nunca es poco eficaz y hace un 10 % más'],decidueye:['Francotirador','Sus críticos hacen x2,2 en vez de x1,6'],mimikyu:['Disfraz','Anula el primer golpe que recibe en cada combate'],
 raikou:['Presión','El rival le hace un 15 % menos de daño'],entei:['Llama sagrada','Sus ataques básicos queman al rival (30 %)'],suicune:['Velo aurora','Todo el equipo recibe un 10 % menos de daño'],mew:['Adaptable','Sus ataques muy eficaces hacen x1,9'],
 sprigatito:['Instinto felino','+12 % de golpe crítico'],fuecoco:['Tragón','Al derrotar a un rival recupera un 25 % de PS'],quaxly:['Buen ritmo','+6 % de daño por cada turno del combate (máx. +30 %)'],
 chienpao:['Espada de la ruina','Sus ataques hacen un 25 % más'],
 hatterene:['Espejo mágico','Nunca sufre estados, ni la arena ni el maleficio'],ceruledge:['Filo hambriento','Recupera el 20 % del daño que hace'],rayquaza:['Corriente delta','Nunca recibe ataques muy eficaces y hace un 15 % más']};
/* pasiva mejorada de Tier VI */
const PSV6={charmander:'+60 % de daño con menos de la mitad de PS',squirtle:'Recibe un 30 % menos de daño',bulbasaur:'Se cura un 9 % de PS cada turno',
 pikachu:'Al recibir un golpe puede paralizar al rival (45 %)',geodude:'Una vez por expedición aguanta un golpe mortal y se queda con el 35 % de PS',machop:'+50 % de daño con menos de dos tercios de PS',
 abra:'Si sufre un estado, el rival también lo sufre y baja su defensa',gastly:'30 % de esquivar los golpes',cubone:'+30 % de golpe crítico y sus críticos hacen x2',clefairy:'En el banquillo cura un 6 % por turno; combatiendo se cura un 5 %',
 sneasel:'+50 % de velocidad; si ataca primero hace un 35 % más',lucario:'Cada ataque básico suma +10 % de daño en ese combate (máx. +50 %)',gengar:'Al recibir un golpe puede bajar el ataque del rival (45 %)',
 dragonite:'Con más del 70 % de PS recibe la mitad de daño',scizor:'Sus ataques básicos hacen un 40 % más',absol:'+40 % de golpe crítico',roserade:'Al ganar un combate, el equipo recupera un 20 % de PS',
 greninja:'Nunca es poco eficaz y hace un 25 % más',decidueye:'+15 % de golpe crítico y sus críticos hacen x2,8',mimikyu:'Anula los dos primeros golpes que recibe en cada combate',
 raikou:'El rival le hace un 30 % menos de daño',entei:'Sus ataques básicos queman al rival (60 %)',suicune:'Todo el equipo recibe un 20 % menos de daño',mew:'Sus ataques muy eficaces hacen x2,2',
 sprigatito:'+30 % de golpe crítico',fuecoco:'Al derrotar a un rival recupera un 45 % de PS',quaxly:'+10 % de daño por cada turno del combate (máx. +50 %)',
 chienpao:'Sus ataques hacen un 40 % más',hatterene:'Nunca sufre estados, ni la arena ni el maleficio, y hace un 15 % más',ceruledge:'Recupera el 35 % del daño que hace',rayquaza:'Nunca recibe ataques muy eficaces y hace un 25 % más'};
const isVI=k=>tier(k)>5,psv=k=>isVI(k)?[PSV[k][0]+' +',PSV6[k]]:PSV[k];
/* en VI un no legendario llega como mucho a las stats de un legendario Tier I (y nunca baja de lo que tenía en V) */
const bst=(k,i)=>{const r=H[k][3];return isVI(k)&&r<4?Math.max(BASE[r][i],BASE[4][i]/1.4):BASE[r][i]};
const vi=k=>ex().own[k]===5?' · VI '+(ex().dup[k]||0)+'/'+DUP6[H[k][3]]:'';
/* entrega un Pokémon o un repetido y devuelve la etiqueta de lo ocurrido */
function grant(k){const e=ex(),c=e.own[k]||0;
 if(c<MAXT){e.own[k]=c+1;return c?'Tier '+ROM[c+1]:'¡Nuevo!'}
 if(c===MAXT){const n=(e.dup[k]||0)+1;e.dup[k]=n;if(n<DUP6[H[k][3]])return 'VI '+n+'/'+DUP6[H[k][3]];e.own[k]=MAXT+1;return '¡Tier VI!'}
 pc().ce+=DUP;return '+'+DUP}
const teamHas=(r,k)=>r.team.some(m=>m.k===k&&hpOf(r,m)>0);
const hic=(k,z=1,c='',st='')=>SHINY[k]?`<img class="${c}" alt="" src="${PA}shiny/${H[k][0]}.png" style="width:${46*z}px;height:${34*z}px;object-fit:contain;image-rendering:pixelated;${st}">`:ic(H[k][0],z,c,st);
const START=['charmander','squirtle','bulbasaur'];
const BASE=[0,[46,10],[58,13],[70,15],[84,18]];
/* artefactos: [objeto, nombre, rareza, efecto, valor base] ; cada tier suma un 15 % del efecto */
const AR={
 banda:['muscle-band','Cinta fuerte',1,'atk',.12],piedra:['hard-stone','Piedra dura',1,'def',.1],campana:['shell-bell','Cascabel concha',1,'drain',.1],
 moneda:['amulet-coin','Moneda amuleto',1,'coin',.25],ps:['hp-up','Más PS',1,'hp',.15],
 restos:['leftovers','Restos',2,'regen',.06],casco:['rocky-helmet','Casco dentado',2,'thorns',.25],lupa:['scope-lens','Periscopio',2,'crit',.2],
 garra:['quick-claw','Garra rápida',2,'first',.3],pluma:['swift-wing','Pluma veloz',1,'spe',.2],zidra:['lum-berry','Baya Ziuela',2,'lum',.35],panuelo:['choice-scarf','Pañuelo elegido',3,'spe',.6],eter:['max-ether','Éter máximo',2,'cd',1],
 vida:['life-orb','Vidasfera',3,'orb',.35],focus:['focus-sash','Banda focus',3,'sash',.3],experto:['expert-belt','Cinta experto',3,'super',.4],
 cometa:['comet-shard','Fragmento cometa',4,'all',.22],corona:['relic-crown','Corona antigua',4,'crown',.3],
 /* exclusivos: salen solo tras derrotar a su jefe en la campaña (ver UA) */
 mineral:['eviolite','Mineral evolutivo',2,'resist',.18],llama:['flame-orb','Llamasfera',2,'stbrn',.2],metro:['metronome','Metrónomo',2,'ramp',.06],puaven:['poison-barb','Púa venenosa',2,'stpsn',.25],
 cinta:['choice-band','Cinta elegida',3,'basic',.3],chaleco:['assault-vest','Chaleco asalto',3,'armor',.35],colmillo:['dragon-fang','Colmillo dragón',3,'boss',.25],hechizo:['spell-tag','Hechizo',2,'low',.3],
 prisrojo:['red-orb','Prisma rojo',4,'spdmg',.35],grisesf:['griseous-orb','Griseosfera',4,'kill',.25],revest:['metal-coat','Revestimiento metálico',3,'full',.35],glaciar:['never-melt-ice','Antiderretir',3,'bdef',.3],
 gafas:['wise-glasses','Gafas especiales',3,'neff',.4],sombras:['black-glasses','Gafas de sol',3,'swift',.25],lustre:['lustrous-orb','Lustresfera',4,'duo',.18]};
/* clave -> número de zona (desde 0) cuyo jefe la desbloquea: artefactos en las impares, bendiciones y pactos en las pares */
const UA={},UB={};
['mineral','llama','metro','puaven','cinta','chaleco','colmillo','hechizo','prisrojo','grisesf','revest','glaciar','gafas','sombras','lustre'].forEach((k,i)=>UA[k]=2*i);
['cosecha2','marea_p','abrigo','momia_p','furia2','mente_p','escama','hielo_p','marea2','cielo_p','magma','luna_p','ceniza','tiempo_p','origen'].forEach((k,i)=>UB[k]=2*i+1);
const cleared=i=>!!ex().clr[i],artOk=k=>UA[k]===undefined||cleared(UA[k]),boonOk=k=>UB[k]===undefined||cleared(UB[k]);
const unlockName=i=>{const k=Object.keys(UA).find(k=>UA[k]===i);if(k)return ['Artefacto',AR[k][1],AR[k][0]];const b=Object.keys(UB).find(k=>UB[k]===i);if(!b)return null;const d=BO[b]||DEALS[b];return [BO[b]?'Bendición':'Pacto',d[1],d[0]]};
const arTxt=(k,t)=>{const a=AR[k],v=val(k,t),p=Math.round(v*100);return {atk:'+'+p+' % de daño',def:'-'+p+' % de daño recibido',drain:'Recupera el '+p+' % del daño hecho',coin:'+'+p+' % de monedas en combate',hp:'+'+p+' % de PS máximos',regen:'Cura un '+p+' % de PS cada turno',thorns:'Devuelve el '+p+' % del daño recibido',crit:p+' % de golpe crítico (x1,6)',first:p+' % de atacar primero aunque sea más lento',spe:'+'+p+' % de velocidad',lum:p+' % de curarse de un estado al final del turno',cd:'La especial tarda 1 turno menos y pega un '+Math.round(.1*(t||1)*100)+' % más',orb:'+'+p+' % de daño, pierde 5 % de PS al atacar',sash:'Una vez por expedición aguanta un golpe mortal con el '+p+' % de PS',super:'+'+p+' % si es muy eficaz',all:'+'+p+' % de daño y PS',resist:'-'+p+' % de daño de ataques muy eficaces',stbrn:p+' % de quemar al atacar',stpsn:p+' % de envenenar al atacar',ramp:'+'+p+' % de daño por cada turno de combate (hasta 5)',
 basic:'El ataque básico pega un '+p+' % más',armor:'El rival atraviesa un '+p+' % menos de tu defensa',boss:'+'+p+' % de daño contra jefes',low:'+'+p+' % de daño con menos de la mitad de PS',spdmg:'La especial pega un '+p+' % más',
 kill:'Recupera un '+p+' % de PS al vencer',full:'+'+p+' % de daño con los PS al máximo',bdef:'-'+p+' % de daño del golpe fuerte de los jefes',neff:'+'+p+' % con ataques poco eficaces',swift:'+'+p+' % de daño si atacas primero',duo:'+'+p+' % de daño y -'+p+' % de daño recibido',crown:'Especial '+p+' % más fuerte y con 1 turno menos'}[a[3]]};
const CAP={def:.4,crit:.6,first:.75,spe:1.2,lum:1,drain:.4,regen:.14,thorns:.8,sash:.8,resist:.45,stbrn:.5,stpsn:.6,armor:.8,bdef:.6,kill:.6,duo:.35};
/* cuánto sube el efecto principal cada mejora, según la rareza del artefacto */
const UPG=[0,.04,.05,.05,.14];
const UPMAX=10,upLv=k=>Math.min(UPMAX,+(ex().up[k]||0)),upCost=k=>10+5*upLv(k);
/* al mejorar un artefacto sube su efecto (+5 % por nivel) y un extra relacionado: [clave, valor por nivel, texto] */
const SEC={banda:['crit',.01,'de golpe crítico'],piedra:['hp',.02,'de PS máximos'],campana:['regen',.004,'de PS curados cada turno'],moneda:['fr',.08,'de ganar un fragmento extra al vencer'],
 ps:['regen',.004,'de PS curados cada turno'],restos:['hp',.02,'de PS máximos'],casco:['def',.015,'menos de daño recibido'],lupa:['critx',.04,'más de daño en los críticos'],
 garra:['first',.02,'de daño si atacas primero'],pluma:['first',.02,'de daño si atacas primero'],panuelo:['atk',.015,'de daño'],zidra:['stat',.05,'menos de daño por estados'],
 eter:['sp',.03,'de daño en la especial'],vida:['recoil',.07,'menos de retroceso'],focus:['def',.01,'menos de daño recibido'],experto:['atk',.01,'de daño'],
 cometa:['spe',.03,'de velocidad'],mineral:['hp',.02,'de PS máximos'],llama:['atk',.012,'de daño'],metro:['sp',.03,'de daño en la especial'],puaven:['def',.012,'menos de daño recibido'],
 cinta:['crit',.012,'de golpe crítico'],chaleco:['hp',.025,'de PS máximos'],colmillo:['critx',.04,'más de daño en los críticos'],hechizo:['regen',.005,'de PS curados cada turno'],
 prisrojo:['atk',.02,'de daño'],grisesf:['spe',.03,'de velocidad'],revest:['hp',.025,'de PS máximos'],glaciar:['def',.015,'menos de daño recibido'],gafas:['atk',.012,'de daño'],sombras:['first',.02,'de daño si atacas primero'],lustre:['sheal',.02,'de PS curados al usar la especial'],corona:['sheal',.025,'de PS curados al usar la especial']};
const sx=(m,key)=>{const a=eqOf(m.k);return a&&SEC[a][0]===key?SEC[a][1]*upLv(a):0};
const secTxt=(k,l)=>(/^(menos|más) /.test(SEC[k][2])?'':'+')+String(Math.round(SEC[k][1]*l*1000)/10).replace('.',',')+' % '+SEC[k][2];
const val=(k,t)=>{const e=AR[k][3];if(e==='cd')return 1;const v=AR[k][4]*(1+.15*((t||1)-1))*(1+UPG[AR[k][2]]*upLv(k));return CAP[e]?Math.min(CAP[e],v):v};
const frags=()=>{const e=ex();return Math.max(0,(e.fe||0)-(e.fs||0))};
const gem=()=>`<img class="pccoin" alt="fragmentos" src="${ITM}star-piece.png">`;
const addFr=(r,n)=>{const e=ex();e.fe=(e.fe||0)+n;r.fr=(r.fr||0)+n;return n};
function upgrade(k){const e=ex();if(!e.art[k]||upLv(k)>=UPMAX||frags()<upCost(k))return;e.fs=(e.fs||0)+upCost(k);e.up[k]=upLv(k)+1;save();draw()}
/* a partir de la 21 la dificultad sube más despacio, porque la 20 ya es casi el tope del equipo */
const ZF=1.015;
/* 30 zonas: [nombre, fondo, pisos, jefe, ventajas, rivales]. La dificultad crece exponencialmente por zona y por piso. */
const ZG=1.135,FG=1.08;
const Z=[
 ['Cueva Granito','cave',4,[95,'Onix','rock'],['roca','arena'],[[41,'Zubat','poison'],[50,'Diglett','ground'],[74,'Geodude','rock'],[293,'Whismur','normal']]],
 ['Bosque Umbrío','wood',4,[709,'Trevenant','ghost'],['cosecha','maleficio'],[[10,'Caterpie','bug'],[43,'Oddish','grass'],[163,'Hoothoot','flying'],[167,'Spinarak','bug'],[355,'Duskull','ghost']]],
 ['Volcán Ceniza','lava',4,[467,'Magmortar','fire'],['furia','cuerpo'],[[218,'Slugma','fire'],[322,'Numel','ground'],[228,'Houndour','dark'],[240,'Magby','fire'],[324,'Torkoal','fire']]],
 ['Costa Ahogada','sea',4,[130,'Gyarados','water'],['furia','piel'],[[72,'Tentacool','water'],[278,'Wingull','flying'],[318,'Carvanha','water'],[170,'Chinchou','electric'],[90,'Shellder','water']]],
 ['Central Abandonada','ruin',4,[462,'Magnezone','electric'],['roca','cuerpo'],[[81,'Magnemite','steel'],[100,'Voltorb','electric'],[403,'Shinx','electric'],[88,'Grimer','poison']]],
 ['Pico Helado','snow',5,[473,'Mamoswine','ice'],['piel','arena'],[[220,'Swinub','ice'],[361,'Snorunt','ice'],[459,'Snover','grass'],[582,'Vanillite','ice']]],
 ['Ciénaga Tóxica','wood',5,[452,'Drapion','poison'],['maleficio','cosecha'],[[453,'Croagunk','poison'],[194,'Wooper','ground'],[109,'Koffing','poison'],[336,'Seviper','poison']]],
 ['Ruinas Antiguas','ruin',5,[563,'Cofagrigus','ghost'],['maleficio','piel'],[[562,'Yamask','ghost'],[343,'Baltoy','psychic'],[605,'Elgyem','psychic'],[622,'Golett','ground']]],
 ['Dojo Derruido','cave',5,[68,'Machamp','fighting'],['furia','roca'],[[296,'Makuhita','fighting'],[532,'Timburr','fighting'],[559,'Scraggy','dark'],[619,'Mienfoo','fighting']]],
 ['Cielo Roto','sky',5,[635,'Hydreigon','dark'],['furia','maleficio'],[[396,'Starly','flying'],[627,'Rufflet','flying'],[633,'Deino','dragon'],[587,'Emolga','electric']]],
 ['Mina de Acero','cave',5,[376,'Metagross','steel'],['roca','piel'],[[304,'Aron','steel'],[436,'Bronzor','steel'],[599,'Klink','steel'],[524,'Roggenrola','rock']]],
 ['Jardín Encantado','wood',5,[282,'Gardevoir','psychic'],['cosecha','maleficio'],[[175,'Togepi','fairy'],[280,'Ralts','psychic'],[546,'Cottonee','grass'],[517,'Munna','psychic']]],
 ['Desierto Eterno','lava',6,[445,'Garchomp','dragon'],['arena','furia'],[[328,'Trapinch','ground'],[551,'Sandile','ground'],[449,'Hippopotas','ground'],[331,'Cacnea','grass']]],
 ['Fosa Abisal','sea',6,[350,'Milotic','water'],['cosecha','piel'],[[369,'Relicanth','rock'],[366,'Clamperl','water'],[594,'Alomomola','water'],[602,'Tynamo','electric']]],
 ['Torre Maldita','night',6,[609,'Chandelure','ghost'],['maleficio','cuerpo'],[[607,'Litwick','ghost'],[353,'Shuppet','ghost'],[200,'Misdreavus','ghost'],[198,'Murkrow','dark']]],
 ['Glaciar Primigenio','snow',6,[646,'Kyurem','ice'],['piel','maleficio'],[[613,'Cubchoo','ice'],[615,'Cryogonal','ice'],[225,'Delibird','flying'],[215,'Sneasel','dark']]],
 ['Núcleo Ígneo','lava',6,[383,'Groudon','ground'],['cuerpo','furia'],[[607,'Litwick','fire'],[636,'Larvesta','bug'],[631,'Heatmor','fire'],[554,'Darumaka','fire']]],
 ['Templo del Mar','sea',6,[382,'Kyogre','water'],['piel','cosecha'],[[320,'Wailmer','water'],[370,'Luvdisc','water'],[458,'Mantyke','water'],[592,'Frillish','ghost']]],
 ['Espacio Distorsionado','night',6,[487,'Giratina','ghost'],['maleficio','arena'],[[442,'Spiritomb','dark'],[479,'Rotom','electric'],[577,'Solosis','psychic'],[599,'Klink','steel']]],
 ['Cima de Laqua','sky',6,[384,'Rayquaza','dragon'],['furia','roca'],[[371,'Bagon','dragon'],[610,'Axew','dragon'],[621,'Druddigon','dragon'],[334,'Altaria','dragon']]],
 ['Cantera de Hierro','cave',6,[379,'Registeel','steel'],['roca','arena'],[[305,'Lairon','steel'],[525,'Boldore','rock'],[247,'Pupitar','rock'],[437,'Bronzong','steel']]],
 ['Fragua Viva','lava',6,[485,'Heatran','fire'],['furia','cuerpo'],[[219,'Magcargo','fire'],[608,'Lampent','ghost'],[229,'Houndoom','dark'],[323,'Camerupt','ground']]],
 ['Caverna Escarcha','snow',6,[378,'Regice','ice'],['piel','roca'],[[221,'Piloswine','ice'],[364,'Sealeo','water'],[583,'Vanillish','ice'],[362,'Glalie','ice']]],
 ['Sueño Lunar','night',6,[488,'Cresselia','psychic'],['cosecha','piel'],[[64,'Kadabra','psychic'],[97,'Hypno','psychic'],[578,'Duosion','psychic'],[356,'Dusclops','ghost']]],
 ['Remolino Plateado','sea',6,[249,'Lugia','flying'],['piel','cosecha'],[[279,'Pelipper','water'],[73,'Tentacruel','water'],[171,'Lanturn','electric'],[319,'Sharpedo','dark']]],
 ['Torre Arcoíris','sky',6,[250,'Ho-Oh','fire'],['cosecha','furia'],[[397,'Staravia','flying'],[164,'Noctowl','flying'],[663,'Talonflame','fire'],[628,'Braviary','flying']]],
 ['Isla Luna Nueva','night',6,[491,'Darkrai','dark'],['maleficio','furia'],[[93,'Haunter','ghost'],[354,'Banette','ghost'],[359,'Absol','dark'],[461,'Weavile','ice']]],
 ['Cámara del Tiempo','ruin',6,[483,'Dialga','steel'],['roca','cuerpo'],[[375,'Metang','steel'],[82,'Magneton','electric'],[600,'Klang','steel'],[448,'Lucario','fighting']]],
 ['Falla Espacial','night',6,[484,'Palkia','water'],['maleficio','piel'],[[121,'Starmie','water'],[350,'Milotic','water'],[148,'Dragonair','dragon'],[233,'Porygon2','normal']]],
 ['Sala del Origen','sky',6,[493,'Arceus','normal'],['furia','roca'],[[445,'Garchomp','dragon'],[248,'Tyranitar','rock'],[373,'Salamence','dragon'],[376,'Metagross','steel']]]].map(([n,bg,floors,boss,bb,mob],i)=>({n,bg,floors,boss,bb,mob,mul:i<6?Math.pow(ZG,i):Math.pow(ZG,5)*Math.pow(1.045,Math.min(i,19)-5)*Math.pow(ZF,Math.max(0,i-19)),first:100+40*i}));
/* modo infinito: se abre al superar la zona 5 */
const INF_Z=4,infMul=f=>1.6*Math.pow(1.15,f-1),mulOf=r=>r.inf?infMul(r.f):Z[r.z].mul*Math.pow(FG,r.f-1);
/* habilidad propia de los jefes legendarios, por número de Pokédex: [objeto, nombre, texto] */
const LG={646:['never-melt-ice','Cero absoluto','Su golpe más fuerte congela'],383:['red-orb','Sequía','Tus ataques de agua hacen la mitad y su golpe más fuerte quema'],
 382:['blue-orb','Diluvio','Tus ataques de fuego hacen la mitad y su golpe más fuerte baja tu defensa'],487:['griseous-orb','Mundo distorsión','El orden se invierte: ataca primero el más lento'],
 384:['jade-orb','Corriente delta','Tus ataques no son muy eficaces contra él y su golpe más fuerte sube su velocidad'],
 379:['iron-plate','Cuerpo blindado','Tus ataques no son muy eficaces contra él y su golpe más fuerte sube su velocidad',384],
 485:['flame-plate','Magma vivo','Tus ataques de agua hacen la mitad y su golpe más fuerte quema',383],
 378:['never-melt-ice','Era glacial','Su golpe más fuerte congela',646],
 488:['mind-plate','Fase lunar','El orden se invierte: ataca primero el más lento',487],
 249:['sky-plate','Aerochorro','Tus ataques de fuego hacen la mitad y su golpe más fuerte baja tu defensa',382],
 250:['flame-plate','Fuego sagrado','Tus ataques de agua hacen la mitad y su golpe más fuerte quema',383],
 491:['dread-plate','Mal sueño','El orden se invierte: ataca primero el más lento',487],
 483:['adamant-orb','Distorsión temporal','Tus ataques no son muy eficaces contra él y su golpe más fuerte sube su velocidad',384],
 484:['lustrous-orb','Corte vacío','Tus ataques de fuego hacen la mitad y su golpe más fuerte baja tu defensa',382],
 493:['pixie-plate','Multitipo','Tus ataques no son muy eficaces contra él y su golpe más fuerte sube su velocidad',384]};
const legend=F=>F&&F.boss&&LG[F.d]?LG[F.d][3]||F.d:0;
const lgTag=d=>`<span>${it(LG[d][0])}<b>${LG[d][1]}</b><small>${LG[d][2]}</small></span>`;
/* ventajas de los jefes: [objeto, nombre, texto] */
const BB={roca:['hard-stone','Roca dura','Recibe un 15 % menos de daño'],arena:['smooth-rock','Tormenta de arena','Tu Pokémon pierde un 2 % de PS cada turno'],
 cosecha:['sitrus-berry','Cosecha','Se cura un 3 % cada turno'],maleficio:['spell-tag','Maleficio','Tus especiales tardan un turno más'],
 furia:['charcoal','Furia ígnea','Con menos de la mitad de PS pega un 25 % más'],piel:['metal-coat','Coraza','Recibe un 25 % menos de los ataques básicos'],cuerpo:['flame-orb','Cuerpo llama','Atacarle puede quemarte (25 %)']};
/* bendiciones de fin de piso: [objeto, nombre, texto] */
const BO={atk:['protein','Proteína','+20 % de daño'],hp:['hp-up','Más PS','+20 % de PS máximos'],heal:['max-revive','Descanso','Cura al equipo al completo'],rev:['revive','Revivir','Revive a los debilitados con la mitad de PS'],
 cd:['max-ether','Éter','Las especiales tardan un turno menos'],def:['iron','Hierro','Recibes un 20 % menos de daño'],crit:['razor-claw','Garra afilada','+15 % de golpe crítico'],drain:['big-root','Raíz grande','Recuperas un 10 % del daño que haces'],
 regen:['leftovers','Restos','El que combate cura un 4 % cada turno'],supr:['expert-belt','Puntería','+25 % con ataques muy eficaces'],coin:['amulet-coin','Fortuna','+50 % de monedas en combate'],thorn:['rocky-helmet','Púas','Devuelves un 20 % del daño recibido'],
 shield:['light-clay','Pantalla','El primer golpe de cada combate hace la mitad'],loot:['relic-vase','Reliquia','Encuentras un artefacto ahora mismo'],spd:['quick-claw','Impulso','Las especiales empiezan cargadas y pegan un 15 % más'],spe:['carbos','Carburante','+30 % de velocidad'],
 cosecha2:['sitrus-berry','Huerto','Al ganar un combate, el equipo recupera un 12 % de PS'],abrigo:['snowball','Abrigo','-30 % de daño de ataques muy eficaces'],furia2:['dragon-scale','Furia dragón','+35 % de daño con menos de la mitad de PS'],
 escama:['prism-scale','Escama bella','Tu equipo no sufre nuevos problemas de estado'],marea2:['wave-incense','Marea','La especial pega un 35 % más'],magma:['magma-stone','Magma','25 % de quemar al atacar'],
 ceniza:['sacred-ash','Ceniza sagrada','El próximo debilitado revive con la mitad de PS'],origen:['pixie-plate','Origen','+12 % de daño y PS, y recibes un 12 % menos de daño']};
/* tratos: [objeto, nombre, texto] */
const DEALS={sangre:['razor-fang','Pacto de sangre','Todo el equipo pierde un 25 % de PS, +30 % de daño'],fragil:['relic-statue','Ídolo frágil','-15 % de PS máximos a cambio de un artefacto'],
 peaje:['relic-gold','Peaje','Paga 30 monedas y el equipo se cura al completo'],lento:['iron-ball','Bola férrea','Tu velocidad se reduce a la mitad, recibes un 30 % menos de daño'],prisa:['air-balloon','Pacto del viento','+60 % de velocidad, recibes un 15 % más de daño'],
 apuesta:['coin-case','Apuesta','Mitad de las veces ganas 40 monedas, la otra pierdes un 30 % de PS'],
 marea_p:['sea-incense','Pacto de marea','El ataque básico pega un 40 % más, la especial tarda un turno más'],momia_p:['reaper-cloth','Pacto de momia','-20 % de PS máximos, recuperas un 15 % del daño que haces'],
 mente_p:['twisted-spoon','Pacto mental','+25 % de golpe crítico, recibes un 15 % más de daño'],hielo_p:['icy-rock','Pacto glacial','Los rivales van a la mitad de velocidad, haces un 10 % menos de daño'],
 cielo_p:['jade-orb','Pacto celeste','La especial pega un 50 % más, -20 % de PS máximos'],luna_p:['moon-stone','Pacto lunar','Curas un 8 % cada turno, haces un 20 % menos de daño'],
 tiempo_p:['adamant-orb','Pacto del tiempo','El equipo pierde un 30 % de PS, las especiales tardan un turno menos']};

const g=i=>document.getElementById(i);
const inView=()=>cur==='jue'&&gsel==='ex'&&!!g('gg');
const rnd=n=>Math.random()*n|0,any=a=>a[rnd(a.length)],shuf=a=>a.slice().sort(()=>Math.random()-.5);
const today=()=>new Date().toISOString().slice(0,10);
const pc=()=>{const p=S.pc=S.pc||{};p.ce=+p.ce||0;p.cs=+p.cs||0;p.own=p.own||{};p.done=p.done||[];p.camp=p.camp||{};return p};
const ex=()=>{const p=pc(),e=p.ex=p.ex||{};['own','clr','art','eq','seen','up','dup'].forEach(k=>e[k]=e[k]||{});e.end=e.end||[];START.forEach(k=>e.own[k]=e.own[k]||1);
 e.team=(e.team||[]).filter(k=>e.own[k]&&H[k]);if(!e.team.length)e.team=START.slice();
 if(e.run&&(e.run.v!==3||e.end.includes(e.run.id)))e.run=null;return e};
const coins=()=>{const p=pc();return Math.max(0,p.ce-p.cs)};
const it=(n,cls='ie')=>`<img class="${cls}" alt="" src="${ITM}${n}.png">`;
const coin=()=>`<img class="pccoin" alt="monedas" src="${ITM}amulet-coin.png" onerror="this.onerror=null;this.src='${ITM}relic-gold.png'">`;
const spr=(d,cls='',sh)=>`<img class="pxs ${cls}" alt="" src="${PA}versions/generation-v/black-white/animated/${sh?'shiny/':''}${d}.gif" onerror="this.onerror=null;this.src='${PA}${sh?'shiny/':''}${d}.png'">`;
const tchip=t=>`<span class="pxty" style="background:${TY[t][1]}">${TY[t][0]}</span>`;
const stars=r=>eStars(r+2);
const tier=k=>Math.min(MAXT+1,ex().own[k]||1),lvMul=k=>tier(k)>MAXT?(H[k][3]===4?1.5:1.4):1+.1*(tier(k)-1);
const save=()=>{if(S.pc&&S.pc.ex)S.pc.ex.ts=Date.now();touch()};
/* pasado el tope diario, lo que sobra se convierte en unos pocos fragmentos */
let SPARE=0;
function earn(n,r){const p=pc(),e=ex();if(e.day!==today()){e.day=today();e.dc=0}const k=Math.max(0,Math.min(n,DAYCOINS-(e.dc||0)));e.dc=(e.dc||0)+k;p.ce+=k;SPARE=n>k?addFr(r,Math.min(3,Math.ceil((n-k)/15))):0;return k}
const leftToday=()=>{const e=ex();return DAYCOINS-(e.day===today()?e.dc||0:0)};

/* ---------- artefactos ---------- */
const arPool=r=>Object.keys(AR).filter(k=>AR[k][2]===r&&artOk(k));
const rarRoll=(min=1)=>{const x=Math.random();return Math.max(min,x<.68?1:x<.93?2:x<.99?3:4)};
function giveArt(min){const e=ex(),k=any(arPool(rarRoll(min))),c=e.art[k]||0;
 if(c>=MAXT){pc().ce+=DUP;return AR[k][1]+' (ya al máximo: +'+DUP+' monedas)'}
 e.art[k]=c+1;return AR[k][1]+' '+ROM[c+1]+' · '+RAR[AR[k][2]]}
/* artefacto equipado por un Pokémon de la expedición */
const eqOf=k=>{const e=ex(),a=e.eq[k];return a&&e.art[a]?a:null};
const fx=(m,type)=>{const a=eqOf(m.k);return a&&AR[a][3]===type?val(a,ex().art[a]):0};

/* ---------- pase de batalla ---------- */
const BP={id:'exbp1',name:'Mewtwo Contraataca',to:new Date(2027,1,1).getTime(),step:100,cap:500};
/* m monedas, a artefacto (rareza mínima), p Pokémon */
const BPR=[['m',40],['m',30],['m',40],['m',30],['a',2],['m',50],['m',50],['m',50],['m',50],['p','mimikyu'],['m',60],['m',70],['m',60],['m',70],['a',3],['m',80],['m',100],['m',80],['m',100],['p','entei']];
const bpOn=()=>Date.now()<BP.to;
const bpData=()=>{const e=ex();return e.bp&&e.bp.id===BP.id?e.bp:(e.bp={id:BP.id,pts:0,day:'',dp:0})};
function bpAdd(n){if(!bpOn())return;const b=bpData();if(b.day!==today()){b.day=today();b.dp=0}b.dp+=n;b.pts+=n}
const bpKey=i=>BP.id+'_'+i,bpGot=i=>!!(S.claims||{})[bpKey(i)];
async function bpClaim(i){const[t,v]=BPR[i];if(!bpOn()||bpGot(i)||bpData().pts<(i+1)*BP.step)return;
 await claimOnce(bpKey(i),()=>{if(bpData().pts<(i+1)*BP.step)return false;const e=ex();if(t==='m')pc().ce+=v;else if(t==='a')MSG='Has recibido '+giveArt(v)+'.';else grant(v);e.ts=Date.now()});
 draw()}
function bpCard(){if(!bpOn())return '';const b=bpData(),lvl=Math.min(BPR.length,Math.floor(b.pts/BP.step)),d=Math.ceil((BP.to-Date.now())/864e5);
 return `<div class="card pcbp"><b>Pase · ${BP.name}</b><br><small>Nv. ${lvl}/${BPR.length} · ${d} días · ${b.pts} pts</small><div class="pcbar"><i style="width:${lvl>=BPR.length?100:b.pts%BP.step}%"></i></div>
 <div class="pctr">${BPR.map(([t,v],i)=>{const got=bpGot(i),rd=!got&&i<lvl;return `<button class="${got?'ok':rd?'rd':''}" ${rd?`onclick="PokeExp.bp(${i})"`:'disabled'}><b>Nv. ${i+1}</b><span class="r">${t==='p'?ic(H[v][0],1.1):t==='a'?it(v>2?'comet-shard':'relic-vase','pxit'):coin()}</span><span>${t==='p'?H[v][1]:t==='a'?'Artefacto '+RAR[v]:v+' monedas'}</span><b>${got?'✓':rd?'Reclamar':(i+1)*BP.step+' pts'}</b></button>`}).join('')}</div></div>`}

/* ---------- mazmorra ---------- */
const adj=i=>[i%N?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N].filter(x=>x>=0&&x<N*N);
/* casillas: e combate, c cofre, b bayas, d trato, q aleatoria, > escalera, B jefe */
/* en el modo infinito solo hay jefe cada 5 pisos */
const INF_BOSS=5;
function floor(z,f,inf){
 const open=new Set([rnd(N*N)]),start=[...open][0];let at=start;const last=inf?f%INF_BOSS===0:f===Z[z].floors,size=last?14:inf?20:24;
 while(open.size<size){at=any(adj(at));open.add(at)}
 const dist={[start]:0},q=[start];for(const c of q)adj(c).forEach(n=>{if(open.has(n)&&dist[n]==null){dist[n]=dist[c]+1;q.push(n)}});
 const far=q[q.length-1],t={};t[far]=last?'B':'>';
 const free=q.filter(c=>c!==start&&c!==far),take=(k,n)=>{for(let i=0;i<n&&free.length;i++)t[free.splice(rnd(free.length),1)[0]]=k};
 take('e',last?2:3);take('c',2);take('b',1);take('d',1);take('q',last?2:3);
 return {open:[...open],t,pos:start,seen:[start,...adj(start)]}}
function begin(z){const e=ex(),inf=z<0?1:0;if(inf)z=rnd(Z.length);e.run={v:3,id:'x'+Date.now().toString(36)+rnd(1e4),z,inf,fr:0,f:1,team:e.team.map(k=>({k,dmg:0,cd:0,sash:0})),a:0,bo:{},map:floor(z,1,inf),fight:null,boon:null,deal:null,got:0,log:''};MSG='';save();draw()}
const bo=(r,k)=>r.bo[k]||0;
const maxHp=(r,m)=>Math.max(1,Math.round(bst(m.k,0)*lvMul(m.k)*(1+sx(m,'hp'))*Math.max(.3,1+.2*bo(r,'hp')-.15*bo(r,'fragil')+.12*bo(r,'origen')-.2*bo(r,'momia_p')-.2*bo(r,'cielo_p'))*(1+fx(m,'hp')+fx(m,'all'))));
const hpOf=(r,m)=>Math.max(0,maxHp(r,m)-m.dmg);
const healM=(r,m,x)=>{if(hpOf(r,m)>0)m.dmg=Math.max(0,m.dmg-Math.round(maxHp(r,m)*x))};
const hurtAll=(r,x)=>r.team.forEach(m=>{const h=hpOf(r,m);if(h>0)m.dmg+=Math.min(h-1,Math.round(maxHp(r,m)*x))});
function finish(msg){const e=ex();if(!e.run)return;e.end=e.end.concat(e.run.id).slice(-40);e.run=null;MSG=msg;save();draw()}
let MSG='';
function fight(r,boss){const Zn=Z[r.z],s=boss?Zn.boss:any(Zn.mob),k=mulOf(r),e=ex();
 e.seen[s[0]]=1;
 r.fight={d:s[0],n:s[1],ty:s[2],boss,max:Math.round((boss?120:32)*k),atk:Math.round((boss?10.5:7.5)*k),guard:bo(r,'shield')?1:0,turn:0,foc:0,hid:{},sg:{},sts:null,veil:0,trap:0,types:{},buffs:boss?Zn.bb:[]};r.fight.hp=r.fight.max;
 r.team.forEach(m=>{m.cd=bo(r,'spd')?0:m.cd;delete m.sts});r.log=(boss?'¡Jefe! ':'¡')+s[1]+' salvaje!'}
function treasure(r,min){const t=giveArt(min);r.loot=(r.loot||[]).concat(t);return 'Tesoro: '+t+'.'}
function berries(r){r.team.forEach(x=>healM(r,x,.35));return 'Bayas: el equipo recupera un 35 % de PS.'}
function money(r,a,b){const n=earn(a+rnd(b)*5,r);r.got+=n;return n?'+'+n+' monedas'+(SPARE?' y +'+SPARE+' fragmento'+(SPARE>1?'s':''):'')+'.':'Tope de monedas de hoy: +'+SPARE+' fragmento'+(SPARE>1?'s':'')+'.'}
function offer(r){r.deal=shuf(Object.keys(DEALS).filter(boonOk)).slice(0,2)}
function step(i){const e=ex(),r=e.run;if(!r||r.fight||r.boon||r.deal)return;const m=r.map;
 if(!adj(m.pos).includes(i)||!m.open.includes(i))return;
 m.pos=i;[i,...adj(i)].forEach(x=>{if(!m.seen.includes(x))m.seen.push(x)});
 const t=m.t[i];r.log='';
 if(t==='c'){delete m.t[i];const x=Math.random();r.log=x<.25?'Cofre: '+money(r,10,4):x<.45?'Cofre: +'+addFr(r,2+(r.inf?r.f:r.z>>1))+' fragmentos.':x<.8?treasure(r,1):x<.9?berries(r):(healM(r,r.team[r.a],1),'Cofre: un Revivir cura del todo a '+H[r.team[r.a].k][1]+'.')}
 else if(t==='b'){delete m.t[i];r.log=berries(r)}
 else if(t==='d'){delete m.t[i];offer(r);r.log='Alguien te propone un trato.'}
 else if(t==='q'){delete m.t[i];const x=Math.random();
  if(x<.3)fight(r,false);else if(x<.45)r.log=treasure(r,1);else if(x<.57)r.log=berries(r);else if(x<.67)r.log='Monedas en el suelo: '+money(r,10,3);else if(x<.77){offer(r);r.log='Alguien te propone un trato.'}
  else{const k=rnd(3);if(k===0){hurtAll(r,.15);r.log='¡Trampa de púas! El equipo pierde un 15 % de PS.'}else if(k===1){hurtAll(r,.08);r.team.forEach(y=>y.cd=3);r.log='¡Gas venenoso! Menos PS y especiales agotadas.'}else{const p=pc(),n=Math.min(20,coins(),r.got);p.cs+=n;r.got-=n;hurtAll(r,.1);r.log='¡Suelo falso! Pierdes '+n+' monedas y un 10 % de PS.'}}}
 else if(t==='e'){delete m.t[i];fight(r,false)}
 else if(t==='B')fight(r,true);
 else if(t==='>'){bpAdd(15);if(r.inf){const gn=addFr(r,4+r.f);e.best=Math.max(e.best||0,r.f);r.log='+'+gn+' fragmentos.'}else addFr(r,1+(r.z>>2));const all=Object.keys(BO).filter(b=>boonOk(b)&&(b!=='rev'||r.team.some(x=>!hpOf(r,x))));r.boon=shuf(all).slice(0,3)}
 save();draw()}
function boon(k){const r=ex().run;if(!r||!r.boon||!r.boon.includes(k))return;let extra='';
 if(k==='heal')r.team.forEach(x=>healM(r,x,1));
 else if(k==='rev')r.team.forEach(x=>{if(!hpOf(r,x))x.dmg=Math.round(maxHp(r,x)/2)});
 else if(k==='loot')extra=' '+treasure(r,2);
 else r.bo[k]=bo(r,k)+1;
 r.boon=null;r.f++;r.team.forEach(x=>{x.cd=0;delete x.sg;delete x.sts;healM(r,x,.3)});if(r.inf)r.z=rnd(Z.length);r.map=floor(r.z,r.f,r.inf);r.log='Bajas al piso '+r.f+'.'+extra;save();draw()}
function deal(k){const r=ex().run;if(!r||!r.deal)return;let log='Sigues tu camino.';
 if(k&&r.deal.includes(k)){
  if(k==='sangre'){hurtAll(r,.25);r.bo.sangre=bo(r,'sangre')+1;log='El pacto está sellado: +30 % de daño.'}
  if(k==='fragil'){r.bo.fragil=bo(r,'fragil')+1;log=treasure(r,2)}
  if(k==='peaje'){if(coins()<30)return;pc().cs+=30;r.team.forEach(x=>healM(r,x,1));log='El equipo está como nuevo.'}
  if(k==='lento'){r.bo.lento=bo(r,'lento')+1;log='Te mueves más despacio, pero aguantas más.'}
  if(k==='prisa'){r.bo.prisa=bo(r,'prisa')+1;log='El viento sopla a tu favor.'}
  if(k==='marea_p'){r.bo[k]=bo(r,k)+1;log='La marea empuja tus golpes.'}
  if(k==='momia_p'){r.bo[k]=bo(r,k)+1;log='Las vendas se ciñen a tu equipo.'}
  if(k==='mente_p'){r.bo[k]=bo(r,k)+1;log='Tu mente se afila.'}
  if(k==='hielo_p'){r.bo[k]=bo(r,k)+1;log='El frío frena a los rivales.'}
  if(k==='cielo_p'){r.bo[k]=bo(r,k)+1;log='El cielo responde.'}
  if(k==='luna_p'){r.bo[k]=bo(r,k)+1;log='La luna cuida de tu equipo.'}
  if(k==='tiempo_p'){hurtAll(r,.3);r.bo[k]=bo(r,k)+1;log='El tiempo corre a tu favor.'}
  if(k==='apuesta'){if(Math.random()<.5)log='¡Ganas! '+money(r,40,1);else{hurtAll(r,.3);log='Pierdes la apuesta: -30 % de PS.'}}}
 r.deal=null;r.log=log;save();draw()}

/* ---------- combate ---------- */
const has=(F,b)=>F.buffs.includes(b);
let EV=[],HOLD=false,BUSY=false,LIST=null;
/* niveles de ataque, defensa y velocidad: cada nivel arriba x1,5, x2, x2,5; abajo, lo inverso */
const stg=(o,k)=>(o&&o.sg&&o.sg[k])||0,smul=n=>n>=0?1+.5*n:1/(1-.5*n);
const typeOf=(F,m)=>(F&&F.types&&F.types[m.k])||H[m.k][2];
const badges=o=>{if(!o)return '';let h=o.sts?`<i style="background:${STS[o.sts.t][1]}">${STS[o.sts.t][0]}</i>`:'';
 for(const k of['a','d','s']){const n=stg(o,k);if(n)h+=`<i class="${n>0?'up':'dn'}">${{a:'ATQ',d:'DEF',s:'VEL'}[k]}${n>0?'+':''}${n}</i>`}
 if(o.trap)h+='<i style="background:#5c4a84">Trampa</i>';if(o.veil)h+=`<i style="background:#4a78d8">Aurora ${o.veil}</i>`;return h};
const foeBadges=F=>badges({sts:F.sts,sg:F.sg,trap:F.trap});
const allyBadges=(F,m)=>badges({sts:m.sts,sg:m.sg,veil:F.veil});
/* parte del daño rival que ignora tus defensas, y cuánto más pega según el modo */
const pierce=r=>r.inf?Math.min(.65,.35+.015*(r.f-1)):Math.min(.45,.15+.015*r.z);
const foeDmg=r=>r.inf?1.5:1+Math.min(.35,.03*r.z);
const spdOf=(r,m)=>Math.round(SPD[H[m.k][0]]*(1+.04*(tier(m.k)-1))*(1+fx(m,'spe'))*(1+sx(m,'spe'))*(1+.3*bo(r,'spe'))*(1+.6*bo(r,'prisa'))*Math.pow(.5,bo(r,'lento'))*(m.k==='sneasel'?(isVI(m.k)?1.5:1.3):1)*smul(stg(m,'s')));
const spdF=(r,F)=>Math.round((SPD[F.d]||50)*(1+.02*r.z)*(F.boss?1.1:1)*Math.pow(.5,bo(r,'hielo_p'))*smul(stg(F,'s')));
/* cada cambio se anota en orden para animarlo */
function ev(r,o){const F=r.fight;if(!F)return;const m=r.team[r.a];
 EV.push(Object.assign(o,{foe:F.hp,ally:hpOf(r,m),fb:foeBadges(F),ab:allyBadges(F,m),team:r.team.map(y=>hpOf(r,y))}))}
let LOG=[];
const say=t=>LOG.push(t);
const foeHurt=(r,d,o)=>{const F=r.fight;if(F.hp<=0)return 0;d=Math.max(0,Math.min(F.hp,Math.round(d)));F.hp-=d;ev(r,Object.assign({t:'hp',side:'foe',txt:'-'+d},o));return d};
/* daño que no puede debilitar (retroceso, arena...) si keep es cierto */
const allyHurt=(r,m,d,o,keep)=>{d=Math.max(0,Math.min(hpOf(r,m)-(keep?1:0),Math.round(d)));if(!d)return 0;m.dmg+=d;ev(r,Object.assign({t:'hp',side:'ally',txt:'-'+d},o));return d};
const allyHeal=(r,m,n,lab)=>{n=Math.min(m.dmg,Math.round(n));if(n<=0||hpOf(r,m)<=0)return;m.dmg-=n;ev(r,{t:'hp',side:m===r.team[r.a]?'ally':'team',i:r.team.indexOf(m),txt:'+'+n,good:1,lab})};
const foeHeal=(r,n,lab)=>{const F=r.fight;n=Math.min(F.max-F.hp,Math.round(n));if(n<=0||F.hp<=0)return;F.hp+=n;ev(r,{t:'hp',side:'foe',txt:'+'+n,good:1,lab})};
function stage(r,o,side,k,n,who){o.sg=o.sg||{};const was=o.sg[k]||0,now=Math.max(-3,Math.min(3,was+n));if(now===was)return;o.sg[k]=now;
 const t=(n>0?'Sube ':'Baja ')+STN[k];ev(r,{t:'tag',side,txt:t,col:n>0?'#7dff8a':'#ff9a7a'});say(t+' de '+who+'.')}
function status(r,side,t,echo){const F=r.fight,m=r.team[r.a],o=side==='foe'?F:m;
 if(o.sts||(side==='foe'?F.hp<=0:hpOf(r,m)<=0))return;if(side==='ally'&&bo(r,'escama'))return;if(side==='ally'&&m.k==='hatterene')return;
 o.sts={t,n:0};const who=side==='foe'?F.n:H[m.k][1];ev(r,{t:'tag',side,txt:'¡'+STS[t][2][0].toUpperCase()+STS[t][2].slice(1)+'!',col:'#fff',st:t});say(who+' queda '+STS[t][2]+'.');
 if(side==='ally'&&m.k==='abra'&&!echo){status(r,'foe',t,1);if(isVI('abra')&&F.hp>0)stage(r,F,'foe','d',-1,F.n)}}
/* antes de atacar: dormido o paralizado pueden impedirlo */
function canAct(r,side){const F=r.fight,m=r.team[r.a],o=side==='foe'?F:m,who=side==='foe'?F.n:H[m.k][1],boss=side==='foe'&&F.boss,st=o.sts;
 if(!st)return true;
 if(st.t==='slp'){if(Math.random()<(boss?.5:.33)+.33*st.n){o.sts=null;ev(r,{t:'tag',side,txt:'Despierta',col:'#fff'});say(who+' se despierta.');return true}
  st.n++;ev(r,{t:'tag',side,txt:'Dormido',col:'#cfd3ff'});say(who+' sigue dormido.');return false}
 if(st.t==='par'&&Math.random()<(boss?.33:.5)){ev(r,{t:'tag',side,txt:'Paralizado',col:'#ffe680'});say(who+' está paralizado y falla.');return false}
 return true}
const weak=(o,boss)=>o.sts&&(o.sts.t==='brn'||o.sts.t==='frz')?(boss?.75:.67):1;

function foeTurn(r){const F=r.fight,m=r.team[r.a],h=H[m.k],me=m.k,ty=typeOf(F,m),v=isVI(me);
 if(F.hp<=0||hpOf(r,m)<=0)return;F.turn++;if(!canAct(r,'foe'))return;
 const big=F.boss&&F.turn%3===0;
 /* golpe sin defensas; "def" acumula todo lo que lo reduce */
 const raw=F.atk*foeDmg(r)*(big?1.7:1)*(me==='rayquaza'?Math.min(1,eff(F.ty,ty)):eff(F.ty,ty))*(.9+Math.random()*.2)*Math.pow(1.15,bo(r,'prisa'))*weak(F,F.boss)*smul(stg(F,'a'))*(has(F,'furia')&&F.hp<F.max/2?1.25:1);
 let def=Math.pow(.8,bo(r,'def'))*Math.pow(.7,bo(r,'lento'))*(1-fx(m,'def'))*(1-sx(m,'def'))/smul(stg(m,'d'));
 def*=(1-fx(m,'duo'))*Math.pow(.88,bo(r,'origen'))*Math.pow(1.15,bo(r,'mente_p'));
 if(eff(F.ty,ty)>1)def*=(1-fx(m,'resist'))*Math.pow(.7,bo(r,'abrigo'));if(big)def*=1-fx(m,'bdef');
 if(me==='squirtle'||me==='raikou')def*=v?.7:.85;if(teamHas(r,'suicune'))def*=isVI('suicune')?.8:.9;
 if(me==='dragonite'&&hpOf(r,m)>=maxHp(r,m)*(v?.7:1))def*=.5;
 const p=pierce(r)*(1-fx(m,'armor'));let d=raw*(def<1?p+(1-p)*def:def);
 /* el velo de Suicune se aplica aparte: no se puede atravesar */
 if(F.veil)d*=.5;
 if(me==='mimikyu'&&(+F.hid[me]||0)<(v?2:1)){F.hid[me]=(+F.hid[me]||0)+1;ev(r,{t:'foe',txt:'Disfraz',none:1});say('El Disfraz de Mimikyu anula el golpe.');return}
 if(me==='gastly'&&Math.random()<(v?.3:.15)){ev(r,{t:'foe',txt:'Esquiva',none:1});say(h[1]+' esquiva el ataque.');return}
 if(F.guard){d/=2;F.guard=0}d=Math.max(1,Math.round(d));
 if(me==='geodude'&&!m.end&&d>=hpOf(r,m)){m.end=1;if(v){m.dmg=Math.round(maxHp(r,m)*.65);ev(r,{t:'foe',txt:'Robustez',none:1});say(F.n+' ataca, pero Robustez aguanta el golpe.');return}d=Math.max(0,hpOf(r,m)-1)}
 const sash=fx(m,'sash');if(sash&&!m.sash&&d>=hpOf(r,m)){m.sash=1;m.dmg=Math.round(maxHp(r,m)*(1-sash));ev(r,{t:'foe',txt:'Aguanta',none:1});say(F.n+' ataca, pero la Banda focus aguanta el golpe.');return}
 d=Math.min(d,hpOf(r,m));m.dmg+=d;ev(r,{t:'foe',txt:'-'+d,big});say(F.n+(big?' usa su golpe más fuerte':' ataca')+': -'+d+' PS.');
 const th=fx(m,'thorns')+.2*bo(r,'thorn');if(th)foeHurt(r,d*th,{lab:fx(m,'thorns')?'Casco dentado':'Púas'});
 if(F.hp<=0||hpOf(r,m)<=0)return;
 const lg=big?legend(F):0;
 if(lg===646)status(r,'ally','frz');if(lg===383)status(r,'ally','brn');if(lg===382)stage(r,m,'ally','d',-1,h[1]);if(lg===384)stage(r,F,'foe','s',1,F.n);
 const s=FST[F.ty];if(s&&Math.random()<s[1]*(F.boss?1.25:1))status(r,'ally',s[0]);
 if(me==='pikachu'&&Math.random()<(v?.45:.25))status(r,'foe','par');
 if(me==='gengar'&&Math.random()<(v?.45:.25))stage(r,F,'foe','a',-1,F.n)}

/* tipo al que se transforma Rayquaza: uno que resista al rival */
function tera(r,m){const F=r.fight,l=Object.keys(TY).filter(t=>eff(F.ty,t)<1);if(!l.length)return;const t=l.includes('steel')?'steel':any(l);F.types[m.k]=t;
 ev(r,{t:'tera',side:'ally',txt:'Teratipo '+TY[t][0],col:'#fff',ty:t});say(H[m.k][1]+' cambia al tipo '+TY[t][0]+'.')}

function allyTurn(r,sp){const F=r.fight,e=ex(),m=r.team[r.a],h=H[m.k],me=m.k;
 if(hpOf(r,m)<=0||F.hp<=0)return false;if(!canAct(r,'ally'))return false;
 const mv=sp?MV[me]:null,ty=sp?mv[1]:h[2];let fxs=sp?mv[4].slice():[],pow=sp?mv[2]:1;
 /* Mew copia el efecto extra de un aliado, no su daño */
 if(fxs.some(f=>f[0]==='copy')){const l=r.team.filter(y=>y!==m&&hpOf(r,y)>0);if(l.length){const a=any(l),o=MV[a.k];
   o[4].filter(f=>!['copy','hits','tera','nofairy'].includes(f[0])&&!(f[0]==='self'&&f[2]<0)).forEach(f=>fxs.push(f[0]==='vs'?['vs',f[1],pow*f[2]/o[2]]:f));
   ev(r,{t:'tag',side:'ally',txt:'Copia '+o[0],col:'#ffd0ec'});say('Mew copia '+o[0]+' de '+H[a.k][1]+'.')}}
 const get=n=>fxs.filter(f=>f[0]===n);
 get('vs').forEach(f=>{if(F.sts&&F.sts.t===f[1])pow=Math.max(pow,f[2])});
 const v=isVI(me);
 let x=eff(ty,F.ty);if(me==='greninja')x=Math.max(1,x);if(x>1&&me==='mew')x=v?2.2:1.9;
 if(get('nofairy').length&&F.ty==='fairy')x=0;
 const lg=legend(F);if(lg===384)x=Math.min(1,x);
 const art=eqOf(me),at=art&&AR[art][3],low=hpOf(r,m)/maxHp(r,m),first=F.first;
 let d=bst(me,1)*lvMul(me)*(1+sx(m,'atk'))*(F.first?1+sx(m,'first'):1)*pow*x*(1+.2*bo(r,'atk')+.3*bo(r,'sangre'))*(1+fx(m,'atk')+fx(m,'all')+fx(m,'orb'))*smul(stg(m,'a'))/smul(stg(F,'d'))*weak(m,false);
 if(x>1)d*=1+fx(m,'super')+.25*bo(r,'supr');
 if(sp)d*=1+sx(m,'sp')+.15*bo(r,'spd')+(at==='cd'?.1*e.art[art]:0)+fx(m,'crown')+fx(m,'spdmg')+.35*bo(r,'marea2')+.5*bo(r,'cielo_p');
 else d*=1+fx(m,'basic')+.4*bo(r,'marea_p');
 d*=1+(low>=1?fx(m,'full'):0)+(low<.5?fx(m,'low')+.35*bo(r,'furia2'):0)+(F.boss?fx(m,'boss'):0)+(x<1?fx(m,'neff'):0)+(first?fx(m,'swift'):0)+fx(m,'ramp')*Math.min(5,F.turn)+fx(m,'duo')+.12*bo(r,'origen');
 d*=Math.pow(.9,bo(r,'hielo_p'))*Math.pow(.8,bo(r,'luna_p'));
 if(me==='charmander'&&low<(v?.5:.34))d*=v?1.6:1.4;if(me==='machop'&&low<(v?.67:.5))d*=v?1.5:1.3;if(me==='greninja')d*=v?1.25:1.1;if(me==='rayquaza')d*=v?1.25:1.15;if(me==='chienpao')d*=v?1.4:1.25;if(me==='sneasel'&&first)d*=v?1.35:1.2;if(me==='hatterene'&&v)d*=1.15;
 if(me==='scizor'&&!sp)d*=v?1.4:1.2;if(me==='lucario'){d*=1+(v?.1:.06)*F.foc;if(!sp)F.foc=Math.min(5,F.foc+1)}if(me==='quaxly')d*=1+(v?Math.min(.5,.1*F.turn):Math.min(.3,.06*F.turn));
 if((lg===383&&ty==='water')||(lg===382&&ty==='fire'))d*=.5;
 if(has(F,'roca'))d*=.85;if(has(F,'piel')&&!sp)d*=.75;
 const hits=(get('hits')[0]||[0,1])[1],pc_=fx(m,'crit')+sx(m,'crit')+.15*bo(r,'crit')+.25*bo(r,'mente_p')+({cubone:v?.3:.15,absol:v?.4:.25,sprigatito:v?.3:.12,decidueye:v?.15:0}[me]||0)+get('crit').reduce((v,f)=>v+f[1]*r.team.filter(y=>hpOf(r,y)>0).length,0);
 let total=0;const name=sp?mv[0]:'ataque de tipo '+TY[ty][0];
 for(let i=0;i<hits&&F.hp>0;i++){const crit=x>0&&Math.random()<pc_;let n=d*(.9+Math.random()*.2)*(crit?(me==='decidueye'?(v?2.8:2.2):me==='cubone'&&v?2:1.6)+sx(m,'critx'):1);
  n=x?Math.min(F.hp,Math.max(1,Math.round(n))):0;F.hp-=n;total+=n;ev(r,{t:'atk',txt:x?'-'+n:'No le afecta',crit,x,name,ty});
  say(h[1]+' usa '+name+': '+(x?'-'+n+(crit?' ¡crítico!':'')+(x>1?' ¡muy eficaz!':x<1?' (poco eficaz)':''):'no le afecta.'))}
 const dr=get('drain').reduce((v,f)=>v+f[1],0)+fx(m,'drain')+.1*bo(r,'drain')+.15*bo(r,'momia_p')+(me==='ceruledge'?(v?.35:.2):0);if(dr&&total)allyHeal(r,m,total*dr,'Drenaje');
 if(at==='orb'&&total)allyHurt(r,m,maxHp(r,m)*.05*(1-sx(m,'recoil')),{lab:'Vidasfera'},1);
 if(sp&&sx(m,'sheal'))allyHeal(r,m,maxHp(r,m)*sx(m,'sheal'),'Corona');
 if(has(F,'cuerpo')&&me!=='hatterene'&&Math.random()<.25)status(r,'ally','brn');
 if(me==='entei'&&!sp&&total&&Math.random()<(v?.6:.3))status(r,'foe','brn');
 if(x&&total){if(Math.random()<fx(m,'stbrn')+.25*bo(r,'magma'))status(r,'foe','brn');if(Math.random()<fx(m,'stpsn'))status(r,'foe','psn')}
 if(x){for(const f of fxs){const[k,a,b,c,skip]=f;
  if(k==='st'){if(Math.random()<b)status(r,'foe',a)}
  else if(k==='self'){if(c===undefined||Math.random()<c)stage(r,m,'ally',a,b,h[1])}
  else if(k==='foe'){if(F.hp>0&&F.ty!==skip&&(c===undefined||Math.random()<c))stage(r,F,'foe',a,b,F.n)}
  else if(k==='cure'){if(m.sts&&(a==='all'||m.sts.t===a)){m.sts=null;ev(r,{t:'tag',side:'ally',txt:'Curado',col:'#7dff8a'});say(h[1]+' se cura de su estado.')}}
  else if(k==='team')r.team.forEach(y=>allyHeal(r,y,maxHp(r,y)*a,'Brillo'));
  else if(k==='veil'){F.veil=a+1;ev(r,{t:'tag',side:'ally',txt:'Velo aurora',col:'#a8e0ff'});say('El daño recibido se reduce a la mitad.')}
  else if(k==='trap'){if(F.hp>0){F.trap=a;ev(r,{t:'tag',side:'foe',txt:'¡Atrapado!',col:'#c9b0ff'});say(F.n+' queda atrapado.')}}
  else if(k==='tera')tera(r,m)}}
 return true}

/* final del turno: estados, trampas, restos y ventajas, cada uno con su animación */
function endTurn(r){const F=r.fight;if(!F)return;const m=r.team[r.a];
 if(hpOf(r,m)>0){
  if(m.sts){const t=m.sts.t,sr=1-sx(m,'stat');if(t==='psn'){m.sts.n++;allyHurt(r,m,maxHp(r,m)*.05*m.sts.n*sr,{lab:'Veneno',st:t})}else if(t==='brn'||t==='frz')allyHurt(r,m,maxHp(r,m)*.05*sr,{lab:t==='brn'?'Quemadura':'Hielo',st:t})}
  if(has(F,'arena')&&m.k!=='hatterene')allyHurt(r,m,Math.max(1,maxHp(r,m)*.02),{lab:'Arena'},1);
  if(hpOf(r,m)>0){
   const reg=fx(m,'regen')+sx(m,'regen'),rb=.04*bo(r,'regen')+.08*bo(r,'luna_p');if(reg)allyHeal(r,m,maxHp(r,m)*reg,'Restos');if(rb)allyHeal(r,m,maxHp(r,m)*rb,'Restos');
   if(m.k==='bulbasaur')allyHeal(r,m,maxHp(r,m)*(isVI(m.k)?.09:.05),'Espesura');if(m.k==='clefairy'&&isVI(m.k))allyHeal(r,m,maxHp(r,m)*.05,'Muro mágico');if(m.k!=='clefairy'&&teamHas(r,'clefairy'))allyHeal(r,m,maxHp(r,m)*(isVI('clefairy')?.06:.03),'Muro mágico');
   const lum=fx(m,'lum');if(lum&&m.sts&&Math.random()<lum){m.sts=null;ev(r,{t:'tag',side:'ally',txt:'Baya Ziuela',col:'#7dff8a'});say(H[m.k][1]+' se cura con la baya.')}}}
 if(F.hp>0){
  if(F.sts){const t=F.sts.t;if(t==='psn'){F.sts.n++;foeHurt(r,F.max*(F.boss?.03:.05)*F.sts.n,{lab:'Veneno',st:t})}else if(t==='brn'||t==='frz')foeHurt(r,F.max*.05,{lab:t==='brn'?'Quemadura':'Hielo',st:t})}
  if(F.trap){F.trap--;foeHurt(r,F.max*(F.boss?.04:.08),{lab:'Sombra trampa'})}
  if(has(F,'cosecha'))foeHeal(r,F.max*.03,'Cosecha')}
 if(F.veil)F.veil--}

function act(kind,to){const e=ex(),r=e.run;if(!r||!r.fight)return;const F=r.fight;LOG=[];F.sg=F.sg||{};F.types=F.types||{};F.hid=F.hid||{};
 let m=r.team[r.a];
 if(kind==='swap'){if(to===r.a||!r.team[to]||!hpOf(r,r.team[to]))return;r.a=to;m=r.team[to];ev(r,{t:'swap',k:m.k});say('¡Adelante, '+H[m.k][1]+'!');foeTurn(r)}
 else{const sp=kind==='sp';if(sp&&m.cd)return;
  const art=eqOf(m.k),at=art&&AR[art][3],inv=legend(F)===487?-1:1,a=spdOf(r,m)*inv,b=spdF(r,F)*inv,claw=fx(m,'first');
  F.first=claw&&Math.random()<claw?1:a>b?1:a<b?0:Math.random()<.5?1:0;
  if(claw&&F.first&&a<=b)ev(r,{t:'tag',side:'ally',txt:'Garra rápida',col:'#ffd21f'});
  let used=false;
  if(F.first){used=allyTurn(r,sp);if(F.hp>0)foeTurn(r)}else{foeTurn(r);if(F.hp>0&&hpOf(r,m)>0)used=allyTurn(r,sp)}
  r.team.forEach(y=>{if(y.cd)y.cd--});
  if(sp&&used)m.cd=Math.max(1,3+bo(r,'marea_p')-bo(r,'tiempo_p')-bo(r,'cd')-(at==='cd'||at==='crown'?1:0)+(has(F,'maleficio')&&m.k!=='hatterene'?1:0))}
 if(F.hp>0)endTurn(r);
 let log=LOG.join(' ');
 if(F.hp<=0){ev(r,{t:'win'});return win(r,log)}
 if(!hpOf(r,r.team[r.a])&&bo(r,'ceniza')>(r.ash||0)){const y=r.team[r.a];r.ash=(r.ash||0)+1;y.dmg=Math.round(maxHp(r,y)/2);delete y.sts;log+=' La Ceniza sagrada revive a '+H[y.k][1]+'.'}
 if(!hpOf(r,r.team[r.a])){ev(r,{t:'ko'});const next=r.team.findIndex(y=>hpOf(r,y));
  if(next<0){const c=(r.wins||0)>=2?' Antes de huir rescatas algo. '+treasure(r,1):'';return finish('Tu equipo se ha debilitado en el piso '+r.f+'. Conservas '+r.got+' monedas, '+(r.fr||0)+' fragmentos y los tesoros.'+c+' Equipa artefactos en Equipo y vuelve a intentarlo.')}
  log+=' '+H[r.team[r.a].k][1]+' se debilita. ¡Sale '+H[r.team[next].k][1]+'!';r.a=next}
 r.log=log;save();draw()}
function win(r,log){const e=ex(),F=r.fight,b=F.boss;r.fight=null;r.team.forEach(y=>delete y.sts);r.wins=(r.wins||0)+1;delete r.map.t[r.map.pos];
 /* el que remata puede haber caído por un efecto */
 if(!hpOf(r,r.team[r.a])){const n=r.team.findIndex(y=>hpOf(r,y));if(n>=0)r.a=n}
 const mult=1+Math.max(0,...r.team.map(m=>fx(m,'coin')))+.5*bo(r,'coin');
 const n=earn(Math.round((b?30:4+rnd(3))*mult),r);r.got+=n;const sp=SPARE;bpAdd(10);
 if(bo(r,'cosecha2'))r.team.forEach(y=>healM(r,y,.12*bo(r,'cosecha2')));
 {const y=r.team[r.a],kh=fx(y,'kill');if(kh)healM(r,y,kh)}
 if(teamHas(r,'roserade'))r.team.forEach(y=>healM(r,y,isVI('roserade')?.2:.1));
 if(r.team[r.a].k==='fuecoco')healM(r,r.team[r.a],isVI('fuecoco')?.45:.25);
 if(!b)addFr(r,1+(r.inf?r.f>>2:r.z>>2));
 const fp=Math.max(0,...r.team.map(y=>sx(y,'fr')));if(fp&&Math.random()<fp)addFr(r,1);
 if(b){const Zn=Z[r.z];
  if(r.inf){bpAdd(60);const g=addFr(r,12+2*r.f);e.best=Math.max(e.best||0,r.f);const t=' '+treasure(r,2);
   const all=Object.keys(BO).filter(k=>boonOk(k)&&(k!=='rev'||r.team.some(x=>!hpOf(r,x))));r.boon=shuf(all).slice(0,3);r.log=log+' · ¡Piso '+r.f+' superado! +'+g+' fragmentos.'+t;save();draw();return}
  let first=0,ff='';const t=treasure(r,2);bpAdd(100);addFr(r,6+2*r.z);let un='';if(!e.clr[r.z]){e.clr[r.z]=1;const u=unlockName(r.z);if(u)un=' ¡Desbloqueado: '+u[0]+' '+u[1]+'!';first=Zn.first;pc().ce+=first;r.got+=first;addFr(r,15+3*r.z)}
  return finish('¡Has superado '+Zn.n+'! Monedas: '+r.got+(first?' (incluye '+first+' por la primera vez)':'')+'. Fragmentos: '+r.fr+'. '+t+un)}
 let drop='';const x=Math.random();if(x<.18)drop=' '+treasure(r,1);else if(x<.34){r.team.forEach(y=>healM(r,y,.2));drop=' Soltó unas bayas: +20 % de PS.'}
 r.log=log+' · '+F.n+' se debilita'+(n?' (+'+n+' monedas)':'')+(sp?' (+'+sp+' fragmento'+(sp>1?'s':'')+' extra)':'')+'.'+drop;save();draw()}

/* ---------- pantallas ---------- */
let TAB=1,VIEW='home',PULL=null,BIRD=0;
const tabs=()=>bagTabs(['Tienda','Inicio','Gacha'],TAB,'PokeExp.tab');
const money_=()=>`<div class="pctop">${TAB===0?`<span class="pcmoney" style="margin-right:8px">${dinero()}P</span>`:''}<span class="pcmoney" style="margin-right:8px">${gem()}${frags()}</span><span class="pcmoney">${coin()}${coins()}</span></div>`;
const back=()=>'<div class="pcrow"><button class="b" onclick="PokeExp.view(\'home\')">Volver</button></div>';
const note=()=>`<div style="min-height:20px;text-align:center"><small>${MSG}</small></div>`;
/* inicio */
function home(){const e=ex(),lead=e.team[0];
 return `<div class="pchero" role="img" aria-label="Tu líder: ${H[lead][1]}">${hic(lead,6)}</div>
 <div class="pxsix">${e.team.map(k=>`<span>${hic(k,1.2)}<small>${H[k][1]} ${ROM[tier(k)]}</small>${eqOf(k)?it(AR[eqOf(k)][0]):''}</span>`).join('')}</div>
 ${note()}<div class="pchm"><button class="b pcplay" onclick="PokeExp.view('play')">${e.run?'Continuar':'Jugar'}</button><button class="b" onclick="PokeExp.view('team')">Equipo</button></div>
 ${nyOn()?`<div class="pcrow"><button class="b red" onclick="PokeExp.tab(0)">${it('shiny-stone')} Pack de Año Nuevo</button></div>`:''}${COOP?`<div class="pcrow"><button class="b pcplay" onclick="PokeExp.view('pvp')">En línea${pvPending()?`<i>${pvPending()}</i>`:''}</button></div>`:''}<div class="pcrow"><button class="b" onclick="PokeExp.view('arts')">Artefactos</button><button class="b" onclick="PokeExp.view('dex')">Pokédex</button></div>${bpCard()}`}
const xk=v=>'x'+(v<10?v.toFixed(1).replace('.',','):Math.round(v));
function zones(){const e=ex(),next=Z.findIndex((z,i)=>!e.clr[i]),done=Z.filter((z,i)=>e.clr[i]).length;
 const full=(z,i)=>{const seen=e.seen[z.boss[0]];return `<div class="card pxzone pxbg-${z.bg}"><div class="pxzin"><b>${i+1}. ${z.n}</b><div class="pxrow">${seen?spr(z.boss[0],'mini'):'<span class="pxunk">?</span>'}<small>${z.floors} pisos · Jefe: ${seen?z.boss[1]+' '+tchip(z.boss[2]):'desconocido'}<br>Rivales ${xk(z.mul)} a ${xk(z.mul*Math.pow(FG,z.floors-1))}<br>Primera vez: ${z.first} ${coin()} y ${15+3*i} ${gem()}</small></div>
 <div class="pxbuffs">${(u=>u?`<span>${it(u[2])}<b>Desbloquea: ${u[1]}</b><small>${u[0]}</small></span>`:'')(unlockName(i))}${seen&&LG[z.boss[0]]?lgTag(z.boss[0]):''}${z.bb.map(b=>`<span>${it(BB[b][0])}<b>${BB[b][1]}</b><small>${BB[b][2]}</small></span>`).join('')}</div>
 <button class="b" onclick="PokeExp.begin(${i})">Explorar</button></div></div>`};
 const inf=e.clr[INF_Z]?`<div class="card pxzone pxbg-night"><div class="pxzin"><b>Modo infinito</b><br><small>Pisos sin fin, con un jefe al azar cada 5 pisos. Cada piso multiplica a los rivales, que pegan un 50 % más y atraviesan cada vez más tus defensas.<br>Tu récord: piso ${e.best||0}.</small><br><button class="b" onclick="PokeExp.begin(-1)">Entrar</button></div></div>`
  :`<div class="card"><b>Modo infinito</b><br><small>Supera la zona ${INF_Z+1} para abrirlo.</small></div>`;
 return `${note()}${inf}<div class="card"><b>Zonas: ${done} de ${Z.length}</b></div>${next>=0?full(Z[next],next):''}
 ${Z.map((z,i)=>e.clr[i]?`<div class="lgr" style="cursor:default"><span class="lgx"><b>${i+1}. ${z.n}</b><small>✓ superada · ${xk(z.mul)}${(u=>u?' · '+u[0]+': '+u[1]:'')(unlockName(i))}</small></span><button class="b" onclick="PokeExp.begin(${i})">Repetir</button></div>`:'').reverse().join('')}
 ${next>=0&&next<Z.length-1?`<div class="card"><small>Quedan ${Z.length-next-1} zonas más por descubrir.</small></div>`:''}
 <div style="text-align:center"><small>Monedas de exploración que puedes ganar hoy: ${leftToday()} de ${DAYCOINS}. Pasado el tope, recibes fragmentos.</small></div>${back()}`}
const bar=(v,max)=>`<div class="pxbar"><i style="width:${Math.round(v/max*100)}%;background:${v/max>.5?'#3fb65a':v/max>.2?'#d8a520':'#d9433b'}"></i></div>`;
const chipM=(r,m,i,swap)=>`<button class="pxm ${i===r.a?'on':''} ${hpOf(r,m)?'':'ko'}" ${swap&&i!==r.a&&hpOf(r,m)?`onclick="PokeExp.act('swap',${i})"`:''}>${hic(m.k)}<span>${H[m.k][1]}</span>${bar(hpOf(r,m),maxHp(r,m))}<small>${hpOf(r,m)}/${maxHp(r,m)}</small>${eqOf(m.k)?it(AR[eqOf(m.k)][0]):''}</button>`;
const TILE={e:['poke-ball','Combate'],c:['nugget','Cofre'],b:['sitrus-berry','Bayas'],d:['odd-keystone','Trato'],q:['dubious-disc','Sorpresa'],'>':['escape-rope','Escalera'],B:['master-ball','Jefe']};
function mapHtml(r){const m=r.map,z=Z[r.z];let h='';
 for(let i=0;i<N*N;i++){const seen=m.seen.includes(i),open=m.open.includes(i),me=m.pos===i,near=adj(m.pos).includes(i)&&open,t=m.t[i];
  let c='';if(me)c=hic(r.team[r.a].k);else if(seen&&open&&t)c=it(TILE[t][0],'pxit');
  h+=`<button class="pxc ${!seen?'fog':open?'fl':'wall'} ${near?'near':''}" ${near?`onclick="PokeExp.step(${i})"`:''}>${c}</button>`}
 return `<div class="pxmap pxbg-${z.bg}">${h}</div>`}
const active=r=>{const keys=Object.keys(r.bo).filter(k=>r.bo[k]);if(!keys.length)return '';return `<div class="pxact-list">${keys.map(k=>{const d=BO[k]||DEALS[k];return `<span title="${d[2]}">${it(d[0])}${d[1]}${r.bo[k]>1?' x'+r.bo[k]:''}</span>`}).join('')}</div>`};
function runView(r){const z=Z[r.z],hd=`<div class="card"><b>${r.inf?'Modo infinito':z.n}</b> <small>Piso ${r.f}${r.inf?' · '+z.n+' · jefe en el piso '+Math.ceil(r.f/INF_BOSS)*INF_BOSS:' de '+z.floors} · rivales ${xk(mulOf(r))} · atraviesan ${Math.round(pierce(r)*100)} % de defensa · ${r.got} ${coin()} · ${r.fr||0} ${gem()}</small>${active(r)}</div>`,log=`<div class="pxlog">${r.log||'&nbsp;'}</div>`,team=swap=>`<div class="pxteam">${r.team.map((m,i)=>chipM(r,m,i,swap)).join('')}</div>`;
 if(r.boon)return `${hd}<div class="card"><b>${r.inf?'Piso superado':'Has encontrado la escalera'}</b><br><small>${r.inf?r.log+'<br>':''}Elige una bendición antes de seguir.</small>${r.boon.map(k=>`<button class="pxopt" onclick="PokeExp.boon('${k}')">${it(BO[k][0],'pxit')}<span><b>${BO[k][1]}</b><small>${BO[k][2]}</small></span></button>`).join('')}</div>${team()}<div class="pcrow"><button class="b" onclick="PokeExp.quit()">Retirarse</button></div>`;
 if(r.deal)return `${hd}<div class="card"><b>Un trato</b><br><small>Acepta uno o sigue adelante.</small>${r.deal.map(k=>`<button class="pxopt" ${k==='peaje'&&coins()<30?'disabled style="opacity:.5"':''} onclick="PokeExp.deal('${k}')">${it(DEALS[k][0],'pxit')}<span><b>${DEALS[k][1]}</b><small>${DEALS[k][2]}</small></span></button>`).join('')}<div class="pcrow"><button class="b" onclick="PokeExp.deal('')">No, gracias</button></div></div>${log}${team()}`;
 if(r.fight){const F=r.fight,m=r.team[r.a],h=H[m.k],col=TY[h[2]][1],mv=MV[m.k],ty=typeOf(F,m),va=spdOf(r,m),vf=spdF(r,F);
  return `${hd}<div class="pxfight pxbg-${z.bg}"><div class="pxfoe"><div class="pxhp"><b>${F.n}</b> ${tchip(F.ty)}${bar(F.hp,F.max)}<small>${F.hp}/${F.max} · Vel. ${vf}</small><span class="pxsts">${foeBadges(F)}</span></div><span class="pxstand">${spr(F.d,F.boss?'boss':'')}</span></div><div class="pxally"><span class="pxstand">${spr(h[0],'mine',SHINY[m.k])}</span><div class="pxhp"><b>${h[1]} ${ROM[tier(m.k)]}</b> ${tchip(ty)}${bar(hpOf(r,m),maxHp(r,m))}<small>${hpOf(r,m)}/${maxHp(r,m)} · Vel. ${va}</small><span class="pxsts">${allyBadges(F,m)}</span></div></div></div>
  <div style="text-align:center"><small>${va===vf?'Misma velocidad: el orden es al azar.':legend(F)===487?(va<vf?'Orden invertido: eres más lento y atacas primero.':'Orden invertido: el rival ataca primero.'):va>vf?'Eres más rápido: atacas primero.':'El rival es más rápido: ataca primero.'}</small></div>
  ${F.buffs.length?`<div class="pxbuffs">${legend(F)?lgTag(F.d):''}${F.buffs.map(b=>`<span>${it(BB[b][0])}<b>${BB[b][1]}</b><small>${BB[b][2]}</small></span>`).join('')}</div>`:''}${log}
  <div class="pxpsv"><b>${psv(m.k)[0]}:</b> ${psv(m.k)[1]}</div>
  <div class="pxact"><button class="pxatk" style="background:${col}" onclick="PokeExp.act('at')"><b>Atacar</b><small>Tipo ${TY[h[2]][0]}</small></button><button class="pxatk sp" style="background:${TY[mv[1]][1]}" ${m.cd?'disabled':''} onclick="PokeExp.act('sp')"><b>${mv[0]}</b><small>${m.cd?'Lista en '+m.cd+' turno'+(m.cd>1?'s':''):mv[3]}</small></button></div>
  <div style="text-align:center"><small>Toca a un compañero para cambiar (gasta el turno).</small></div>${team(1)}`}
 return `${hd}${mapHtml(r)}${log}${team()}<div class="pxleg">${Object.values(TILE).map(([a,b])=>`<span>${it(a)}${b}</span>`).join('')}</div><div class="pcrow"><button class="b" onclick="PokeExp.view('home')">Volver</button><button class="b" onclick="PokeExp.quit()">Abandonar</button></div>`}
/* equipo, artefactos y Pokédex */
function teamView(){const e=ex(),ids=Object.keys(H).filter(k=>e.own[k]||avail(k)).sort((a,b)=>(e.own[b]?1:0)-(e.own[a]?1:0)||H[b][3]-H[a][3]),arts=Object.keys(e.art).filter(k=>AR[k]);
 return `<div class="card"><b>Tu equipo (${e.team.length}/3)</b><br><small>El primero sale a combatir.${e.run?' Los cambios de equipo se aplican en la próxima expedición.':''}</small>
 ${e.team.map(k=>`<div class="pxeq">${hic(k)}<b>${H[k][1]}</b><select onchange="PokeExp.equip('${k}',this.value)"><option value="">Sin artefacto</option>${arts.map(a=>`<option value="${a}" ${eqOf(k)===a?'selected':''}>${AR[a][1]} ${ROM[e.art[a]]}</option>`).join('')}</select>${eqOf(k)?`<small>${it(AR[eqOf(k)][0])} ${arTxt(eqOf(k),e.art[eqOf(k)])}${upLv(eqOf(k))?' · '+secTxt(eqOf(k),upLv(eqOf(k))):''}</small>`:''}</div>`).join('')}</div>
 ${ids.map(k=>{const h=H[k],own=e.own[k],i=e.team.indexOf(k),mul=own?lvMul(k):1;return `<div class="lgr" style="cursor:default;${own?'':'opacity:.45'}"><span class="lgi">${hic(k)}</span><span class="lgx"><b style="color:${RCOL[h[3]]}">${h[1]} ${own?'Tier '+ROM[tier(k)]+vi(k):''}</b><small>${stars(h[3])} ${tchip(h[2])}<br>PS ${Math.round(bst(k,0)*mul)} · Ataque ${Math.round(bst(k,1)*mul)} · Velocidad ${Math.round(SPD[h[0]]*(own?1+.04*(tier(k)-1):1))}<br>${MV[k][0]} ${tchip(MV[k][1])}: ${MV[k][3]}<br><i>${psv(k)[0]}:</i> ${psv(k)[1]}${own===MAXT?`<br><i>En Tier VI:</i> ${PSV6[k]}`:''}${auraLine(k)}</small></span>${own?`<button class="b" onclick="PokeExp.pick('${k}')">${i>=0?'Quitar':'Elegir'}</button>`:''}</div>`}).join('')}${back()}`}
function artsView(){const e=ex();
 return `<div class="card"><b>Artefactos</b> <small>${gem()}${frags()}</small><br><small>Se equipan en Equipo, uno por Pokémon. Los repetidos suben de tier. Con fragmentos estelares puedes mejorarlos hasta +10: cada nivel refuerza su efecto y un extra relacionado. Cuanto más raro es el artefacto, más sube cada mejora.</small></div>
 ${Object.keys(AR).sort((a,b)=>(e.art[b]?1:0)-(e.art[a]?1:0)||AR[b][2]-AR[a][2]).map(k=>{const a=AR[k],t=e.art[k],l=upLv(k);if(!artOk(k))return `<div class="lgr" style="cursor:default;opacity:.45"><span class="lgi">${it(a[0],'pxit')}</span><span class="lgx"><b style="color:${RCOL[a[2]]}">${a[1]}</b><small>${stars(a[2])}<br>${arTxt(k,1)}<br><i>Derrota a ${Z[UA[k]].boss[1]} (zona ${UA[k]+1}) en la campaña.</i></small></span></div>`;return `<div class="lgr" style="cursor:default;${t?'':'opacity:.45'}"><span class="lgi">${it(a[0],'pxit')}</span><span class="lgx"><b style="color:${RCOL[a[2]]}">${a[1]} ${t?'Tier '+ROM[t]:''}${l?' +'+l:''}</b><small>${stars(a[2])}<br>${arTxt(k,t||1)}${l?' · '+secTxt(k,l):''}<br><i>${l<UPMAX?'Cada mejora: '+(a[3]==='cd'?'':'el efecto crece un '+Math.round(UPG[a[2]]*100)+' % y ')+secTxt(k,1):'Mejora al máximo'}</i></small></span>${t?l<UPMAX?`<button class="b" ${frags()<upCost(k)?'disabled style="opacity:.5"':''} onclick="PokeExp.up('${k}')">Mejorar<br><small>${upCost(k)} ${gem()}</small></button>`:'<b>Máx.</b>':''}</div>`}).join('')}${back()}`}
function dexView(){const e=ex(),all=Z.flatMap(z=>z.mob.map(m=>[...m,z.n,0]).concat([[...z.boss,z.n,1]]));
 return `<div class="card"><b>Pokédex de expedición</b><br><small>${all.filter(m=>e.seen[m[0]]).length} de ${all.length} descubiertos. Cada Pokémon aparece al enfrentarte a él.</small></div>
 <div class="pcgr">${all.map(m=>e.seen[m[0]]?`<span class="pctl">${spr(m[0],'mini')}<b>${m[1]}</b>${tchip(m[2])}<small>${m[3]}${m[4]?' · Jefe':''}</small></span>`:`<span class="pctl no"><span class="pxunk">?</span><b>???</b><small>${m[3]}${m[4]?' · Jefe':''}</small></span>`).join('')}</div>${back()}`}
function pick(k){const e=ex();if(!e.own[k])return;const i=e.team.indexOf(k);if(i>=0){if(e.team.length>1)e.team.splice(i,1)}else{if(e.team.length>=3)e.team.pop();e.team.push(k)}save();draw()}
function equip(k,a){const e=ex();Object.keys(e.eq).forEach(x=>{if(e.eq[x]===a)delete e.eq[x]});if(a&&e.art[a])e.eq[k]=a;else delete e.eq[k];save();draw()}
/* tienda */
const PACKS=[['Puñado de monedas','',1000,35],['Saco de monedas','¡Más popular!',2500,100],['Cofre de monedas','¡Oferta única!',6000,260],['Cámara acorazada','Mejor valor*',15000,700]];
const ROTPRICE=400,ARPRICE=300;
function rotation(){const l=Object.keys(H).filter(k=>H[k][3]===2&&!NEWK.includes(k));let h=Math.floor(Date.now()/864e5/7)*2654435761%4294967296;const out=[];while(out.length<3){h=(h*1664525+1013904223)%4294967296;out.push(l.splice(Math.floor(h/4294967296*l.length),1)[0])}return out}
/* pack de Año Nuevo: 7 días desde el 31 de diciembre, uno por jugador */
const NYFROM=new Date(2026,11,31).getTime(),NYTO=new Date(2027,0,7).getTime(),NYPRICE=1000,NYCOINS=2000,NYFR=100;
const nyOn=()=>{const n=Date.now();return n>=NYFROM&&n<NYTO&&!(S.claims||{}).ny27ex};
function nyCard(din){if(!nyOn())return '';const d=Math.ceil((NYTO-Date.now())/864e5);
 return `<div class="card pcxm"><h3>${it('shiny-stone')} Pack de Año Nuevo</h3><div class="sp">${hic('chienpao',3.4)}</div><b>Chien-Pao</b> ${stars(4)}<br><small>${PSV.chienpao[0]}: ${PSV.chienpao[1]}.</small><div style="margin:4px 0;font-weight:bold">+ ${NYCOINS} ${coin()} · + ${NYFR} ${gem()}</div><div class="pcrow"><button class="b" ${din<NYPRICE?'disabled style="opacity:.5"':''} onclick="PokeExp.ny()">Comprar por ${NYPRICE}P</button></div><small>Uno por jugador · ${d>1?'quedan '+d+' días':'último día'}</small></div>`}
async function buyNy(){if(!nyOn()||dinero()<NYPRICE||!confirm('¿Comprar el Pack de Año Nuevo por '+NYPRICE+'P?'))return;
 const ok=await claimOnce('ny27ex',()=>{if(!nyOn()||dinero()<NYPRICE)return false;addEarn(-NYPRICE);const e=ex();pc().ce+=NYCOINS;e.fe=(e.fe||0)+NYFR;e.own.chienpao=e.own.chienpao||1;e.ts=Date.now()});
 if(ok){MSG='¡Chien-Pao se une a tu colección! +'+NYCOINS+' monedas y +'+NYFR+' fragmentos.';window.gachaPop([{r:4,col:RCOL[4],img:hic('chienpao',2.4),name:'Chien-Pao',stars:stars(4),desc:'Además: +'+NYCOINS+' monedas y +'+NYFR+' fragmentos.',tag:'¡Nuevo!'}])}
 draw()}
function shop(){const e=ex(),din=dinero();
 return `${note()}${nyCard(din)}<div class="card"><b>Pokémon de la semana</b></div>${rotation().map(k=>`<div class="lgr" style="cursor:default"><span class="lgi">${hic(k)}</span><span class="lgx"><b>${H[k][1]} ${e.own[k]?'Tier '+ROM[tier(k)]:''}</b><small>${stars(H[k][3])} ${MV[k][0]}: ${MV[k][3]}</small></span><button class="b" ${e.own[k]||coins()<ROTPRICE?'disabled style="opacity:.5"':''} onclick="PokeExp.buy('${k}')">${e.own[k]?'Tuyo':ROTPRICE+' '+coin()}</button></div>`).join('')}
 <div class="card"><b>Reliquias</b></div><div class="lgr" style="cursor:default"><span class="lgi">${it('relic-vase','pxit')}</span><span class="lgx"><b>Cofre de reliquia</b><small>Un artefacto al azar (Rara o mejor)</small></span><button class="b" ${coins()<ARPRICE?'disabled style="opacity:.5"':''} onclick="PokeExp.relic()">${ARPRICE} ${coin()}</button></div>${listBtn('rel')}${LIST==='rel'?artPrizes():''}
 <div class="card"><b>Comprar monedas</b></div>${PACKS.map(([n,tag,pr,q],i)=>`<div class="lgr" style="cursor:default"><span class="lgi">${coin()}</span><span class="lgx"><b>${q} monedas</b><small>${n}${tag?' · <b style="color:#d9433b">'+tag+'</b>':''}</small></span><button class="b" ${din<pr?'disabled style="opacity:.5"':''} onclick="PokeExp.pack(${i})">${pr}P</button></div>`).join('')}
 <div style="text-align:center"><small>*Según nosotros. No se admiten devoluciones.</small></div>`}
function buy(k){const e=ex();if(!rotation().includes(k)||e.own[k]||coins()<ROTPRICE||!confirm('¿Comprar '+H[k][1]+' por '+ROTPRICE+' monedas?'))return;pc().cs+=ROTPRICE;e.own[k]=1;MSG=H[k][1]+' ya está en tu colección.';save();draw()}
function relic(){if(coins()<ARPRICE||!confirm('¿Abrir un cofre de reliquia por '+ARPRICE+' monedas?'))return;openRelic()}
function relic0(){const e=ex(),was=Object.assign({},e.art),txt=giveArt(1);save();draw();
 const k=Object.keys(e.art).find(k=>e.art[k]!==was[k]);
 window.gachaPop([k?{r:AR[k][2],col:RCOL[AR[k][2]],img:it(AR[k][0],'pxit'),name:AR[k][1],stars:stars(AR[k][2]),desc:arTxt(k,e.art[k]),tag:was[k]?'Tier '+ROM[e.art[k]]:'¡Nuevo!'}
  :{r:1,col:RCOL[1],img:coin(),name:'Cofre de reliquia',stars:'',desc:txt,tag:'Repetido',tagCol:'#6b6b73'}],
  {label:`Abrir otro · ${ARPRICE} ${coin()}`,ok:coins()>=ARPRICE,fn:openRelic})}
function openRelic(){if(coins()<ARPRICE)return;pc().cs+=ARPRICE;relic0()}
function pack(i){const[,,pr,q]=PACKS[i];if(dinero()<pr||!confirm('¿Cambiar '+pr+'P por '+q+' monedas?'))return;addEarn(-pr);pc().ce+=q;MSG='Has recibido '+q+' monedas.';save();hmny();draw()}
/* gacha */
const BANNERS=[
 {name:'Mewtwo<br>Contraataca',ev:1,to:HZ,feat:'mew',art:['mimikyu','gengar','abra'],1:['pikachu','abra','gastly','clefairy','sneasel'],2:['gengar','lucario','absol'],3:['mimikyu'],4:['mew']},
 {name:'Horizontes:<br>Laqua',ev:1,from:HZ,hz:1,feat:'rayquaza',art:['ceruledge','hatterene','sprigatito'],1:['sprigatito','fuecoco','quaxly','pikachu','cubone','abra'],2:['hatterene','lucario','dragonite'],3:['ceruledge'],4:['rayquaza']},
 {name:'Expedición<br>Bestial',feats:['raikou','entei','suicune'],art:['greninja','decidueye','dragonite'],1:['charmander','squirtle','bulbasaur','pikachu','geodude','machop','abra','gastly','cubone','clefairy','sneasel'],2:['lucario','gengar','dragonite','scizor','absol','roserade'],3:['greninja','decidueye'],4:['raikou','entei','suicune']}];
const live=()=>BANNERS.filter(b=>!b.ev||((!b.from||Date.now()>=b.from)&&(!b.to||Date.now()<b.to)));
/* mismas probabilidades que el gacha del PokeChess */
function roll(b){const x=Math.random();return any(b[x<.72?1:x<.97?2:x<.99?3:4])}
function pull(i,n){const p=pc(),e=ex(),b=live()[i],cost=PRICE*n;if(!b||coins()<cost)return;p.cs+=cost;
 const got=Array.from({length:n},()=>roll(b));if(n===10&&got.every(k=>H[k][3]<2))got[rnd(10)]=any(b[2]);
 PULL=got.map(k=>[k,grant(k)]);save();draw();
 window.gachaPop(PULL.map(([k,tg])=>({r:H[k][3],col:RCOL[H[k][3]],img:hic(k,n===1?2.4:1.2),name:H[k][1],stars:stars(H[k][3]),desc:n===1?psv(k)[0]+': '+psv(k)[1]:'',tag:tg[0]==='+'?tg+' '+coin():tg,tagCol:tg[0]==='+'?'#6b6b73':''})),
  {label:`Tirar ×${n} · ${PRICE*n} ${coin()}`,ok:coins()>=PRICE*n,fn:()=>pull(i,n)})}
const RATE=[0,72,25,2,1],pct=v=>String(Math.round(v*100)/100).replace('.',',')+' %';
const listBtn=id=>`<div class="pcrow"><button class="b" onclick="PokeExp.list('${id}')">Premios ${LIST===id?'▴':'▾'}</button></div>`;
const prizes=b=>{const e=ex();return `<div class="card">${[4,3,2,1].map(n=>b[n].map(k=>`<div class="lgr" style="cursor:default"><span class="lgi">${hic(k)}</span><span class="lgx"><b style="color:${RCOL[n]}">${H[k][1]}</b><small>${stars(n)} ${RAR[n]}${e.own[k]?' · ✓ Tier '+ROM[tier(k)]+vi(k):''}<br>${psv(k)[0]}: ${psv(k)[1]}</small></span><b>${pct(RATE[n]/b[n].length)}</b></div>`).join('')).join('')}</div>`};
const artPrizes=()=>{const e=ex(),R2=[0,68,25,6,1];return `<div class="card">${[4,3,2,1].map(n=>arPool(n).map(k=>`<div class="lgr" style="cursor:default"><span class="lgi">${it(AR[k][0],'pxit')}</span><span class="lgx"><b style="color:${RCOL[n]}">${AR[k][1]}</b><small>${stars(n)} ${arTxt(k,e.art[k]||1)}${e.art[k]?' · ✓ Tier '+ROM[e.art[k]]:''}</small></span><b>${pct(R2[n]/arPool(n).length)}</b></div>`).join('')).join('')}</div>`};
function gachaView(){const e=ex(),gif=k=>`src="${PA}versions/generation-v/black-white/animated/${SHINY[k]?'shiny/':''}${H[k][0]}.gif" onerror="this.onerror=null;this.src='${PA}${SHINY[k]?'shiny/':''}${H[k][0]}.png'"`;
 return `${live().map((b,i)=>{const feat=b.feat||b.feats[BIRD%3],all=[...new Set(b[1].concat(b[2],b[3],b[4]))];return `<div class="pcban ${b.hz?'pxhz':b.ev?'':'av pxperm'}"><h3>${b.name}</h3><span class="tg">${b.ev?'★ Banner de evento':'★ Banner permanente'}</span><img class="mw" alt="${H[feat][1]}" ${gif(feat)}><div class="nm"><span>${H[feat][1]}</span><small>${stars(4)}</small></div><div class="fr">${b.art.map(k=>hic(k,1.3)).join('')}</div></div>
 <div class="pcrow"><button class="b" ${coins()<PRICE?'disabled style="opacity:.5"':''} onclick="PokeExp.pull(${i},1)">Tirar ×1 · ${PRICE} ${coin()}</button><button class="b" ${coins()<PRICE*10?'disabled style="opacity:.5"':''} onclick="PokeExp.pull(${i},10)">Tirar ×10 · ${PRICE*10} ${coin()}</button></div>
 <div style="text-align:center"><small>Rara 72 % · Épica 25 % · Mítica 2 % · Legendaria 1 % (${b[4].map(k=>H[k][1]).join(', ')}).<br>La tirada ×10 asegura al menos una Épica o mejor.<br>Repetido: sube un tier (+10 % PS y ataque) hasta ${ROM[MAXT]}. Después, ${DUP6[1]}/${DUP6[2]}/${DUP6[3]}/${DUP6[4]} repetidos (según estrellas) dan el Tier VI: más stats y pasiva mejorada. Ya en VI devuelve ${DUP} ${coin()}.<br>Tienes ${all.filter(k=>e.own[k]).length} de ${all.length}.</small></div>${listBtn('b'+i)}${LIST==='b'+i?prizes(b):''}`}).join('')}
`}
/* el legendario grande del banner permanente va rotando */
setInterval(()=>{const b=document.querySelector('.pxperm');if(!b||document.hidden)return;const bn=BANNERS.find(x=>!x.ev),k=bn.feats[++BIRD%3],im=b.querySelector('.mw');
 im.style.opacity=0;setTimeout(()=>{im.onerror=()=>{im.onerror=null;im.src=PA+H[k][0]+'.png'};im.src=PA+'versions/generation-v/black-white/animated/'+H[k][0]+'.gif';im.alt=H[k][1];b.querySelector('.nm span').textContent=H[k][1];im.style.opacity=1},260)},3500);
function draw(){if(HOLD||!inView())return;const e=ex();
 let body;if(TAB===0)body=tabs()+money_()+shop();else if(TAB===2)body=tabs()+money_()+gachaView();
 else if(VIEW==='play')body=e.run?runView(e.run):tabs()+money_()+zones();
 else if(VIEW==='battle')body=battle();
 else body=tabs()+money_()+(VIEW==='pvp'?lobby():VIEW==='team'?teamView():VIEW==='arts'?artsView():VIEW==='dex'?dexView():home());
 /* al terminar una expedición se vuelve a las zonas con el resumen */
 g('gg').innerHTML=body;pvAnim()}

/* ---------- animaciones ---------- */
const nap=ms=>new Promise(ok=>setTimeout(ok,ms));
const q=s=>g('gg')&&g('gg').querySelector(s);
const anim=(el,kf,o)=>{if(el&&el.animate)el.animate(kf,o)};
const mid=el=>{const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]};
function fxEl(cls,x,y,html){const d=document.createElement('div');d.className=cls;d.style.left=x+'px';d.style.top=y+'px';d.innerHTML=html||'';document.body.appendChild(d);return d}
function burst(el,o){if(!el)return;const[x,y]=mid(el),n=o.n||12;
 for(let i=0;i<n;i++){const d=fxEl('pxp',x,y,o.img?it(o.img,'pxpi'):'');if(!o.img){d.style.background=any(o.col);d.classList.add('dot')}
  const a=Math.PI*2*i/n+Math.random()*.6,r=(o.r||55)*(.6+Math.random()*.7),up=o.up||0;
  anim(d,[{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r-up}px)) scale(1.1)`,opacity:1,offset:.6},{transform:`translate(calc(-50% + ${Math.cos(a)*r*1.15}px),calc(-50% + ${Math.sin(a)*r-up+28}px)) scale(.6)`,opacity:0}],{duration:o.ms||750,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>d.remove(),(o.ms||750)+50)}}
function floatTxt(el,txt,col,big){if(!el)return;const[x,y]=mid(el),d=fxEl('pxfl',x,y,txt);d.style.color=col;if(big)d.style.fontSize='28px';
 anim(d,[{transform:'translate(-50%,-30%) scale(.6)',opacity:0},{transform:'translate(-50%,-90%) scale(1.15)',opacity:1,offset:.25},{transform:'translate(-50%,-170%) scale(1)',opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'});setTimeout(()=>d.remove(),950)}
const shake=(el,px=8)=>anim(el,[0,-px,px,-px*.6,px*.6,0].map(v=>({transform:`translateX(${v}px)`})),{duration:340});
const blink=el=>anim(el,[{filter:'none'},{filter:'brightness(3)'},{filter:'none'},{filter:'brightness(3)'},{filter:'none'}],{duration:340});
const lunge=(el,dx,dy)=>anim(el,[{transform:'translate(0,0)'},{transform:`translate(${-dx*.15}px,${-dy*.15}px)`,offset:.25},{transform:`translate(${dx}px,${dy}px) scale(1.1)`,offset:.55},{transform:'translate(0,0)'}],{duration:380,easing:'ease-in-out'});
function screenFlash(col,txt){const d=document.createElement('div');d.className='pxflash';d.style.background=col;d.innerHTML=txt?`<b>${txt}</b>`:'';document.body.appendChild(d);
 anim(d,[{opacity:0},{opacity:1,offset:.15},{opacity:.25,offset:.3},{opacity:1,offset:.45},{opacity:1,offset:.7},{opacity:0}],{duration:txt?800:420,fill:'forwards'});setTimeout(()=>d.remove(),txt?820:440)}
function hpBar(side,v,max){const bx=q(side+' .pxhp');if(!bx)return;const i=bx.querySelector('.pxbar i'),s=bx.querySelector('small');i.style.width=Math.round(v/max*100)+'%';i.style.background=v/max>.5?'#3fb65a':v/max>.2?'#d8a520':'#d9433b';s.textContent=v+'/'+max}
/* caminar por el mapa y efectos de la casilla */
async function walk(i){const r=ex().run;if(BUSY||!r||r.fight||r.boon||r.deal||!adj(r.map.pos).includes(i)||!r.map.open.includes(i))return;BUSY=true;
 try{const cells=g('gg').querySelectorAll('.pxmap .pxc'),a=cells[r.map.pos],b=cells[i],tile=r.map.t[i];
  if(a&&b&&a.firstElementChild){const m=a.firstElementChild,[ax,ay]=mid(a),[bx,by]=mid(b),dx=bx-ax,dy=by-ay;a.style.overflow='visible';m.style.position='relative';m.style.zIndex=5;
   anim(m,[{transform:'translate(0,0)'},{transform:`translate(${dx/2}px,${dy/2-12}px) rotate(${dx<0?-8:8}deg)`},{transform:`translate(${dx}px,${dy}px)`}],{duration:240,easing:'ease-in-out',fill:'forwards'});
   await nap(245);burst(b,{n:5,col:['#fff','#d9cbb0'],r:20,ms:380})}
  step(i);
  const n=ex().run;if(!n||!inView())return;
  if(n.fight){screenFlash(n.fight.boss?'#4a0d18':'#1a1020',n.fight.boss?'¡Jefe!':'¡Combate!');await nap(420);
   anim(q('.pxfoe'),[{transform:'translateX(130%)'},{transform:'translateX(0)'}],{duration:420,easing:'ease-out'});anim(q('.pxally'),[{transform:'translateX(-130%)'},{transform:'translateX(0)'}],{duration:420,easing:'ease-out'});await nap(420);return}
  if(!tile)return;
  if(n.boon){burst(q('.card+.card'),{n:16,col:['#ffd21f','#fff','#8fd3ff'],r:110,up:20,ms:900});anim(q('.card+.card'),[{transform:'translateY(30px)',opacity:0},{transform:'none',opacity:1}],{duration:350});return}
  if(n.deal){const c=q('.card+.card');burst(c,{n:10,img:'odd-keystone',r:90,up:20});anim(c,[{transform:'scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:350,easing:'ease-out'});return}
  const cell=g('gg').querySelectorAll('.pxmap .pxc')[i],L=n.log;
  anim(cell,[{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:380});
  if(/Trampa|Gas venenoso|Suelo falso/.test(L)){screenFlash(/Gas/.test(L)?'rgba(130,60,160,.55)':'rgba(217,30,30,.5)');shake(q('.pxmap'),12);burst(cell,{n:14,col:/Gas/.test(L)?['#9b59b6','#c39bd3']:['#d9433b','#333'],r:60});floatTxt(cell,'¡Trampa!','#ff5a4a',1)}
  else if(/Tesoro/.test(L)){const k=Object.keys(AR).find(k=>L.includes(AR[k][1]));burst(cell,{n:16,col:['#ffd21f','#fff3a8','#ffb02c'],r:70,up:15,ms:900});burst(cell,{n:1,img:k?AR[k][0]:'relic-vase',r:2,up:60,ms:1200});floatTxt(cell,'¡Artefacto!','#ffd21f')}
  else if(/Bayas|Revivir/.test(L)){burst(cell,{n:8,img:/Bayas/.test(L)?'sitrus-berry':'revive',r:55,up:20});g('gg').querySelectorAll('.pxm').forEach(m=>burst(m,{n:6,col:['#3fb65a','#b6f08a'],r:28,up:18}));floatTxt(cell,'Curado','#7dff8a')}
  else if(/monedas/i.test(L)){burst(cell,{n:10,img:'amulet-coin',r:60,up:30,ms:900});burst(cell,{n:10,col:['#ffd21f','#fff'],r:40});const v=L.match(/\+(\d+) monedas/);if(v)floatTxt(cell,'+'+v[1],'#ffd21f',1)}
 }finally{BUSY=false}}
/* combate: se anima sobre la pantalla actual, paso a paso, y después se redibuja */
const STFX={par:['#ffe14d','#fff'],slp:['#cfd3ff','#8a90d8'],psn:['#b05cc0','#7a2a86'],brn:['#ff7a1c','#ffd21f'],frz:['#bff0ff','#5fc0e0']};
async function turn(kind,to){const r=ex().run;if(BUSY||!r||!r.fight)return;const F=r.fight,max=F.max,me=r.team[r.a];
 BUSY=true;EV=[];HOLD=true;try{act(kind,to)}finally{HOLD=false}
 try{if(!EV.length)return;let k=me.k;const gg=g('gg');gg.classList.add('pxbusy');
  const sync=e=>{hpBar('.pxfoe',e.foe,max);const n=r.team.find(m=>m.k===k);hpBar('.pxally',e.ally,maxHp(r,n));
   const a=q('.pxfoe .pxsts'),b=q('.pxally .pxsts');if(a)a.innerHTML=e.fb;if(b)b.innerHTML=e.ab;
   gg.querySelectorAll('.pxteam .pxm').forEach((c,i)=>{const y=r.team[i],v=e.team[i];if(!y)return;const bi=c.querySelector('.pxbar i'),mx=maxHp(r,y);bi.style.width=Math.round(v/mx*100)+'%';bi.style.background=v/mx>.5?'#3fb65a':v/mx>.2?'#d8a520':'#d9433b';c.querySelector('small').textContent=v+'/'+mx})};
  const note=t=>{const l=q('.pxlog');if(l&&t)l.textContent=t};
  for(const e of EV){const foe=q('.pxfoe .pxstand'),ally=q('.pxally .pxstand');if(!foe||!ally)break;
   const[fx0,fy0]=mid(foe),[ax0,ay0]=mid(ally),dx=fx0-ax0,dy=fy0-ay0,el=e.side==='foe'?foe:ally;
   if(e.t==='atk'){const col=TY[e.ty][1];note(H[k][1]+' usa '+e.name);lunge(ally,dx*.55,dy*.55);await nap(200);burst(foe,{n:14,col:[col,'#fff',col],r:e.crit||e.x>1?75:50});shake(foe,e.crit?14:8);blink(foe);floatTxt(foe,e.txt,e.x>1?'#ffd21f':'#fff',e.crit||e.x>1);if(e.crit)screenFlash('rgba(255,255,255,.6)');sync(e);await nap(420)}
   else if(e.t==='foe'){note(F.n+(e.big?' usa su golpe más fuerte':' ataca'));lunge(foe,-dx*.55,-dy*.55);await nap(200);if(!e.none){burst(ally,{n:e.big?18:10,col:[TY[F.ty][1],'#fff'],r:e.big?80:45});shake(ally,e.big?15:8);blink(ally)}floatTxt(ally,e.txt,'#ff6a5a',e.big);if(e.big)shake(q('.pxfight'),10);sync(e);await nap(420)}
   else if(e.t==='hp'){const bench=e.side==='team'?gg.querySelectorAll('.pxteam .pxm')[e.i]:null,to_=bench||el,lab=e.lab?e.lab+' ':'';
    burst(to_,{n:bench?6:12,col:e.good?['#3fb65a','#b6f08a','#fff']:e.st?STFX[e.st]:['#d9433b','#555','#fff'],r:bench?26:48,up:e.good?28:0,ms:700});floatTxt(to_,lab+e.txt,e.good?'#7dff8a':e.st?STFX[e.st][0]:'#ff9a3c');if(!e.good)blink(to_);sync(e);await nap(bench?300:470)}
   else if(e.t==='tag'){floatTxt(el,e.txt,e.col);burst(el,{n:8,col:e.st?STFX[e.st]:[e.col,'#fff'],r:40,up:24,ms:600});sync(e);await nap(430)}
   else if(e.t==='tera'){screenFlash('rgba(255,255,255,.7)');burst(ally,{n:22,col:[TY[e.ty][1],'#fff','#8fd3ff'],r:80,ms:900});floatTxt(ally,e.txt,'#fff',1);const c=q('.pxally .pxhp .pxty');if(c)c.outerHTML=tchip(e.ty);sync(e);await nap(600)}
   else if(e.t==='swap'){k=e.k;anim(ally,[{transform:'none',opacity:1},{transform:'translateX(-120%)',opacity:0}],{duration:220,fill:'forwards'});await nap(230);
    const n=r.team.find(m=>m.k===k),h2=H[k];ally.innerHTML=spr(h2[0],'mine',SHINY[k]);const pv=q('.pxpsv');if(pv)pv.innerHTML='<b>'+psv(k)[0]+':</b> '+psv(k)[1];const bx=q('.pxally .pxhp');bx.querySelector('b').textContent=h2[1]+' '+ROM[tier(k)];bx.querySelector('.pxty').outerHTML=tchip(typeOf(F,n));sync(e);
    ally.getAnimations&&ally.getAnimations().forEach(x=>x.cancel());anim(ally,[{transform:'scale(.2)',opacity:0},{transform:'none',opacity:1}],{duration:260});burst(ally,{n:12,col:['#fff','#ff8a8a'],r:45});await nap(300)}
   else if(e.t==='ko'||e.t==='win'){const t=e.t==='win'?foe:ally;sync(e);anim(t,[{transform:'none',opacity:1},{transform:'translateY(45px) scale(.7)',opacity:0}],{duration:450,fill:'forwards'});burst(t,{n:16,col:e.t==='win'?['#ffd21f','#fff','#8fd3ff']:['#777','#aaa'],r:70,up:e.t==='win'?30:0,ms:800});await nap(520)}}
 }finally{g('gg')&&g('gg').classList.remove('pxbusy');BUSY=false;draw()}}

/* ---------- fondos dibujados ---------- */
const svg=b=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 260' preserveAspectRatio='xMidYMid slice'>${b}</svg>`)}")`;
const grad=(a,b)=>`<defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='400' height='260' fill='url(#s)'/>`;
const tree=(x,y,s,c)=>`<path d='M${x} ${y-90*s}l${32*s} ${50*s}h-${16*s}l${30*s} ${48*s}h-${92*s}l${30*s}-${48*s}h-${16*s}z' fill='${c}'/><rect x='${x-5*s}' y='${y+8*s}' width='${10*s}' height='${20*s}' fill='#3a2a1c'/>`;
const BGS={
 cave:grad('#2c2438','#8a7660')+`<path d='M0 0h400v30l-30 44-18-44-34 70-22-62-48 34-20-40-40 80-26-70-42 40-22-46-36 60-30-50-32 24z' fill='#1c1626'/><path d='M0 170l60-48 40 30 50-52 60 56 46-34 54 40 40-24 50 30v92H0z' fill='#5c4c40'/><path d='M0 205q100-22 200-4t200-6v65H0z' fill='#a18a6c'/><g fill='#7fe0ff' opacity='.75'><path d='M38 190l8-26 8 26-8 6z'/><path d='M352 176l7-24 9 24-8 6z'/><path d='M330 186l5-15 6 15-5 4z'/></g>`,
 wood:grad('#16303c','#7fae6a')+`<circle cx='330' cy='44' r='22' fill='#f4f0c0' opacity='.85'/>`+[20,75,135,200,262,322,385].map((x,i)=>tree(x,150+(i%2)*10,.9,'#254a3a')).join('')+[0,105,300,400].map(x=>tree(x,185,1.3,'#1a3428')).join('')+`<path d='M0 196q100-18 200 0t200-4v68H0z' fill='#5c8a46'/><g fill='#c8f070' opacity='.8'><circle cx='90' cy='120' r='2.5'/><circle cx='240' cy='90' r='2'/><circle cx='180' cy='160' r='2.5'/><circle cx='310' cy='130' r='2'/></g>`,
 sea:grad('#0c2c50','#3aa0c0')+`<path d='M0 90q50-18 100 0t100 0 100 0 100 0v170H0z' fill='#1c6c98' opacity='.7'/><path d='M0 190q100-20 200 0t200-6v76H0z' fill='#c8b47c'/><g fill='#e06c80'><path d='M40 210l8-40 6 22 8-14 4 34z'/><path d='M340 206l6-30 8 16 8-24 4 40z'/></g><g fill='none' stroke='#fff' opacity='.6'><circle cx='90' cy='60' r='6'/><circle cx='300' cy='110' r='4'/><circle cx='200' cy='40' r='8'/></g>`,
 snow:grad('#4a6c98','#dceaf8')+`<path d='M0 200l90-130 60 80 50-100 80 110 50-60 70 100v60H0z' fill='#8aa4c4'/><path d='M200 50l24 34-14-4-10 14-12-18zM90 70l20 30-12-4-8 12-12-12z' fill='#fff'/><path d='M0 196q100-22 200 0t200-6v70H0z' fill='#f4f9ff'/>`,
 ruin:grad('#2c2a3c','#b89470')+`<g fill='#6c5c50'><path d='M30 200V90h30v110zM90 200v-70h30v70zM290 200V70h30v130zM350 200v-60h30v60z'/><path d='M20 90h50v-14H20zM280 70h50V56h-50z'/></g><path d='M0 190q100-12 200 4t200-4v70H0z' fill='#8a7458'/>`,
 sky:grad('#3a58b0','#bfe4ff')+`<g fill='#fff' opacity='.9'><ellipse cx='70' cy='60' rx='50' ry='16'/><ellipse cx='310' cy='100' rx='60' ry='18'/><ellipse cx='190' cy='30' rx='36' ry='12'/></g><path d='M0 210q60-30 130-6t140-10 130 4v62H0z' fill='#e8f4ff'/><path d='M150 210l30-60 30 60z' fill='#7a8ab0'/>`,
 night:grad('#0a0620','#4c2a78')+`<g fill='#fff'>`+[[30,30],[80,70],[140,24],[190,90],[250,40],[300,80],[360,28],[370,130],[40,130]].map(([x,y])=>`<circle cx='${x}' cy='${y}' r='1.8'/>`).join('')+`</g><circle cx='320' cy='46' r='20' fill='#c8a0ff' opacity='.8'/><path d='M0 196l80-24 70 20 90-26 80 30 80-16v80H0z' fill='#1c1034'/>`,
 lava:grad('#2a0c14','#e0662c')+`<path d='M60 190l90-130h40l96 130z' fill='#3c1c20'/><path d='M150 60h40l6 20-14-6-8 22-10-20-20 6z' fill='#ffb02c'/><g fill='#8a7a80' opacity='.55'><circle cx='170' cy='34' r='20'/><circle cx='196' cy='18' r='24'/><circle cx='224' cy='30' r='16'/></g><path d='M0 188q100-16 200 2t200-6v76H0z' fill='#4a2426'/><path d='M0 232q50-14 100 0t100 0 100 0 100 0v28H0z' fill='#ff7a1c'/><path d='M0 244q50-10 100 0t100 0 100 0 100 0v16H0z' fill='#ffc23c'/>`};
const css=document.createElement('style');css.textContent=Object.entries(BGS).map(([k,b])=>`.pxbg-${k}{background-image:${svg(b)};background-size:cover;background-position:center bottom}`).join('')+`
.pxit{width:34px;height:34px;image-rendering:pixelated;object-fit:contain}
.pxty{color:#fff;border-radius:8px;padding:1px 6px;font-size:11px}.pxrow{display:flex;gap:8px;align-items:center;margin:6px 0}.pxs{image-rendering:pixelated;height:82px;object-fit:contain}.pxs.mini{height:48px}.pxs.boss{height:122px}.pxs.mine{transform:scaleX(-1)}
.pxsts{display:flex;flex-wrap:wrap;gap:2px;justify-content:center;max-width:170px}.pxsts i{font-style:normal;font-size:10px;font-weight:bold;color:#fff;background:#555;border-radius:6px;padding:0 4px}.pxsts i.up{background:#2f8f46}.pxsts i.dn{background:#c0392b}
.pxunk{display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;background:#2b2430;color:#fff;font-weight:bold;font-size:26px;flex:none}
.pxzone{padding:8px}.pxzin{background:rgba(255,255,255,.9);border-radius:12px;padding:10px;color:#1a1a1e}
.pxbuffs{display:flex;flex-direction:column;gap:4px;margin:6px 0}.pxbuffs span{display:flex;align-items:center;gap:6px;background:#2b2430;color:#fff;border-radius:10px;padding:4px 8px;font-size:12px;text-align:left}.pxbuffs small{opacity:.8}
.pxmap{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;max-width:380px;margin:0 auto;padding:8px;border-radius:14px;border:3px solid #fff;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.pxc{aspect-ratio:1;border:0;border-radius:8px;padding:0;display:flex;align-items:center;justify-content:center;overflow:hidden;min-width:0;background:transparent}
.pxc.fog{background:rgba(16,10,26,.86)}.pxc.wall{background:rgba(16,10,26,.35)}.pxc.fl{background:rgba(255,248,232,.82);box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}.pxc.near{outline:3px solid #ffd21f;outline-offset:-3px;cursor:pointer}
.pxlog{min-height:34px;text-align:center;font-size:13px;margin:6px 0;font-weight:600}
.pxleg{display:flex;flex-wrap:wrap;gap:2px 10px;justify-content:center;font-size:12px}.pxleg span,.pxact-list span{display:inline-flex;align-items:center;gap:2px}.pxact-list{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;font-size:11px}.pxact-list span{background:#f1e9e7;color:#1a1a1e;border-radius:8px;padding:1px 6px}
.pxteam{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}.pxm{background:#fff;border:2px solid #eadbd8;border-radius:10px;padding:4px;display:flex;flex-direction:column;align-items:center;font:inherit;font-size:12px;color:#1a1a1e;min-width:0}.pxm.on{border-color:#d9433b;box-shadow:0 0 0 2px rgba(217,67,59,.35)}.pxm.ko{filter:grayscale(1);opacity:.5}
.pxbar{width:100%;min-width:80px;height:7px;background:#ddd;border-radius:6px;overflow:hidden;margin:2px 0}.pxbar i{display:block;height:100%}
.pxfight{border-radius:16px;border:3px solid #fff;box-shadow:0 3px 0 rgba(0,0,0,.25);padding:10px;min-height:250px;display:flex;flex-direction:column;justify-content:space-between}
.pxfoe,.pxally{display:flex;align-items:flex-end;gap:8px;justify-content:space-between}.pxhp{background:rgba(255,255,255,.93);color:#1a1a1e;border-radius:12px;padding:6px 10px;min-width:140px;align-self:center}
.pxstand{display:flex;justify-content:center;align-items:flex-end;min-width:130px;padding-bottom:6px;background:radial-gradient(ellipse 60% 16% at 50% 92%,rgba(0,0,0,.45),transparent 100%)}
.pxact{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}.pxatk{border:2px solid #fff;border-radius:18px;color:#fff;padding:10px 8px;font:inherit;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 0 rgba(0,0,0,.3);text-shadow:0 1px 2px rgba(0,0,0,.5);cursor:pointer}.pxatk.sp{border-color:#ffd21f}.pxatk:disabled{filter:grayscale(.7);opacity:.6}
.pxopt{display:flex;width:100%;gap:10px;align-items:center;text-align:left;margin:6px 0;border:2px solid #eadbd8;border-radius:12px;background:#fff;color:#1a1a1e;padding:8px;font:inherit;cursor:pointer}.pxopt span{display:flex;flex-direction:column}
.pxsix{display:flex;justify-content:center;gap:8px}.pxsix>span{display:flex;flex-direction:column;align-items:center;background:rgba(255,255,255,.9);color:#1a1a1e;border-radius:12px;padding:4px 8px;font-size:12px}
.pxeq{display:grid;grid-template-columns:auto 1fr 1.4fr;align-items:center;gap:6px;margin:6px 0}.pxeq select{min-width:0}.pxeq small{grid-column:1/-1}
.pxp,.pxfl{position:fixed;pointer-events:none;z-index:9999;transform:translate(-50%,-50%)}.pxp.dot{width:9px;height:9px;border-radius:50%;box-shadow:0 0 4px rgba(255,255,255,.8)}.pxpi{width:30px;height:30px;image-rendering:pixelated}
.pxfl{font-weight:900;font-size:20px;text-shadow:0 0 3px #000,0 2px 2px #000;white-space:nowrap}
.pxflash{position:fixed;inset:0;z-index:9998;pointer-events:none;display:flex;align-items:center;justify-content:center;opacity:0}.pxflash b{color:#fff;font-size:34px;text-shadow:0 3px 0 #d9433b}
.pxfight{overflow:hidden}.pxbar i{transition:width .3s}.pxbusy .pxact,.pxbusy .pxteam{pointer-events:none}
.pxmap .pxc.fl .ie,.pxmap .pxc.fl .pxit{animation:pxbob 1.4s ease-in-out infinite}@keyframes pxbob{50%{transform:translateY(-3px)}}
.pxc.near{animation:pxglow 1.2s ease-in-out infinite}@keyframes pxglow{50%{outline-color:#fff}}
#pxres .pctl{animation:pxpop .35s ease-out backwards}@keyframes pxpop{from{transform:scale(.3);opacity:0}}
#pxres .pctl:nth-child(2){animation-delay:0.14s}
#pxres .pctl:nth-child(3){animation-delay:0.21s}
#pxres .pctl:nth-child(4){animation-delay:0.28s}
#pxres .pctl:nth-child(5){animation-delay:0.35s}
#pxres .pctl:nth-child(6){animation-delay:0.42s}
#pxres .pctl:nth-child(7){animation-delay:0.49s}
#pxres .pctl:nth-child(8){animation-delay:0.56s}
#pxres .pctl:nth-child(9){animation-delay:0.63s}
#pxres .pctl:nth-child(10){animation-delay:0.70s}
.pxpsv{font-size:12px;text-align:center;background:rgba(255,255,255,.9);color:#1a1a1e;border-radius:10px;padding:4px 8px;margin:6px 0}.pcban.pxhz{background:linear-gradient(120deg,#e8fff8 0 34%,#7fd8c8 34% 36%,#1f6f78 62%,#0b1830)}.pcban.pxhz h3{color:#0c5058}
.pxperm.pcban.av{background:linear-gradient(120deg,#fff0f4 0 30%,#f7a8c4 30% 32%,#c0559a 62%,#3a1c5c)}.pxperm.pcban.av h3{color:#7a1c52}`;
document.head.appendChild(css);
/* ---------- en línea cooperativo: 2 o 3 Pokémon de amigos contra 2 o 3 salvajes ---------- */
/* Auras de líder: benefician a los aliados (no a quien la tiene) mientras siga en pie.
   Para un Pokémon nuevo basta con añadirle aquí su entrada: [nombre, texto, {efectos}].
   Efectos: atk, def, crit, critx, regen, drain, dodge, first, cd, neutral, exec */
const ALLY={
 raikou:['Campo eléctrico','Sus aliados tienen +15 % de golpe crítico',{crit:.15}],
 entei:['Sol ardiente','Sus aliados hacen un 15 % más de daño',{atk:.15}],
 suicune:['Aguas puras','Sus aliados se curan un 4 % de PS en cada turno',{regen:.04}],
 mew:['Origen','Las especiales de sus aliados tardan un turno menos',{cd:1}],
 rayquaza:['Señor del cielo','Sus aliados no reciben golpes muy eficaces',{neutral:1}],
 chienpao:['Filo helado','Los críticos de sus aliados hacen x2,2',{critx:2.2,crit:.05}],
 greninja:['Niebla ninja','Sus aliados tienen 10 % de esquivar',{dodge:.1}],
 decidueye:['Caza en manada','Sus aliados hacen +25 % a rivales con menos de media vida',{exec:.25}],
 mimikyu:['Señuelo','El primer golpe a cada aliado hace la mitad',{first:.5}],
 ceruledge:['Pacto espectral','Sus aliados recuperan un 12 % del daño que hacen',{drain:.12}]};
const auraLine=k=>ALLY[k]?`<br><i>En línea, ${ALLY[k][0]}:</i> ${ALLY[k][1]}`:'';
/* pasivas de jefe según su tipo: refuerzan a sus acompañantes mientras el jefe siga en pie */
const LEAD={normal:['Voz de mando','Sus acompañantes hacen un 20 % más de daño',{atk:.2}],
 fire:['Ardor de manada','Sus acompañantes hacen un 30 % más de daño',{atk:.3}],
 water:['Marea viva','Sus acompañantes recuperan un 8 % de PS en cada ronda',{regen:.08}],
 grass:['Raíces comunes','Sus acompañantes recuperan un 8 % de PS en cada ronda',{regen:.08}],
 electric:['Sobrecarga','Sus acompañantes pueden atacar dos veces',{double:.25}],
 ice:['Ventisca','Vuestras especiales tardan un turno más',{slow:1}],
 fighting:['Último aliento','Con el jefe a media vida, sus acompañantes hacen un 50 % más',{rage:.5}],
 poison:['Nube tóxica','Los golpes de su bando envenenan',{poison:1}],
 ground:['Trinchera','Sus acompañantes reciben un 30 % menos de daño',{def:.3}],
 flying:['Viento de cola','Sus acompañantes esquivan un 20 % de los golpes',{dodge:.2}],
 psychic:['Mente enlazada','Sus acompañantes no pueden ser aturdidos y devuelven un 15 % del daño',{firm:1,thorns:.15}],
 bug:['Enjambre','Sus acompañantes hacen un 15 % más y reciben un 15 % menos',{atk:.15,def:.15}],
 rock:['Muralla','Sus acompañantes reciben un 30 % menos de daño',{def:.3}],
 ghost:['Velo espectral','Sus acompañantes esquivan un 20 % de los golpes',{dodge:.2}],
 dragon:['Rugido draco','Todo su bando hace un 15 % más de daño',{atk:.15,self:1}],
 dark:['Emboscada','Sus acompañantes pueden dar golpes críticos',{crit:.3}],
 steel:['Blindaje','El jefe recibe la mitad de daño mientras le quede un acompañante',{wall:.5}],
 fairy:['Polvo de hadas','Sus acompañantes recuperan un 8 % de PS en cada ronda',{regen:.08}]};
const CO={hp:1.3,waves:3,maxT:60,mobHp:34,mobAtk:6.5,bossHp:95,bossAtk:8.5};
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* foto del Pokémon en el momento de unirse: tier y artefacto */
const snap=k=>{const e=ex(),a=eqOf(k);return {k,t:tier(k),a:a||'',at:a?e.art[a]:0,up:a?upLv(a):0}};
const afx=(u,type)=>{if(!u.a||!AR[u.a]||AR[u.a][3]!==type)return 0;if(type==='cd')return 1;const v=AR[u.a][4]*(1+.15*(u.at-1))*(1+UPG[AR[u.a][2]]*u.up);return CAP[type]?Math.min(CAP[type],v):v};
function mkUnit(m){const h=H[m.k],u={k:m.k,t:Math.max(1,Math.min(MAXT,m.t|0)),a:AR[m.a]?m.a:'',at:Math.max(1,Math.min(MAXT,m.at|0)),up:Math.min(UPMAX,Math.max(0,m.up|0))};
 u.boost=1;u.lv=1+.1*(u.t-1);
 u.max=u.hp=Math.round(BASE[h[3]][0]*u.lv*u.boost*(1+afx(u,'hp')+afx(u,'all'))*CO.hp);
 u.atk=BASE[h[3]][1]*u.lv*u.boost;u.cd=0;u.guard=0;u.foc=0;u.pois=0;u.turns=0;return u}
const aura=(st,i,f)=>st.al.reduce((v,u,j)=>j!==i&&u.hp>0&&ALLY[u.k]&&ALLY[u.k][2][f]?Math.max(v,ALLY[u.k][2][f]):v,0);
/* pasiva del jefe de esta oleada; vale para sus acompañantes (o para todo su bando si lleva self) */
const lead=(st,e,f)=>{const b=st.en[0];if(!b||!b.boss||b.hp<=0)return 0;const p=LEAD[b.ty][2];return e===b&&!p.self&&f!=='wall'&&f!=='slow'&&f!=='poison'?0:p[f]||0};
function mkWave(st){const Zn=Z[st.z],k=Zn.mul,n=st.al.length,boss=st.wave===CO.waves-1,R=st.rnd;
 const foe=(s,b)=>{const hp=Math.round((b?CO.bossHp*(n===3?1.35:1):CO.mobHp)*k);return {d:s[0],n:s[1],ty:s[2],boss:b,hp,max:hp,atk:(b?CO.bossAtk:CO.mobAtk)*k,stun:0,imm:0,burn:0,curse:0}};
 const mob=()=>foe(Zn.mob[R()*Zn.mob.length|0],false);
 st.en=boss?[foe(Zn.boss,true)].concat(Array.from({length:n-1},mob)):Array.from({length:n},mob)}
const up=l=>l.map((u,i)=>i).filter(i=>l[i].hp>0);
const ready=st=>st.over?[]:up(st.al).filter(i=>!st.acted.includes(i));
function coStart(team,z,seed){const st={al:team.map(mkUnit),z:Math.max(0,Math.min(Z.length-1,z|0)),wave:0,cleared:0,acted:[],turn:0,rnd:rng(seed),over:null,log:[],ev:[],n:0};mkWave(st);return st}
function hurtAl(st,i,d){const u=st.al[i];if(u.hp<=0||d<=0)return 0;
 if(u.k==='geodude'&&!u.endured&&d>=u.hp){u.endured=1;d=u.hp-1}
 const sash=afx(u,'sash');if(sash&&!u.sashed&&d>=u.hp){u.sashed=1;d=u.hp-Math.max(1,Math.round(u.max*sash))}
 d=Math.max(0,Math.min(u.hp,Math.round(d)));u.hp-=d;return d}
const heal=(u,x)=>{if(u.hp<=0||x<=0)return 0;const n=Math.min(u.max-u.hp,Math.round(x));u.hp+=n;return n};
const hitFoe=(f,d)=>{d=Math.max(0,Math.min(f.hp,Math.round(d)));f.hp-=d;return d};
/* turno de los salvajes, y después los efectos de final de ronda */
function foePhase(st){const R=st.rnd;st.turn++;
 st.en.forEach((f,j)=>{if(f.hp<=0)return;const r1=R(),r2=R(),r3=R(),r4=R(),r5=R();
  if(f.stun){f.stun=0;f.imm=2;st.ev.push({s:'e',i:j,txt:'Aturdido',burn:1});return}
  const targets=up(st.al);if(!targets.length)return;const i=targets[r1*targets.length|0],u=st.al[i],h=H[u.k];
  if(u.k==='mimikyu'&&!u.hid){u.hid=1;st.ev.push({s:'a',i,txt:'Disfraz'});return}
  if(r2<(u.k==='gastly'?.15:0)+aura(st,i,'dodge')){st.ev.push({s:'a',i,txt:'Esquiva'});return}
  const big=f.boss&&st.turn%3===0;let x=eff(f.ty,h[2]);if(u.k==='rayquaza'||aura(st,i,'neutral'))x=Math.min(1,x);
  let rage=lead(st,f,'rage');if(rage&&st.en[0].hp>=st.en[0].max/2)rage=0;
  let d=f.atk*(big?1.6:1)*x*(.9+r3*.2)*(1+lead(st,f,'atk')+rage)*(1-afx(u,'def'));
  if(r4<lead(st,f,'crit'))d*=1.6;if(r5<lead(st,f,'double'))d*=1.6;
  if(u.k==='squirtle'||u.k==='raikou')d*=.85;if(st.al.some(y=>y.k==='suicune'&&y.hp>0))d*=.9;if(u.k==='dragonite'&&u.hp>=u.max)d*=.5;
  if(!u.struck){u.struck=1;const fr=aura(st,i,'first');if(fr)d*=1-fr}
  if(u.guard){d/=2;u.guard=0}
  d=hurtAl(st,i,Math.max(1,d));st.ev.push({s:'a',i,txt:'-'+d,crit:big,a:['e',j]});
  st.log.push(f.n+(big?' usa su golpe más fuerte sobre ':' ataca a ')+h[1]+': -'+d);
  if(lead(st,f,'poison')&&u.k!=='hatterene')u.pois=2;
  const back=afx(u,'thorns')+(u.k==='abra'?.2:0);if(back&&d)st.ev.push({s:'e',i:j,txt:'-'+hitFoe(f,d*back),burn:1});
  if(u.k==='pikachu'&&r5<(f.boss?.1:.2)&&!f.imm&&!lead(st,f,'firm'))f.stun=1});
 st.al.forEach((u,i)=>{if(u.hp<=0)return;
  if(u.k==='bulbasaur')heal(u,u.max*.05);
  const reg=afx(u,'regen')+aura(st,i,'regen')+(st.al.some((y,j)=>j!==i&&y.hp>0&&y.k==='clefairy')?.03:0);if(reg)heal(u,u.max*reg);
  if(u.pois){u.pois--;st.ev.push({s:'a',i,txt:'-'+hurtAl(st,i,u.max*.05),burn:1})}
  if(u.cd)u.cd--});
 st.en.forEach((f,j)=>{if(f.hp<=0)return;const reg=lead(st,f,'regen');if(reg)f.hp=Math.min(f.max,f.hp+Math.round(f.max*reg));
  if(f.imm&&!f.stun)f.imm--;
  if(f.burn){f.burn--;st.ev.push({s:'e',i:j,txt:'-'+hitFoe(f,f.max*(f.boss?.03:.05)),burn:1})}
  if(f.curse){f.curse--;st.ev.push({s:'e',i:j,txt:'-'+hitFoe(f,f.max*(f.boss?.02:.04)),burn:1})}});
 st.acted=[]}
function coCheck(st){if(st.over)return;
 if(!up(st.al).length){st.over={win:false,why:'el grupo se ha debilitado'};return}
 if(!up(st.en).length){st.cleared++;
  if(st.cleared>=CO.waves){st.over={win:true,why:'jefe derrotado'};return}
  st.wave++;st.acted=[];st.al.forEach(u=>{if(u.hp<=0)u.hp=Math.round(u.max*.3);else heal(u,u.max*.35);u.cd=0;u.pois=0;u.guard=0});mkWave(st);
  st.log.push(st.wave===CO.waves-1?'¡Aparece el jefe!':'¡Llega otra tanda de salvajes!')}
 else if(st.turn>=CO.maxT)st.over={win:false,why:'se ha agotado el tiempo'}}
/* una jugada: "hueco-tipo-objetivo" (a ataque, s especial) */
function coApply(st,mv){const p=String(mv).split('-'),i=+p[0],kind=p[1],j=+p[2];
 if(st.over||!ready(st).includes(i)||(kind!=='a'&&kind!=='s'))return false;
 const u=st.al[i],h=H[u.k],sp=kind==='s',kd=sp?h[5]:'';
 if(sp&&u.cd)return false;
 if(kd!=='heal'&&!(st.en[j]&&st.en[j].hp>0))return false;
 st.ev=[];const R=st.rnd,pow=sp?KD[kd][1]:1,me=u.k;
 if(pow){const f=st.en[j];let x=eff(h[2],f.ty);
  if(me==='greninja')x=Math.max(1,x);if(me==='mew'&&x>1)x=1.9;
  const r1=R(),r2=R(),r3=R(),r4=R(),r6=R();
  if(r1<lead(st,f,'dodge')){st.ev.push({s:'e',i:j,txt:'Esquiva'});st.log.push(f.n+' esquiva a '+h[1]+'.')}
  else{const low=u.hp/u.max;
   let d=u.atk*pow*x*(1+afx(u,'atk')+afx(u,'all')+afx(u,'orb')+aura(st,i,'atk'))*(.9+r2*.2);
   if(x>1)d*=1+afx(u,'super');if(sp)d*=1+afx(u,'crown');
   if(me==='charmander'&&low<.34)d*=1.4;if(me==='machop'&&low<.5)d*=1.3;if(me==='greninja')d*=1.1;if(me==='rayquaza')d*=1.15;if(me==='chienpao')d*=1.25;
   if(me==='scizor'&&!sp)d*=1.2;if(me==='lucario'){d*=1+.06*u.foc;if(!sp)u.foc=Math.min(5,u.foc+1)}if(me==='quaxly')d*=1+Math.min(.3,.06*u.turns);
   if(f.hp<f.max/2)d*=1+aura(st,i,'exec');
   const crit=r3<afx(u,'crit')+aura(st,i,'crit')+({cubone:.15,absol:.25,sprigatito:.12}[me]||0);if(crit)d*=me==='decidueye'?2.2:Math.max(1.6,aura(st,i,'critx'));
   const twice=r4<afx(u,'double')+(me==='sneasel'?.2:0);if(twice)d*=1.6;
   d*=1-lead(st,f,'def');if(lead(st,f,'wall')&&f.boss&&up(st.en).length>1)d*=1-lead(st,f,'wall');
   const back=lead(st,f,'thorns'),firm=lead(st,f,'firm');
   d=hitFoe(f,Math.max(1,d));st.ev.push({s:'e',i:j,txt:'-'+d,crit,a:['a',i]});
   st.log.push(h[1]+' usa '+(sp?h[4]:'ataque de tipo '+TY[h[2]][0])+' sobre '+f.n+': -'+d+(crit?' ¡crítico!':'')+(twice?' ¡doble golpe!':'')+(x>1?' ¡muy eficaz!':x<1?' (poco eficaz)':''));
   const dr=(kd==='drain'?.5:0)+afx(u,'drain')+aura(st,i,'drain')+(me==='ceruledge'?.2:0);if(dr){const n=heal(u,d*dr);if(n)st.ev.push({s:'a',i,txt:'+'+n,good:1})}
   if(back&&u.hp>1)st.ev.push({s:'a',i,txt:'-'+hurtAl(st,i,Math.min(u.hp-1,d*back)),burn:1});
   if(afx(u,'orb'))hurtAl(st,i,Math.min(u.hp-1,u.max*.05));
   if(me==='entei')f.burn=2;if(me==='gengar')f.curse=2;
   if(kd==='stun'&&f.hp>0&&!f.imm&&!firm&&r6<(f.boss?.35:.7)){f.stun=1;st.log.push(f.n+' queda aturdido.')}
   if(f.hp<=0){st.log.push(f.n+' se debilita.');
    if(me==='fuecoco')heal(u,u.max*.25);if(me==='roserade')st.al.forEach(y=>heal(y,y.max*.1))}}}
 else{st.al.forEach((y,k)=>{const n=heal(y,y.max*.3);if(n)st.ev.push({s:'a',i:k,txt:'+'+n,good:1})});st.log.push(h[1]+' usa '+h[4]+': el grupo se cura.')}
 if(kd==='guard')u.guard=1;
 if(sp)u.cd=Math.max(2,4-(u.a&&['cd','crown'].includes(AR[u.a][3])?1:0)-aura(st,i,'cd')+(st.en[0].boss&&st.en[0].hp>0&&LEAD[st.en[0].ty][2].slow?1:0));
 u.turns++;st.acted.push(i);st.n++;coCheck(st);
 if(!st.over&&!ready(st).length){foePhase(st);coCheck(st)}
 return true}
function coReplay(team,z,seed,moves){const st=coStart(team,z,seed);for(const m of moves){if(!coApply(st,m))break}return st}

/* ---- sala y expedición ---- */
/* cooperativo desactivado por ahora: poner a true aquí y en pokechess.js para recuperarlo */
const COOP=false;
const WAIT=12e4;/* pasado este tiempo sin jugadas, un compañero puede mover por el que falta */
let CN=2,PICKF=[],CZ=null,BID=null,SEL=0,PEND=null,SHOWN={id:null,n:0},NOTE={},CO_FR=[];
const me=()=>slugOf(S.player||'');
const net=()=>window.PCNet?window.PCNet.get():{LIVE:{}};
const ref=id=>{const n=net();return n.FB.ref(n.DB,'pokechess/g/'+id)};
const mvl=x=>x.m?x.m.split(' '):[];
const jparse=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
/* jugadores de una expedición: w (anfitrión), b y c */
const who=x=>[x.w,x.b].concat(x.c?[x.c]:[]);
const nameOf=(x,k)=>esc(k===x.w?x.wn:k===x.b?x.bn:x.cn);
/* quién maneja cada hueco: con un solo amigo en 3 contra 3, el anfitrión lleva dos */
const owners=x=>x.n===2?[x.w,x.b]:[x.w,x.b,x.c||x.w];
const slots=x=>owners(x).map((k,i)=>jparse(x['t'+i]));
const full=x=>slots(x).every(m=>m&&H[m.k]);
const games=()=>Object.entries(net().LIVE||{}).filter(([,x])=>x&&x.g==='ex'&&x.co&&who(x).includes(me()));
/* sin empezar: invitación, o marcada como empezada sin el Pokémon de alguien (aceptada con una versión antigua) */
const waitingIn=x=>x.st==='inv'||(x.st==='play'&&!full(x));
const stateOf=x=>full(x)?coReplay(slots(x),x.z,x.seed|0,mvl(x)):null;
const joined=(x,k)=>owners(x).every((o,i)=>o!==k||!!x['t'+i]);
const myTurn=x=>{if(waitingIn(x))return !joined(x,me());if(x.st!=='play')return false;const st=stateOf(x),o=owners(x);return !!st&&!st.over&&ready(st).some(i=>o[i]===me())};
const pvPending=()=>games().filter(([,x])=>myTurn(x)).length;
const zoneOpen=()=>{const e=ex(),n=Z.findIndex((z,i)=>!e.clr[i]);return n<0?Z.length-1:n};
/* premios: cada jugador cobra los suyos una sola vez */
function settle(id,x){const p=pc(),e=ex(),key='x'+id;if(p.done.includes(key)||!full(x))return;p.done.push(key);if(p.done.length>60)p.done.splice(0,p.done.length-60);
 const st=stateOf(x),win=x.win==='w',c=st.cleared,z=st.z;
 if(win)e.pw=(e.pw||0)+1;else e.pl=(e.pl||0)+1;
 if(mvl(x).length>=3&&(c||win)){const r={},mob=Math.min(c,CO.waves-1),n=earn(Math.round((mob*10+(win?35:0))*(1+z*.12)),r),spare=SPARE,fr=mob*(1+(z>>2))+(win?4+z:0);addFr(r,fr);const t=win?' '+giveArt(z>9?3:z>3?2:1)+'.':'';bpAdd(win?100:30);
  NOTE[id]='+'+n+' '+coin()+' · +'+(fr+spare)+' '+gem()+(bpOn()?' · +'+(win?100:30)+' pts de pase':'')+(t?'<br>Tesoro:'+t:'')}
 save()}
function pvChanged(){if(!me()||!window.PCNet)return;
 for(const[id,x]of games()){
  if(x.st==='end'&&full(x))settle(id,x);
  const age=Date.now()-(x.ts||0);if((x.st==='end'&&age>3*864e5)||(x.st!=='end'&&age>2*864e5))net().FB.remove(ref(id)).catch(()=>{})}
 if(!inView()||TAB!==1)return;
 if(VIEW==='pvp'||VIEW==='battle'||VIEW==='home')draw()}
window.PXchanged=pvChanged;
function lobby(){const n=net(),e=ex();
 let h=`<div class="card"><b>Expedición cooperativa</b><br><small>Tú y tus amigos, un Pokémon cada uno (o dos el anfitrión en 3 contra 3 con un solo amigo). Dos tandas de salvajes y el jefe de la zona. Cada ronda actuáis todos, en el orden que queráis, y después atacan ellos.<br>Cada uno cobra sus premios: ${coin()}, ${gem()}, pase y, si cae el jefe, un artefacto.<br>Completadas ${e.pw||0} · Fallidas ${e.pl||0}</small></div>`;
 if(!S.player)return h+'<div class="card"><small>Entra con tu nombre y código para jugar en línea.</small></div>'+back();
 if(!window.PCNet)return h+'<div class="card"><small>Sube el pokechess.js nuevo para activar el juego en línea.</small></div>'+back();
 if(n.ERR)return h+`<div class="card"><small>Aviso: ${n.ERR}</small></div>`+back();
 if(!n.READY){window.PCNet.connect();return h+'<div class="card"><small>Conectando…</small></div>'+back()}
 const list=games().sort((a,b)=>(b[1].ts||0)-(a[1].ts||0));
 if(list.length)h+=`<div class="card"><b>Tus expediciones</b>${list.map(([id,x])=>{const lab=waitingIn(x)?(joined(x,me())?'Esperando compañeros':'Te han invitado'):x.st==='end'?(x.win==='w'?'Completada':'Fallida'):myTurn(x)?'Te toca':'Esperando';
  return `<div class="pcrow" style="justify-content:space-between;align-items:center"><span><b>${Z[x.z]?Z[x.z].n:''}</b> <small>con ${who(x).filter(k=>k!==me()).map(k=>nameOf(x,k)).join(' y ')} · ${lab}</small></span>${waitingIn(x)&&!joined(x,me())?`<span><button class="b" onclick="PokeExp.accept('${id}')">Unirme</button> <button class="b red" onclick="PokeExp.reject('${id}')">Rechazar</button></span>`:`<button class="b" onclick="PokeExp.openB('${id}')">${x.st==='end'?'Ver':'Abrir'}</button>`}</div>`}).join('')}</div>`;
 const fr=(so().fr||[]).filter(f=>!npcOf(slugOf(f)));CO_FR=fr;PICKF=PICKF.filter(f=>fr.includes(f)).slice(0,CN-1);
 const top=zoneOpen();if(CZ===null||CZ>top)CZ=top;
 const mine_=e.team.slice(0,CN===3&&PICKF.length<2?2:1),bt=Z[CZ].boss[2],seen=e.seen[Z[CZ].boss[0]];
 h+=`<div class="card"><b>Nueva expedición</b><div class="pcrow">${[2,3].map(k=>`<button class="b" ${CN===k?'style="outline:3px solid #222"':''} aria-pressed="${CN===k}" onclick="PokeExp.mode(${k})">${k} contra ${k}</button>`).join('')}</div>
 <select aria-label="Zona" onchange="PokeExp.zone(this.value)" style="width:100%">${Z.slice(0,top+1).map((z,i)=>`<option value="${i}" ${i===CZ?'selected':''}>${i+1}. ${z.n}</option>`).join('')}</select>
 <small>${seen?`Pasiva del jefe, ${LEAD[bt][0]}: ${LEAD[bt][1]}.`:'El jefe de esta zona aún es un misterio.'}</small><br>
 <small>Llevas (se cambia en Equipo):</small><div class="pxsix">${mine_.map(k=>`<span>${hic(k,1.2)}<small>${H[k][1]} ${ROM[tier(k)]}</small>${eqOf(k)?it(AR[eqOf(k)][0]):''}</span>`).join('')}</div>
 ${fr.length?`<small>Elige ${CN===2?'un compañero':'uno o dos compañeros'}:</small><div class="pcrow">${fr.map((f,i)=>`<button class="b" ${PICKF.includes(f)?'style="outline:3px solid #222"':''} aria-pressed="${PICKF.includes(f)}" onclick="PokeExp.friend(${i})">${esc(f)}</button>`).join('')}</div><div class="pcrow"><button class="b pcplay" ${!PICKF.length||mine_.length<(CN===3&&PICKF.length<2?2:1)?'disabled style="opacity:.5"':''} onclick="PokeExp.challenge()">Invitar</button></div>`:'<small>Añade amigos en la pestaña Amigos para invitarlos.</small>'}</div>
 <div class="card"><b>Auras de líder</b><br><small>Algunos Pokémon ayudan a sus compañeros mientras sigan en pie.</small>${Object.keys(ALLY).filter(k=>e.own[k]||avail(k)).map(k=>`<div class="lgr" style="cursor:default;${e.own[k]?'':'opacity:.5'}"><span class="lgi">${hic(k)}</span><span class="lgx"><b>${H[k][1]} · ${ALLY[k][0]}</b><small>${ALLY[k][1]}</small></span></div>`).join('')}</div>`;
 return h+back()}
function friend(i){const f=CO_FR[i];if(!f)return;const at=PICKF.indexOf(f);if(at>=0)PICKF.splice(at,1);else{PICKF.push(f);while(PICKF.length>CN-1)PICKF.shift()}draw()}
function challenge(){const n=net();if(!PICKF.length||!n.FB||!n.READY)return;const e=ex(),two=CN===3&&PICKF.length<2;if(two&&e.team.length<2)return;
 const r=n.FB.push(n.FB.ref(n.DB,'pokechess/g'));
 const data={g:'ex',co:1,r:2,n:CN,z:CZ,seed:rnd(2147483647),w:me(),wn:S.player,b:slugOf(PICKF[0]),bn:PICKF[0],from:me(),st:'inv',m:'',ts:Date.now(),t0:JSON.stringify(snap(e.team[0]))};
 if(PICKF[1]){data.c=slugOf(PICKF[1]);data.cn=PICKF[1]}if(two)data.t2=JSON.stringify(snap(e.team[1]));
 n.FB.set(r,data).then(()=>{n.LIVE[r.key]=n.LIVE[r.key]||data;PICKF=[];openB(r.key)}).catch(()=>alert('No se pudo enviar la invitación.'))}
function accept(id){const x=(net().LIVE||{})[id];if(!x||!waitingIn(x)||joined(x,me()))return;
 const mine_=JSON.stringify(snap(ex().team[0])),slot=owners(x).indexOf(me());
 net().FB.runTransaction(ref(id),y=>{if(!y)return y;if(y.st==='end'||y['t'+slot])return;y['t'+slot]=mine_;y.ts=Date.now();y.st=owners(y).every((o,i)=>y['t'+i])?'play':'inv';return y}).then(()=>openB(id)).catch(()=>alert('No se pudo aceptar la invitación.'))}
const reject=id=>net().FB.remove(ref(id)).then(()=>{delete net().LIVE[id];BID=null;VIEW='pvp';draw()}).catch(()=>alert('No se pudo enviar. Revisa la conexión.'));
function openB(id){BID=id;SEL=-1;PEND=null;SHOWN={id,n:((net().LIVE[id]||{}).m||'').split(' ').filter(Boolean).length};VIEW='battle';TAB=1;draw()}
/* huecos que puedo mover ahora: los míos y, si alguien lleva rato sin jugar, los suyos */
const canMove=(x,st)=>{const o=owners(x),r=ready(st),m=r.filter(i=>o[i]===me());return m.length?m:Date.now()-(x.ts||0)>WAIT?r:[]};
function move(kind,j){const x=(net().LIVE||{})[BID];if(!x||x.st!=='play')return;const st=stateOf(x);if(!st||!canMove(x,st).includes(SEL))return;
 const tx=SEL+'-'+kind+'-'+j,n=mvl(x).length;if(!coApply(st,tx))return;PEND=null;SEL=-1;
 net().FB.runTransaction(ref(BID),y=>{if(!y)return y;if(y.st!=='play'||mvl(y).length!==n)return;const list=mvl(y).concat(tx),r=coReplay(slots(y),y.z,y.seed|0,list);if(r.n!==list.length)return;y.m=list.join(' ');y.ts=Date.now();if(r.over){y.st='end';y.win=r.over.win?'w':'b';y.why=r.over.why}return y}).catch(()=>alert('No se pudo enviar. Revisa la conexión.'))}
function pvSel(i){SEL=i;PEND=null;draw()}
function aim(kind){const x=(net().LIVE||{})[BID];if(!x||x.st!=='play')return;const st=stateOf(x);if(!st||!canMove(x,st).includes(SEL))return;PEND=kind;
 if(kind==='s'&&H[st.al[SEL].k][5]==='heal')return move('s',0);
 const foes=up(st.en);if(foes.length===1)return move(kind,foes[0]);draw()}
function surrender(){const x=(net().LIVE||{})[BID];if(!x)return;if(waitingIn(x)){if(confirm('¿Cancelar la expedición?'))reject(BID);return}
 if(x.st==='play'&&confirm('¿Abandonar? Termina la expedición para todo el grupo.'))net().FB.runTransaction(ref(BID),y=>{if(!y)return y;if(y.st!=='play')return;y.st='end';y.win='b';y.why='abandono';y.ts=Date.now();return y}).catch(()=>alert('No se pudo enviar. Revisa la conexión.'))}
function battle(){const x=(net().LIVE||{})[BID];if(!x||!x.co){VIEW='pvp';return lobby()}
 const Zn=Z[x.z],foot=`<div class="pcrow"><button class="b" onclick="PokeExp.view('pvp')">Volver</button>${x.st!=='end'?`<button class="b red" onclick="PokeExp.surrender()">${waitingIn(x)?'Cancelar':'Abandonar'}</button>`:''}</div>`;
 if(waitingIn(x))return `<div class="card"><b>${Zn.n} · ${x.n} contra ${x.n}</b>${who(x).map(k=>`<div><small>${nameOf(x,k)}: ${joined(x,k)?'preparado':'pendiente'}</small></div>`).join('')}<small>Si alguien sigue pendiente después de aceptar, que recargue la página y vuelva a unirse.</small>${!joined(x,me())?`<div class="pcrow"><button class="b" onclick="PokeExp.accept('${BID}')">Unirme</button></div>`:''}</div>${foot}`;
 const st=stateOf(x);if(!st)return `<div class="card"><small>No se puede leer esta expedición. Actualiza la página.</small></div>${foot}`;
 const o=owners(x),over=x.st==='end',can=over||st.over?[]:canMove(x,st);
 if(can.length&&!can.includes(SEL)){SEL=can[0];PEND=null}
 const sel=can.length?st.al[SEL]:null,boss=st.en[0].boss?st.en[0]:null;
 const ally=(u,i)=>{const h=H[u.k],r=can.includes(i);return `<button class="pvu ${u.hp?'':'ko'} ${sel&&SEL===i?'on':''} ${r?'rd':''}" data-pv="a-${i}" ${r?`onclick="PokeExp.sel(${i})"`:''} aria-label="${h[1]}, ${u.hp} de ${u.max} PS"><span class="pvs">${spr(h[0],'mine',SHINY[u.k])}</span><b>${h[1]} ${ROM[u.t]}</b>${tchip(h[2])}${bar(u.hp,u.max)}<small>${u.hp}/${u.max}${u.a?' '+it(AR[u.a][0]):''}</small><small><b>${o[i]===me()?'Tú':nameOf(x,o[i])}</b>${!over&&st.acted.includes(i)?' ✓':''}</small><em>${u.pois?'Envenenado':u.guard?'En guardia':ALLY[u.k]?ALLY[u.k][0]:''}</em></button>`};
 const foe=(f,j)=>{const tgt=sel&&PEND&&f.hp>0;return `<button class="pvu ${f.hp?'':'ko'} ${tgt?'tg':''}" data-pv="e-${j}" ${tgt?`onclick="PokeExp.move('${PEND}',${j})"`:''} aria-label="${f.n}, ${f.hp} de ${f.max} PS"><span class="pvs">${spr(f.d,f.boss?'boss':'')}</span><b>${f.n}</b>${tchip(f.ty)}${bar(f.hp,f.max)}<small>${f.hp}/${f.max}</small><em>${f.stun?'Aturdido':f.burn?'Quemado':f.curse?'Maldito':f.boss?'Jefe':''}</em></button>`};
 const waiting=[...new Set(ready(st).map(i=>o[i]))].filter(k=>k!==me()).map(k=>nameOf(x,k)).join(' y ');
 let msg=over?`<b>${x.win==='w'?'¡Expedición completada!':'Expedición fallida'}</b> <small>(${x.why||''})</small>${NOTE[BID]?'<br><small>'+NOTE[BID]+'</small>':''}`
  :sel?(o[SEL]===me()?`<b>Te toca</b>`:`<b>Mueves por ${nameOf(x,o[SEL])}</b>`)+` <small>${PEND?'Toca al rival que quieres atacar.':''}</small>`:`<b>Esperando a ${waiting}</b><br><small>Si tarda más de 2 minutos, podrás mover por esa persona.</small>`;
 const act_=sel?(()=>{const h=H[sel.k],col=TY[h[2]][1];return `<div class="pxpsv"><b>${PSV[sel.k][0]}:</b> ${PSV[sel.k][1]}${auraLine(sel.k)}</div><div class="pxact"><button class="pxatk ${PEND==='a'?'aim':''}" style="background:${col}" onclick="PokeExp.aim('a')"><b>Atacar</b><small>Tipo ${TY[h[2]][0]}</small></button><button class="pxatk sp ${PEND==='s'?'aim':''}" style="background:${col}" ${sel.cd?'disabled':''} onclick="PokeExp.aim('s')"><b>${h[4]}</b><small>${sel.cd?'Lista en '+sel.cd+' ronda'+(sel.cd>1?'s':''):KD[h[5]][0]}</small></button></div>`})():'';
 return `<div class="card"><b>${Zn.n}</b> <small>Tanda ${st.wave+1} de ${CO.waves} · ronda ${st.turn+1}</small></div>
 <div class="pvf pxbg-${Zn.bg}"><div class="pvrow">${st.en.map(foe).join('')}</div><div class="pvrow">${st.al.map(ally).join('')}</div></div>
 ${boss&&boss.hp>0?`<div class="pxpsv"><b>${LEAD[boss.ty][0]}:</b> ${LEAD[boss.ty][1]}</div>`:''}
 <div style="text-align:center;margin:6px 0">${msg}</div>${act_}<div class="pxlog">${st.log.slice(-4).join('<br>')||'&nbsp;'}</div>${foot}`}
/* el botón de mover por un compañero aparece solo, sin tener que recargar */
setInterval(()=>{const x=(net().LIVE||{})[BID];if(VIEW==='battle'&&inView()&&!document.hidden&&x&&x.st==='play'&&!PEND){const st=stateOf(x);if(st&&canMove(x,st).length&&!document.querySelector('.pvu.on'))draw()}},15000);
/* animación de lo ocurrido desde la última vez que se pintó */
function pvAnim(){if(VIEW!=='battle')return;const x=(net().LIVE||{})[BID];if(!x||!x.co||x.st==='inv'||!full(x))return;const list=mvl(x);
 if(SHOWN.id!==BID||list.length<=SHOWN.n){SHOWN={id:BID,n:list.length};return}
 const from=Math.max(SHOWN.n,list.length-4);SHOWN={id:BID,n:list.length};
 const st=coStart(slots(x),x.z,x.seed|0),evs=[];list.forEach((m,i)=>{const w=st.wave;if(coApply(st,m)&&i>=from&&w===st.wave)evs.push(st.ev.slice())});
 evs.flat().forEach((v,k)=>setTimeout(()=>{const el=q(`[data-pv="${v.s}-${v.i}"]`);if(!el)return;
  if(v.a){const at=q(`[data-pv="${v.a[0]}-${v.a[1]}"]`);if(at){const[ax,ay]=mid(at),[bx,by]=mid(el);lunge(at,(bx-ax)*.35,(by-ay)*.35)}}
  floatTxt(el,v.txt,v.good?'#4ddb6e':v.burn?'#ff9a3c':'#ff5b4d',v.crit);if(!v.good){shake(el);blink(el)}},k*320))}

window.PokeExp={tab:i=>{TAB=i;PULL=null;MSG='';VIEW='home';draw()},view:v=>{VIEW=v;if(v!=='play')MSG='';draw()},open:()=>{TAB=1;VIEW='home';PULL=null;MSG='';const go_=COOP&&window.PXNEXT;window.PXNEXT=null;if(go_){openB(go_)}else draw();if(S.player&&window.PCNet){window.PCNet.connect();pvChanged()}},
 mode:k=>{CN=k;draw()},zone:z=>{CZ=+z;draw()},friend,challenge,accept,reject,openB,sel:pvSel,aim,move,surrender,_co:{coReplay,coStart,coApply,ready,ALLY,LEAD,snap,CO},
 begin:z=>{const e=ex();if(e.run||(z>0&&!e.clr[z-1])||(z<0&&!e.clr[INF_Z]))return;VIEW='play';begin(z)},step:walk,boon,deal,act:turn,up:upgrade,pick,equip,pull,buy,relic,pack,ny:buyNy,list:id=>{LIST=LIST===id?null:id;PULL=null;draw()},bp:bpClaim,
 quit:()=>{const r=ex().run;if(r&&confirm('¿Abandonar? Conservas las monedas, fragmentos y tesoros ya recogidos.'))finish('Has salido de la mazmorra'+(r.inf?' en el piso '+r.f:'')+' con '+r.got+' monedas y '+(r.fr||0)+' fragmentos.')},_h:H,_z:Z,_ar:AR,_ex:ex,_step:step,_act:act};
})();
