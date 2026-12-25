/* el tablero: mundos, tiempo, intervenciones, escenas */
const $=s=>document.querySelector(s), quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const est={ms:[],th:4,vel:6,corre:!quieto,sel:null,ocupado:false,cur:null};
const vistas=[];
function vista(k){ const cv=h('canvas',{class:'mapa',role:'img','aria-label':'Territorio: cada habitante dibujado con el trazo que usaría para la condición elegida'}), an=el('svg',{class:'anillo',role:'group','aria-label':'Anillo de condiciones'}), es=el('svg',{class:'escucha',viewBox:'0 0 262 216','aria-hidden':'true'});
  const nom=h('h3',{},k?'Gemelo':'Original'), dat=h('p',{class:'dat'}), est1=h('p',{class:'estado'}), ficha=h('div',{class:'ficha'});
  const caja=h('section',{class:'mundo'},h('div',{class:'terr'},h('header',{},nom,dat),cv,est1),h('div',{class:'lado'},an,h('div',{class:'der'},es,ficha)));
  $('#mundos').append(caja); const v={caja,cv,nom,dat,est1,ficha,an:new Anillo(an,t=>{est.th=t;pintar(true);}),es};
  cv.addEventListener('click',e=>{ const r=cv.getBoundingClientRect(), z=r.width/W, c=Math.floor((e.clientY-r.top)/z)*W+Math.floor((e.clientX-r.left)/z); est.sel=est.sel===c?null:c; pintar(true); }); return v; }
function acomodar(){ while(vistas.length<est.ms.length) vistas.push(vista(vistas.length)); while(vistas.length>est.ms.length) vistas.pop().caja.remove(); $('#mundos').classList.toggle('dos',est.ms.length>1); $('#aquien').textContent=est.ms.length>1?'Caen sobre el gemelo. El original sigue igual, para comparar.':'Caen sobre este mundo. Si antes creás un gemelo, podés comparar con lo que habría pasado.'; $('#bGem').textContent=est.ms.length>1?'Quitar el gemelo':'Crear un gemelo'; }
const blanco=()=>est.ms[est.ms.length-1];
function describir(m){ const w=m.w,q=[]; if(w.w_get(PAR.CANAL)===1) q.push('nadie oye'); if(w.w_get(PAR.CANAL)===2) q.push('los trazos llegan cambiados'); if(w.w_get(PAR.VE)>0) q.push('todos ven la condición'); if(w.w_get(PAR.ARC_N)>0) q.push('hay un sector que ya no ocurre'); if(w.w_inseason()) q.push('era peligrosa en curso'); return q.length?q.join(', '):'solo el testigo ve; los demás oyen'; }
function ficha(v,m){ const c=est.sel; if(c==null){ v.ficha.replaceChildren(h('p',{},'Tocá a un habitante para ver de dónde le llegó su trazo.')); return; } const occ=m.n(m.w.w_occ(),N); if(!occ[c]){ v.ficha.replaceChildren(h('p',{},'Ahí ya no vive nadie.')); return; }
  const [b,p]=m.fila(c,est.th), ed=m.t-m.n(m.w.w_born(),N)[c], gen=m.n(m.w.w_gen(),N)[c], tag=m.n(m.w.w_tag(),N*NS)[c*NS+b], dep=m.n(m.w.w_dep(),N*NS)[c*NS+b]; const s=el('svg',{viewBox:'0 0 50 50',width:44,height:44,'aria-hidden':'true'}); if(b) s.append(trazoSVG(m.forma[b],TINTA[m.forma[b]],25,25,40)); else s.append(el('circle',{cx:25,cy:25,r:3,fill:'#7d9cb8'}));
  let txt=`Generación ${gen}, ${ed} ticks de edad. `; if(!b) txt+='Para esta condición prefiere callarse.'; else { txt+=`Usa este trazo el ${Math.round(p*100)}% de las veces. `; if(tag){ const t0=m.w.w_orig_time(tag), hace=m.t-t0; txt+=`Le llegó por ${dep} contactos desde uno ocurrido en el tick ${t0}${t0<m.w.w_oldest_birth()?', antes de que naciera cualquiera de los vivos.':'.'}`; } else txt+='Todavía no lo tomó de nadie.'; }
  v.ficha.replaceChildren(s,h('p',{},txt)); }
