/* SmartRotom · Datos de Pokémon (modo Videojuego / DND), fichas y exportación a .pk9
   Los Pokémon guardados NO se modifican: la ficha se calcula a partir de su identificador (u)
   y solo lo que edite el DM se guarda aparte, en p.x. */
(()=>{
const VER=5;
/* marca de región de los Pokémon atrapados en la campaña */
const REGION='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAABACAYAAACunKHjAAAGuElEQVR42uWby4scVRTGf1XdM5PJGKNGIxoXkoXERR5mpckwghkXRtBAHuBSDLPxD8g/IGQfMKgIWbpyI4gMGlcGzUaNSRBCEkRQEZ3ueXRPT3dXV7no78rx2j3T04+qmknBpaq7uuue89W5p875zqmA0W0FIAFifX4EeAmYBg4BzwKPAhM6XwfKwC/AT8A3wLfAos6HQAC02CJbIBDcdgy4DNwB1gROpOMqsKJR1XeRfrOm/1zWNSzAQd5BCM3xceBzoGkUW9JdX9TxErBsxpLOlXXsgGvqWse7zJWrzVnBLuCSTD3xFOuk/LJ3zo5FoKR9omte0hx4lpeLraj9IeCGB8CyUX4VaMj8W2Y09b0bdaAGVAwoZQPIDc1l584NCLPAgpRc8ABYk9NM+hhN+RB3LTvHbF7AKBgQqrrjZWPyNd3xZMARG+tY1nJZ1ZyzWS8T56wOS/lV4wuqxvsPa7Q8v2LnPJyVAw006W7glsy3JAHrQwbAjobnbEua+5ZkCdN+tDoz/EACOp/QHCEI1mc4/7OiuRPJkuoScRPNyPxdTFBPAYTEBGQrxjIW9d1MmmA48/tak5fkE5KUR+T5i0gyBWn4Cof0CTkvZw3NDIDwfUZZMp3oxyr6Re68/htrn9Wja0wxRGL0Od+v99/MbxPgSWWHD8kci8DODGOZpuIVF1hVFHX+aWQeqkW4u/4ysFdmSQ4ywaJkCCTTXsm4qeXRz9KY1j7JCRDOOSZGpulB0uZelkUBOGh8Q97Sf+e3DhpiKNhMwrQR2rFhhp42y8IyUFlvzhoakrHlEUXxev6isIFPsH8+CLwFvAmMy2OP6XeFHCwPK8+k8pBVOc3Eow837Rh3AHPiDysZxQr9ZKruuCLZ56RLzw7URmUnDckSGcYo9kZelPeHC7QiQ+ac9KLjDUF4TxdrKKkpK7av5RSIToCsmDykJF1i6dYVDMs8f6iLljUq5iLJFhktj+ZbNtRhIh07MuIOhIsmrV6Ss9lKAPjW0VBCaDkMl7Zf9H2GOzhlLMGBkGyT0fSoPmcZpxwGLjR9GPge2CeitQBMbYVCyibjjDWTKU8AvwNHgWUXmr4D7JcZBXrUbCcQnB+cVKwRyPHvl+6JixV+1Hpa3GZLopvvWJGuDem+I1SCckAIhaYou123QDo6qzgATIeqC0zokVPMc01xyKm7y6EmgNkQOCIQgjzWEkecuiPdj4R6UkRpkZ45AyOQ7vtCPSZjc+JBAgLpPhVupQ6UEQLSChVyFjyq60HaQmAhBO4qyIgfMCDcjR8D7obANXMy62XimkbSBALgWgjMa3mMy4NmpXzicY+j3mLpvADMh8B92jXDKQkUZdSF5/bjKcwZSdcp6X4f0wIYGSJmFKzRIP8fdtNJxRSOj/l8xBX96G8lI8NMcAZJ5GriEWpDIonWpGMinf/FINR4nHaDZ0McX2sIIFSV5dWGAIRrDFnrU7ZY11qQjnekcwiEgVchegH4inaBtyrCptDnGqxrPy4eYJCtpjUdmOpVQclTYQNWOjY+oS7dKko2f3C6Bx5v2QJeBD6lXS0qia/Y0UMe4kjTuql+FYcAggUjMk+a0MsZOqUIianSxcBjYqVOA98Znf/3R3diP/AR7aaLuuEqih76ljV25rpbiMc6Hua2pPl3mWb1bjmSLUdOyTKv0i723Lcg0EMZcA647TmaFUONL+qz7Z+aBz7R0moxXIq+qmvP89+umYrXulzxZLotXbqWOoN14m+H5iTwOvCGiM6nhHBohPtN5O8VYA/wscwwGWJG665Vot0VswC8Lb/2jGQqGCf9h2T6jHZDe62Dbj13zPjmMy7fsUfMTk2Por9kLa8CX2y2JN8HGC3gNeBL+a8n9ASYlCUsyBc01tGl78hvo6fHOc85jbKK5eKJcz3cyJG83xGYuKNgiN6zRsBWSiU9N9dZyTBhHqWpduCOaX8mZRA6gXHGkyn1VxNOe+9dZFHsdeN02q8shAaEKEMQfDAiA0ZqnbevaOI4YxD8ZRJJtpH3Y7uLXzVl97yU8lwPx9V+gOh3PdVNaOszS0mXbrf1Xon0Gaukhy7hoMM+kGypdeYfBe7lsMB7T7JtuljVz7PWWcFO4DkTTxQ1xsx3jnorepno88C7XvTpjt8HfvYyzkim77LblqEVI/PdHZFAQVrc56BeeZJ254pP5S0PIW0PB4kH+mGAgx7KhEEXQevATfGFsXFuN3VuvEtHb9IDPR+nCQQDVMaKEvY67ZfmYwPQdWMhWZQWyOLFuJkOzm4mr686j9rHXAB+1biQ5cvv/wBHP+HcinodeQAAAABJRU5ErkJggg==';
const TES={normal:'Normal',fire:'Fuego',water:'Agua',electric:'Eléctrico',grass:'Planta',ice:'Hielo',fighting:'Lucha',poison:'Veneno',ground:'Tierra',flying:'Volador',psychic:'Psíquico',bug:'Bicho',rock:'Roca',ghost:'Fantasma',dragon:'Dragón',dark:'Siniestro',steel:'Acero',fairy:'Hada'};
const TCO={normal:'#9099a1',fire:'#ff9c54',water:'#4d90d5',electric:'#e8b800',grass:'#55b354',ice:'#59c4b6',fighting:'#ce416b',poison:'#aa6bc8',ground:'#d97746',flying:'#7e98d4',psychic:'#f97176',bug:'#85a82a',rock:'#b3a476',ghost:'#5269ac',dragon:'#0b6dc3',dark:'#5a5366',steel:'#5a8ea1',fairy:'#e377d6'};
const TID=['normal','fighting','flying','poison','ground','rock','bug','ghost','steel','fire','water','grass','electric','psychic','ice','dragon','dark','fairy'];
const NAT=['Fuerte','Huraña','Audaz','Firme','Pícara','Osada','Dócil','Plácida','Agitada','Floja','Miedosa','Activa','Seria','Alegre','Ingenua','Modesta','Afable','Mansa','Tímida','Alocada','Serena','Amable','Grosera','Cauta','Rara'];
const SN=['PS','Ataque','Defensa','At. Esp.','Def. Esp.','Velocidad'];
const BALL=[[4,'Poké Ball'],[3,'Superball'],[2,'Ultraball'],[1,'Master Ball'],[5,'Safari Ball'],[12,'Honor Ball'],[11,'Lujo Ball']];
/* ---- fakemon (documento del DM). Stats en orden PS, Atq, Def, AtE, DfE, Vel. No existen en los juegos: no se exportan ---- */
const FK={
'6par':{t:['fire','rock'],b:[100,129,98,64,78,65],ab:['Mar Llamas'],ha:'Roca Volcánica',h:17,w:1545,g:31,cat:'Magma',
 abd:{'Roca Volcánica':'Los movimientos de tipo Roca que hagan contacto tienen un 50% de provocar quemaduras.'},
 sig:[['Cola Magma','rock','Físico · 65 · Prec. 100 · PP 10','Ataca con su candente cola pétrea. Contra entrenadores fuerza el cambio del Pokémon rival; su potencia se duplica si el objetivo está quemado (prioridad -6).']],
 lv:'0:Cola Magma,1:Arañazo,1:Gruñido,1:Ascuas,1:Pantalla de Humo,1:Onda Ígnea,1:Lanzarrocas,12:Antiaéreo,19:Colmillo Ígneo,24:Trampa Rocas,30:Cólera Ardiente,39:Avalancha,46:Infierno,54:Envite Ígneo,62:Testarazo',
 mt:'Derribo,Cara Susto,Protección,Colmillo Ígneo,Púas,Giro Fuego,Imagen,Terratemblor,Meteoros,Tumba Rocas,Nitrocarga,Cola Dragón,Aguante,Día Soleado,Tormenta de Arena,Excavar,Demolición,Garra Umbría,Tajo Aéreo,Golpe Cuerpo,Puño Fuego,Puño Trueno,Sonámbulo,Garra Dragón,Descanso,Avalancha,Danza Espada,Vuelo,Terremoto,Poder Pasado,Pulimento'},
'25par':{t:['electric','fairy'],b:[45,90,85,85,60,65],ab:['Pika-festín'],h:4,w:140,g:127,cat:'Ratón',
 abd:{'Pika-festín':'Usa las bayas de 25% PS ya al 50%; cada baya cura además 1/3 de los PS. 50% de recuperar la baya usada al final del turno (siempre con Campo Eléctrico).'},
 sig:[['Rayo Rechoncho','electric','Especial · 95 · No falla · PP 15','Rayo de color caramelo. Después, se come al instante una baya equipada (suya, aliada o rival) al azar.'],['Asalto Baya','fairy','Físico · 150 · Prec. 100 · PP 15','Golpea con una baya-mazo: 20% de retroceso o 20% de parálisis. No puede usarse dos veces seguidas. Permite megaevolucionar a Mega Pikachu P.']],
 lv:'1:Moflete Estático,1:Maquinación,1:Encanto,1:Beso Dulce,1:Camaradería,1:Látigo,1:Impactrueno,1:Gruñido,4:Onda Trueno,8:Relajo,12:Bola Voltio,16:Bostezo,20:Chispa,24:Señuelo,28:Beso Drenaje,32:Chispazo,36:Rayo Rechoncho,40:Placaje Eléctrico',
 mt:'Derribo,Encanto,Llanto Falso,Agilidad,Protección,Ladrón,Voz Cautivadora,Abrecaminos,Rayo Carga,Imagen,Meteoros,Beso Drenaje,Lanzamiento,Aguante,Voltiocambio,Danza Lluvia,Excavar,Demolición,Golpe Cuerpo,Puño Trueno,Sonámbulo,Bola Voltio,Reflejo,Pantalla de Luz,Hierba Lazo,Onda Trueno,Descanso,Onda Anómala,Sustituto,Otra Vez,Surf,Rayo,Carantoña'},
'43par':{t:['grass','fairy'],b:[60,40,40,75,66,40],ab:['Velo Aroma'],ha:'Fuga',h:4,w:45,g:127,cat:'Fruto',
 lv:'1:Absorber,1:Desarrollo,4:Voz Cautivadora,8:Dulce Aroma,12:Megaagotar,14:Beso Drenaje,16:Aromaterapia,18:Gigadrenado,20:Fuerza Lunar,24:Campo de Hierba,28:Luz Lunar,32:Danza Pétalo,44:Brillo Mágico',
 mt:'Encanto,Protección,Bomba Ácida,Abrecaminos,Imagen,Hoja Mágica,Carga Tóxica,Aguante,Día Soleado,Semilladora,Sonámbulo,Bomba Germen,Hierba Lazo,Descanso,Danza Espada,Sustituto,Gigadrenado,Energibola,Refuerzo,Campo de Hierba,Bomba Lodo,Lluevehojas,Rayo Solar,Tóxico,Fitoimpulso'},
'448par':{t:["fighting","steel"],b:[70,110,70,115,70,90],ab:['Fuerte Afecto'],h:12,w:540,g:31,cat:'Aura',
 abd:{'Fuerte Afecto':'Al debilitar a un oponente, Lucario experimenta la Metamorfosis afectiva y cambia a Lucario-(ENTRENADOR). Transformado, Esfera Aural pasa de 80 a 90 de potencia y tiene un 20% de bajar la Defensa Especial del objetivo. Recupera su forma al acabar el combate o al debilitarse. No puede suprimirse, copiarse ni cambiarse, ni se pasa al criar.'},
 lv:'1:Esfera Aural,1:Copión,1:Amago,1:Refuerzo,1:Golpe Roca,1:Garra Metal,1:Onda Vacío,1:Detección,1:Inversión,1:Chirrido,1:Ataque Rápido,1:Sacrificio,12:Gota Vital,16:Contraataque,20:Avivar,24:Palmeo,28:Paz Mental,32:Eco Metálico,36:Anticipo,40:Ataque Óseo,44:Danza Espada,48:Pulso Cura,52:Puño Meteoro,56:Velocidad Extrema,60:A Bocajarro',
 mt:'Derribo,Agilidad,Cara Susto,Protección,Hidropulso,Patada Baja,Abrecaminos,Imagen,Golpe Aéreo,Terratemblor,Garra Metal,Meteoros,Tumba Rocas,Puntapié,Lanzamiento,Aguante,Día Soleado,Danza Lluvia,Excavar,Demolición,Cabezazo Zen,Garra Umbría,Corpulencia,Golpe Cuerpo,Puño Trueno,Puño Hielo,Sonámbulo,Puño Drenaje,Metrónomo,Puya Nociva,Descanso,Avalancha,Danza Espada,Foco Resplandor,Pulso Umbrío,Sustituto,Defensa Férrea,Triturar'},
'447par':{t:["fighting"],b:[40,70,40,35,40,60],ab:['Sincronía'],h:7,w:202,g:31,cat:'Emanación',
 abd:{'Sincronía':'Si queda quemado, paralizado o envenenado, el rival sufre el mismo estado.'},
 lv:'1:Ataque Rápido,4:Aguante,8:Amago,12:Garra Metal,16:Avivar,20:Golpe Roca,24:Onda Vacío,28:Chirrido,32:Anticipo,36:Palmeo,40:Danza Espada,44:Refuerzo,48:Copión,52:Sacrificio,56:Inversión',
 mt:'Derribo,Agilidad,Cara Susto,Protección,Hidropulso,Patada Baja,Abrecaminos,Imagen,Golpe Aéreo,Terratemblor,Garra Metal,Meteoros,Tumba Rocas,Puntapié,Lanzamiento,Aguante,Día Soleado,Danza Lluvia,Excavar,Demolición,Cabezazo Zen,Garra Umbría,Corpulencia,Golpe Cuerpo,Puño Trueno,Puño Hielo,Sonámbulo,Puño Drenaje,Metrónomo,Puya Nociva,Descanso,Avalancha,Danza Espada,Foco Resplandor,Pulso Umbrío,Sustituto,Defensa Férrea,Triturar'},
'813par':{t:["fire"],b:[50,71,40,40,40,69],ab:['Pies Rápidos'],h:3,w:45,g:31,cat:'Conejo',
 abd:{'Pies Rápidos':'Cuando sufre un problema de estado, sube su velocidad.'},
 lv:'1:Placaje,1:Gruñido,6:Ascuas,8:Ataque Rápido,12:Doble Patada,17:Nitrocarga,20:Agilidad,24:Golpe Cabeza,28:Contraataque,32:Bote,36:Doble Filo',
 mt:'Doble Patada,Ataque Arena,Golpe Cabeza,Placaje,Derribo,Doble Filo,Gruñido,Ascuas,Lanzallamas,Patada Baja,Contraataque,Giro Fuego,Agilidad,Ataque Rápido,Llamarada,Meteoros,Patada Salto Alta,Descanso,Superdiente,Sustituto,Inversión,Protección,Aguante,Sonámbulo,Relevo,Día Soleado,Onda Ígnea,Fachada,Mofa,Refuerzo,Sofoco,Bote,Ida y Vuelta,Golpe Bajo,Envite Ígneo,Colmillo Ígneo,Lanzamugre,Bola Voltio,Nitrocarga,Puntapié,Acróbata,Voto Fuego,Envidia Ardiente,Teraexplosión,Abrecaminos,Cólera Ardiente'},
'814par':{t:["fire"],b:[65,86,60,55,60,94],ab:['Pies Rápidos'],h:6,w:90,g:31,cat:'Conejo',
 abd:{'Pies Rápidos':'Cuando sufre un problema de estado, sube su velocidad.'},
 lv:'1:Placaje,1:Gruñido,1:Ascuas,1:Ataque Rápido,12:Doble Patada,19:Nitrocarga,24:Agilidad,30:Golpe Cabeza,36:Contraataque,42:Bote,48:Doble Filo',
 mt:'Danza Espada,Doble Patada,Golpe Cabeza,Placaje,Derribo,Doble Filo,Gruñido,Ascuas,Lanzallamas,Patada Baja,Contraataque,Giro Fuego,Agilidad,Ataque Rápido,Llamarada,Meteoros,Descanso,Superdiente,Sustituto,Inversión,Protección,Aguante,Sonámbulo,Relevo,Día Soleado,Onda Ígnea,Fachada,Mofa,Refuerzo,Meteorobola,Sofoco,Corpulencia,Bote,Disparo Lodo,Ida y Vuelta,Envite Ígneo,Colmillo Ígneo,Lanzamugre,Bola Voltio,Nitrocarga,Puntapié,Acróbata,Voto Fuego,Envidia Ardiente,Teraexplosión,Abrecaminos,Cólera Ardiente'},
'815par':{t:["fire"],b:[80,116,75,65,75,119],ab:['Fuerte Afecto'],h:14,w:330,g:31,cat:'Delantero',
 abd:{'Fuerte Afecto':'Al debilitar a un oponente, Cinderace experimenta la Metamorfosis afectiva y cambia a Cinderace-(ENTRENADOR). Transformado, Balón Ígneo pasa de 120 a 130 de potencia y tiene un 20% de bajar la Defensa del objetivo. Recupera su forma al acabar el combate o al debilitarse. No puede suprimirse, copiarse ni cambiarse, ni se pasa al criar.'},
 lv:'0:Balón Ígneo,1:Placaje,1:Gruñido,1:Ascuas,1:Ataque Rápido,1:Amago,12:Doble Patada,19:Nitrocarga,24:Agilidad,30:Golpe Cabeza,38:Contraataque,46:Bote,54:Doble Filo,62:Cambio de Cancha',
 mt:'Puño Fuego,Danza Espada,Doble Patada,Golpe Cabeza,Placaje,Derribo,Doble Filo,Gruñido,Ascuas,Lanzallamas,Hiperrayo,Patada Baja,Contraataque,Giro Fuego,Agilidad,Ataque Rápido,Llamarada,Meteoros,Descanso,Superdiente,Sustituto,Inversión,Protección,Bofetón Lodo,Aguante,Sonámbulo,Relevo,Día Soleado,Bola Sombra,Onda Ígnea,Fuego Fatuo,Fachada,Mofa,Refuerzo,Anillo Ígneo,Meteorobola,Sofoco,Corpulencia,Bote,Disparo Lodo,Amago,Ida y Vuelta,Lanzamiento,Envite Ígneo,Onda Certera,Gigaimpacto,Colmillo Ígneo,Cabezazo Zen,Lanzamugre,Cabeza de Hierro,Antiaéreo,Bola Voltio,Nitrocarga,Puntapié,Acróbata,Voto Fuego,Alarido,Cambio de Cancha,Balón Ígneo,Envidia Ardiente,Motivación,Arenas Ardientes,Teraexplosión,Abrecaminos,Cólera Ardiente'}};

/* ---- carga diferida de los datos ---- */
const LD={};
const load=(f,g)=>window[g]?Promise.resolve():LD[f]||(LD[f]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=f+'?v='+VER;s.onload=()=>ok();s.onerror=()=>{delete LD[f];s.remove();no(new Error(f))};document.head.appendChild(s)}));

