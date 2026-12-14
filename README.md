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

Server-only provider configuration must be provisioned outside the repository and web root. No browser keys. Only a verified account with affirmative consent may request a selected public Gita verse explanation. In-memory limits per server process are eight requests per account, sixty total per hour, and three concurrent. Restarts reset these limits. AI interpretations require human judgment. Ilangkural uses eleven editorial links to public Gita passages. No manuscript or free-form questions go to the provider.
