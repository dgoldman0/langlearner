# Working on Baybay

## Teaching priorities

Start with simple mode. The original **Sa baybayon** grid is Cebuano Lesson 1 and the model for a quick first pass. Keep it easy to reach and usable on its own. Plan for a simple lesson and a richer story in each setting. Show the Beginner and Full story selector only when both are ready. The garden, beach and park each have both formats. List each lesson once in the lesson menu. Keep Beginner first, use a distinct route for each format, and preserve independent progress. The separate beach story URL remains available for existing links.

- In simple mode, lead with pictures and short text in the language being learned. Show English immediately underneath by default and keep the translation toggle. Move from short familiar patterns to one change at a time, then combine them. The current lessons use 15 words and four groups of three sentences.
- Use vocabulary introduced in the same or earlier simple lessons in that language for new examples, exercises and extra tiles. A story-only word does not count as taught. Cebuano Lesson 1 has a legacy set of additional forms documented in the sample glossary. Preserve the original lesson when working on later ones.
- Give each setting a range of people, objects, actions and sentence patterns. Teach verbs alongside other words. Show language-specific comparisons in context as optional help. A single grammar pattern should only be one part of a lesson.
- Story mode offers a longer connected narrative, more vocabulary, bilingual examples and comparisons. The current stories have eight parts. Story sentences can introduce expressions beyond the simple vocabulary. Keep word-card examples grounded in known vocabulary.
- Prioritize translation matching, picture matching and ordered word banks with exact or extra tiles. Free response is deferred. Keep frequency ranks and corpus statistics in the authoring material.
- For language changes, verify the particular use in the target language and its English sense. Record supported alternative orders explicitly. Flag unresolved usage for fluent-speaker review.

## Adding a language

- Write an original setting, cast and sequence of examples. Start with the contrasts that language makes. Choose a natural translation for the whole phrase. Each language has its own Lesson 1 and its own progression.
- Register each pack in the default list in `build.mjs`. Use a BCP 47 `language` code and a consistent `target` label. The language picker and lesson menu use the packs in build order. Each pair of language and ordinal identifies one lesson. The first pack for that pair opens by default. Keep IDs and routes unique across the whole reader.
- Put portraits, biographies and examples in `cast`. Put any introductory note in `castIntro`. Use `properNames` for names without a cast card. Keep language-specific copy in the pack.
- For an inflected word taught with its base, list the complete spelling, highlighted portion and meaning in the base entry’s `forms`. The lesson controls the examples and accepted orders. A form is a whole word in the tile bank. Reserve `parts` for the separate prefix and root exercise in the Cebuano park story.
- Hungarian **A kertben** follows Lili and Cirmos. Compare `kertben` with `kosárban`, and the color description `A kosár zöld.` with the location `A cica a kosárban van.` Keep `a` and `az` distinct in translation matching. Set `context` on words that need a phrase for picture matching.
- In the garden story, follow Lili’s apples into the basket, onto a plate and out of the way of Cirmos’s nap. Keep the contrast between `kosárba`, `kosárban` and `kosárból` available in word help. Give spoken questions Hungarian quotation marks in the reader and omit the punctuation from answer tiles. Check the repeated `két` tiles in Part 7.
- Keep each four-card picture round easy to distinguish. The garden story separates the red apple from the red color card, and uses a blue watering can for the color and a butterfly for the example.

## Files and artwork

Edit the packs in `data/`, the main `reader.ts` and `reader.css`, or the standalone preview source in `beach-story/`. The build embeds fonts, artwork and lesson data. Treat `dist/` as generated output. Keep the offline copies self-contained.

- Each card has a stable ID, a WebP key (defaulting to its ID), descriptive alt text, an example and a translation. Check the actual image as well as its filename. Match number, action and subject. A singular noun should show one subject.
- Choose a distinct, familiar object for each color. In the park vocabulary, use one bird for *langgam*, a ripe tomato for *pula* and a white egg for *puti*. Keep the two singing birds in the sentence about two birds. When an example uses a different object, supply its own picture and alt text. Check each picture round for ambiguous options.
- Use the existing illustrations as direct visual references for new artwork. Match the painted shapes, pencil strokes, sunlight, foliage and subject scale. Check the new crops alongside neighboring cards before committing. For the park, start with `lesson2-yellow.webp`, `lesson2-twobirds.webp` and `lesson2-redball.webp`.
- Keep recurring characters consistent across both formats. Use `pw-09.webp` and `ps-19.webp` as references for the park dog. It has a shaggy white coat, dark brown floppy ears, a curled white tail and a red collar. Check newly drawn scenes against the original character cards.
- In the garden, use `hu-w-09.webp` for Lili, `hu-w-01.webp` for Cirmos and `hu-w-03.webp` for the basket. Keep Lili’s red braids, teal bows and overalls, yellow shirt and red shoes. Cirmos is a silver tabby with white paws, a red collar and a bell. The basket is green wicker with one handle.
- Reuse artwork where it fits across lessons. Keep captions in the interface and out of the artwork. Preserve the font and Unicode notices.
- Give each pack a unique ID and route. Formats of a lesson share an ordinal. Put the simple pack first. Keep IDs stable for artwork changes. When changing tiles or groups, handle incompatible drafts explicitly and preserve compatible progress and bookmarks.
- Keep lesson content in the packs. The current tokenizer assumes space-separated words. Check segmentation, case, fonts and reading direction when adding languages.

## Verification

Use Node.js 24 or newer from the repository root. Run `node build.mjs` and `node test-navigation.mjs`. Check both builds after a change to shared assets. Inspect changed cards at phone and desktop sizes, including the detail view, picture matching and both word-bank sizes. Switch languages from both Study and Lessons. Check the menu count, format switch, saved cards, a resumed exercise, direct routes and the offline copy. Verify a new language’s first lesson with a standalone build as well. The optional print sample has separate instructions in the README.

Keep private hosting metadata, credentials, conversations, screenshots and individual learner records out of the repository.