/* ---- ficha: valores fijos derivados de u + ediciones del DM (p.x) ---- */
function rng(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
 let a=h>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return(t^t>>>14)>>>0}}
const hex4=x=>x>>>0;
function key(p){const k=String(pi(p));return (window.PKD&&PKD.s[k])||FK[k]?k:String(p.i)}
/* movimientos: gana el cambio más reciente entre el del DM (p.x) y el del jugador (S.mvs) */
function chosen(p,m,own){const x=p.x||{},o=own!==undefined?own:(S.mvs||{})[p.u];
 return o&&o[m]&&(o['t'+m]||0)>(x['t'+m]||0)?o[m]:x[m]||null}
function sheet(p,owner,own){
 const r=rng('ficha|'+p.u),x=p.x||{};
 const ec=hex4(r()),pid=hex4(r()),iv=[0,0,0,0,0,0].map(()=>r()%32),nat=r()%25,slot=r()%2?1:2,hs=r()%256,ws=r()%256,sc=r()%256;
 const ot=(x.ot||owner||'DM').slice(0,12),t=rng('ot|'+ot.toLowerCase()),id32=t();
 return {ec,pid,iv:x.iv||iv,ev:x.ev||[0,0,0,0,0,0],nat:x.nat!=null?x.nat:nat,slot:x.ab||slot,sh:!!x.sh,hs,ws,sc,ball:x.ball||4,
  ot,tid:id32&0xffff,sid:id32>>>16,date:x.date||'2026-12-25',lv:Math.min(100,Math.max(1,lv(p)*5)),gen:gen(p),mv:chosen(p,'mv',own),dm:chosen(p,'dm',own),tera:x.tera!=null?x.tera:null}}
const spOf=k=>FK[k]||PKD.s[k];
function defMoves(k,L){
 if(FK[k]){const a=FK[k].lv.split(',').map(s=>s.split(':')).filter(x=>+x[0]<=L).map(x=>x[1]);return [...new Set(a)].slice(-4)}
 const a=PKD.s[k].l.filter(x=>x[0]<=L).map(x=>x[1]).filter(m=>PKD.m[m]);return [...new Set(a)].slice(-4)}
