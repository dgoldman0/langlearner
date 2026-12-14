SA BAYBAYON   /   AT THE BEACH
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
Unicode Unilex   https://github.com/unicode-org/unilex/blob/b3a9ae27a0c29eac217bb15a75c6f8d8efb15d17/data/frequency/ceb.txt
Frequency units   https://github.com/unicode-org/unilex/blob/main/PROPERTIES.md#word-frequency
Cebuano sources   https://github.com/google/corpuscrawler/blob/501495d13d65a6f1b7c46b982486e179826be096/Lib/corpuscrawler/crawl_ceb.py
Cebuano Grammar Notes   https://manifold.uhpress.hawaii.edu/read/cebuano-grammar-notes/section/8de7b8c8-015a-4bbd-98de-28bae3985b8b
Cebuano for Beginners   https://manifold.uhpress.hawaii.edu/read/cebuano-for-beginners/section/250fa178-4e5b-48a1-a589-c0798f54d377
Wolff’s dictionary   https://gutenberg.ph/previews/wolff/WCED-complete.pdf
Unicode License   https://github.com/unicode-org/unilex/blob/main/LICENSE
