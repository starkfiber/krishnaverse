# Development and edition notes
Run npm ci --ignore-scripts --no-audit and python3 build.py dist. Serve dist, internally rewriting /krishnaverse and /krishnaverse/ilangkural to /krishnaverse/index.html. Serve the remaining listed runtime files directly, including nested .mjs modules as JavaScript. The isolated Arjuna study opens at #darshan or #journey. See docs/sprint-7 for its review limits.

The Gītā reader opens at 2.47. Each record in gita.json links to its discourse revision. The public-domain work is The Bhagavad-Gita, fourth edition (1922), Sanskrit with English by Annie Besant. https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)
The adapted transcription is credited to English Wikisource contributors under https://creativecommons.org/licenses/by-sa/4.0/ . Whitespace normalised, notes and English number labels omitted, passages grouped by Sanskrit numbering including 13.1. English labels at 17.19 and 18.14 duplicate the next numbers. Editorial chapter headings and lexical connections are navigation aids.

Ilangkural by IK (Infinite Krishna) opens with 110 original Tamil couplet facsimiles with 109 printed English lines and a labelled English adaptation at 8.7 where the book printed a dash, followed by optional editorial pairings for Book One at #b/1.1 through #b/11.10. Older numeric links retain 33 earlier prompts. English and Tamil reflections are companion readings, separate from the original work. Run node book.test.mjs to check the references. Only approved verses and references are included. The full PDF, commentary and private index stay outside this repository. Tamil search and speech use normalized secondary text. The displayed Tamil comes directly from the printed page. Never bundle project history, research or unreviewed inputs.

## Lotus edition
Lotus is the only view on both routes. The paired reading index contains 42 editorial comparisons covering 60 distinct verses in all 18 chapters. A chapter invitation takes other verses to a pair. Short word links remain separate. Ilangkural has its own original questions and practices.

## Daily companion
Today uses the local calendar. Readers can choose one of three Gītā paths or eleven Ilangkural themes. Language and focus are saved as unencrypted preferences. The earlier daily readings are under More readings. Tamil reflections are original study aids displayed separately from the translation. Find guidance matches themes on the device. Speech uses only voices marked local by the browser.

## Krishna Guide
Run node guide.test.mjs from the repository root with Node 22+. The static build excludes server files. For the SFE host install guide-route.ts as app/api/sfe/krishnaverse/guide/route.ts beside guide-api.mjs and guide-api.d.mts. Allow the exact /api/sfe/krishnaverse/guide path through the host domain dispatcher. Existing SFE session and body validation helpers are required.

Ilangkural is by IK (Infinite Krishna). Public prompts are editorial companions. No private manuscript is used.

DeepSeek is limited to explicit chat. The reader, daily content, topic shortcuts and nickname greeting run in the browser. Only verified accounts with consent may submit up to three recent questions for the selected passage. Never include personal details. The host supplies an English verse and optionally one public reflection. No search tools. The client renders edition links independently from generated text. AI interpretations can be inaccurate.

Keep provider configuration outside the repo and web root. Limits per process are eight requests per account and sixty total per hour, three concurrent. Restart resets counters.

## Lotus journeys
Open #duty/1/en, #remembrance/1/ta or #surrender/1/en. Fourteen steps use thirteen passages. Tamil and English are editorial meditations. The Tamil reader displays a separate translation beside the Sanskrit. The guide now accepts only passage-specific response keys, with locally written text for each choice. Unknown choices are withheld. Where no reflection exists, only a reading prompt is offered. Edition changes require explicit review and a new SHA-256 pin. This limits generated text but cannot guarantee the relevance of every choice or replace human review.

## Private reflections
Journal entries share one encrypted browser vault across the two readers. AES-GCM uses a random IV per write and a key derived with PBKDF2-SHA256, 600000 iterations and a random salt. The passphrase is never saved. No reflections are used for suggestions, requests or chat. Closing the journal or five minutes of inactivity locks it and discards unsaved work. Deleting the last entry resets it. Browser storage loss or a forgotten passphrase cannot be recovered. The lock protects saved data, not an unlocked browser or a compromised device. Avoid concurrent editing in different tabs.

