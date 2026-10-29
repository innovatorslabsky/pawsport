# Pawsport — CrazyGames submission pack (updated 2026-10-13, post Prompt 7/8 scope)

Supersedes the 2026-10-12 research pack (100 levels / 4 countries). Scope as of this morning's
brainstorm v2 (`workspace/user/files/B__prompt_Pawsport_v2___cho_b__Kem-2.md`): **8 countries,
200 levels, 24 3D breeds**. Prompt 7 (ad-rule fix) completed 2026-10-13 ~11:30 PDT. Prompt 8
(+France, Germany, Korea, Thailand, +100 levels) COMPLETED 2026-10-13 ~12:34 PDT and was
verified in the Pawsport side chat: 8-country map in order (UK, US, Japan, Vietnam, France,
Germany, Korea, Thailand), 12 new breeds rendered without image errors, levels up to 200,
Fredoka (headings) + Nunito (body) applied. Next gate: his phone playtest on the Prompt-8 build,
then ZIP export and CrazyGames submission.

## Why this is current
- CrazyGames official requirements verified 2026-10-12 at
  https://docs.crazygames.com/requirements/intro/ and /requirements/game-covers/ (unchanged since).
- Game facts from the brainstorm v2 file and `~/workspace/game-meo-pho/log.md` (Prompt 7 entry 2026-10-13).

## Launch route: Basic Launch
- No SDK needed, no monetization at launch. Prompt 6's NoAdsAdapter no-op is compliant.
- Prompt 7 changes (no double-star rewarded ads, no banner slot, midgame only after global level 5
  with 180s/150s cooldown) matter only for a future Full Launch; they do not block Basic Launch.
- Technical (Basic): initial download ≤ 50 MB, total ≤ 250 MB, ≤ 1500 files. Prompt 8 self-reports
  `src/assets` size and must keep total build ≤ 20 MB.
- Gameplay QA: land directly in gameplay, PEGI 12. World map opens with a big Play button (ok).
- No app-store links, no external runtime URLs (Prompt 8 downloads all sprites local — verify in export).

## Submission checklist (his steps in bold)
- [ ] **Phone playtest pass on the Prompt-8 build** (see sequencing note below) — 200/200 self-check
      on /#/dev must pass first
- [ ] **Register developer account at developer.crazygames.com** (his email/identity)
- [ ] 3 mandatory covers: landscape 16:9 **1920x1080**, portrait 2:3 **800x1200**, square 1:1 **800x800**
      — consistent visuals, game title ON the cover (required), no borders, no "Play Now" text,
      no store icons, no copyrighted/blurry visuals
- [ ] Preview video: 15–20 s max, ≤ 50 MB, **both** landscape 1080p (16:9) AND portrait 1080p (2:3)
      mandatory, no sound, no fast-forwarding, open with the static cover as first frame
- [ ] **Record the preview video from his playtest session** (landscape + portrait)
- [ ] Listing copy below — approve/edit (no em dashes, his voice)
- [ ] Export AI Studio ZIP (static folder, relative paths) and submit via the portal

## Draft listing copy (ready for him)
- Title: Pawsport
- Short description: "Pawsport is a cozy logic-puzzle adventure starring cats, dogs, and rabbits,
  each species playing by its own rules. Travel through 8 countries across 200 handcrafted levels,
  collect 24 3D pet breeds in your passport, and keep your streak alive with a fresh Daily Puzzle
  every day."
- How to play: "Tap a cell to mark it, double-tap to place a pet. Each species follows its own rule:
  cats keep their distance, dogs claim bone cells, rabbits leap far. Long-press a placement to preview
  which cells it blocks. Stuck? Use a hint. Your progress saves automatically."

## Game facts for the listing (from brainstorm v2)
- 8 countries in campaign order blocks of 25: England, USA, Japan, Vietnam (levels 1–100),
  then France, Germany, Korea, Thailand (levels 101–200). Blocks follow the player's starting
  country; rule introductions always unlock in global-level order.
- Breeds per country (3 each): UK British Shorthair/Corgi/English Lop; US American Shorthair/
  Boston Terrier/Mini Rex; Japan Japanese Bobtail/Shiba Inu/Japanese White; Vietnam meo muop/
  Phu Quoc Ridgeback/tho ta; France Chartreux/French Bulldog/French Lop; Germany German Rex/
  Dachshund/Rhinelander; Korea Korean Shorthair/Jindo/Lionhead; Thailand Siamese/Thai Ridgeback/
  Holland Lop.
- World map with 8 stops; passport with 8 stamp pages (+ gold stamps for 3-star countries);
  Daily Puzzle (seed = date, 7x7 Medium, theme rotates through all 8 countries) with streaks;
  progress auto-saves locally.
- English default + Vietnamese toggle.

## Sequencing recommendation (playtest timing)
The morning plan was "phone playtest -> ZIP -> CrazyGames", but the build is now a moving target:
Prompt 7 changes the win panel (double-star button gone), removes the banner slot, and rewrites
ad-call rules; Prompt 8 doubles content and adds 4 themes. **Recommend one playtest pass on the
Prompt-8 build** (the actual submission candidate) instead of testing the current build now and
re-testing after Prompt 8 lands. Tutorial levels 1–25 don't change content-wise, but the win-panel
and layout changes make a single final pass cleaner.

## After launch: his 30-day decision framework (from the brainstorm, his own plan)
- < 100 players/day after 30 days: stop, record lessons, redirect effort to app subscription
- 100–500/day: 2 weeks of improvement (tutorial, early levels, speed), then re-evaluate
- > 500/day with > 30% day-1 return: tell him to plan full ads, more countries, app version
- Weekly: 3 short TikTok videos ("pet nuoc ban" breed showcases; "ban giai duoc man nay khong?"
  near-solution clips); watch drop-off on levels 11 and 19 (dog/rabbit rule intros) in /#/dev
  analytics; post Daily Puzzle results in Facebook pet/puzzle groups.

## Open choices that stay with him
1. Playtest verdict on the Prompt-8 build (single pass, per sequencing note).
2. Developer account registration (his identity).
3. Covers: AI-generated (3 sizes) or hand-designed — new option: feature the passport + 8 flags
   motif now that there are 8 countries.
4. Preview video recording (his playtest session).

## Still unknown at submission time
- Whether the AI Studio ZIP includes external CDN/fonts violating no-external-dependency QA
  (check at export; Prompt 8 already localizes sprites).
- Actual review timeline and current revenue terms (confirm in portal; third-party 2026 reports
  cite ~60% dev share on ads / ~70% on IAP via Tipalti, €100 minimum — unverified).
