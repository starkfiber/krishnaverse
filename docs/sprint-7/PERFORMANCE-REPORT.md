# Local rendering measurements

15 December 2026. Codex in-app browser on an ARM64 Mac running macOS 26.5.1. Loopback source preview, pinned Three 0.180.0. Each final run went from the first cue to replay at 75 seconds. The figures measure animation callbacks on the host. Physical mobile GPU, temperature, battery, network and screen presentation remain unverified.

| CSS viewport | Intervals | Mean fps | p50 / p95 / p99 ms | Mean / peak calls | Renderer DPR |
| --- | ---: | ---: | --- | --- | ---: |
| 390 × 844 | 4,501 | 60.0 | 16.7 / 17.6 / 17.7 | 9 / 10 | 1 |
| 1440 × 900 | 4,501 | 60.0 | 16.7 / 17.6 / 17.7 | 13 / 14 | 0.903 |

Both stayed on the initial tier. A 360 × 780 phone layout and 768 × 1024 tablet layout were checked for fit. The desktop control binding and stage initialization finished at 36 and 289 ms after navigation. A direct 390 × 844 reload finished at 31 and 245 ms. A second phone reload at the last beat gave 46 and 296 ms. One navigation from the deliberately broken graphics server reached controls at 20,050 ms and stage at 20,290 ms after a browser navigation timeout. Its cause is unresolved. Playback succeeded on that run. Do not treat the faster reloads as uncached startup guarantees.

## Rendering budget

The six new runtime modules total 16,033 bytes compressed separately by Node gzip. The scene alone is 12,800 bytes uncompressed, 5,392 gzip in the Python check. The paintings total 1,728,308 bytes. Three 1536 × 1024 RGBA surfaces need about 18 MiB for base levels and about 24 MiB including a full mip chain. Decoded images, canvas buffers and driver overhead are additional. Unique geometry attribute, index and instance buffers total 369,672 bytes. The final frame reported 10 uploaded geometries on phone width and 13 on desktop, with three textures each.

The long drawing dimension is capped at 1300 pixels. Mobile DPR starts at or below 1.22. More than 14 slow intervals above 38 ms per 60 samples lowers resolution and drops motes. More than 40 on a subsequent reduced block switches to paused stills. This policy was tested using deterministic samples. No hardware throttling claim. Context loss moved the reader to stills. Re-enabling motion restored the canvas. With the Three module withheld, no 3D frame was needed to use the reading sheet or the return control.

The clock test covers 100 repeated pauses and cancellation. A physical phone pass, long-run repeated GPU disposal profile, real OS motion setting, cold-network profile and browser background recovery trace are pending. For local measurement only, open the page with the review query before the hash and open Stats after Replay.