const movesOf=(k,f)=>{const L=f.mv&&f.mv.filter(m=>FK[k]?typeof m=='string':PKD.m[m]);return L&&L.length?L:defMoves(k,f.lv)};
function statsOf(k,f){const b=spOf(k).b,L=f.lv,up=Math.floor(f.nat/5),dn=f.nat%5,ORD=[1,2,5,3,4];
 return b.map((B,i)=>{const core=Math.floor((2*B+f.iv[i]+Math.floor(f.ev[i]/4))*L/100);
  if(i==0)return B==1?1:core+L+10;
  let m=100;if(up!=dn){if(ORD[up]==i)m=110;if(ORD[dn]==i)m=90}
  return Math.floor((core+5)*m/100)})}
/* habilidad: 1, 2 u 3 (oculta) */
function abil(k,f){const S=spOf(k);
 if(FK[k]){const h=f.slot==3&&S.ha;const n=h?S.ha:S.ab[0];return {n,h:!!h}}
 const id=S.a[f.slot==3?2:f.slot-1];return {n:PKD.a[id]||'—',id,h:f.slot==3}}

/* ---- exportación PK9 (344 bytes) ---- */
const ORDER=[[0,1,2,3],[0,1,3,2],[0,2,1,3],[0,3,1,2],[0,2,3,1],[0,3,2,1],[1,0,2,3],[1,0,3,2],[2,0,1,3],[3,0,1,2],[2,0,3,1],[3,0,2,1],[1,2,0,3],[1,3,0,2],[2,1,0,3],[3,1,0,2],[2,3,0,1],[3,2,0,1],[1,2,3,0],[1,3,2,0],[2,1,3,0],[3,1,2,0],[2,3,1,0],[3,2,1,0]];
function why(p){const k=key(p);if(FK[k])return 'Es un fakemon: no existe en los videojuegos.';const S=PKD.s[k];
 if(!S)return 'No hay datos de esta forma.';if(!S.sv)return 'Esta especie o forma no está en Escarlata/Púrpura.';return ''}
function crypt(d,from,to,seed){let s=seed>>>0;for(let o=from;o<to;o+=2){s=(Math.imul(0x41C64E6D,s)+0x6073)>>>0;d[o]^=(s>>>16)&255;d[o+1]^=(s>>>24)&255}}
function pk9(p,owner,own){
 if(why(p))throw new Error(why(p));
 const k=key(p),f=sheet(p,owner,own),S=PKD.s[k],d=new Uint8Array(344),v=new DataView(d.buffer);
 const u8=(o,x)=>d[o]=x,u16=(o,x)=>v.setUint16(o,x,true),u32=(o,x)=>v.setUint32(o,x>>>0,true);
 const str=(o,s)=>{[...s].slice(0,12).forEach((c,i)=>u16(o+i*2,c.charCodeAt(0)))};
 /* PID coherente con la marca shiny */
 let pid=f.pid;const xr=(((pid>>>16)^(pid&0xffff)^f.tid^f.sid)>>>0);
 if(f.sh)pid=((((f.tid^f.sid^(pid&0xffff))&0xffff)<<16)|(pid&0xffff))>>>0;
 else if(xr<16)pid=(pid^0x10000000)>>>0;
 const nick=(p.k||'').trim(),name=nick||S.n;
 const ab=abil(k,f),mv=movesOf(k,f),st=statsOf(k,f);
 u32(0,f.ec);u16(8,S.i);u16(0x0C,f.tid);u16(0x0E,f.sid);u32(0x10,PKD.x[S.x][f.lv-1]);
 u16(0x14,ab.id);u8(0x16,f.slot==3?4:f.slot);u32(0x1C,pid);u8(0x20,f.nat);u8(0x21,f.nat);
 /* género: respeta el de la web salvo que la especie no lo permita */
 const g=S.g==255?2:S.g==254?1:S.g==0?0:f.gen=='F'?1:0;
 u8(0x22,g<<1);u8(0x24,S.f);
 const sw=a=>[a[0],a[1],a[2],a[5],a[3],a[4]];
 sw(f.ev).forEach((e,i)=>u8(0x26+i,e));
 u8(0x48,f.hs);u8(0x49,f.ws);u8(0x4A,f.sc);
 str(0x58,name);
 mv.forEach((m,i)=>{u16(0x72+i*2,m);u8(0x7A+i,PKD.m[m][5])});
 u16(0x8A,st[0]);
 let iv=0;sw(f.iv).forEach((n,i)=>iv+=n*Math.pow(2,5*i));if(nick)iv+=Math.pow(2,31);u32(0x8C,iv);
 u8(0x94,f.tera!=null?f.tera:TID.indexOf(S.t[0]));u8(0x95,19);
 u8(0xCE,50);u8(0xD4,0xFF);u8(0xD5,7);
 str(0xF8,f.ot);u8(0x112,S.fr);
 const [Y,M,D2]=f.date.split('-').map(Number);u8(0x11C,Y-2000);u8(0x11D,M);u8(0x11E,D2);
 u8(0x11F,f.lv);u16(0x122,6);u8(0x124,f.ball);u8(0x125,f.lv);
 u8(0x148,f.lv);[st[0],st[1],st[2],st[5],st[3],st[4]].forEach((s,i)=>u16(0x14A+i*2,s));
 let sum=0;for(let o=8;o<328;o+=2)sum=(sum+v.getUint16(o,true))&0xffff;u16(6,sum);
 /* barajado de bloques y cifrado */
 const plain=d.slice(8,328),o=ORDER[((f.ec>>>13)&31)%24];
 for(let i=0;i<4;i++)d.set(plain.subarray(i*80,i*80+80),8+o[i]*80);
 crypt(d,8,328,f.ec);crypt(d,328,344,f.ec);
 return d}

/* ---- interfaz ---- */
let V=null; /* {list, i, owner, di (índice del entrenador en el DM) , mode, edit} */
const css=`#pkf{position:fixed;inset:0;z-index:200;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}
#pkf .w{max-width:600px;margin:auto;padding:10px 12px 90px}
#pkf .hd{border-radius:12px;color:#fff;padding:10px;text-shadow:0 1px 2px #0007;position:relative;overflow:hidden}
#pkf .hd .r{display:flex;align-items:center;gap:8px}#pkf .hd .r b{flex:1;font-size:19px}
#pkf .art{display:flex;justify-content:center;align-items:center;height:210px}#pkf .art img{height:220px;max-width:100%;object-fit:contain;image-rendering:pixelated}
#pkf .tag{border:2px solid #fff;border-radius:6px;padding:1px 7px;font-size:12px}
#pkf .ty{display:inline-block;color:#fff;border-radius:6px;padding:4px 16px;font-size:14px;margin-right:4px}
#pkf .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}
#pkf .mv{display:flex;align-items:center;gap:8px;border-radius:20px;border:1px solid var(--bd);padding:3px 12px 3px 3px;margin:6px 0;background:#fff}
#pkf .mv i{font-style:normal;color:#fff;border-radius:16px;padding:5px 8px;font-size:11px;min-width:72px;text-align:center}
#pkf .mv span{flex:1;font-size:14px}
#pkf .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center}
#pkf .pill{border:1px solid var(--bd);border-radius:20px;padding:7px;background:#fff;font-size:14px}
#pkf .g2{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:14px}
#pkf .six{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;font-size:12px}
#pkf .six input{text-align:center;padding:6px 0}
#pkf .six div{border:1px solid var(--bd);border-radius:8px;padding:4px 0;background:#fff}#pkf .six b{display:block;font-size:17px}
#pkf .nav{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--bd);display:flex;justify-content:center;gap:8px;padding:6px}
#pkf p{margin:8px 0}`;
function ui(){if(g('pkf'))return g('pkf');const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 const e=document.createElement('div');e.id='pkf';document.body.appendChild(e);return e}
function close(){const e=g('pkf');if(e)e.remove();document.body.style.overflow='';V=null}
function art(p,k,sh){
 if(FK[k]&&!(FORM[k]&&FORM[k][5]))return `<img src="images/formas/${k}.${k=='43par'?'PNG':'png'}" alt="">`;
 const F=FORM[k],id=F?F[0]:p.i;
 return `<img src="${PA}${sh?'shiny/':''}${id}.png" alt="">`}
const tb=t=>`<span class="ty" style="background:${TCO[t]||'#888'}">${TES[t]||t}</span>`;
function radar(st){const cx=130,cy=105,R=62,max=Math.max(100,...st),
 ORD=[0,1,2,5,4,3],pt=(i,f)=>{const a=-Math.PI/2+i*Math.PI/3;return [cx+Math.cos(a)*R*f,cy+Math.sin(a)*R*f]},
 poly=f=>ORD.map((_,i)=>pt(i,f(i)).map(n=>n.toFixed(1)).join(',')).join(' ');
 return `<svg viewBox="0 0 260 215" style="width:100%;max-width:340px;display:block;margin:auto">
 <polygon points="${poly(()=>1)}" fill="none" stroke="#3ab0a0" stroke-width="2"/>${ORD.map((_,i)=>{const q=pt(i,1);return `<line x1="${cx}" y1="${cy}" x2="${q[0]}" y2="${q[1]}" stroke="#3ab0a0" stroke-opacity=".4"/>`}).join('')}
 <polygon points="${poly(i=>Math.max(.08,st[ORD[i]]/max))}" fill="#3b7ddd" fill-opacity=".8"/>
 ${ORD.map((s,i)=>{const q=pt(i,1.38),x=q[0],y=q[1];return `<text x="${x}" y="${y-2}" text-anchor="middle" font-size="12" fill="#178a7c">${SN[s]}</text><text x="${x}" y="${y+13}" text-anchor="middle" font-size="13" fill="currentColor">${st[s]}</text>`}).join('')}</svg>`}
function mvInfo(k,m){
 if(FK[k]){const s=(FK[k].sig||[]).find(x=>x[0]==m);if(s)return {n:m,t:s[1],s:s[2]};const id=byName(m);return id?mvInfo('0',id):{n:m,t:null,s:''}}
 const M=PKD.m[m];return {n:M[0],t:M[1],s:(M[2]==1?'Estado':M[2]==2?'Físico':'Especial')+(M[3]?' · '+M[3]:'')+' · PP '+M[5]}}
let BN=null;const byName=n=>{if(!BN){BN={};for(const i in PKD.m)BN[PKD.m[i][0].toLowerCase()]=+i}const q=n.toLowerCase();return BN[{'látigo':'agitacola','imagen':'doble equipo','foco resplandor':'cañón resplandor'}[q]||q]};
const mvRow=o=>`<div class="mv"><i style="background:${TCO[o.t]||'#888'}">${TES[o.t]||'—'}</i><span>${esc(o.n)}<br><small>${esc(o.s||'')}</small></span></div>`;

