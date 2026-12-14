# Krishnaverse

SFE reflection edition. The Gītā and Ilangkural maps present original writing. Coordinates are local to each map and have no relationship to printed numbering. The three lenses are Notice, Reconsider and Practise. Network lines join prompts that share a lens.

## Build
Run `npm ci --ignore-scripts --no-audit`, then `python3 build.py dist` with a fresh output folder. This packages the pinned Three.js modules and their MIT notice. Serve dist as the web root. Internally rewrite both /krishnaverse and /krishnaverse/ilangkural to /krishnaverse/index.html while keeping the requested address. Serve the other six files under /krishnaverse/ directly with standard MIME types.

## Mobile checks
In a fresh browser open each map, toggle Network, select a prompt, save and refresh. Saved items stay in the browser and are separate for each map. Find 3.1 and try an unknown position. Disable WebGL to check the theme list. Reduced motion starts with rotation paused.

Keep content approvals separate. Publish only the build output. No external data service or API keys are needed.
