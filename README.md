# Pawsport

Cozy logic-puzzle adventure starring cats, dogs, and rabbits, each species playing by its own rules. Travel through 8 countries across 200 levels, collect pet breeds in your passport, and keep your streak alive with a fresh Daily Puzzle every day.

- Live build (Google AI Studio): https://pawsport.ai.studio
- AI Studio project: https://aistudio.google.com/apps/850d4a50-7e7e-4066-b70c-6f5966a176ac
- Status: published and live, NOT yet submitted to CrazyGames. See `docs/STATUS.md`.
- Language: English default, Vietnamese toggle in Settings.
- No login, no backend, no in-app purchases yet. Progress saves locally.

## Rules (do not change without a new decision)

- Cat: no pet may touch it, including diagonally.
- Dog: must be orthogonally adjacent to a bone/treat cell.
- Rabbit: no pet may be a knight's move away.

## Countries (25 levels each, in order)

UK, US, Japan, Vietnam, France, Germany, Korea, Thailand.

## What is in this repo — and what is not yet

This repo was created 2026-10-28 as the per-game home for Pawsport, separate from other games. It currently holds documentation and build history only:

- `docs/crazygames-submission-pack.md` — CrazyGames Basic Launch checklist, covers, preview video, and listing copy (2026-10-13 scope).
- `docs/lyra-polish-brief.md` — paste-ready brief for Lyra to write the polish plan in small batches.
- `docs/build-log.md` — build history from Prompt 1 through Prompt 8 and polishes.
- `docs/STATUS.md` — current state, blockers, and next steps.

NOT yet in this repo:

- The AI Studio source code. It still lives only in the AI Studio project above. It lands here when the ZIP export is done and verified.
- Binary art assets (3D breed sprites, map art). The GitHub connector snapshot push used for this seed handles UTF-8 text only, so binaries are deliberately excluded for now. Do not treat this repo as a complete source backup until the ZIP export + assets are in.
- Covers and preview video for CrazyGames. Those are still to be made from a phone playtest session.

## Next steps (in order)

1. Vincent plays the Argon rebuild (2026-10-22) end-to-end on his real phone.
2. Lyra returns the polish plan; apply it in small batches, one Republish + phone check per batch.
3. Export the AI Studio ZIP, verify size, no external CDN/fonts, and gameplay, then put the source + assets in this repo.
4. Make 3 covers and 2 preview videos, register a CrazyGames developer account, submit Basic Launch.
5. Only after traffic data: decide Full Launch (ads SDK / IAP).

## Notes

- AI Studio rule: build with Flash, one Republish click after each edit. Do not open new AI Studio billing to work around quota — quota errors have been a backend entitlement issue, and paid Gemini Argon via the existing Google AI subscription is the verified workaround when spend is approved.
- Local working files (prompts, sprites, map art) remain in the agent workspace under `game-meo-pho/` until the ZIP export replaces them as the source of truth.
