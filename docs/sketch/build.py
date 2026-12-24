# Joins the files of this folder into one page: python3 build.py  ->  index.html (not kept in git)
import os
P=os.path.dirname(os.path.abspath(__file__))+'/'
h='''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Training Log sketch</title>
<meta name="claude:search" content="A clickable sketch of an Arabic, right-to-left gym app. A plain tailor's stand without a head shows each movement, and every working muscle is painted on it in place. It knows which workout comes next, keeps to one workout a day and lets you add a day you forgot. Sample data, nothing is saved.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap"><style>'''+open(P+'style.css').read()+'''</style></head><body>
<div class="note" role="group" aria-label="Sketch controls"><select id="sc" aria-label="Situation"><option value="new">New person</option><option value="has">Has a plan</option><option value="late">Missed some days</option><option value="back">Back after a month</option><option value="rest">Trained yesterday</option><option value="done">Trained today</option><option value="upd">Update</option><option value="inst">Install</option><option value="intro">Intro</option></select></div>
<div id="app"><div id="bar"></div><main id="m"></main><div id="foot" class="foot"></div><nav id="nav" aria-label="الأقسام"></nav><div id="full" role="dialog" aria-modal="true" aria-label="شرح" hidden></div><div id="sheet" role="dialog" aria-modal="true" aria-label="تفاصيل" hidden><div></div></div></div>
<script>'''+''.join(open(P+f).read()+'\n' for f in('joints.js','engine.js','moves.js','lessons.js','track.js'))+'''</script><script>'''+open(P+'app.js').read()+'''</script></body></html>'''
open(P+'index.html','w').write(h);print(len(h)//1024,'KB')
