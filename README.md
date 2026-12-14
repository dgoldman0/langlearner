# Baybay

Baybay is an illustrated Cebuano reader with English translations. Open the beach lesson, tap a picture to see the word in a phrase, then try matching or build a sentence from tiles. You can hide English or bookmark cards for another pass.

## Run the reader

Use Node.js 24 or newer. The browser app has no package dependencies.

```sh
node build.mjs
node test-navigation.mjs
```

Open `dist/Baybay-Cebuano.html` directly for both lessons in both formats or `dist/Sa-baybayon-story.html` for the separate beach story. Both files work offline. You can also serve the site locally.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

| Lesson | Simple mode | Story mode |
| --- | --- | --- |
| 1 · Sa baybayon · At the beach | [15 words and 12 sentences](http://127.0.0.1:8000/#beach) | [32 words and 32 scenes](http://127.0.0.1:8000/#beach-story) |
| 2 · Sa parke · At the park | [15 words and 12 sentences](http://127.0.0.1:8000/#park) | [48 words and 32 scenes](http://127.0.0.1:8000/#park-story) |

Append `/match` or `/bank` to a main reader hash for a practice activity, for example `#park/bank`. The in-app download opens at the selected lesson. Each format keeps its own progress and bookmarks in the browser. A downloaded file and a hosted page may use separate storage. If storage is blocked, progress lasts for the open session.

## Lesson design

**Simple mode comes first.** Learn a small set of words from pictures. Read four groups of three sentences, changing one element at a time. For example, *Naglakaw ang bata* means “The child is walking.” Adding *mga* gives *Naglakaw ang mga bata*, “The children are walking.” The same action appears with a different number of people.

**Story mode** returns to the setting in eight connected parts. On the beach, Maya follows a blue fish. At the park, Maya, Lito and Nica meet a puppy and search for their ball. Story cards introduce more expressions. Optional comparisons explore how forms such as *nagdagan* and *midagan* differ in context.

Select **Beginner** or **Full story** above the illustration in either lesson. The original beach grid opens first. Each lesson opens in Beginner when selected by its lesson tab. You can switch formats at any time. The [standalone beach story](http://127.0.0.1:8000/beach-story/) still works and shares beach story progress on the same site.

Matching pairs Cebuano with English or an illustration. Word banks offer the exact tiles or two extra choices. Hints and missed-item review are available. Accepted word orders are explicit examples. Free response is deferred.

## Project map

- [AGENTS.md](AGENTS.md) records the teaching decisions, artwork criteria and checks for future work.
- [data](data) holds the four lesson packs and reusable WebP illustrations. The main build uses [beach.json](data/beach.json), [beach-story.json](data/beach-story.json), [park-beginner.json](data/park-beginner.json) and [park.json](data/park.json). The [standalone beach reader](beach-story) uses the same story data.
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

The illustrations were AI-generated for the reader. Font files use the SIL Open Font License for [DM Sans](fonts/dm-sans-OFL.txt) and [Fraunces](fonts/fraunces-OFL.txt). Unicode frequency data is provided with the [Unicode license](sample/Cebuano-pack/source/Unicode-License.txt).
