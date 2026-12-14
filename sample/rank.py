import unicodedata as u
from collections import Counter
freq = Counter()
for x in open('Cebuano-pack/source/ceb.txt', encoding='utf-8').read().splitlines()[1:]:
 if not x or x.startswith('#'):continue
 wd,f=x.split('\t')
 wd=u.normalize('NFC',wd).casefold().strip("’'«»“”-.,:;!?’()")
 if any(c.isalpha() for c in wd):
  freq[wd]+=int(f)
