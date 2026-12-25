// T9: el motor del observatorio (WebAssembly) y el del laboratorio (nativo) viven la misma historia
import fs from 'fs'; import {execFileSync} from 'child_process';
const [,,wasm,nativo]=process.argv;
const esperado=execFileSync(nativo).toString().split('\n').filter(l=>l.startsWith('huella')).map(l=>l.split(' ').slice(1).map(Number));
const {instance:{exports:w}}=await WebAssembly.instantiate(fs.readFileSync(wasm)); let mal=0;
for(const [s,h,v] of esperado){ w.w_defaults(); w.w_set(0,s); w.w_set(41,s&1); w.w_init(); w.w_step(600); const g=w.w_hash()>>>0; const ok=g===h&&w.w_alive()===v; if(!ok)mal++; console.log(ok?'bien ':'FALLA',`T9 semilla ${s}: nativo ${h} wasm ${g}`); }
process.exit(mal||!esperado.length?1:0);