function videojuego(p,k,f){const S=spOf(k),st=statsOf(k,f),ab=abil(k,f),id=String((f.sid*65536+f.tid)%1000000).padStart(6,'0'),w=why(p);
 return `<div class="card">${radar(st)}${movesOf(k,f).map(m=>mvRow(mvInfo(k,m))).join('')||'<small>Sin movimientos.</small>'}${movBtn}
 <div class="two"><div><small>Habilidad</small><div class="pill">${esc(ab.n)}${ab.h?' (oculta)':''}</div></div><div><small>Naturaleza</small><div class="pill">${NAT[f.nat]}</div></div></div>
 ${FK[k]&&S.abd&&S.abd[ab.n]?`<p><small>${esc(S.abd[ab.n])}</small></p>`:''}
 <div class="two" style="margin-top:8px"><div class="pill"><small>EO</small> ${esc(f.ot)}</div><div class="pill"><small>N.º ID</small> ${id}</div>
 <div class="pill"><small>Altura</small> ${(S.h/10).toFixed(1)} m</div><div class="pill"><small>Peso</small> ${(S.w/10).toFixed(1)} kg</div>
 <div class="pill"><small>Ball</small> ${(BALL.find(b=>b[0]==f.ball)||['',''])[1]}</div><div class="pill"><small>Teratipo</small> ${TES[TID[f.tera!=null?f.tera:TID.indexOf(S.t[0])]]}</div></div>
 <p><small>IVs</small></p><div class="six">${f.iv.map((n,i)=>`<div>${SN[i]}<b>${n}</b></div>`).join('')}</div>
 <p><small>EVs</small></p><div class="six">${f.ev.map((n,i)=>`<div>${SN[i]}<b>${n}</b></div>`).join('')}</div>
 ${FK[k]&&S.sig?'<p><b>Movimientos característicos</b></p>'+S.sig.map(s=>mvRow({n:s[0],t:s[1],s:s[2]})+`<small>${esc(s[3])}</small>`).join(''):''}
 <hr>${w?`<small>No se puede exportar. ${w}</small>`:`<button class="b" onclick="PKF.export()"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/data-card-01.png"> Exportar .pk9</button><br><small>Para Escarlata/Púrpura. Hace falta PKHeX y una consola modificada; editar partidas puede acabar en baneo online y HOME puede rechazarlo.</small>`}${regMark()}</div>`}

const SKN={acrobatics:'Acrobacias','animal-handling':'Trato con animales',arcana:'Arcanos',athletics:'Atletismo',deception:'Engaño',history:'Historia',insight:'Perspicacia',intimidation:'Intimidación',investigation:'Investigación',medicine:'Medicina',nature:'Naturaleza',perception:'Percepción',performance:'Interpretación',persuasion:'Persuasión',religion:'Religión','sleight-of-hand':'Juego de manos',stealth:'Sigilo',survival:'Supervivencia'};
const AT={str:'FUE',dex:'DES',con:'CON',int:'INT',wis:'SAB',cha:'CAR'},SPD={walking:'a pie',flying:'volando',swimming:'nadando',climbing:'trepando',burrowing:'excavando',hover:'flotando',hovering:'flotando'};
/* ---- ficha DND de los fakemon (la de poke5e que pasó el DM). Movimientos con su nombre en español ---- */
const FKD={
'6par':{from:'charmeleon',evl:14,pts:8,ac:16,hp:115,hd:'d12',sr:13,ml:10,st:3,sz:'medium',sp:[['walking',30],['flying',5],['burrowing',25]],se:'Visión en la oscuridad 120 pies',
 at:[19,14,17,6,12,10],sk:['athletics','intimidation'],sv:['str','con'],
 vul:'Lucha, Tierra, Roca, Agua',res:'Bicho, Hada, Fuego, Volador, Hielo, Normal, Veneno',inm:'',
 ab:[['Mar Llamas','Este Pokémon duplica su bonificador por STAB cuando tiene 25% o menos de su salud máxima.',0],['Roca volcánica','Cuando este Pokémon golpea a una criatura con un movimiento de tipo Roca que requiere contacto, tira 1d10. Con un resultado de 1 a 5, el objetivo queda quemado.',1]],
 mv:{start:'Gruñido,Tajo Aéreo,Arañazo,Ascuas,Garra Dragón,Garra Umbría,Pantalla de Humo,Furia Dragón,Cara Susto',level14:'Colmillo Ígneo,Cuchillada,Lanzarrocas,Antiaéreo,Cólera Ardiente,Trampa Rocas',level18:'Infierno,Envite Ígneo,Testarazo,Avalancha',
 tm:'Avivar,Garra Dragón,Rugido,Tóxico,Poder Oculto,Día Soleado,Hiperrayo,Protección,Respiro,Frustración,Rayo Solar,Terremoto,Retribución,Demolición,Doble Equipo,Lanzallamas,Tormenta de Arena,Llamarada,Tumba Rocas,Golpe Aéreo,Imagen,Nitrocarga,Descanso,Atracción,Canon,Eco Voz,Sofoco,Ala de Acero,Onda Certera,Lanzamiento,Caída Libre,Giro Vil,Fuego Fatuo,Acróbata,Garra Umbría,Gigaimpacto,Danza Espada,Vuelo,Terratemblor,Avalancha,Cola Dragón,Contoneo,Sonámbulo,Sustituto,Confidencia,Derribo,Cara Susto,Colmillo Ígneo,Giro Fuego,Meteoros,Aguante,Excavar,Golpe Cuerpo,Puño Fuego,Puño Trueno,Danza Dragón,Triturar,Pulso Dragón,Onda Ígnea,Refuerzo,Voto Fuego,Anillo Ígneo,Enfado,Envite Ígneo,Teraexplosión,Golpe Calor,Puño Certero,Meteorobola,Doble Filo,Cólera Ardiente,Arenas Ardientes,Vasto Impacto,Bramido Dragón'}},
'43par':{ac:13,hp:17,hd:'d6',sr:0.25,ml:1,st:3,sz:'tiny',sp:[['walking',20]],se:'Visión en la oscuridad 30 pies',
 at:[11,12,13,6,12,13],sk:['nature','survival'],sv:['con'],
 vul:'Fuego, Volador, Hielo, Veneno, Acero',res:'Siniestro, Eléctrico, Lucha, Planta, Tierra, Agua',inm:'Dragón',
 ab:[['Velo Aroma','Cualquier aliado a 15 pies o menos de este Pokémon supera automáticamente cualquier tirada de salvación de Sabiduría que deba realizar.',0],['Fuga','Este Pokémon no puede ser objetivo de un ataque de oportunidad.',1]],
 mv:{start:'Absorber,Desarrollo',level2:'Dulce aroma,Voz Cautivadora',level6:'Polvo Veneno,Paralizador,Somnífero',level10:'Megaagotar,Beso Drenaje,Aromaterapia',level14:'Gigadrenado,Fuerza Lunar',level18:'Danza Pétalo,Campo de Hierba,Luz Lunar,Brillo Mágico',
 egg:'Cede Paso,Encanto,Azote,Arraigo,Adaptación,Hoja Afilada,Daño Secreto,Danza Espada,Fotosíntesis,Danza Caos,Cosquillas',
 tm:'Tóxico,Carga Tóxica,Poder Oculto,Día Soleado,Protección,Frustración,Rayo Solar,Retribución,Doble Equipo,Bomba Lodo,Imagen,Descanso,Energibola,Danza Espada,Hierba Lazo,Sonámbulo,Sustituto,Adaptación,Brillo Mágico,Confidencia,Encanto,Bomba Ácida,Abrecaminos,Hoja Mágica,Aguante,Semilladora,Bomba Germen,Gigadrenado,Refuerzo,Campo de Hierba,Lluevehojas,Teraexplosión,Fitoimpulso'}},
'25par':{ac:15,hp:18,hd:'d6',sr:0.5,ml:1,st:1,sz:'tiny',sp:[['walking',30]],se:'',
 at:[16,14,14,6,13,12],sk:['survival','persuasion'],sv:['dex','cha'],
 vul:'Tierra, Veneno',res:'Bicho, Siniestro, Eléctrico, Lucha, Volador',inm:'Dragón',
 ab:[['Pika-festín','Al final del turno de este Pokémon, si ha usado una baya, tira un d4. En un resultado de 3 o 4, recupera la baya. Cuando este Pokémon come cualquier tipo de baya, se cura un 10% adicional de su salud máxima. Este Pokémon debe consumir la baya que tiene equipada cuando sus puntos de golpe bajen a la mitad o menos de su salud máxima.',0]],
 mv:{start:'Látigo,Impactrueno,Camaradería',level2:'Gruñido,Ataque Rápido,Onda Trueno',level6:'Bola Voltio,Relajo',level10:'Chispa,Descarga,Moflete Estático,Bostezo',level14:'Rayo,Señuelo,Beso Drenaje',level18:'Voltio Cruel,Pantalla de Luz,Trueno,Placaje Eléctrico',
 tm:'Tóxico,Poder Oculto,Pantalla de Luz,Protección,Danza Lluvia,Frustración,Rayo,Trueno,Retribución,Demolición,Doble Equipo,Reflejo,Imagen,Descanso,Atracción,Ladrón,Canon,Eco Voz,Lanzamiento,Rayo Carga,Voltiocambio,Onda Trueno,Hierba Lazo,Contoneo,Sonámbulo,Sustituto,Voltio Cruel,Surf,Confidencia,Derribo,Encanto,Llanto Falso,Agilidad,Voz Cautivadora,Abrecaminos,Meteoros,Beso Drenaje,Aguante,Excavar,Golpe Cuerpo,Puño Trueno,Bola Voltio,Onda Anómala,Otra Vez,Carantoña,Refuerzo,Inversión,Campo Eléctrico,Maquinación,Teraexplosión,Carga,Desarme,Puño Certero,Esfuerzo,Electrotela,Canto Encantador,Palma Rauda'}},
'447par':{"ac":12,"hp":16,"hd":"d6","sr":0.5,"ml":1,"st":2,"sz":"tiny","sp":[["walking",30]],"se":"","at":[11,13,11,8,12,10],"sk":["insight"],"sv":["dex"],"vul":"Hada, Volador, Psíquico","res":"Bicho, Siniestro, Roca","inm":"","ab":[["Sincronía","Si este Pokémon queda quemado, paralizado o envenenado, su atacante recibe el mismo estado (si no es inmune).",0]],"mv":{"start":"endure,foresight,quick-attack","level2":"counter,feint","level6":"force-palm,copycat","level10":"screech,reversal","level18":"nasty-plot,final-gambit","egg":"agility,bite,blaze-kick,bullet-punch,circle-throw,cross-chop,crunch,detect,iron-defense,low-kick,mind-reader,sky-uppercut,vacuum-wave","tm":"work-up,roar,toxic,bulk-up,hidden-power,sunny-day,protect,rain-dance,frustration,earthquake,return,brick-break,double-team,rock-tomb,aerial-ace,facade,rest,attract,low-sweep,round,focus-blast,fling,shadow-claw,payback,swords-dance,psych-up,bulldoze,rock-slide,poison-jab,swagger,sleep-talk,substitute,confide,take-down,agility,low-kick,trailblaze,metal-claw,swift,endure,dig,zen-headbutt,thunder-punch,ice-punch,drain-punch,crunch,helping-hand,reversal,nasty-plot,close-combat,tera-blast,vacuum-wave,focus-punch,coaching,upper-hand"}},
'448par':{"from":"f-447par","evl":8,"pts":14,"ac":15,"hp":50,"hd":"d10","sr":8,"ml":5,"st":2,"sz":"small","sp":[["walking",35]],"se":"Visión verdadera 30 pies","at":[14,17,14,10,14,10],"sk":["insight"],"sv":["dex","str"],"vul":"Lucha, Fuego, Tierra","res":"Bicho, Siniestro, Dragón, Planta, Hielo, Normal, Roca, Acero","inm":"Veneno","ab":[["Fuerte Afecto","Si este Pokémon es de nivel 10 o superior, cuando debilita a un oponente experimenta la Metamorfosis afectiva y se transforma en Lucario-(ENTRENADOR) hasta el final del combate. Transformado, su CA aumenta en 2, duplica sus modificadores de característica en tiradas de ataque, daño, salvación y CD de salvación, y el daño de Esfera Aural aumenta en 1 dado (p. ej. 1d10 -> 2d10). Si se debilita recupera su forma original y, si es revivido en el mismo combate, no vuelve a transformarse. No puede suprimirse, reemplazarse, copiarse ni intercambiarse.",0]],"mv":{"start":"aura-sphere,detect,foresight,metal-claw,quick-attack,counter,feint,laser-focus","level6":"swords-dance,metal-sound,power-up-punch","level10":"bone-rush,quick-guard,me-first","level14":"work-up,calm-mind,heal-pulse","level18":"close-combat,dragon-pulse,extreme-speed","tm":"work-up,calm-mind,roar,toxic,bulk-up,hidden-power,sunny-day,hyper-beam,protect,rain-dance,frustration,earthquake,return,psychic,shadow-ball,brick-break,double-team,rock-tomb,aerial-ace,facade,rest,attract,low-sweep,round,focus-blast,fling,shadow-claw,payback,giga-impact,stone-edge,swords-dance,psych-up,bulldoze,rock-slide,poison-jab,swagger,sleep-talk,substitute,flash-cannon,dark-pulse,confide,take-down,agility,scary-face,water-pulse,low-kick,trailblaze,metal-claw,swift,endure,dig,zen-headbutt,body-slam,thunder-punch,ice-punch,drain-punch,metronome,iron-defense,crunch,aura-sphere,dragon-pulse,helping-hand,reversal,nasty-plot,close-combat,steel-beam,tera-blast,vacuum-wave,focus-punch,coaching,metal-sound,upper-hand"}},
'813par':{"ac":12,"hp":16,"hd":"d6","sr":0.5,"ml":1,"st":3,"sz":"tiny","sp":[["walking",30]],"se":"","at":[13,14,11,6,10,10],"sk":["acrobatics"],"sv":["dex"],"vul":"Tierra, Roca, Agua","res":"Bicho, Hada, Fuego, Planta, Hielo, Acero","inm":"","ab":[["Pies Rápidos","Cuando sufre un estado negativo, la velocidad de este Pokémon aumenta 15 pies.",0]],"mv":{"start":"tackle,growl","level2":"ember,quick-attack","level6":"double-kick,flame-charge,agility","level10":"headbutt,counter","level14":"bounce","level18":"double-edge","egg":"high-jump-kick,sand-attack,sucker-punch,super-fang","tm":"work-up,toxic,hidden-power,sunny-day,taunt,protect,flamethrower,fire-blast,facade,flame-charge,rest,attract,low-sweep,round,overheat,acrobatics,sleep-talk,u-turn,substitute,take-down,agility,fire-fang,low-kick,trailblaze,fire-spin,swift,endure,electro-ball,gunk-shot,heat-wave,helping-hand,baton-pass,reversal,fire-pledge,flare-blitz,tera-blast,super-fang,burning-jealousy,double-edge,temper-flare"}},
'814par':{"from":"f-813par","evl":6,"pts":6,"ac":13,"hp":38,"hd":"d8","sr":5,"ml":5,"st":3,"sz":"small","sp":[["walking",35]],"se":"","at":[14,17,11,6,10,11],"sk":["acrobatics"],"sv":["dex"],"vul":"Tierra, Roca, Agua","res":"Bicho, Hada, Fuego, Planta, Hielo, Acero","inm":"","ab":[["Pies Rápidos","Cuando sufre un estado negativo, la velocidad de este Pokémon aumenta 15 pies.",0]],"mv":{"start":"tackle,growl,ember,quick-attack","level6":"double-kick,flame-charge,agility","level10":"headbutt,counter","level14":"bounce","level18":"double-edge","tm":"work-up,toxic,bulk-up,hidden-power,sunny-day,taunt,protect,flamethrower,fire-blast,facade,flame-charge,rest,attract,low-sweep,round,overheat,acrobatics,swords-dance,sleep-talk,u-turn,substitute,take-down,agility,fire-fang,low-kick,trailblaze,fire-spin,swift,mud-shot,endure,electro-ball,gunk-shot,heat-wave,helping-hand,baton-pass,reversal,fire-pledge,flare-blitz,tera-blast,super-fang,weather-ball,burning-jealousy,double-edge,temper-flare"}},
'815par':{"from":"f-814par","evl":14,"pts":10,"ac":15,"hp":84,"hd":"d10","sr":13,"ml":10,"st":3,"sz":"medium","sp":[["walking",40]],"se":"","at":[16,20,13,6,11,13],"sk":["acrobatics"],"sv":["dex","cha"],"vul":"Tierra, Roca, Agua","res":"Bicho, Hada, Fuego, Planta, Hielo, Acero","inm":"","ab":[["Fuerte Afecto","Si este Pokémon es de nivel 10 o superior, cuando debilita a un oponente experimenta la Metamorfosis afectiva y se transforma en Cinderace-(ENTRENADOR) hasta el final del combate. Transformado, su CA aumenta en 2 y duplica sus modificadores de característica en tiradas de ataque, daño, salvación y CD de salvación. Además, la potencia de Balón Ígneo aumenta en 5 y tiene un 20% de bajar la Defensa del objetivo un nivel. Si se debilita recupera su forma original y, si es revivido en el mismo combate, no vuelve a transformarse. No puede suprimirse, reemplazarse, copiarse ni intercambiarse, ni se transmite al criar.",0]],"mv":{"start":"pyro-ball,feint,tackle,growl,ember,quick-attack,double-kick,flame-charge,agility,headbutt,counter","level14":"bounce","level18":"double-edge,court-change","tm":"work-up,toxic,bulk-up,hidden-power,sunny-day,taunt,hyper-beam,protect,smack-down,shadow-ball,flamethrower,fire-blast,facade,flame-charge,rest,attract,low-sweep,round,overheat,focus-blast,fling,will-o-wisp,acrobatics,giga-impact,swords-dance,sleep-talk,u-turn,substitute,snarl,take-down,agility,mud-slap,fire-fang,low-kick,trailblaze,fire-spin,swift,mud-shot,endure,zen-headbutt,fire-punch,electro-ball,iron-head,gunk-shot,heat-wave,helping-hand,baton-pass,reversal,fire-pledge,blast-burn,flare-blitz,tera-blast,super-fang,weather-ball,burning-jealousy,double-edge,temper-flare,coaching,scorching-sands"}}};
/* mete los fakemon en los datos de poke5e, como una especie más ('f-6par'...) */
function fkInit(){if(P5E.fk)return;P5E.fk=1;const n=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),ids={};
 Object.entries(P5E.m).forEach(([i,m])=>ids[n(m[0])]=i);
 Object.entries(FKD).forEach(([k,F])=>{const slug='f-'+k,mv={};
  Object.entries(F.mv).forEach(([q,l])=>mv[q]=[...new Set(l.split(',').map(x=>ids[n(x)]||(P5E.m[x]&&x)).filter(Boolean))]);
  const ab=F.ab.map(([nm_,tx,h])=>{let id='f-'+n(nm_);if(P5E.a[id]&&P5E.a[id][1]!==tx)id+='-'+k;P5E.a[id]=[nm_,tx];return [id,h]});
  P5E.s[slug]={...F,mv,ab};
  if(F.from){P5E.ev[F.from+'>'+slug]=F.pts;P5E.lv[F.from+'>'+slug]=F.evl}})}