## Little Krishna
Open /krishnaverse#kids/1 through #kids/18. Each original tale and sing-along accompanies one chapter. These are imagined teaching stories, distinct from the linked verses. The three AI-illustrated WebP sheets are embedded in stars.js for the existing static route list. Local voice availability varies. Instrumental sing-alongs and chant cues use Web Audio. No child chat, recordings or submitted answers. Kids mode is a reader view, with links back to the full reader. Run node kids.test.mjs.

Use #kids/1/song for the songbook. Each sing-along includes two verses, a refrain and a closing repeat with instrumental accompaniment. Run node edition.test.mjs for additional checks.

## Explore

Open #explore, #chapters, #time or #path. The chapter readings and seven sacred time meditations are editorial. The original transcription retains the dash at 8.7. Progress stays on the reading device. Continuous narration depends on locally available voices. The melodies include a synthesized Govinda refrain. Full vocal recordings remain open. Run node explore.test.mjs alongside the other tests.

## Four yugas and daily practice
Open #ages. The durations follow Bhāgavatam 3.11.18–19 and the devotional associations follow 12.3.52. The suggested Gītā readings and daily practices are editorial. All fourteen prompts use the existing encrypted journal.

## Five ways into Krishnaverse

Open the lotus mark for the five sections. Change the language at any point. The following routes also work with `ta` in place of `en`.

- [Gītā](https://starkfiber.my/krishnaverse#gita/en) opens the reader. Choose a petal or enter a verse number.
- [Ilangkural](https://starkfiber.my/krishnaverse/ilangkural#book/en) resumes Book One. Choose a chapter, search for a line, or open a saved verse.
- [Sacred Time](https://starkfiber.my/krishnaverse#chakra/ages/satya/en) compares the four ages, the Milky Way, cosmic milestones and planetary motion. The scales have separate clocks.
- [Vishvarūpa](https://starkfiber.my/krishnaverse#darshan/request/en) begins at the chariot. Fly into the vision, steer, brake and enter a reading. Tap the gold sentence to reflect on that moment. The still experience offers the same readings.
- [Kids](https://starkfiber.my/krishnaverse#kids/1/en) includes stories, songs and guided chanting.

Use Node 22 with Three.js 0.180.0. Run all suites with `for f in *test.mjs sacred-time/tests/*test.mjs sprint-7/tests/*test.mjs; do node "$f" || exit 1; done`. Build only the files named in `build.py`. The guide stays on the server. Motion needs consent on supported devices and is optional.

## Preparing a Gītā talk

Open the lotus menu, select Give a Gītā talk, then Prepare a Gītā talk. The workspace is at `/krishnaverse/talk.html`. Add passages by reference and arrange them with Move up and Move down. Speaker notes and the passage order stay in this browser’s local storage. Download a self-contained HTML reading copy with Sanskrit, the selected translation, notes and citation links. Tamil exports also include the English text. Its return links respect the reader’s language. Present hides speaker notes. Arrow keys change the passage and Escape returns to the editor. Run `node talk.test.mjs` to validate stored selections and citation revisions.

The talk workspace supports ?lang=ta and ?lang=en, a shared local draft and Tamil digits. Tamil editorial reflections are separate from the Tamil, Sanskrit and English texts. Projector mode hides notes. Print and offline exports include them.

Book One now has 110 individual illustrations. The new square miniatures use a single WebP per verse. Preview loading is delayed until the illustration enters view. The speaker timer starts with each presentation and the QR button encodes only a public verse link. The optional QR module is qrcode-generator 2.0.4 by Kazuhiko Arase (MIT), loaded locally on demand.


## Tamil reading edition

The [Tamil supplement](gita-ta.json) contains all 701 references from `gita.json`. Read [the source notes](gita-ta.md) before changing it. The shared browser module `gita-edition.mjs` requests the supplement once per page. If it fails, the reader and talks retain Sanskrit and English with a Tamil retry message. Keep the credit, source revision and licence in any new reading or download view. Run `node gita-ta.test.mjs` and `node book-navigation.test.mjs` after editing the corpus. Test `#gita/13.1/ta`, Tamil numeral search, a paired Ilangkural download, the talk projector and exported notes.
