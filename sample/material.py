from pathlib import Path
from collections import Counter,defaultdict
import json, re, csv
from rank import freq
out=Path('Cebuano-pack')
pranks={}
for i, (w,f) in enumerate(sorted(freq.items(),key=lambda pair:(-pair[1], pair[0])),1):
 pranks.setdefault(f,i)
def rank(w):
 return pranks[freq[w]]
def pm(w):
 return round(freq[w]/1000,3)
words=[]
def w(word,gloss,phrase,translation,alt,role):
 path='images/w-'+word+'.png'
 assert (out/path).is_file(),path
 words.append(dict(id='w-'+word,cebuano=word,rank=rank(word),per_million=pm(word),meaning_here=gloss,role=role,example=phrase,english=translation,image=path,alt=alt))
w('sa','marks a place','sa tubig','in the water','A girl stands knee-deep in clear water.','Location marker')
w('ug','and','ang isda ug ang bato','the fish and the rock','A blue fish swims above a round gray rock.','Conjunction')
w('ang','marks the topic','ang bata','the child','A smiling girl wears a yellow shirt and a red flower in her hair.','Topic marker')
w('nga','links a description to a noun','asul nga isda','a blue fish','A vivid blue fish stands out against a cream background.','Linker')
w('mga','marks a plural','mga isda','fish (more than one)','A school of yellow, red and blue fish swims together.','Plural marker')
w('ka','links a number to a noun','duha ka isda','two fish','Exactly two blue fish swim side by side.','Numeral linker')
w('siya','she or he','Siya ang nagdagan.','She’s the one running.','A hand points to the girl as she runs on the sand.','Pronoun')
w('usa','one','usa ka kinhason','one seashell','One coral-pink shell lies on the sand.','Numeral')
w('adlaw','sun','ang adlaw','the sun','The sun shines in a blue sky over a palm leaf.','Noun')
w('duha','two','duha ka kinhason','two seashells','Two pink shells lie next to each other on the sand.','Numeral')
w('tubig','water','ang tubig','the water','Water pours into a clear drinking glass.','Noun')
w('bato','rock','ang bato','the rock','A single rounded gray rock rests on the sand.','Noun')
w('dagat','sea','ang dagat','the sea','Gentle waves roll toward a beach with an island in the distance.','Noun')
w('bata','child','ang bata','the child','A smiling child in red shorts stands barefoot on the beach.','Noun')
w('isda','fish','usa ka isda','one fish','One bright blue fish with a forked tail faces left.','Noun')
levels=[
('Three ways to move','Watch the girl. The action changes each time, and siya still refers to her.','Act out one of the three sentences. Have a partner say which one you chose.'),
('One fish or many?','Look for the one word that changes how many fish are swimming.','Read the last two lines again. Cover mga in the last line and match it to a picture.'),
('Adding detail','Find the place, the number and the color in these three scenes.','Point to the two fish. Which one did the child see in the last picture?'),
('Two events together','The words in color tell you how the two parts of each sentence fit together.','Retell the last three scenes. Use ug for “and,” kay for “because” and sa dihang for “when.”')]
sentences=[]
def s(ceb,en,focus,skill,alt):
 i=len(sentences)+1
 path=f'images/s-{i:02d}.png'
 assert (out/path).is_file(),path
 ids=[a['id'] for a in words if a['cebuano'] in re.findall(r'\w+',ceb.lower())]
 sentences.append(dict(id=f's-{i:02d}',level=(i-1)//3+1,order=i,cebuano=ceb,english=en,focus=focus,skill=skill,word_ids=ids,image=path,alt=alt))
s('Naglakaw siya.','She’s walking.','Naglakaw','Walking','The girl walks along the sand at an easy pace.')
s('Nagdagan siya.','She’s running.','Nagdagan','Running','The girl sprints along the water’s edge, kicking up sand.')
s('Naglukso siya.','She’s jumping.','Naglukso','Jumping','The girl jumps with her arms raised and both feet off the ground.')
s('Asul ang isda.','The fish is blue.','Asul','Describing color','A single blue fish is shown in profile.')
s('Naglangoy ang isda.','The fish is swimming.','ang isda','One swimmer','One blue fish swims over orange coral.')
s('Naglangoy ang mga isda.','The fish are swimming.','mga','Several swimmers','Five blue fish swim together above the coral.')
s('Naglingkod ang bata sa bato.','The child is sitting on a rock.','sa bato','Place','The girl sits on a gray boulder by the sea.')
s('Naglangoy ang duha ka isda sa dagat.','The two fish are swimming in the sea.','duha ka isda','Number','A blue fish and a yellow fish swim together in the sea.')
s('Nakita sa bata ang asul nga isda.','The child saw the blue fish.','asul nga isda','Description','The girl peers over the rock and sees a blue fish in the shallows.')
s('Milukso ang isda ug mipakpak ang bata.','The fish jumped and the child clapped.','ug','Two actions','A blue fish leaps out of the water and the girl claps.')
s('Mikatawa ang bata kay nabasa siya.','The child laughed because she got wet.','kay','Cause','The girl laughs as a spray of water splashes her face.')
s('Mipauli ang bata sa dihang misalop ang adlaw.','The child went home when the sun set.','sa dihang','Time','At sunset the girl walks along a path to a house with light in the windows.')
links=[
('Unicode Unilex','https://github.com/unicode-org/unilex/blob/b3a9ae27a0c29eac217bb15a75c6f8d8efb15d17/data/frequency/ceb.txt'),
('Frequency units','https://github.com/unicode-org/unilex/blob/main/PROPERTIES.md#word-frequency'),
('Cebuano sources','https://github.com/google/corpuscrawler/blob/501495d13d65a6f1b7c46b982486e179826be096/Lib/corpuscrawler/crawl_ceb.py'),
('Cebuano Grammar Notes','https://manifold.uhpress.hawaii.edu/read/cebuano-grammar-notes/section/8de7b8c8-015a-4bbd-98de-28bae3985b8b'),
('Cebuano for Beginners','https://manifold.uhpress.hawaii.edu/read/cebuano-for-beginners/section/250fa178-4e5b-48a1-a589-c0798f54d377'),
('Wolff’s dictionary','https://gutenberg.ph/previews/wolff/WCED-complete.pdf'),
('Unicode License','https://github.com/unicode-org/unilex/blob/main/LICENSE')]
if __name__=='__main__':
 assert [a['rank'] for a in words]==sorted([a['rank'] for a in words])
 assert len(freq)==15049
 assert len(sentences)==12 and len(words)==15
 assert all(a['focus'] in a['cebuano'] for a in sentences)
 assert all(a['cebuano'] in a['example'].lower().strip('.').split() for a in words)
 source_forms=defaultdict(list)
 for line in (out/'source/ceb.txt').read_text().splitlines()[1:]:
  if not line or line.startswith('#'):continue
  wd,f=line.split('\t')
  source_forms[wd.casefold()].append((wd,int(f)))
 full=[]
 for wd in sorted(freq,key=lambda w:(-freq[w],w)):
  variants=sorted(source_forms[wd],key=lambda e:-e[1])
  assert sum(f for _,f in variants)==freq[wd]
  full.append(dict(rank=rank(wd),form=variants[0][0],per_million=f'{pm(wd):.3f}',case_variants=' | '.join(w for w,_ in variants)))
 meta={'title':'Sa baybayon','language':'ceb','translation_language':'en','frequency_source':links[0][1],'corpus_tokens':1053894,'frequency_note':'Written Cebuano, Bible translations. Rates combine case variants. Ties share rank.','level_note':'Practice sequence by sentence structure. No age norms.','levels':[dict(level=i+1,title=t,prompt=m,practice=p) for i,(t,m,p) in enumerate(levels)],'words':words,'sentences':sentences}
 (out/'reader.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n')
 for basename,data in [('words',words),('sentences',sentences),('frequencies',full)]:
  with (out/(basename+'.tsv')).open('w',encoding='utf-8',newline='') as fh:
   writer=csv.DictWriter(fh,fieldnames=list(data[0]),delimiter='\t',lineterminator='\n')
   writer.writeheader()
   for a in data:
    writer.writerow({k:(' '.join(v) if type(v)==list else v) for k,v in a.items()})
 print(len(full),full[:8],full[-1])
