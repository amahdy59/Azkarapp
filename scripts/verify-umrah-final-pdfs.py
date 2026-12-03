import json,hashlib,re
from pathlib import Path
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image,ImageOps,ImageDraw
root=Path('.'); out=Path('output/pdf/umrah-final-2026-12-02');m=json.loads((out/'manifest.json').read_text()); rows=[]
for e in m['editions']:
 p=Path(e['file']); b=p.read_bytes();assert hashlib.sha256(b).hexdigest()==e['asset']['sha256'];r=PdfReader(p); texts=[x.extract_text() for x in r.pages];assert all('\ufffd' not in x and '\x00' not in x for x in texts)
 uris={str(a.get_object().get('/A',{}).get('/URI','')) for page in r.pages for a in page.get('/Annots',[])}
 ref=json.loads(Path('src/app/learning/umrahReaderReferences.json').read_text()); expected={ref['original']+'#page='+str(i) for i in range(1,139)}
 for item in ref['links']: expected.add(item[1] if isinstance(item,list) else ('https://quran.com/'+item[6:].replace(':','/') if item.startswith('quran:') else 'https://sunnah.com/'+item))
 assert expected<=uris,(e['language'],e['theme'],'missing links',expected-uris)
 cat=r.trailer['/Root'];assert cat.get('/MarkInfo',{}).get('/Marked') and cat.get('/StructTreeRoot') and r.outline
 assert str(cat.get('/Lang','')).startswith(e['language'])
 d=pdfium.PdfDocument(str(p)); thumbs=[]
 folder=out/(e['language']+'-'+e['theme']);folder.mkdir(exist_ok=True)
 for i in range(len(d)):
  im=d[i].render(scale=.7).to_pil().convert('RGB');im.thumbnail((210,300));tile=Image.new('RGB',(222,326),'#ddd');tile.paste(im,((222-im.width)//2,0));ImageDraw.Draw(tile).text((6,306),str(i+1),fill='black');thumbs.append(tile)
 for start in range(0,len(thumbs),36):
  batch=thumbs[start:start+36];sheet=Image.new('RGB',(222*6,326*((len(batch)+5)//6)),'#bbb')
  for j,t in enumerate(batch):sheet.paste(t,((j%6)*222,(j//6)*326))
  sheet.save(folder/f'contact-{start+1:03}.jpg')
 for i in [0,6,len(d)//2,len(d)-1]:d[i].render(scale=1.5).to_pil().save(folder/f'page-{i+1:03}.png')
 rows.append({'language':e['language'],'theme':e['theme'],'pages':len(r.pages),'sourceLinks':len(expected),'sha256':e['asset']['sha256'],'tagged':True}); print(rows[-1],flush=True)
(out/'verification.json').write_text(json.dumps({'status':'pass','editions':rows},indent=2)+'\n')
