from material import *
import zipfile, hashlib
supp=[
('asul','blue','s-04'),
('baybayon','beach, shore','w-dagat'),
('dihang','when, in the expression sa dihang','s-12'),
('kay','because','s-11'),
('kinhason','seashell','w-usa'),
('mikatawa','laughed','s-11'),
('milukso','jumped','s-10'),
('mipakpak','clapped','s-10'),
('mipauli','went home','s-12'),
('misalop','set, as the sun did','s-12'),
('nabasa','got wet','s-11'),
('nagdagan','is running','s-02'),
('naglakaw','is walking','s-01'),
('naglangoy','is swimming or are swimming','s-05'),
('naglingkod','is sitting','s-07'),
('naglukso','is jumping','s-03'),
('nakita','saw','s-09')]
target={w['cebuano'] for w in words}
context=set(re.findall(r'\w+',' '.join(['Sa baybayon']+[w['example'] for w in words]+[x['cebuano'] for x in sentences]).casefold()))
assert set(k[0] for k in supp) == context-target
indexed={a['id']:a for a in words+sentences}
assert len(indexed)==27
gloss=[]
for wd,en,idx in sorted(supp,key=lambda r:(-freq.get(r[0],0),r[0])):
 line=indexed[idx]
 gloss.append(dict(cebuano=wd,meaning_here=en,rank=rank(wd) if wd in freq else None,per_million=pm(wd) if wd in freq else None,example='Sa baybayon' if wd=='baybayon' else line.get('example',line['cebuano']),image=line['image']))
with (out/'glossary.tsv').open('w',encoding='utf-8',newline='') as h:
 wr=csv.DictWriter(h,fieldnames=list(gloss[0]),delimiter='\t',lineterminator='\n');wr.writeheader();wr.writerows(gloss)
meta=json.loads((out/'reader.json').read_text())
meta['glossary']=gloss
(out/'reader.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
(out/'README.txt').write_text("""SA BAYBAYON   /   AT THE BEACH
Cebuano picture reader

Open words.tsv for the 15 illustrated target words or sentences.tsv for the 12 sentences. The files use UTF-8 and tabs. A spreadsheet can open them with Tab as the delimiter. Each image path is relative to this folder. The 27 square PNGs contain no printed labels, so they can also serve as picture prompts.

Reading together
First, look at the picture and say the Cebuano aloud. Use the English to check the meaning. When working with a word such as nga, say the whole example. A picture can show a blue fish. The phrase asul nga isda shows where nga belongs.

Level 1   Act out three two-word sentences with the same pronoun.
Level 2   Describe a fish and compare one swimmer with several.
Level 3   Locate, count and describe the people or fish in a scene.
Level 4   Join events using and, because and when.

These levels organize practice by syntax. They have no assigned ages. The sentences and English translations were written for this sample. A fluent speaker from the intended community can check local word choices before wider use.

Contents
words.tsv         The six highest-ranked forms plus nine selected for this story. Each entry shows one use in context.
sentences.tsv     The 12 sentences in reading order. The word_ids field points to matching target spellings. A spelling can play a different grammatical role in a sentence.
glossary.tsv      The other 17 forms from the title, word examples and sentences. Each entry points to a scene that illustrates its use. An empty rank means the source file has no matching spelling.
reader.json       The illustrated lists, glossary, level prompts and accessible image descriptions in one structured file.
images/           The 15 word pictures start with w-. The sentence pictures run from s-01 to s-12.
frequencies.tsv   All 15,049 case-folded forms, ranked by decreasing frequency. These include names, spelling variants, inflections and possible noise. Only the selected examples have been glossed.
source/           Original Unicode data, its license and the prompts for the three AI-generated illustration sheets.

How to interpret the ranks
The Unicode Unilex Cebuano file records a corpus size of 1,053,894 tokens. The Cebuano module of Google Corpus Crawler lists two Bible translations, CEBCBV and CEBRPV. These rates describe that material. They can differ sharply from the words used in a conversation, a schoolbook or speech addressed to children.

Unilex reports occurrences per billion tokens. I combined capitalization variants, retained distinct spellings and divided the summed figures by 1,000 for occurrences per million. Rank is one plus the number of forms with a higher frequency. Ties share a rank and appear in alphabetical order within the tie. The form column preserves the most frequent capitalization. The source lists no sense or part-of-speech counts. For example, ka as a pronoun and ka after a numeral share one rank. Some rare words may be absent from the source file.

The supplied art was generated in three nine-panel sheets. The files in images/ separate the panels, with their gutters removed. The prompts are in generation order. Sheet one provided the number and noun scenes and sentences 1–3. Sheet two supplied sentences 4–12. Sheet three supplied the other word scenes.

Sources
Frequency data copyright © 2017–2024 Unicode, Inc. See source/Unicode-License.txt.
""" + '\n'.join(k+'   '+v for k,v in links) + '\n')
assert len(list((out/'images').glob('*.png')))==27
assert len({hashlib.sha256((out/e['image']).read_bytes()).hexdigest() for e in indexed.values()})==27
for file in ['words','sentences','frequencies','glossary']:
 data=list(csv.DictReader((out/(file+'.tsv')).open(),delimiter='\t'))
 print(file,len(data));assert len(data)=={'words':15,'sentences':12,'frequencies':15049,'glossary':17}[file]
 if file=='frequencies':
  last=1e10
  for i,row in enumerate(data,1):
   f=float(row['per_million'])
   assert f<=last
   if f<last: cur=i
   assert int(row['rank'])==cur
   last=f
 else:
  for row in data:
   assert (out/row['image']).is_file()
with zipfile.ZipFile('Cebuano-pack.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(out.rglob('*')):
  if p.is_file():z.write(p,str(p))
with zipfile.ZipFile('Cebuano-pack.zip') as z:assert z.testzip() is None
import fitz
pdf=fitz.open('Sa-baybayon.pdf')
assert len(pdf)==8 and pdf.embfile_count()==1
assert pdf.embfile_get(0)==(out/'source/Unicode-License.txt').read_bytes()
for i,p in enumerate(pdf):
 text=' '.join(p.get_text().split())
 if i in (2,3,4,5):
  for s in sentences[(i-2)*3:(i-1)*3]:
   assert s['cebuano'] in text,(s['id'],text)
   assert s['english'] in text
 if i<2:
  for w in (words[:6] if i==0 else words[6:]):
   assert w['example'] in text,(w['cebuano'],text)
 if i==7:
  assert len(p.get_links())==7
  for w in words: assert f"{w['per_million']:,.1f}" in text
print('File checks complete')
