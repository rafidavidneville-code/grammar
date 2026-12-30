"""Rebuild index.html from the files in src/."""
import os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src')
PT=sorted(f for f in os.listdir(d) if f.startswith(('p_mod','p_ba','p_bh','p_mh')))
s=open(os.path.join(d,'shell.html'),encoding='utf-8').read()
js=''.join('<script>\n'+open(os.path.join(d,f),encoding='utf-8').read()+'\n</script>\n' for f in ['d_fb.js','d_gloss.js','d_gloss2.js','d_gloss3.js','d_bh.js','d_ba.js','d_mh.js','d_mod.js','p_core.js',*PT,'d_roots.js','weak.js','app.js'])
open(os.path.join(os.path.dirname(d),'index.html'),'w',encoding='utf-8').write(s.replace('<!--DATA-->',js))
