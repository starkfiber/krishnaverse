# Krishnaverse · two 3D maps
Run npm ci --ignore-scripts --no-audit and python3 build.py dist. Serve dist, internally rewriting /krishnaverse and /krishnaverse/ilangkural to /krishnaverse/index.html. Serve the other seven files directly.

The Gītā reader opens at 2.47. Each record in gita.json links to its discourse revision. The public-domain work is The Bhagavad-Gita, fourth edition (1922), Sanskrit with English by Annie Besant. https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)
The adapted transcription is credited to English Wikisource contributors under https://creativecommons.org/licenses/by-sa/4.0/ . Whitespace normalised, notes and English number labels omitted, passages grouped by Sanskrit numbering including 13.1. English labels at 17.19 and 18.14 duplicate the next numbers. Editorial chapter headings and lexical connections are navigation aids.

Ilangkural offers 33 original SFE prompts. No source book, index, page mappings or recovery material included. Never bundle project history, research or unreviewed inputs.

## Lotus edition
Lotus opens by default on both routes. The paired reading index contains 42 editorial comparisons covering 60 distinct verses in all 18 chapters. A chapter invitation takes other verses to a pair. Short word links remain separate. Ilangkural has its own original questions and practices.

## Daily companion
Today uses the local calendar. Eight Gītā lessons rotate independently of the 33 Ilangkural prompts. Tamil reflections are original study aids, not verse translations. Find guidance matches themes on the device. Speech uses only voices marked local by the browser.

## Krishna Guide
Run node guide.test.mjs from the repository root with Node 22+. The static build excludes server files. For the SFE host install guide-route.ts as app/api/sfe/krishnaverse/guide/route.ts beside guide-api.mjs and guide-api.d.mts. Allow the exact /api/sfe/krishnaverse/guide path through the host domain dispatcher. Existing SFE session and body validation helpers are required.

Ilangkural is by IK (Infinite Krishna). Public prompts are editorial companions. No private manuscript is used.

DeepSeek is limited to explicit chat. The reader, daily content, topic shortcuts and nickname greeting run in the browser. Only verified accounts with consent may submit up to three recent questions for the selected passage. Never include personal details. The host supplies an English verse and optionally one public reflection. No search tools. The client renders edition links independently from generated text. AI interpretations can be inaccurate.

Keep provider configuration outside the repo and web root. Limits per process are eight requests per account and sixty total per hour, three concurrent. Restart resets counters.

## Lotus journeys
Open #duty/1/en, #remembrance/1/ta or #surrender/1/en. Fourteen steps use thirteen passages. Tamil and English are editorial meditations. The edition remains Sanskrit and English. The guide now accepts only passage-specific response keys, with locally written text for each choice. Unknown choices are withheld. Where no reflection exists, only a reading prompt is offered. Edition changes require explicit review and a new SHA-256 pin. This limits generated text but cannot guarantee the relevance of every choice or replace human review.