let ult=0;
function pintar(todo){ est.ms.forEach((m,i)=>{ const v=vistas[i]; pintarMapa(v.cv,m,est.th,est.sel); if(todo){ const {PRO,COM}=m.tablas(); v.an.pintar(m,PRO,COM,est.th); pintarEscucha(v.es,m); v.dat.textContent=`tick ${m.t.toLocaleString('es-AR')}, generación ${Math.round(m.w.o_mean_gen())}, ${m.w.w_alive()} vivos`; v.est1.textContent=describir(m); ficha(v,m); } }); if(todo) pintarHistoria($('#historia'),est.ms,est.cur); }
function cuadro(ts){ if(est.corre&&!est.ocupado&&est.ms.length&&visible){ const t0=performance.now(); let k=est.vel; while(k>0&&performance.now()-t0<28){ const q=Math.min(k,3); est.ms.forEach(m=>m.paso(q)); k-=q; } const todo=ts-ult>160; if(todo) ult=ts; pintar(todo); } requestAnimationFrame(cuadro); }
let visible=true; new IntersectionObserver(e=>{visible=e[0].isIntersecting;}).observe($('#vivo'));
async function avanzar(k,txt){ est.ocupado=true; const p=$('#avance'); p.hidden=false; let q=k; while(q>0){ const t0=performance.now(); while(q>0&&performance.now()-t0<40){ const z=Math.min(5,q); est.ms.forEach(m=>m.paso(z)); q-=z; } p.textContent=`${txt} ${Math.round((1-q/k)*100)}%`; pintar((q/5|0)%4===0); await new Promise(r=>setTimeout(r)); } p.hidden=true; est.ocupado=false; pintar(true); }
const cfg=()=>({semilla:Math.max(1,Math.min(999999,parseInt($('#semilla').value)||1)),mente:document.querySelector('[name=mente]:checked').value==='R'?1:0,q:(+$('#q').value)/100});
async function fundar(prep){ est.ocupado=true; const m=await Mundo.nuevo(cfg()); if(prep) prep(m); est.ms=[m]; est.sel=null; acomodar(); est.ocupado=false; pintar(true); }
async function gemelo(){ if(est.ms.length>1){ est.ms.pop(); acomodar(); pintar(true); return; } est.ocupado=true; est.ms.push(await est.ms[0].bifurcar()); acomodar(); est.ocupado=false; pintar(true); }
const ACC={ oidos(){ const m=blanco(),v=m.w.w_get(PAR.CANAL)===1?0:1; m.w.w_set(PAR.CANAL,v); m.hito(v?'dejan de oír':'vuelven a oír'); },
  revuelto(){ const m=blanco(),v=m.w.w_get(PAR.CANAL)===2?0:2; m.w.w_set(PAR.CANAL,v); m.hito(v?'trazos cambiados':'trazos intactos'); },
  ojos(){ const m=blanco(),v=m.w.w_get(PAR.VE)>0?0:1; m.w.w_set(PAR.VE,v); m.hito(v?'todos ven':'dejan de ver'); },
  sector(){ const m=blanco(); if(m.w.w_get(PAR.ARC_N)>0){ m.w.w_set(PAR.ARC_N,0); m.hito('el sector vuelve'); } else { const c=est.th<R?est.th:4; m.w.w_set(PAR.ARC_T,m.t); m.w.w_set(PAR.ARC_A,(c-4+R)%R); m.w.w_set(PAR.ARC_N,8); m.w.w_set(PAR.ARC_END,0); m.hito('se va un sector'); } },
  era(){ const m=blanco(); if(m.w.w_inseason()) return; m.nEra=(m.nEra||0)%4; m.w.w_set(PAR.S0T+2*m.nEra,m.t+1); m.w.w_set(PAR.S0T+2*m.nEra+1,600); m.nEra++; m.hito('empieza una era'); est.th=24; } };
const marcar=()=>{ const w=blanco()?.w; if(!w) return; $('#aOidos').setAttribute('aria-pressed',w.w_get(PAR.CANAL)===1); $('#aRev').setAttribute('aria-pressed',w.w_get(PAR.CANAL)===2); $('#aOjos').setAttribute('aria-pressed',w.w_get(PAR.VE)>0); $('#aSector').setAttribute('aria-pressed',w.w_get(PAR.ARC_N)>0); $('#aEra').setAttribute('aria-pressed',!!w.w_inseason()); };
setInterval(marcar,300);
const ESC={ async nace(){ est.th=4; await fundar(); },
  async letania(){ est.th=4; await fundar(); await avanzar(4000,'Pasan 28 generaciones'); await gemelo(); ACC.ojos(); ACC.oidos(); },
  async origen(){ est.th=4; await fundar(m=>{ m.w.w_set(PAR.CANAL,1); m.w.w_set(PAR.VE,1); }); },
  async cosa(){ est.th=4; await fundar(); await avanzar(4000,'Pasan 28 generaciones'); await gemelo(); ACC.sector(); },
  async aviso(){ est.th=24; await fundar(); await avanzar(3000,'Pasan 20 generaciones'); await gemelo(); ACC.era(); } };
const correr=v=>{ est.corre=v; $('#bCorre').textContent=v?'Pausar':'Seguir'; };
document.querySelectorAll('[data-esc]').forEach(b=>b.addEventListener('click',async()=>{ if(est.ocupado) return; document.querySelectorAll('[data-esc]').forEach(x=>x.setAttribute('aria-pressed',x===b)); $('#nota').textContent=b.dataset.nota; document.querySelector('[name=mente][value=R]').checked=true; $('#q').value=10; $('#qv').textContent='10%'; await ESC[b.dataset.esc](); correr(true); }));
document.querySelectorAll('[data-acc]').forEach(b=>b.addEventListener('click',()=>{ if(!est.ocupado){ ACC[b.dataset.acc](); marcar(); pintar(true); } }));
$('#bCorre').addEventListener('click',()=>correr(!est.corre)); $('#bGem').addEventListener('click',()=>{ if(!est.ocupado) gemelo(); }); $('#bSalto').addEventListener('click',()=>{ if(!est.ocupado) avanzar(1450,'Pasan 10 generaciones'); }); $('#bFundar').addEventListener('click',()=>{ if(!est.ocupado) fundar(); }); $('#vel').addEventListener('input',e=>est.vel=[1,2,6,14,40][+e.target.value]); $('#q').addEventListener('input',e=>$('#qv').textContent=e.target.value+'%');
$('#historia').addEventListener('pointermove',e=>{ const c=e.target.closest('canvas'); if(!c) return; const r=c.getBoundingClientRect(); est.cur=Math.max(0,Math.min(1,(e.clientX-r.left-4)/(r.width-8))); pintarHistoria($('#historia'),est.ms,est.cur); }); $('#historia').addEventListener('pointerleave',()=>{ est.cur=null; if(est.ms.length) pintarHistoria($('#historia'),est.ms,null); });
addEventListener('resize',()=>est.ms.length&&pintar(true));
(async()=>{ await Mundo.compilar(WASM_B64); correr(!quieto); await fundar(); if(quieto) await avanzar(3000,'Preparando un mundo'); requestAnimationFrame(cuadro); window.__est=est; })();
