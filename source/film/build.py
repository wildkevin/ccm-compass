import re, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
scr=open('../wireframes/screens.html').read()
secs={m.group(1):m.group(0) for m in re.finditer(r'<section class="screen" id="(s\d)".*?</section>', scr, re.S)}
tpl=open('film.tpl.html').read()
n=[0]
def inject(key):
    n[0]+=1
    return secs[key.lower()].replace('id="%s"'%key.lower(),'id="p%d-%s"'%(n[0],key.lower()),1)
tpl=re.sub(r'\{\{(S\d)\}\}', lambda m: inject(m.group(1)), tpl)
plan=json.load(open('plan_voice.json'))
js=open('film.js').read().replace('__PLAN__', json.dumps([{'id':s['id'],'items':[{'t':i['t'],'d':i['d'],'v':i['v']} for i in s['items']]} for s in plan]))
open('film.html','w').write(tpl.replace('{{JS}}',js))
print('ok')
