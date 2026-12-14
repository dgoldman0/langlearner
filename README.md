# Baybay

Baybay is an illustrated reader for Cebuano and Hungarian with English translations. Choose a language above the lesson picture, tap a picture to see the word in a phrase, then try matching or build a sentence from tiles. You can hide English or bookmark cards for another pass.

## Run the reader

Use Node.js 24 or newer. The browser app has no package dependencies.

```sh
node build.mjs
node test-navigation.mjs
```

Open `dist/Baybay-Cebuano.html` directly for the multilingual reader (the filename preserves the original download link) or `dist/Sa-baybayon-story.html` for the separate beach story. Both files work offline. You can also serve the site locally.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

| Lesson | Simple mode | Story mode |
| --- | --- | --- |
| Cebuano 1 · Sa baybayon · At the beach | [15 words and 12 sentences](http://127.0.0.1:8000/#beach) | [32 words and 32 scenes](http://127.0.0.1:8000/#beach-story) |
| Cebuano 2 · Sa parke · At the park | [15 words and 12 sentences](http://127.0.0.1:8000/#park) | [48 words and 32 scenes](http://127.0.0.1:8000/#park-story) |
| Hungarian 1 · A kertben · In the garden | [15 words and 12 sentences](http://127.0.0.1:8000/#hu-garden) | [32 words and 32 scenes](http://127.0.0.1:8000/#hu-garden-story) |

Append `/match` or `/bank` to a main reader hash for a practice activity, for example `#park/bank`. The in-app download opens at the selected lesson. Each format keeps its own progress and bookmarks in the browser. A downloaded file and a hosted page may use separate storage. If storage is blocked, progress lasts for the open session.

## Lesson design

**Simple mode comes first.** Learn a small set of words from pictures. Read four groups of three sentences, changing one element at a time. For example, *Naglakaw ang bata* means “The child is walking.” Adding *mga* gives *Naglakaw ang mga bata*, “The children are walking.” The same action appears with a different number of people.

**Story mode** returns to the setting in eight connected parts. On the beach, Maya follows a blue fish. At the park, Maya, Lito and Nica meet a puppy and search for their ball. Story cards introduce more expressions. Optional comparisons explore how forms such as *nagdagan* and *midagan* differ in context.

Select **Beginner** or **Full story** above the illustration in any lesson. The original beach grid opens first. Each lesson opens in Beginner when selected by its lesson tab. You can switch formats at any time. The [standalone beach story](http://127.0.0.1:8000/beach-story/) still works and shares beach story progress on the same site.

Matching pairs the selected language with English or an illustration. Word banks offer the exact tiles or two extra choices. Hints and missed-item review are available. Accepted word orders are explicit examples. Free response is deferred.

## How courses work

The language picker groups packs by language code. Each course numbers its lessons independently. The **Lessons** dialog lists each lesson once and offers the same language picker during practice. Switching back restores the last lesson and format in that language for this session. Each pack has its own route, bookmarks and exercise drafts.

In **A kertben**, Lili looks for her kitten Cirmos. The lesson introduces *a cica* and *az alma*, then uses familiar garden objects to explore color, number and location. In *A kosár zöld* (“The basket is green”), English supplies “is.” In *A cica a kosárban van* (“The kitten is in the basket”), learners use *van* and keep *kosárban* together. Open the basket or garden card and choose **Compare word forms** to see the ending highlighted.

The [Hungarian Beginner pack](data/hu-garden.json) supplies its own cast, examples, word forms, accepted orders and picture groups. The reader can display those forms and check the listed answers. It uses space-separated tiles and preserves accents. A course needing different word boundaries or a different writing direction will need further work. All courses share one offline bundle, so each additional course increases the initial download.

The [Hungarian Full story](data/hu-garden-story.json) follows Lili as she picks apples and searches for Cirmos. Choose **Read story** to follow the scenes in order, or select a part to study its four words and four scenes. **Compare** shows two short bilingual examples for each part. Try Part 4 to see how *néz* changes to *nézi*, or Part 6 to compare asking about Cirmos with speaking directly to him.

## Project map

- [AGENTS.md](AGENTS.md) records the teaching decisions, artwork criteria and checks for future work.
- [data](data) holds the lesson packs and reusable WebP illustrations. The main build uses [beach.json](data/beach.json), [beach-story.json](data/beach-story.json), [park-beginner.json](data/park-beginner.json), [park.json](data/park.json), [hu-garden.json](data/hu-garden.json) and [hu-garden-story.json](data/hu-garden-story.json). The [standalone beach reader](beach-story) uses the same story data.
- [reader.ts](reader.ts) and [reader.css](reader.css) implement the main reader. [build.mjs](build.mjs) runs each reader’s exercise tests, then embeds the content, fonts and illustrations. [test-navigation.mjs](test-navigation.mjs) checks hosted, embedded and downloaded behavior with simulated browser interfaces.
- [sample/Sa-baybayon.pdf](sample/Sa-baybayon.pdf) is the eight-page picture reader, with compressed illustrations for viewing. The [source pack](sample/Cebuano-pack) contains the 27 original PNGs, bilingual lists, glossary, illustration prompts, frequency tables and source notes. Corpus rankings describe two Bible translations. They inform authoring and stay out of the interactive lessons.

## Rebuild the print sample

The optional Python tools are independent of the browser app. From the project root, run these commands in a Python environment.

```sh
python3 -m pip install -r sample/requirements.txt
python3 sample/build.py
```

The script writes the full-quality PDF, compact PDF and `Cebuano-pack.zip` under `sample/build/`. It checks all 27 illustrations, ranks, translations, PDF pages and the attached Unicode license. The sample preserves the original beach materials. Editing the interactive lesson does not regenerate the print edition.

## Sources and review

The [sample notes](sample/Cebuano-pack/README.txt) document the frequency method, source limitations and references. Language references include [Cebuano Grammar Notes](https://manifold.uhpress.hawaii.edu/read/cebuano-grammar-notes/section/8de7b8c8-015a-4bbd-98de-28bae3985b8b), John U. Wolff’s [A Dictionary of Cebuano Visayan](https://www.gutenberg.org/cache/epub/40074/pg40074-images.html) and [Cebuano Language Objectives](https://apprendreunelangueenligne.com/cebuano_language.pdf). The examples are lesson drafts. Fluent-speaker review is still useful for regional usage and additional valid answers.

Hungarian references include the [MagyarOK grammar overview](https://api.mnyi.eu/storage/resource/367/473/MOK1_grammar_english.pdf) for vowel harmony, location endings, direct objects, verb forms and numbers, and [HungarianReference on van](https://www.hungarianreference.com/Van-is-exists-omitting.aspx) for descriptions and locations.

The illustrations were AI-generated for the reader. Font files use the SIL Open Font License for [DM Sans](fonts/dm-sans-OFL.txt) and [Fraunces](fonts/fraunces-OFL.txt). Unicode frequency data is provided with the [Unicode license](sample/Cebuano-pack/source/Unicode-License.txt).
