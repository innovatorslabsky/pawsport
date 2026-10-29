# Pawsport — status at repo creation (2026-10-28)

## Live

- https://pawsport.ai.studio — published, republished after the 2026-10-22 Argon rebuild (AI-painted per-country map art, regenerated guess-requiring levels).
- 200 levels, 8 countries, world map, passport, Daily Puzzle (solver-gated), local saves, EN/VI.

## Not done — blockers before CrazyGames submission

1. Real-phone playtest of the full journey on the Argon build (not just preview).
2. ZIP export check: initial download and total size, file count, no external CDN/fonts, sprites local.
3. Developer account registration at developer.crazygames.com (Vincent's identity).
4. 3 covers: landscape 1920x1080, portrait 800x1200, square 800x800 — title on cover, no borders, no "Play Now" text, no store icons.
5. Preview video: 15–20 s, max 50 MB, both landscape 1080p and portrait 1080p, no sound, first frame = static cover.
6. Listing copy approval (draft is in `docs/crazygames-submission-pack.md`).

## Monetization reality

CrazyGames Basic Launch has no SDK and no monetization at launch. Revenue is a later Full Launch decision, gated by the 30-day traffic framework in the submission pack: under 100 players/day = stop, 100–500/day = 2 weeks of improvement, over 500/day with over 30% day-1 return = plan full ads, more countries, app version.

## History notes

- 2026-10-13: Prompt 7 (ad rules) and Prompt 8 (+4 countries, +100 levels) completed.
- 2026-10-13: a Level 2 → Level 3 Next-button bug was pending on quota. The 2026-10-22 Argon rebuild superseded that build, but the bug must not be called fixed until the full-journey phone playtest passes.
- 2026-10-12: game renamed from Pawzzle to Pawsport.
- Sand Mosaic, Kyoto Through Time, Tokyo Night Runner, and Saltlight Bay / Wrenhaven are separate games with separate homes. They are not in this repo.
