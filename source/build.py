"""Produce the one-file offline application. No packages required."""
from pathlib import Path
p=Path(__file__).resolve().parent
read=lambda name:(p/name).read_text(encoding='utf-8')
html=read('template.html').replace('<!-- NEW_SECTIONS -->',read('sections.html'))
js=read('base.js').replace('/* AUDIO_ENGINE */',read('audio.js')).replace('/* QUIZ_EXTENSION */',read('quiz.js')).replace('/* EXTENSIONS */','\n'.join(read(f) for f in ['engine.js','curriculum.js','live.js','profile.js']))
# The new interval list is used after initialization only; declarations are in quiz.js.
html=html.replace('/* CSS */',read('base.css')+'\n'+read('extension.css')+'\n'+read('performance.css')).replace('/* JS */',js)
(p.parent/'index.html').write_text(html,encoding='utf-8')
(p.parent/'compiled.js').write_text(js,encoding='utf-8')
print('Built self-contained index.html')