const slugOfK=k=>FK[k]?'f-'+k:(PKD.s[k]||{}).d;
const dnd5=k=>{if(!window.P5E)return null;fkInit();return P5E.s[slugOfK(k)]};
function dndLearn(d,L){const o=[];Object.entries(d.mv).forEach(([q,a])=>{if(q=='start')o.push(...a);else if(q.startsWith('level')&&+q.slice(5)<=L)o.push(...a)});return [...new Set(o)].filter(m=>P5E.m[m])}
function dndCard(m,p,d,st){const M=P5E.m[m],T=window.TRN&&p&&st;return `<details class="mv" style="display:block;border-radius:14px;padding:6px 10px"><summary><span class="ty" style="background:${TCO[M[1]]||'#888'};padding:2px 8px;font-size:11px">${TES[M[1]]||M[1]}</span> ${esc(M[0])} <small>PP ${M[4]}</small>${T?TRN.brief(m,p,d,st):''}</summary><small>${esc((M[2]||[]).join?(M[2]||[]).map(a=>AT[a]||a).join('/'):M[2])} · ${esc(M[3]||'')} · ${esc(M[5]||'')}<br>${esc(M[6])}</small>${T?TRN.detail(m,p,d,st):''}</details>`}
const ASIL=[4,8,12,16,20],mod=n=>Math.floor((n-10)/2),AK=Object.keys(AT);
const xd=p=>(p.x&&p.x.d)||{};
/* lo que ha anotado el jugador (S.mvs[u]); el DM lo lee de su progreso */
const ownOf=p=>V&&V.di!=null?(V.peer||{})[p.u]:(S.mvs||{})[p.u];
/* progreso de nivel = lo del DM (p.x.d) + lo del jugador; en caso de choque manda el DM. rs: si el DM borra, lo anterior no cuenta */
function effD(p,own){const a=xd(p),o=own&&own.d&&(own.d.rs||0)==(a.rs||0)?own.d:{},old=a.orig&&a.orig.retro,mine=(o.evs||0)==(a.evs||0)?o.ev||[]:[],ev=[0,1,2,3,4,5].map(i=>old?0:((a.ev||[])[i]||0)+(mine[i]||0));
 return {...a,rl:{...o.rl,...a.rl},as:{...o.as,...a.as},ev}}
/* dado fijo para cada Pokémon y nivel: repetir la tirada da lo mismo */
const dieRoll=(p,l,die)=>1+rng('hp|'+p.u+'|'+l+'|'+(xd(p).rs||0))()%die;
/* habilidades que tiene: las que marque el DM; si no, una al azar entre las no ocultas */
function dabs(p,d,f){const x=p.x||{},ids=d.ab.map(a=>a[0]),set=(x.dab||[]).filter(i=>ids.includes(i));if(set.length)return set;
 const nh=d.ab.filter(a=>!a[1]);const l=nh.length?nh:d.ab;return l.length?[l[(f.slot-1)%l.length][0]]:[]}
/* estadísticas actuales según las reglas de subida de nivel de poke5e */
function dstats(p,d,own){const D5=effD(p,own===undefined?ownOf(p):own),old=!!(D5.orig&&D5.orig.retro),/* ya evolucionado: ficha actual, sin puntos de evolución; solo las mejoras de niveles anteriores */o=old?d:D5.orig||d,L=lv(p),ml=o.ml||1,aml=D5.orig&&(old?D5.orig.ml:D5.orig.aml)||ml,die=+String(d.hd).replace(/\D/g,'')||6;
 const at=o.at.map((n,i)=>{let v=n;Object.values(D5.as||{}).forEach(a=>v+=(a.a||[])[i]||0);return v+((D5.ev||[])[i]||0)+((D5.ad||[])[i]||0)});
 if(window.TRN){const t=TRN.tmIdx(V&&V.di!=null?pls()[V.di]:null);if(t>=0)at[t]++}
 const con=at[2],base=mod(o.con!=null?o.con:o.at[2]),rolls=[],pend=[];
 for(let l=ml+1;l<=L;l++){const r=(D5.rl||{})[l];if(r)rolls.push(r);else pend.push(l)}
 const hp=o.hp+rolls.reduce((a,r)=>a+Math.max(1,r+mod(con)),0)+(mod(con)-base)*ml+(old?0:D5.eh||0)+(D5.hpa||0);
 return {D5,at,hp,die,pend,asi:ASIL.filter(l=>l>aml&&l<=L&&!(D5.as||{})[l]&&!(D5.done||[]).includes(l)),
  pts:[4,3,2][(d.st||1)-1],ep:old?0:Math.max(0,(D5.ep||0)-(D5.ev||[]).reduce((a,b)=>a+b,0)),prof:2+Math.floor((L-1)/4)}}
