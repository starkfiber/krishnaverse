# Citation model for the first encounter

The module `sprint-7/story.mjs` exports eight ordered movements, one reflection and 17 typed citation edges. Only Arjuna’s episode is in scope. The larger discovery graph and ten lenses remain gated.

- Movement IDs use `arjuna.<beat-id>`. The prompt has the separate ID `arjuna.offering`.
- Passage IDs use `besant-1922-wikisource-9822557.<chapter>.<verse>`. Changing editions requires an explicit review of those keys. Within that edition `gita.json` supplies Sanskrit, English and the chapter revision URL.
- Each edge has a unique edgeId, a from and to ID, the relation `cites`, a nonempty evidence list and an editorial note. Evidence records work, edition, reference, revision URL, support type and review state.
- These local preview edges carry editorial support and pending review. The chapter revision anchors the selected verse. A link does not endorse a visual choice as scripture.
- Movement order is authored timing. Separate references at 11.49 and 11.50 preserve the speaker change. The closing prompt links to 11.54–55 independently of the return at 11.51.
- Resolve only an exact registered verse key. `speakerFor` returns null for unknown references. The test rejects missing or unrecognised anchors and mismatched edges. No semantic candidate, prompt from a journal or model suggestion enters this set.

To verify the first slice, run `node sprint-7/tests/content-integrity.test.mjs` from the source root. The test is an integrity check, with approval left to the review process.
