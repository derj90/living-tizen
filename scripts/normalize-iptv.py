#!/usr/bin/env python3
"""Normalize public playlists without modifying stream URLs, headers or EPG.
No credential-like URLs are mirrored. Originals stay recoverable on the TV.
"""
import collections, json, pathlib, re, unicodedata, urllib.parse, urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCES={
 'cl':'https://www.m3u.cl/lista/CL.m3u',
 'tdt':'https://www.tdtchannels.com/lists/tv.m3u8',
 'spa':'https://iptv-org.github.io/iptv/languages/spa.m3u',
 'samsung':'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/samsungtvplus_es.m3u',
 'series':None,'fun':None
}
GROUPS=['Series 24/7','Animación e infantiles','Series y novelas','Cine','Comedia','Entretenimiento','Chile','Deportes','Música','Noticias','Cultura y documentales','TV general','Estilo de vida','Religión','Radio','Otros']
def fold(s):return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))
def attr(s,n):
 m=re.search(r'\b'+re.escape(n)+r'="([^"]*)"',s);return m.group(1) if m else ''
def get(key,url):
 if not url:return (ROOT/('series-247.m3u' if key=='series' else 'entretenimiento.m3u')).read_text()
 req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
 with urllib.request.urlopen(req,timeout=35) as r:
  data=r.read(8*1024*1024+1)
 if len(data)>8*1024*1024:raise ValueError('source too large')
 return data.decode('utf-8-sig')
def parse(text):
 lines=text.splitlines();assert lines and lines[0].startswith('#EXTM3U'),'not M3U'
 rows=[];cur=None
 for l in lines[1:]:
  l=l.strip()
  if l.startswith('#EXTINF:'):cur=[l]
  elif cur is not None and l.startswith('#'):cur.append(l)
  elif cur is not None and l.startswith(('https://','http://')):
   cur.append(l);rows.append(cur);cur=None
 return lines[0].rstrip(),rows
def secret(u):
 try:
  p=urllib.parse.urlsplit(u.split('|')[0])
  return bool(p.username or p.password or re.search(r'/(?:live|movie|series)/[^/]+/[^/]+/\d+(?:\.|$)',p.path,re.I) or any(re.search(r'(^|[-_])(token|password|passwd|pass|secret|auth|key|signature|sig|username)([-_]|$)',k,re.I) for k,_ in urllib.parse.parse_qsl(p.query)))
 except ValueError:return True
def classify(key,row):
 g=fold(attr(row[0],'group-title'));name=fold(row[0].rsplit(',',1)[-1]);gid=attr(row[0],'tvg-id').lower()
 if key=='series' or row[-1] in SERIES_URLS:return 0
 if re.search(r'animation|animacion|series?|novela|comedy|comedia',g) and re.search(r'24\s*[/x]\s*7',name) and not re.search(r'not\s+24\s*[/x]\s*7',name):return 0
 if re.search(r'animation|animacion|kids|infantil|ninos|cartoon',g):return 1
 if re.search(r'series?|novela|drama|crimen',g):return 2
 if re.search(r'movies|cine|peliculas',g):return 3
 if re.search(r'comedy|comedia|humor',g):return 4
 if re.search(r'entertainment|entretenimiento|family|familiar|classic|clasico',g):return 5
 if re.search(r'radio',g) or attr(row[0],'radio').lower()=='true':return 14
 if key=='cl' or re.search(r'\.cl(?:@|$)',gid):return 6
 if re.search(r'sports?|deport',g):return 7
 if re.search(r'music|musica|musical',g):return 8
 if re.search(r'news|noticias|informativ',g):return 9
 if re.search(r'culture|cultura|document|educa|science|ciencia|history|historia|legislativ|public|business',g):return 10
 if re.search(r'general|andalucia|canarias|cantabria|castilla|cataluna|madrid|navarra|valenciana|extremadura|galicia|balears|rioja|melilla|vasco|asturias|murcia|^int\.',g):return 11
 if re.search(r'lifestyle|travel|viaje|cooking|cocina|outdoor|auto|relax|shop|aventura',g):return 12
 if re.search(r'religi',g):return 13
 if re.search(r'radio',g) or attr(row[0],'radio').lower()=='true':return 14
 return 15
SERIES_URLS={r[-1] for r in parse((ROOT/'series-247.m3u').read_text())[1]}
def normalize(key,text):
 header,rows=parse(text);seen=set();out=[];count=collections.Counter();excluded=duplicates=0
 for row in rows:
  if secret(row[-1]) or any(re.search(r'^#KODIPROP:.*(?:license_key|drm_legacy|\.drm=)',x,re.I) for x in row[1:-1]):
   excluded+=1;continue
  n=classify(key,row);g=f'{n+1:02d} · {GROUPS[n]}'
  ext=row[0]
  if 'group-title="' in ext:ext=re.sub(r'group-title="[^"]*"','group-title="'+g+'"',ext,count=1)
  else:
   pos=ext.find(',');ext=ext[:pos]+' group-title="'+g+'"'+ext[pos:]
  row=[ext,*row[1:]]
  sig=tuple(row)
  if sig in seen:duplicates+=1;continue
  seen.add(sig);out.append(row);count[g]+=1
 # Do not reorder entries within an upstream playlist: retain stable IDs for repeats.
 assert len(out)+excluded+duplicates==len(rows)
 return header+'\n'+'\n'.join(l for r in out for l in r)+'\n',{'source_entries':len(rows),'published':len(out),'duplicate_entries':duplicates,'not_mirrored':excluded,'groups':dict(sorted(count.items()))}
def main():
 results={}
 for key,url in SOURCES.items():
  data,report=normalize(key,get(key,url))
  if report['source_entries']<1 or report['published']<1:raise ValueError('empty playlist '+key)
  (ROOT/'catalog'/f'{key}.m3u').write_text(data)
  results[key]=report
 (ROOT/'catalog'/'inventory.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({k:{a:b for a,b in v.items() if a!='groups'} for k,v in results.items()},ensure_ascii=False))
if __name__=='__main__':main()
