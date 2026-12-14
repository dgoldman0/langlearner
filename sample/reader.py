from material import *
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as co
from reportlab.lib.utils import simpleSplit
import fitz
font=Path(__file__).resolve().parent/'fonts'
for name,ff in [('Body','DMSans_400Regular'),('Bold','DMSans_700Bold'),('Serif','Fraunces_700Bold'),('Italic','Fraunces_400Regular_Italic')]:
 fm.registerFont(TTFont(name,str(font/(ff+'.ttf'))))
navy='#102F44';blue='#00685F';ink='#273F49';gray='#465F69';light='#C9D9D8';paper='#FFFCF5';orange='#B44420';lime='#F7D472';teal='#007B70'
W,H=612,792
L,R=37,575
c=canvas.Canvas('reader.pdf',pagesize=(W,H),pageCompression=1,lang='en-US')
c.setTitle('Sa baybayon • At the beach | Cebuano picture reader')
c.setAuthor('Cebuano picture reader')
c.setSubject('15 ranked Cebuano words and 12 illustrated sentences across four levels')
def width(s,f,z):return fm.stringWidth(s,f,z)
def txt(x,y,s,f='Body',z=12,color=ink,al='left',maxw=None):
 if maxw and width(s,f,z)>maxw:
  z=min(z,maxw*z/width(s,f,z))
 sw=width(s,f,z)
 xx=x-{'left':0,'center':sw/2,'right':sw}[al]
 assert xx>=0 and xx+sw<=612,(x,s,sw)
 c.setFillColor(co(color));c.setFont(f,z)
 c.drawString(xx,H-y,s)
 return sw
def lines(x,y,s,w=530,f='Body',z=12,color=ink,lead=16):
 parts=simpleSplit(s,f,z,w)
 for i,line in enumerate(parts):txt(x,y+lead*i,line,f,z,color)
 return y+lead*(len(parts)-1)
def rule(x,y,w,cl=light,stroke=.7):
 c.setLineWidth(stroke);c.setStrokeColor(co(cl));c.line(x,H-y,x+w,H-y)
def rect(x,y,w,h,cl):
 c.setFillColor(co(cl));c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def art(x,y,wh,entry,rad=8):
 c.saveState()
 p=c.beginPath();p.roundRect(x,H-y-wh,wh,wh,rad)
 c.clipPath(p,stroke=0)
 c.drawImage(str(out/entry['image']),x,H-y-wh,wh,wh)
 c.restoreState()
def mark(x,y):
 c.setFillColor(co('#F6AD3A')); c.circle(x+10,H-y+4,5.2,fill=1,stroke=0)
 for dy in (0,4):
  c.setStrokeColor(co(teal));c.setLineWidth(1.6)
  for i in range(2):
   a=x+11*i; b=H-y-dy
   c.bezier(a,b,a+3,b+4,a+8,b-4,a+11,b)
def header(no,name,section):
 rect(0,0,W,H,paper)
 mark(L,33)
 txt(L+32,36,'CEBUANO    /    ENGLISH','Bold',10,blue)
 txt(R,36,section,'Bold',10,blue,'right')
 rule(L,48,R-L)
 c.bookmarkPage('p'+str(no))
 c.addOutlineEntry(name,'p'+str(no),level=0,closed=False)
 rule(L,749,R-L)
 txt(L,769,'Sa baybayon','Serif',11,navy)
 txt(L+80,769,'At the beach','Body',10,gray)
 txt(R,769,f'{no:02}   /   08','Bold',10,gray,'right')
def title(h,sub):
 txt(L,92,h,'Serif',33,navy)
 txt(L,118,sub,'Body',12.3,gray,maxw=534)
def highlight(x,y,s,focus,z,f='Bold',col=navy,em=orange,center=False):
 j=s.lower().find(focus.lower())
 assert j>=0
 a,b,d=s[:j],s[j:j+len(focus)],s[j+len(focus):]
 if center:x-=width(s,f,z)/2
 for v,cl in [(a,col),(b,em),(d,col)]:
  x+=txt(x,y,v,f,z,cl)