const sixIn=(id,v=[0,0,0,0,0,0])=>`<div class="six">${Object.values(AT).map((n,i)=>`<label>${n}<input id="${id}${i}" type="number" value="${v[i]||0}"></label>`).join('')}</div>`;
const sixOut=id=>[0,1,2,3,4,5].map(i=>Math.round(+g(id+i).value||0));
function levelPanel(p,d,st){const D5=st.D5,isDM=V.di!=null;let h='';
 if(st.ep)h+=`<p><b>Evolución:</b> ${st.ep} puntos por repartir (máx. 4 por característica, tope 20).</p>${sixIn('l_ev')}<button class="b" onclick="PKF.evoPts()">Repartir</button>`;
 if(st.pend.length)h+=`<p><b>Vida pendiente:</b> ${st.pend.length} nivel(es) sin tirar (d${st.die}).</p><button class="b" onclick="PKF.roll(0)"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/coin-case.png"> Tirar nivel ${st.pend[0]}</button>${st.pend.length>1?'<button class="b" onclick="PKF.roll(1)">Tirar todos</button>':''}${isDM?`<div class="row"><input id="l_hp" type="number" min="1" max="${st.die}" placeholder="O pon el resultado" style="width:60%"><button class="b" onclick="PKF.roll(2)">Anotar</button></div>`:''}`;
 if(st.asi.length){const l=st.asi[0];h+=`<p><b>Mejora de nivel ${l}:</b> ${st.pts} puntos (tope ${l==20?((d.sr||0)>=15?30:22):20}).</p>${sixIn('l_as')}<input id="l_ft" placeholder="Dote (opcional, gasta 2 puntos)" maxlength="40"><button class="b" onclick="PKF.asi(${l})">Aplicar mejora</button>`}
 const hist=[...Object.entries(D5.rl||{}).map(([l,r])=>`Nv. ${l}: vida ${r}`),...Object.entries(D5.as||{}).map(([l,a])=>`Mejora ${l}: ${a.a.map((n,i)=>n?'+'+n+' '+Object.values(AT)[i]:'').filter(Boolean).join(', ')}${a.f?' · dote '+esc(a.f):''}`)];
 if(!h&&!isDM&&!hist.length)return '';
 return `<div class="card"><b>Subida de nivel</b>${h||(isDM?'<p><small>No hay nada pendiente. Sube el nivel con «Nv +»; el jugador recibirá el aviso cuando publiques.</small></p>':'')}
 <p id="l_msg" style="color:#c33"></p>${hist.length?`<details><summary>Historial</summary><small>${hist.join('<br>')}</small></details>`:''}${isDM&&hist.length?'<button class="b red" onclick="PKF.undoLv()">Borrar progreso de nivel</button>':''}${isDM&&D5.orig&&D5.orig.retro?'<button class="b" onclick="PKF.retroUndo()">Se capturó ya evolucionado</button>':''}</div>`}
const movBtn='<button class="b" onclick="PKF.moves(1)"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/up-grade.png"> Cambiar movimientos</button>';
/* sin elección guardada: los iniciales y, si quedan huecos, los últimos aprendidos por nivel */
const dndKnown=(d,f,p)=>{if(f.dm)return f.dm.filter(m=>P5E.m[m]).slice(0,4);
 const k=[...new Set((d.mv.start||[]).filter(m=>P5E.m[m]))].slice(0,4),L=p?lv(p):1;
 Object.keys(d.mv).filter(q=>q.startsWith('level')&&+q.slice(5)<=L).sort((a,b)=>+b.slice(5)-+a.slice(5)).forEach(q=>d.mv[q].forEach(m=>{if(k.length<4&&P5E.m[m]&&!k.includes(m))k.push(m)}));return k};
const keptProf=(p,d,q)=>[...new Set([...(xd(p).orig&&!xd(p).orig.retro?chain(slugOfK(key(p))).flatMap(n=>(P5E.s[n]||{})[q]||[]):[]),...d[q]])];
function dnd(p,k,f){
 const d=dnd5(k);if(!d)return '<div class="card">poke5e no tiene datos de esta forma.</div>';
 const L=lv(p),st=dstats(p,d),known=dndKnown(d,f,p),feats=Object.values(st.D5.as||{}).map(a=>a.f).filter(Boolean),
  abn=dabs(p,d,f).map(id=>{const a=P5E.a[id]||[id,''],h=(d.ab.find(x=>x[0]==id)||[])[1];return `<details class="mv" style="display:block;border-radius:14px;padding:6px 10px"><summary>${esc(a[0])}${h?' <small>(oculta)</small>':''}</summary><small>${esc(a[1])}</small></details>`}).join('');
 const todo=st.pend.length||st.asi.length||st.ep,panel=levelPanel(p,d,st);
 st.tk=(FK[k]&&FK[k].t)||((PKD.s[k]||{}).t)||[];st.dmi=V&&V.di!=null?V.di:null;
 return `${todo&&V.di==null?panel:''}<div class="card"><div class="six" style="grid-template-columns:repeat(4,1fr)"><div>CA<b>${d.ac}</b></div><div>PG máx.<b>${st.hp}</b></div><div>Dado golpe<b>${d.hd}</b></div><div>Compet.<b>+${st.prof}</b></div></div>
 ${st.pend.length?`<p><small>Aviso: faltan ${st.pend.length} tirada(s) de vida.</small></p>`:''}
 <p><small>${window.TRN?'XP '+Math.max(p.xp||0,TRN.XPT[L-1])+(L<20?' / '+TRN.XPT[L]:'')+' · ':''}SR ${d.sr} · ${d.sp.map(s=>s[1]+' pies '+(SPD[s[0]]||s[0])).join(', ')}</small></p>
 <div class="six">${st.at.map((n,i)=>`<div>${Object.values(AT)[i]}<b>${n}</b><small>${mod(n)>=0?'+':''}${mod(n)}</small></div>`).join('')}</div>
 <p><small>Salvaciones:</small> ${keptProf(p,d,'sv').map(a=>AT[a]||a).join(', ')||'—'}<br><small>Habilidades de 5e:</small> ${keptProf(p,d,'sk').map(a=>SKN[a]||a).join(', ')||'—'}${window.TRN&&TRN.pkNotes?TRN.pkNotes(st.tk,V&&V.di!=null?V.di:null):''}${feats.length?'<br><small>Dotes:</small> '+feats.map(esc).join(', '):''}</p>
 ${FK[k]?`<p><small>Vulnerable: ${d.vul}<br>Resiste: ${d.res}${d.inm?'<br>Inmune: '+d.inm:''}${d.se?'<br>Sentidos: '+d.se:''}</small></p>`:''}
 <p><b>Habilidad</b></p>${abn}
 <p><b>Movimientos</b></p>${known.map(m=>dndCard(m,p,d,st)).join('')||'<small>Sin movimientos.</small>'}${known.length<4?`<p><small>Huecos libres: ${4-known.length}. Elige más en «Cambiar movimientos».</small></p>`:''}<br>${movBtn}${regMark()}</div>${todo&&V.di==null?'':panel}`}
/* marca de región, al pie de la ficha */
const regMark=()=>`<div style="text-align:center;margin-top:12px"><span style="display:inline-block;background:#fff;border:1px solid var(--bd);border-radius:8px;padding:5px 14px;line-height:0"><img src="${REGION}" alt="Marca de región" title="Marca de región" width="24" height="23" style="background:none"></span></div>`;
/* ---- cambiar movimientos ---- */
function movePanel(p,k,f){const dmView=V.di!=null;let list,cur;
 if(V.mode){const d=dnd5(k);if(!d)return '';cur=dndKnown(d,f,p);
  const ids=dmView?Object.values(d.mv).flat():dndLearn(d,lv(p));
  list=[...new Set([...cur,...ids])].filter(m=>P5E.m[m]).map(m=>[m,P5E.m[m][0]])}
 else{cur=movesOf(k,f);
  if(FK[k]){const S5=FK[k],ids=dmView?S5.lv.split(',').map(s=>s.split(':')[1]).concat(S5.mt.split(',')):S5.lv.split(',').map(s=>s.split(':')).filter(x=>+x[0]<=f.lv).map(x=>x[1]);list=[...new Set([...cur,...ids])].map(n=>[n,n])}
  else{const ids=dmView?PKD.s[k].m:PKD.s[k].l.filter(x=>x[0]<=f.lv).map(x=>x[1]);list=[...new Set([...cur,...ids])].filter(m=>PKD.m[m]).map(m=>[m,PKD.m[m][0]])}}
 list.sort((a,b)=>a[1].localeCompare(b[1],'es'));
 return `<div class="card"><b>Cambiar movimientos (${V.mode?'DND':'videojuego'})</b><p><small>Máximo 4. ${dmView?'Como DM puedes elegir cualquiera, incluidas las MT.':'Puedes elegir entre los que ya conoce y los de tu nivel.'}</small></p>
 ${[0,1,2,3].map(i=>`<select id="m_${i}"><option value="">—</option>${list.map(([a,b])=>`<option value="${esc(a)}" ${String(a)==String(cur[i])?'selected':''}>${esc(b)}</option>`).join('')}</select>`).join('')}
 <button class="b" onclick="PKF.saveMoves()">Guardar</button><button class="b" onclick="PKF.moves(0)">Cancelar</button></div>`}
