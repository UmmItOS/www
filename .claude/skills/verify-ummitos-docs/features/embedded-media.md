# Embedded media

Feature pages carry short looping clips and still screenshots that show what the page describes, each with a caption. Clips are muted and loop, start only when scrolled into view, pause when they leave, and have a player overlay at the bottom of the video (play/pause, seek, time) that hides while a clip plays unless hovered or focused, and always shows on touch screens; stills are images.

## Sub-features

- `media-clips` shows muted, looping `video` clips with captions (Desktop and wallpaper has 3; the latest docs have 22 clips and 3 stills, v1.6.0 to v1.9.0 have the same, and v1.5.0 has 13 clips and no wallpaper page).
- `media-scroll-play` plays a clip only while it is in view, and a clip the reader paused stays paused.
- `media-player-bar` pauses, resumes and seeks a clip, and shows `m:ss / m:ss`. Clicking the video also toggles.
- `media-overlay` shows the controls when paused, hides them while playing without hover (opacity of `figure[data-clip] .absolute` is `0`), and keeps them shown under `DRIVE_TOUCH=1`.
- `media-still` shows a captioned screenshot, for example `/docs-post-install.png` on Post-install.
- `media-served` means every image and video the pages reference is actually served, in the latest docs and in every frozen version.
- `media-overview` shows the Overview page's YouTube player (a `Play UmmItOS Demo` button that loads the iframe on click) and its repository card (a link to `https://github.com/UmmItOS/UmmItOS` with an AGPL-3.0 chip, plus star and fork counts when the GitHub request succeeds).

## How to get to it (user POV)

- Open `/docs/configuration/wallpaper` (clips) or `/docs/Post-install` (still).
- Scroll any docs page that has a figure.

## Driving it with drive.mjs

Preconditions:

- `$S/doctor.sh` reports `DOCTOR: OK`.

- **Clips.** Run `goto|/docs/configuration/wallpaper`, `waitfor|video|8000`, `assert-count|figure[data-clip] video[muted][loop][playsinline]|==|3`, `assert-count|video[autoplay]|==|0`, `assert-count|figure figcaption|>=|2`, `assert-js|[...document.querySelectorAll('video')].every(v => v.readyState >= 1)` (metadata only: clips not yet scrolled to stay at 1), then `shot|clips`.
- **Still.** Run `goto|/docs/Post-install`, `waitfor|figure img|8000`, `assert-js|document.querySelector('figure img').naturalWidth > 0`, then `shot|still`.
- **Scroll play and player bar.** With `V='document.querySelectorAll("figure[data-clip] video")'` and `F='document.querySelectorAll("figure[data-clip]")[1]'` (in zsh write `${V}[1]`, since `$V[1]` is a character of the string): `goto|/docs/configuration/wallpaper`, `sleep|3000`, assert every clip below the fold is `paused && currentTime===0`; scroll clip 1 into view, `sleep|3000`, assert `currentTime>1 && !paused`; click `${F}.querySelector('button')`, assert paused and `aria-label` is `Play clip`; scroll away and back, assert still paused; set the `input[type=range]` value to 2 with the native setter and dispatch `input`, assert `currentTime` is about 2; click the button again, assert playing. Also assert no `span.tabular-nums` ends in `/ 0:00`.
- **Overview.** Run `goto|/docs/Overview`, `waitfor|button[aria-label^="Play"]|8000`, `assert-count|iframe[src^="https://www.youtube.com/embed/"]|==|0`, `sleep|2500`, `assert-text|a[href="https://github.com/UmmItOS/UmmItOS"]|AGPL-3.0`, `click|button[aria-label^="Play"]`, then `waitfor|iframe[src^="https://www.youtube.com/embed/"]|5000`. If `api.github.com` is rate limited the card shows only the AGPL-3.0 chip: report that as an unmet precondition.
- **A frozen version.** Run `goto|/docs/v1.9.0/configuration/wallpaper`, `waitfor|video|8000`, and `assert-count|figure[data-clip] video[muted][loop][playsinline]|==|3`.
- **Whole site.** Run `$S/media-check.sh`. It reads the sidebar of the latest docs and of every frozen version listed in `content/docs/meta.json`, extracts every local `src`/`poster`, and requires HTTP 200, non-zero size and a correct content type. It fails when it finds zero assets.

The journeys, as they were run (labels `media-desktop-shell`, `media-still`): the drive recipes above, plus `media-check.sh` (387 asset references across 135 pages on build `b5d5777`, 318 of them on frozen pages, all served; a count that grows with every version, so never assert it).

## Gotchas

- Clips in view play, so a screenshot shows a mid-clip frame. Prove clips by markup, served assets and `readyState`, not by a visual match.
- The clip count changes when clips are added. Use `>=` when a page gains clips; `==3` holds for Desktop and wallpaper in the latest docs and v1.6.0 to v1.9.0; v1.5.0 has no such page (404).
- Clips below the fold never start (the component plays on scroll), so `currentTime` stays at 0 until scrolled in. To prove a clip plays, scroll it in first: `assert-js|(document.querySelector('video[poster="/<name>-poster.jpg"]').scrollIntoView({block:'center'}),true)`, `sleep|3000`, then `assert-js|` on `currentTime>1 && !paused`.
- A just-loaded video may still be at `readyState` 0. If the metadata check fails, `sleep|1500` and retry before calling it a defect.
- `drive.mjs` launches Chromium as a mouse desktop (`(hover: hover)`). Headless Chromium otherwise reports `(hover: none)`, so the overlay never hides. Use `DRIVE_TOUCH=1 $S/drive.mjs ...` to check the touch behaviour.
- The wrapper carries `not-prose`. Without it the docs `prose` styles give the video a 32px top and bottom margin, which shows as black bands inside the frame. Assert the wrapper height minus 2px of border equals the video height.
- A clip whose metadata loaded before hydration showed `0:00 / 0:00` until the component read the video once on mount. A `/ 0:00` readout means that regressed.
- `media-check.sh` only sees assets in server-rendered HTML, not ones added by client scripts.
- Playback starts at 50% visibility and is blocked by `prefers-reduced-motion`; a paused clip also pauses when it leaves the view.
