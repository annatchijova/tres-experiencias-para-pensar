"""Junta motor (WebAssembly), fuentes, codigo e informe en un solo archivo que funciona sin red."""
import base64,os,sys
A=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(A); b=lambda p:base64.b64encode(open(p,'rb').read()).decode(); t=lambda p:open(p,encoding='utf-8').read()
F=[('Grenze',600,'grenze-latin-600-normal'),('Chivo',400,'chivo-latin-400-normal'),('Chivo',500,'chivo-latin-500-normal'),('Chivo',600,'chivo-latin-600-normal'),('Chivo Mono',400,'chivo-mono-latin-400-normal'),('Chivo Mono',500,'chivo-mono-latin-500-normal')]
fu=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b(f'{A}/fuentes/{f}.woff2')}) format('woff2')}}" for n,w,f in F)
h=t(f'{A}/plantilla.html'); inf=t(f'{A}/informe.html') if os.path.exists(f'{A}/informe.html') else ''; est=t(f'{A}/informe.css') if os.path.exists(f'{A}/informe.css') else ''
js=''.join(t(f'{A}/{x}')+'\n' for x in ('mundo.js','pintura.js','app.js')); js+=t(f'{A}/informe.js') if os.path.exists(f'{A}/informe.js') else ''
if os.path.exists(f'{R}/datos/resumen.json'): js=js.replace('/*RESUMEN*/null',t(f'{R}/datos/resumen.json'))
h=h.replace('/*FUENTES*/',fu).replace('/*ESTILO_INFORME*/',est).replace('<!--INFORME-->',inf).replace('/*WASM*/',b(f'{R}/salida/mundo.wasm')).replace('/*JS*/',js.replace('</script','<\\/script'))
open(f'{R}/observatorio.html','w',encoding='utf-8').write(h); print(len(h)//1024,'KB')