/* ---- editor (solo DM) ---- */
function editor(p,k,f){
 const S=spOf(k),fk=!!FK[k];
 const sel=(id,list,v,empty)=>`<select id="${id}">${empty?'<option value="">—</option>':''}${list.map(([a,b])=>`<option value="${esc(a)}" ${String(a)==String(v)?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
 const abs=fk?[[1,S.ab[0]]].concat(S.ha?[[3,S.ha+' (oculta)']]:[]):[[1,PKD.a[S.a[0]]]].concat(S.a[1]!=S.a[0]?[[2,PKD.a[S.a[1]]]]:[]).concat(S.a[2]!=S.a[0]?[[3,PKD.a[S.a[2]]+' (oculta)']]:[]);
 const d=dnd5(k),has=d?dabs(p,d,f):[],D5=xd(p);
 const six=(id,a,max)=>`<div class="six">${a.map((n,i)=>`<label>${SN[i]}<input id="${id}${i}" type="number" min="0" max="${max}" value="${n}"></label>`).join('')}</div>`;
 return `<div class="card"><b>Editar ficha</b>
 <p><label><input type="checkbox" id="e_sh" style="width:auto" ${f.sh?'checked':''}> Shiny</label></p>
 <div class="two"><div><small>Naturaleza</small>${sel('e_nat',NAT.map((n,i)=>[i,n]),f.nat)}</div><div><small>Habilidad</small>${sel('e_ab',abs,f.slot)}</div>
 <div><small>Entrenador original</small><input id="e_ot" maxlength="12" value="${esc(f.ot)}"></div><div><small>Ball</small>${sel('e_ball',BALL,f.ball)}</div>
 <div><small>Teratipo</small>${sel('e_tera',TID.map((t,i)=>[i,TES[t]]),f.tera!=null?f.tera:TID.indexOf(S.t[0]))}</div><div><small>Fecha de captura</small><input id="e_date" type="date" value="${f.date}"></div></div>
 <p><small>IVs (0-31)</small></p>${six('e_iv',f.iv,31)}<p><small>EVs (máx. 252 cada uno, 510 en total)</small></p>${six('e_ev',f.ev,252)}
 ${d?`<p><b>DND · habilidades que tiene</b></p>${d.ab.map(([id,h])=>`<label style="display:block"><input type="checkbox" class="e_dab" value="${id}" style="width:auto" ${has.includes(id)?'checked':''}> ${esc((P5E.a[id]||[id])[0])}${h?' (oculta)':''}</label>`).join('')}<p><small>Ajuste manual de características (naturaleza, dotes…)</small></p>${sixIn('e_ad',D5.ad)}<p><small>Ajuste manual de PG</small></p><input id="e_hpa" type="number" value="${D5.hpa||0}">`:''}
 <p id="e_msg" style="color:#c33"></p><button class="b" onclick="PKF.save()">Guardar</button><button class="b" onclick="PKF.edit(0)">Cancelar</button><button class="b red" onclick="PKF.reset()">Volver a los automáticos</button></div>`}
function live(){if(V.di!=null)V.list=D.players[pls()[V.di]];return V.list[V.i]}
function live(){if(V.di!=null)V.list=D.players[pls()[V.di]];return V.list[V.i]}
const done=()=>{sv();draw();if(cur=='dm')window.dm()};
function save(){
 const p=live(),val=id=>(g(id)||{}).value||'';
 const n=(id,max)=>Math.min(max,Math.max(0,Math.round(+val(id)||0)));
 const iv=[0,1,2,3,4,5].map(i=>n('e_iv'+i,31)),ev=[0,1,2,3,4,5].map(i=>n('e_ev'+i,252));
 if(ev.reduce((a,b)=>a+b)>510){g('e_msg').textContent='Los EVs suman más de 510.';return}
 const x={...(p.x||{}),iv,ev,nat:+val('e_nat'),ab:+val('e_ab'),sh:g('e_sh').checked?1:0,ot:val('e_ot').trim()||V.owner,ball:+val('e_ball'),tera:+val('e_tera'),date:val('e_date')||'2026-12-25'};
 if(g('e_hpa')){const dab=[...document.querySelectorAll('.e_dab:checked')].map(c=>c.value);if(dab.length)x.dab=dab;else delete x.dab;
  x.d={...(x.d||{}),ad:sixOut('e_ad'),hpa:Math.round(+val('e_hpa')||0)}}
 p.x=x;V.edit=false;done()}
function reset(){const p=live();if(!confirm('¿Volver a los valores automáticos? Se conservan el progreso de nivel DND y los movimientos.'))return;
 const x=p.x||{},keep={};['d','dm','tdm','mv','tmv'].forEach(q=>{if(x[q]!==undefined)keep[q]=x[q]});if(keep.d){delete keep.d.ad;delete keep.d.hpa}p.x=keep;V.edit=false;done()}
/* ---- subida de nivel DND ---- */
function lvState(){const dmv=V.di!=null,p=dmv?live():V.list[V.i],k=key(p),d=dnd5(k);let D5;
 if(dmv){p.x=p.x||{};D5=p.x.d=p.x.d||{}}
 else{S.mvs=S.mvs||{};const o=S.mvs[p.u]||{},rs=xd(p).rs||0;D5=o.d&&(o.d.rs||0)==rs?JSON.parse(JSON.stringify(o.d)):{rs};S.mvs[p.u]={...o,d:D5}}
 return {p,k,d,D5,st:dstats(p,d),dmv}}
const msg=t=>{g('l_msg').textContent=t};
const keep=dmv=>{if(dmv)done();else{touch();draw();chk(true)}};
function roll(m){const {p,D5,st,dmv}=lvState(),die=st.die;if(!st.pend.length)return;D5.rl=D5.rl||{};
 if(m==2){if(!dmv)return;const v=Math.round(+g('l_hp').value);if(!(v>=1&&v<=die))return msg('Pon un número de 1 a '+die+'.');D5.rl[st.pend[0]]=v}
 else (m?st.pend:st.pend.slice(0,1)).forEach(l=>D5.rl[l]=dieRoll(p,l,die));
 keep(dmv)}
function asi(l){const {d,D5,st,dmv}=lvState(),a=sixOut('l_as'),ft=g('l_ft').value.trim(),need=st.pts-(ft?Math.min(2,st.pts):0),cap=l==20?((d.sr||0)>=15?30:22):20;
 if(!st.asi.includes(l))return;
 if(a.some(n=>n<0)||a.reduce((x,y)=>x+y)!=need)return msg('Reparte exactamente '+need+' punto(s).');
 if(a.some((n,i)=>n&&st.at[i]+n>cap))return msg('Alguna característica pasaría de '+cap+'.');
 D5.as=D5.as||{};D5.as[l]=ft?{a,f:ft}:{a};keep(dmv)}
function evoPts(){const {D5,st,dmv}=lvState(),a=sixOut('l_ev'),sum=a.reduce((x,y)=>x+y),old=D5.ev||[0,0,0,0,0,0];
 if(a.some(n=>n<0)||!sum||sum>st.ep)return msg('Reparte entre 1 y '+st.ep+' puntos.');
 if(a.some((n,i)=>n&&(st.D5.ev[i]+n>4*(st.D5.n||1)||st.at[i]+n>20)))return msg('Máximo 4 por característica y sin pasar de 20.');
 D5.ev=old.map((n,i)=>n+a[i]);D5.evs=st.D5.evs||0;keep(dmv)}
function undoLv(){const p=live();if(!confirm('¿Borrar tiradas de vida, mejoras y puntos de evolución de este Pokémon?'))return;
 const D5=xd(p),n={ad:D5.ad,hpa:D5.hpa,rs:Date.now()};if(D5.orig)Object.assign(n,{orig:D5.orig,eh:D5.eh,ep:D5.ep,n:D5.n,evs:D5.evs});p.x.d=n;done()}
/* ---- evoluciones hechas antes de este sistema ---- */
/* cadena desde la primera etapa hasta la especie actual, según poke5e */
function chain(slug){const c=[slug];for(;;){const k=Object.keys(P5E.ev).find(q=>q.split('>')[1]==c[0]);if(!k)break;const f=k.split('>')[0];if(c.includes(f)||!P5E.s[f])break;c.unshift(f)}return c}
function retroInfo(p){const k=key(p),d=dnd5(k),s=slugOfK(k);if(!d||(p.x&&p.x.d&&p.x.d.orig))return null;
 const c=chain(s);if(c.length<2)return null;const ml=P5E.s[c[0]].ml||1,lvls=ASIL.filter(l=>l>ml&&l<=Math.min(lv(p),d.ml||1));
 return lvls.length?{c,ml,lvls}:null}
function retroApply(p){const r=retroInfo(p);if(!r)return false;const x=p.x=p.x||{},D5=x.d=x.d||{};
 D5.orig={ml:r.ml,from:r.c[0],retro:1};return true}
let RT=[];
async function retro(){const e=ui();V=null;document.body.style.overflow='hidden';e.innerHTML='<div class="w"><div class="card">Cargando datos…</div></div>';
 try{await Promise.all([load('pkdata.js','PKD'),load('pk5e.js','P5E')])}catch(x){e.innerHTML='<div class="w"><div class="card">No se han podido cargar los datos.<br><button class="b" onclick="PKF.close()">Cerrar</button></div></div>';return}
 RT=[];pls().forEach(n=>D.players[n].forEach(p=>{const r=retroInfo(p);if(r)RT.push({n,u:p.u,p,r})}));
 e.innerHTML=`<div class="w"><div class="card"><b>Evoluciones anteriores</b><p><small>Los marcados reciben las mejoras de estadísticas de los niveles anteriores a evolucionar (sin puntos de evolución). Desmarca los que se capturaron ya evolucionados.</small></p>
 ${RT.map((t,j)=>`<div style="border-top:1px solid var(--bd);padding:8px 0"><label><input type="checkbox" id="rt${j}" style="width:auto" checked> <b>${esc(t.p.k||nm(t.p))}</b> <small>de ${esc(t.n)} · Nv. ${lv(t.p)} · mejoras de nivel ${t.r.lvls.join(', ')}</small></label></div>`).join('')||'<p>No queda ninguno por revisar.</p>'}
 ${RT.length?'<button class="b" onclick="PKF.retroOk()">Aplicar a los marcados</button>':''}<button class="b" onclick="PKF.close()">Cerrar</button></div></div>`}
const keyOfSlug=s=>Object.keys(PKD.s).find(k=>PKD.s[k].d==s);
function retroOk(){let n=0;RT.forEach((t,j)=>{if(!g('rt'+j).checked)return;const p=(D.players[t.n]||[]).find(q=>q.u==t.u);if(p&&retroApply(p))n++});
 if(n)sv();close();if(cur=='dm')window.dm();alert(n?n+' Pokémon actualizados. Publica para que los jugadores reciban el aviso.':'No se ha cambiado ninguno.')}
function retroUndo(){const p=live();if(!confirm('¿Quitar los bonos de evolución anterior de este Pokémon?'))return;const D5=p.x.d;['orig','eh','ep','n','ev','evs'].forEach(q=>delete D5[q]);D5.rs=Date.now();done()}
/* ---- habilidad oculta: la da o la quita el DM ---- */
let HD=[];
function hidInfo(p){const k=key(p),d=dnd5(k),S=spOf(k),dh=d?d.ab.filter(a=>a[1]).map(a=>a[0]):[];
 const vh=FK[k]?S.ha||'':S.a&&S.a[2]!=S.a[0]?PKD.a[S.a[2]]:'';if(!dh.length&&!vh)return null;
 const x=p.x||{};return {d,dh,vh,has:(x.dab||[]).some(i=>dh.includes(i))||(!!vh&&x.ab==3)}}
async function hidden(){const e=ui();V=null;document.body.style.overflow='hidden';e.innerHTML='<div class="w"><div class="card">Cargando datos…</div></div>';
 try{await Promise.all([load('pkdata.js','PKD'),load('pk5e.js','P5E')])}catch(x){e.innerHTML='<div class="w"><div class="card">No se han podido cargar los datos.<br><button class="b" onclick="PKF.close()">Cerrar</button></div></div>';return}
 hidDraw()}
function hidDraw(){const e=ui(),top=e.scrollTop;HD=[];let h='';
 pls().forEach(n=>{let rows='';D.players[n].forEach(p=>{const i=hidInfo(p);if(!i)return;const j=HD.push({n,u:p.u})-1,
  names=[i.dh.length?'DND: '+i.dh.map(id=>(P5E.a[id]||[id])[0]).join(', '):'',i.vh?'Juego: '+i.vh:''].filter(Boolean).join(' · ');
  rows+=`<div class="row" style="border-top:1px solid var(--bd);padding:6px 0"><span style="flex:1"><b>${esc(p.k||nm(p))}</b> <small>Nv. ${lv(p)}${i.has?' · <img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/star-piece.png"> la tiene':''}<br>${esc(names)}</small></span><button class="b${i.has?' red':''}" onclick="PKF.hidSet(${j})">${i.has?'Quitar':'Dar'}</button></div>`});
  if(rows)h+=`<p><b>${esc(n)}</b></p>${rows}`});
 e.innerHTML=`<div class="w"><div class="card"><b>Habilidad oculta</b><p><small>Al terminar, publica para que les llegue a los jugadores.</small></p>${h||'<p>Ningún Pokémon de los entrenadores tiene habilidad oculta.</p>'}<button class="b" onclick="PKF.close()">Cerrar</button></div></div>`;e.scrollTop=top}
function hidSet(j){const t=HD[j],p=(D.players[t.n]||[]).find(q=>q.u==t.u);if(!p)return;const i=hidInfo(p),had=i.d?dabs(p,i.d,sheet(p,'',null)):[],x=p.x=p.x||{};
 if(i.has){const l=(x.dab||[]).filter(id=>!i.dh.includes(id));if(l.length)x.dab=l;else delete x.dab;if(x.ab==3)delete x.ab}
 else{if(i.dh.length)x.dab=[...new Set([...had,...i.dh])];if(i.vh)x.ab=3}
 sv();hidDraw()}
/* se llama justo antes de que el DM cambie la especie (evolución) */
function evolve(p,num,form){
 if(!window.PKD||!window.P5E)return;
 const k=key(p),nk=FK[num+(form||'')]||PKD.s[num+(form||'')]?num+(form||''):String(num),d=dnd5(k),nd=dnd5(nk),to=slugOfK(nk);
 if(!d||!nd)return;const pts=P5E.ev[slugOfK(k)+'>'+to];if(pts===undefined)return; /* no es una evolución real: no se toca */
 const f=sheet(p,'',null),x=p.x=p.x||{},D5=x.d=x.d||{},had=dabs(p,d,f);
 if(!D5.orig||D5.orig.retro){const aml=D5.orig&&D5.orig.ml;if(aml){delete D5.ev;D5.ep=D5.n=D5.eh=0;D5.evs=Date.now()}D5.orig={hp:d.hp,con:d.at[2],ml:d.ml,at:d.at.slice(),...(aml?{aml}:{})}}
 D5.ep=(D5.ep||0)+pts;D5.n=(D5.n||0)+1;D5.eh=(D5.eh||0)+2*lv(p);
 if(!x.dm){x.dm=dndKnown(d,f,p);x.tdm=x.tdm||0}
 /* la habilidad que pierde se cambia por una de la forma evolucionada */
 const nids=nd.ab.map(a=>a[0]),out=[];
 had.forEach(id=>{if(nids.includes(id))return out.push(id);const hid=(d.ab.find(a=>a[0]==id)||[])[1],l=nd.ab.filter(a=>!!a[1]==!!hid);if(l.length)out.push(l[(f.slot-1)%l.length][0])});
 if(out.length)x.dab=[...new Set(out)];else delete x.dab}
const prep=()=>Promise.all([load('pkdata.js','PKD'),load('pk5e.js','P5E')]).catch(()=>{});
function moves(on){const open_=()=>{V.mc=!!on;draw();g('pkf').scrollTop=0};open_()}
function saveMoves(){const p=live(),k=key(p),m=V.mode?'dm':'mv';
 const list=[...new Set([0,1,2,3].map(i=>g('m_'+i).value).filter(Boolean).map(v=>m=='mv'&&!FK[k]?+v:v))];
 if(!list.length)return;
 if(list.length<4&&!confirm('Solo vas a guardar '+list.length+' movimiento(s) distintos de 4. ¿Guardar así?'))return;
 if(V.di!=null){p.x=p.x||{};p.x[m]=list;p.x['t'+m]=Date.now();sv()}
 else{S.mvs=S.mvs||{};S.mvs[p.u]={...(S.mvs[p.u]||{}),[m]:list,['t'+m]:Date.now()};touch()}
 V.mc=false;draw()}

/* si una ficha falla, se ve el motivo y se puede seguir pasando de Pokémon */
function seguro(fn){try{return fn()}catch(e){console.error(e);return `<div class="card"><b>No se ha podido mostrar esta ficha</b><br><small>Haz captura de esto y mándasela al DM: ${esc(String(e&&e.message||e))}</small></div>`}}
function draw(){
 if(!V)return;const e=ui(),p=V.list[V.i];if(!p)return close();
 const k=key(p),f=sheet(p,V.owner,V.di!=null?((V.peer||{})[p.u]||null):undefined),S=spOf(k),c=TCO[S.t[0]],c2=TCO[S.t[1]||S.t[0]],top=e.scrollTop;
 e.innerHTML=`<div class="w"><div class="hd" style="background:linear-gradient(160deg,${c},${c2})"><div class="r"><button class="b" onclick="PKF.close()">✕</button><b>${esc(p.k||nm(p))}</b><span>Nv. ${V.mode?lv(p):f.lv}</span><span class="tag">ES</span><span style="font-size:22px">${f.sh?'★':'☆'}</span></div><div class="art">${art(p,k,f.sh)}</div></div>
 <div class="card"><div class="row"><span>N.º ${String(p.i).padStart(4,'0')} · ${esc(nm(p))} ${gi(p)}</span><span>${S.t.map(tb).join('')}</span></div></div>
 ${V.edit?editor(p,k,f):V.mc?movePanel(p,k,f):`<div class="lgt" id="pkm"><button class="${V.mode?'':'on'}" onclick="PKF.mode(0)">Videojuego</button><button class="${V.mode?'on':''}" onclick="PKF.mode(1)">DND</button></div>
 ${V.di!=null?'<button class="b" onclick="PKF.edit(1)"><img class="ie" alt="" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/letter.png"> Editar ficha</button><small> Publica después para que lo reciba el jugador.</small>':''}${seguro(()=>V.mode?dnd(p,k,f):videojuego(p,k,f))}`}
 </div><div class="nav"><button class="b" ${V.i?'':'disabled'} onclick="PKF.step(-1)">◀︎ Anterior</button><button class="b" onclick="PKF.close()">Cerrar</button><button class="b" ${V.i<V.list.length-1?'':'disabled'} onclick="PKF.step(1)">Siguiente ▶︎</button></div>`;
 e.scrollTop=top}
/* el DM ve los movimientos que haya cambiado el jugador */
async function peerMoves(owner){try{const c=rd('p5gd',null)||gp();if(!c||!c.t)return;
 const r=await fetch(ghU(c,'progreso/'+slugOf(owner)+'.json')+'?t='+Date.now(),{headers:ghH(c),cache:'no-store'});if(!r.ok)return;
 const {o}=await readP(r);if(V&&V.owner==owner&&o.mvs){V.peer=o.mvs;if(!V.edit&&!V.mc&&window.PKD)draw()}}catch(e){}}
async function open(list,i,owner,di){
 const e=ui();document.body.style.overflow='hidden';V={list,i,owner,di,mode:0,edit:false};if(di!=null)peerMoves(owner);
 e.innerHTML='<div class="w"><div class="card">Cargando datos…</div></div>';
 try{await load('pkdata.js','PKD')}catch(x){e.innerHTML='<div class="w"><div class="card">No se han podido cargar los datos (falta pkdata.js o no hay conexión).<br><button class="b" onclick="PKF.close()">Cerrar</button></div></div>';return}
 if(V)draw()}
async function mode(m){if(!V)return;if(m&&!window.P5E){try{await load('pk5e.js','P5E')}catch(x){alert('No se ha podido cargar pk5e.js');return}}if(V){V.mode=m;draw()}}
async function edit(on){if(on){try{await load('pk5e.js','P5E')}catch(x){}}if(V){V.edit=!!on;draw();g('pkf').scrollTop=0}}
function step(d){V.i+=d;V.edit=false;V.mc=false;draw()}
function exp(){const p=V.list[V.i];let d;try{d=pk9(p,V.owner,V.di!=null?((V.peer||{})[p.u]||null):undefined)}catch(x){alert(x.message);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d],{type:'application/octet-stream'}));
 a.download=String(p.i).padStart(4,'0')+' - '+(p.k||base(p)).replace(/[^\p{L}\p{N} _-]/gu,'')+'.pk9';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
