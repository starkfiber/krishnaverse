# Gift of Sight review record

## Scope

Private branch sprint-7-gift-of-sight based on b021bd5526e9619f5447a90b1c81ae62a8a67bba. Reviewed source through 79e1d3594e67d53c49ed4102022f20029667e3ca. The first milestone covers the field, perception change and return. No merge, production switch or deployment.

## Automated checks

Node v22.23.3. Run from the repository root.

```sh
set -e
for suite in *test.mjs sprint-7/tests/*.mjs
do
    node "$suite"
done
```

| Suite | Result |
| --- | --- |
| book.test.mjs | Passed. 110 pairs, 11 themes, 92 distinct verses |
| edition.test.mjs | Passed. 110 printed panels, 109 printed English lines, 8.7 dash and 36 lyrics |
| explore.test.mjs | Passed. Seven citations, ages and 14 practices |
| guide.test.mjs | Passed. Access, history, source, language, outage, refusal and 60 selections |
| kids.test.mjs | Passed. 18 stories, songs, references and child module boundary |
| sprint-7/tests/content-integrity.test.mjs | Passed. Eight bilingual movements, one editorial prompt, 17 references, speaker and edition checks |
| sprint-7/tests/sequence.test.mjs | Eight passed. Cues, time labels, route parsing, easing and continuity |
| sprint-7/tests/playback.test.mjs | Three passed. Pause and disposal, still clock, slow-frame policy |
| sprint-7/tests/boundary.test.mjs | Passed. Static assertions for lazy rendering, local data, journal handoff and size |

The original five scripts passed before integration. All nine passed after integration. Two bounded WhatIF runs each passed 20 requests on loopback with the evidence hashes verified. The second run covered the added playback module. Each included three expected 404 responses for an internal review file, a test and the guide server. No server load, security, native-phone or general capacity claim follows from these checks.

## Observed routes

The local browser exercised #darshan, #journey, direct English and Tamil movement links, text sheet, #explore, #11.8, #11.13, #11.51, #offering/ta to #11.55, #ages, #time, #path, #chapters, #kids/1 and /krishnaverse/ilangkural#b/11.10. The scene opened from Explore and handed back to the reader. Keyboard and fallback evidence is in the access report. An intentionally missing Three module on a second loopback origin exercised the fallback. There were no observed console errors in the regular 3D run. Two short browser waits expired before the next timed cue. The subsequent visible times and Replay confirmed the movie continued.

## Build gate

The local disk remained under the 40 GiB free-space floor. The clean dependency install, physical dist build and BASTION numeric receipt remain blocked. There were no completed cache jobs available to reclaim. The reviewed clock adds to 75 seconds in the local model and both measured browser runs.

The in-memory build intercepted the folder and copy operations of build.py and exercised the current allowlist against the already present package. It checked 18 entries, 5,994,844 bytes, relative imports, JavaScript MIME, exact local HTTP bytes and absence of private file paths and common key markers. The bundled Three scripts match the two pinned Sprint 6 delivery hashes. The original 17 source files matched their local release manifest before editing. A clean checkout on eligible storage still needs the following commands and a fresh review of the emitted folder.

```sh
npm ci --ignore-scripts --no-audit
python3 build.py dist
```

## Decision

Hold further stages for creative and technical review. Human scripture, Sanskrit, Tamil, artwork and accessibility reviews remain open. No claim of public readiness. The diagram, archive, AI provider, recordings and personal journal records stay outside this change.

## December 15 release follow-up

The camera begins in a modelled field with a curved horizon, a chariot and rooted grasses. Krishna and Arjuna share a fixed painted relief with depth. They have no skeletal animation. The flight moves through geometric star fields. Eight terrestrial scenes use painted studies with lighting and local weather effects. The first and last images are the two original artworks supplied by the owner.

The earlier private iPhone X review app ran the route twice through playback, entry, braking, landing, Elements, Action, Tamil and Ilangkural 8.7. The second run measured 17–21 ms p95 between animation callbacks at sampled stops, with some longer frames. This is a timing sample in an embedded browser. Physical tilt and sustained display frame rate remain unverified. The current navigation, reflection and wheel changes were qualified separately in the browser.

All 15 test scripts passed, including the dual-language route checks and new reflection coverage. At 320 × 568 the eight narrative scenes fit in both languages. At 390 × 844 the five-section menu linked the readers, Sacred Time, Kids and the vision. The flight reached the flute image and returned to a reading. Tilt permission is optional. Editorial reflections are distinct from the cited edition. An independent Tamil and devotional editorial review is outstanding.
