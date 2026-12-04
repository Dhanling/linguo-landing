# Audit URL ilustrasi SVG di dek produksi; ikon UI tidak termasuk.
import json,re,urllib.request,concurrent.futures,pathlib,time
keys=re.findall(r'"([a-z-]+-[abc][12]-\d+)"',pathlib.Path('/private/tmp/svg-catalog.ts').read_text())
def check(k):
 for attempt in range(3):
  try:
   with urllib.request.urlopen('https://teach.linguo.id/dek-siswa/'+k+'.json?audit=svg-20261124',timeout=45) as r:d=json.load(r)
   svg=[{'session':n,'slide':i+1,'role':'cover' if i==0 else 'objectives' if i==1 else 'body','cover':s['cover']} for n,ss in d.items() for i,s in enumerate(ss) if '.svg' in s.get('cover','')]
   return {'key':k,'svg':svg}
  except Exception as e:
   if attempt==2:return {'key':k,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=14) as pool:results=list(pool.map(check,keys))
report={'date':'2026-11-24','source':'https://teach.linguo.id/dek-siswa/','decks':results}
pathlib.Path('reports/audit-svg-production-20261124.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
summary={}
for d in results:
 if d.get('svg'):
  lang=d['key'].rsplit('-',2)[0];v=summary.setdefault(lang,{'levels':[],'cover':0,'objectives':0,'body':0});v['levels'].append(d['key'].removeprefix(lang+'-'))
  for s in d['svg']:v[s['role']]+=1
print(json.dumps({'decks':len(results),'errors':[d for d in results if 'error'in d],'languages':summary},indent=2))