/* ---- aviso al jugador ---- */
function pending(p){if(!window.PKD||!window.P5E)return null;const d=dnd5(key(p));if(!d)return null;const st=dstats(p,d,(S.mvs||{})[p.u]||null);
 const t=[];if(st.pend.length)t.push('vida por tirar');if(st.asi.length||st.ep)t.push('puntos por repartir');return t.length?t.join(' y '):null}
let SIG='',OFF='';
async function chk(force){
 const R=S.roster||[],sig=JSON.stringify([S.player,R.map(p=>[p.u,p.i,p.f,p.l,p.x&&p.x.d]),R.map(p=>((S.mvs||{})[p.u]||{}).d)]);
 let e=g('pkn');const hide=!S.player||!R.length||g('pkf')||cur=='ent'||cur=='dm';
 if(hide){if(e)e.style.display='none';if(!force&&e)return;if(!S.player||!R.length)return}
 else if(e&&sig==SIG){e.style.display=OFF==sig?'none':'flex';return}
 if(!force&&sig==SIG&&!e)return;
 if(!R.some(p=>lv(p)>1))return;
 try{await Promise.all([load('pkdata.js','PKD'),load('pk5e.js','P5E')])}catch(x){return}
 SIG=sig;const L=R.map((p,i)=>[p,i,pending(p)]).filter(x=>x[2]);e=g('pkn');
 if(!L.length){if(e)e.remove();return}
 if(!e){e=document.createElement('div');e.id='pkn';e.style.cssText='position:fixed;left:8px;right:8px;bottom:70px;max-width:580px;margin:auto;z-index:150;background:var(--card);border:2px solid var(--ac);border-radius:12px;padding:8px 10px;align-items:center;gap:6px;box-shadow:0 4px 14px #0004;font-size:14px';document.body.appendChild(e)}
 const [p,i,t]=L[0];
 e.innerHTML=`<span style="flex:1"><b>¡${esc(p.k||nm(p))} ha subido de nivel!</b><br><small>Tiene ${t}.${L.length>1?' Hay '+(L.length-1)+' más.':''}</small></span><button class="b" onclick="PKF.visit(${i})">Ver</button><button class="b" onclick="PKF.later()">Luego</button>`;
 e.style.display=g('pkf')||cur=='ent'||cur=='dm'||OFF==sig?'none':'flex'}
async function visit(i){await open(S.roster,i,S.player);await mode(1)}
function later(){OFF=SIG;const e=g('pkn');if(e)e.style.display='none'}
setInterval(()=>{if(!document.hidden)chk()},2500);
window.PKF={dnd5,hidden,hidSet,retro,retroOk,retroUndo,retroInfo,retroApply,pending,visit,later,chk,open,close,mode,edit,step,save,reset,roll,asi,evoPts,undoLv,evolve,prep,moves,saveMoves,dstats,dabs,export:exp,pk9,sheet,statsOf,movesOf,why,key,load,FK};
})();
