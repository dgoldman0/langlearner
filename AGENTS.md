# Working on Baybay

## Teaching priorities

Start with simple mode. The original **Sa baybayon** grid is Lesson 1 and the model for a quick first pass. Keep it easy to reach and usable on its own. Prepare both a simple lesson and a richer story for each setting. Use the same Beginner and Full story selector on both lessons for now. Keep Beginner first, use a distinct route for each format, and preserve independent progress. The separate beach story URL remains available for existing links.

- In simple mode, lead with pictures and short Cebuano text. Show English immediately underneath by default and keep the translation toggle. Move from short familiar patterns to one change at a time, then combine them. The current lessons use 15 words and four groups of three sentences.
- Use vocabulary introduced in the same or earlier simple lessons for new examples, exercises and extra tiles. A story-only word does not count as taught. Lesson 1 has a legacy set of additional forms documented in the sample glossary. Preserve the original lesson when working on later ones.
- Give each setting a range of people, objects, actions and sentence patterns. Teach verbs alongside other words. Show prefix comparisons in context as optional help. A single grammar pattern should only be one part of a lesson.
- Story mode offers a longer connected narrative, more vocabulary, bilingual examples and comparisons. The current stories have eight parts. Story sentences can introduce expressions beyond the simple vocabulary. Keep word-card examples grounded in known vocabulary.
- Prioritize translation matching, picture matching and ordered word banks with exact or extra tiles. Free response is deferred. Keep frequency ranks and corpus statistics in the authoring material.
- For language changes, verify the particular Cebuano use and its English sense. Record supported alternative orders explicitly. Flag unresolved usage for fluent-speaker review.

## Files and artwork

Edit the packs in `data/`, the main `reader.ts` and `reader.css`, or the standalone preview source in `beach-story/`. The build embeds fonts, artwork and lesson data. Treat `dist/` as generated output. Keep the offline copies self-contained.

- Each card has a stable ID, a WebP key (defaulting to its ID), descriptive alt text, an example and a translation. Check the actual image as well as its filename. Match number, action and subject. A singular noun should show one subject.
- Choose a distinct, familiar object for each color. In the park vocabulary, use one bird for *langgam*, a ripe tomato for *pula* and a white egg for *puti*. Keep the two singing birds in the sentence about two birds. When an example uses a different object, supply its own picture and alt text. Check each picture round for ambiguous options.
- Use the existing illustrations as direct visual references for new artwork. Match the painted shapes, pencil strokes, sunlight, foliage and subject scale. Check the new crops alongside neighboring cards before committing. For the park, start with `lesson2-yellow.webp`, `lesson2-twobirds.webp` and `lesson2-redball.webp`.
- Keep recurring characters consistent across both formats. Use `pw-09.webp` and `ps-19.webp` as references for the park dog. It has a shaggy white coat, dark brown floppy ears, a curled white tail and a red collar. Check newly drawn scenes against the original character cards.
- Reuse artwork where it fits across lessons. Keep captions in the interface and out of the artwork. Preserve the font and Unicode notices.
- Give each pack a unique ID and route. Formats of a lesson share an ordinal. Put the simple pack first. Keep IDs stable for artwork changes. When changing tiles or groups, handle incompatible drafts explicitly and preserve compatible progress and bookmarks.
- Keep lesson content in the packs. The current tokenizer assumes space-separated words. Check segmentation, case, fonts and reading direction when adding languages.

## Verification

Use Node.js 24 or newer from the repository root. Run `node build.mjs` and `node test-navigation.mjs`. Check both builds after a change to shared assets. Inspect changed cards at phone and desktop sizes, including the detail view, picture matching and both word-bank sizes. Check lesson switching, bookmarks, a resumed exercise and the offline copy. The optional print sample has separate instructions in the README.

Keep private hosting metadata, credentials, conversations, screenshots and individual learner records out of the repository.
