/* Observatorio. Mira y, si se lo piden, cambia el mundo (oídos, ojos, sectores, eras). No hay ninguna función que
 * escriba en la cabeza de un habitante ni que emita un trazo. */
const PAR={SEED:0,CANAL:1,VE:2,QF:40,MENTE:41,ARC_T:27,ARC_A:28,ARC_N:29,ARC_END:30,S0T:32};
const W=40,H=26,N=W*H,R=24,NP=25,M=12,NS=13,NA=26,GEN=145;
const TINTA=['#7d9cb8','#f1f6f3','#f4c95d','#7fdcc0','#ff8a66','#b9a5ff','#6fb8ff','#f58fc0','#b5dc4b','#c98a5a','#2fa79b','#8a93e8','#e8505b'];
const FORMAS=[null,
 {d:'M18 64Q50 4 82 64',p:[[38,82],[62,82]]},
 {d:'M50 52q8-10 14 0q4 16-14 18q-22-2-20-24q6-24 32-20q28 8 24 40'},
 {d:'M20 18Q44 50 50 88M80 18Q56 50 50 88',p:[[50,24]]},
 {d:'M34 14Q96 50 34 86M22 36Q48 50 22 64'},
 {d:'M14 36L36 60L60 30L86 56',p:[[50,84]]},
 {d:'M50 12Q92 64 50 86Q8 64 50 12',p:[[50,60]]},
 {d:'M18 22L50 46L82 22M18 54L50 78L82 54'},
 {d:'M12 36Q31 14 50 36T88 36M12 68Q31 46 50 68T88 68'},
 {d:'M27 62a23 23 0 1 0 46 0a23 23 0 1 0-46 0M36 36L24 14M64 36L76 14'},
 {d:'M72 12Q14 50 72 88M84 36L84 64'},
 {d:'M34 34L66 66',p:[[50,14],[50,86],[14,50],[86,50]]},
 {d:'M14 28L86 28M28 52L72 52M41 76L59 76'}];

function barajar(semilla){ let s=(semilla*2654435761)>>>0; const r=()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s; }; const a=[...Array(M)].map((_,i)=>i+1);
  for(let i=M-1;i>0;i--){ const j=r()%(i+1); [a[i],a[j]]=[a[j],a[i]]; } return [0,...a]; }

class Mundo{
  static async compilar(b64){ Mundo.mod=await WebAssembly.compile(Uint8Array.from(atob(b64),c=>c.charCodeAt(0))); }
  static async nuevo(cfg){ const m=new Mundo(); m.i=await WebAssembly.instantiate(Mundo.mod,{}); m.w=m.i.exports; m.w.w_defaults(); m.w.w_set(PAR.SEED,cfg.semilla); m.w.w_set(PAR.MENTE,cfg.mente); m.w.w_set(PAR.QF,cfg.q); m.w.w_init();
    m.cfg={...cfg}; m.forma=barajar(cfg.semilla); m.hist=[]; m.hitos=[]; m.ventana=0; m.w.w_reset_counters(); return m; }
  async bifurcar(){ const m=new Mundo(); m.i=await WebAssembly.instantiate(Mundo.mod,{}); m.w=m.i.exports; new Uint8Array(m.w.memory.buffer).set(new Uint8Array(this.w.memory.buffer));
    m.cfg={...this.cfg}; m.forma=this.forma; m.hist=this.hist.slice(); m.hitos=this.hitos.slice(); m.ventana=this.ventana; m.nace=this.w.w_tick(); return m; }
  f(p,n){ return new Float64Array(this.w.memory.buffer,p,n); }
  n(p,n){ return new Int32Array(this.w.memory.buffer,p,n); }
  get t(){ return this.w.w_tick(); }
  paso(k){ while(k>0){ const q=Math.min(k,25-this.ventana); this.w.w_step(q); this.ventana+=q; k-=q; if(this.ventana>=25) this.muestra(); } }
  muestra(){ const c=this.f(this.w.w_cnt(),32), j=this.f(this.w.w_jPS(),NP*NS); let tot=0; const fm=new Float64Array(NS),fp=new Float64Array(R);
    for(let p=0;p<R;p++)for(let m=1;m<NS;m++){ const v=j[p*NS+m]; tot+=v; fm[m]+=v; fp[p]+=v; }
    let I=0,cel=0,fi=0,co=0; if(tot>0){ for(let p=0;p<R;p++){ if(fp[p])fi++; for(let m=1;m<NS;m++){ const v=j[p*NS+m]; if(v>0){ cel++; I+=v/tot*Math.log2(v*tot/(fm[m]*fp[p])); } } } for(let m=1;m<NS;m++) if(fm[m])co++; I-=(cel-fi-co+1)/(2*tot*Math.LN2); }
    const e=c[4]||1; this.hist.push({t:this.t,viv:this.w.w_alive(),exito:c[7]/e,habla:c[5]/e,orden:Math.max(0,I)*c[5]/e,muertes:c[3]}); if(this.hist.length>4000) this.hist.shift(); this.ventana=0; this.w.w_reset_counters(); }
  tablas(){ this.w.o_tables(); return {PRO:this.f(this.w.o_PRO(),NP*NS),COM:this.f(this.w.o_COM(),NS*NA)}; }
  fila(c,th){ const s=this.f(this.w.w_S(c)+th*NS*8,NS), sh=this.w.w_get(PAR.MENTE)>0; let T=0,b=0,bv=-1; for(let m=0;m<NS;m++){ const v=sh?s[m]*s[m]:s[m]; T+=v; if(v>bv){bv=v;b=m;} } return [b,bv/T]; }
  hito(txt){ this.hitos.push({t:this.t,txt}); }
}