def tip(y,pre,rest):
 rect(L,y-11,3,16,'#E5924E')
 a=txt(L+11,y,pre,'Bold',11,blue)
 txt(L+a+16,y,rest,'Body',11,gray,maxw=520-a)
def done():c.showPage()
header(1,'Six frequent words in context','WORDS    /    1 OF 2')
a=txt(L,96,'Sa baybayon','Serif',39,navy)
txt(L+a+14,95,'At the beach','Italic',21,blue)
txt(L,122,'Read each phrase aloud. The word in orange is one of the six most frequent in the collection.','Body',12,gray,maxw=538)
xs=[37,223,409]
for j,w in enumerate(words[:6]):
 x=xs[j%3];y=146+279*(j//3);ct=x+83
 art(x,y,166,w,8)
 txt(x,y+194,w['cebuano'],'Serif',26,navy)
 txt(x+166,y+191,'RANK  '+str(w['rank']),'Bold',9,blue,'right')
 txt(x,y+212,w['meaning_here'],'Body',11,gray,maxw=166)
 highlight(x,y+235,w['example'],w['cebuano'],14.5)
 txt(x,y+252,w['english'],'Body',11.7,gray)
tip(723,'Listen for mga.','Say ma-nga. The ng is the sound at the end of the English word “sing.”')
done()
header(2,'Nine more words','WORDS    /    2 OF 2')
title('Nine more words','These words come from the beach story. The numbers show their ranks in the full list.')
for j,w in enumerate(words[6:]):
 x=xs[j%3]; y=133+201*(j//3);ct=x+83
 art(ct-62,y,124,w)
 width1=width(w['cebuano'],'Serif',19)
 width2=width(w['meaning_here'],'Body',12.2)
 start=ct-(width1+10+width2)*.5
 txt(start,y+144,w['cebuano'],'Serif',19,navy)
 txt(start+width1+10,y+144,w['meaning_here'],'Body',12.2,gray)
 txt(ct,y+161,'RANK  '+str(w['rank']),'Bold',8.7,blue,'center')
 highlight(ct,y+177,w['example'],w['cebuano'],12.1,center=True)
 txt(ct,y+191,w['english'],'Body',10.5,gray,'center')
done()
breaks=[['Naglakaw siya.'],['Nagdagan siya.'],['Naglukso siya.'],
['Asul ang isda.'],['Naglangoy ang isda.'],['Naglangoy ang mga isda.'],
['Naglingkod ang bata','sa bato.'],['Naglangoy ang duha ka isda','sa dagat.'],['Nakita sa bata ang','asul nga isda.'],
['Milukso ang isda','ug mipakpak ang bata.'],['Mikatawa ang bata','kay nabasa siya.'],['Mipauli ang bata','sa dihang misalop ang adlaw.']]
for lvl,(name,prompt,practice) in enumerate(levels):
 header(lvl+3,'Level '+str(lvl+1)+' • '+name,'SENTENCES    /    LEVEL '+str(lvl+1))
 title(name,prompt)
 for j in range(3):
  idx=lvl*3+j
  e=sentences[idx]; y=143+j*183; x=220
  if j>0:rule(L,y-13,R-L)
  art(L,y,158,e,10)
  parts=breaks[idx];assert ' '.join(parts)==e['cebuano']
  f='Serif'
  z=min([26.5,23.7,22.6,22.4][lvl], min(350*20/width(v,f,20) for v in parts))
  y0=y+59-(len(parts)-1)*14
  txt(x,y0-18,f"{e['order']:02}    /    "+e['skill'].upper(),'Bold',9.5,blue)
  for k,part in enumerate(parts):
   if e['focus'] in part:highlight(x,y0+16+28*k,part,e['focus'],z,f)
   else:txt(x,y0+16+28*k,part,f,z,navy)
  lines(x,y0+45+28*(len(parts)-1),e['english'],352,'Body',15,gray,19)
 tip(717,'Try it',practice)
 done()
header(7,'Picture practice','PRACTICE    /    WORDS')
title('Which word fits?','Use each word once. Read the whole phrase aloud, then check the answers below.')
rect(L,139,R-L,36,'#E0F1EA')
for k,st in enumerate(('ang','ka','mga','nga','sa','ug')):
 txt(81+k*90,163,st,'Serif',17,blue,'center')
questions=[(5,'duha ___ isda'),(0,'___ tubig'),(3,'asul ___ isda'),(1,'ang isda ___ ang bato'),(2,'___ bata'),(4,'___ isda')]
for j,(i,qu) in enumerate(questions):
 e=words[i]; x=xs[j%3];y=193+231*(j//3)
 art(x+6,y,154,e)
 txt(x+6,y+177,str(j+1).zfill(2),'Bold',10,orange)
 txt(x+6,y+197,qu,'Bold',14,navy,maxw=161)
 txt(x+6,y+213,e['english'],'Body',11,gray)
rule(L,661,R-L)
txt(L,687,'Answers','Serif',15,blue)
txt(L+88,687,'       '.join([str(j+1)+'  '+words[i]['cebuano'] for j,(i,_) in enumerate(questions)]),'Bold',12,navy)
txt(L,720,'For another round, cover the English and make a sentence using one of the phrases.','Body',11.5,gray)
done()
header(8,'Frequency and sources','REFERENCE    /    WORDS')
txt(L,90,'Word frequency','Serif',32,navy)
lines(L,114,'Unicode’s Cebuano collection contains 1,053,894 tokens. Its source is two Bible translations, so these ranks describe that style of writing. Everyday conversation can give a different order.',532,'Body',11.8,gray,16)
rect(L,149,R-L,25,navy)
for x,head,al in [(79,'RANK','right'),(99,'CEBUANO','left'),(201,'USE IN THIS READER','left'),(561,'PER MILLION','right')]:
 txt(x,165,head,'Bold',9.2,'#FFFFFF',al)
for j,w in enumerate(words):
 y=174+j*22.5
 if not j%2:rect(L,y,R-L,22.5,'#EBF3EF')
 txt(79,y+15.5,f"{w['rank']:,}",'Bold',11,blue,'right')
 txt(99,y+15.5,w['cebuano'],'Bold',11.7,navy)
 txt(201,y+15.5,w['meaning_here'],'Body',11,ink)
 txt(561,y+15.5,f"{w['per_million']:,.1f}",'Body',11,navy,'right')
rule(L,512,R-L)
txt(L,539,'Reading the list','Serif',16,navy)
lines(L,558,'Each rate combines all meanings and capitalizations of one spelling. Ties share a rank. In sa bato, sa marks a place. In Nakita sa bata ang asul nga isda, sa marks the person who saw the fish. Both uses count toward the rank of sa.',531,'Body',11.3,gray,15)
lines(L,614,'The four levels are a suggested practice order based on sentence structure. Learners start with two-word sentences and work up to connecting events. The levels carry no age expectations.',530,'Body',11.3,gray,15)
txt(L,658,'Sources','Serif',16,navy)
def linkline(ids,y):
 x=L
 for n in ids:
  label,url=links[n];sw=txt(x,y,label,'Bold',10.4,blue)
  rule(x,y+2.5,sw,blue,.5)
  c.linkURL(url,(x,H-y-4,x+sw,H-y+11),relative=0,thickness=0)
  x+=sw+17
 assert x<=600
linkline([0,1,2,6],679)
linkline([3,4,5],699)
txt(L,727,'Frequency data © 2017–2024 Unicode, Inc. The license is attached to this PDF.','Body',9.5,gray)
done()
c.save()
doc=fitz.open('reader.pdf')
doc.embfile_add('Unicode-License.txt',(out/'source/Unicode-License.txt').read_bytes(),filename='Unicode-License.txt',desc='Copyright and permission notice for Unicode frequency data')
doc.save('Sa-baybayon.pdf',garbage=4,deflate=True)
doc.close()
