# Search

The site has a search dialog, opened from the navbar search button or by pressing `/`. Typing shows matching pages, and `Escape` closes it.

## Sub-features

- `search-hotkey` opens the dialog with `/` and closes it with `Escape`. **Passes.** Only `/` opens it: Ctrl+K does not (the layout replaces the default hotkeys).
- `search-match` shows results for a typed query such as `install`. **Passes.**
- `search-open-result` opens a result. **Passes.**
- `search-empty` shows "No results found" for a query with no match. **Passes.**

## How to get to it (user POV)

- Choose the search button in the navbar of any page.
- Press `/` anywhere.

## Driving it with drive.mjs

Preconditions:

- `$S/doctor.sh` reports `DOCTOR: OK`.

- **Hotkey.** Run `goto|/docs`, `waitfor|#nd-sidebar|8000`, `press|/`, `waitfor|input[role="combobox"][aria-label="Search"]|3000`, `shot|open`, `press|Escape`, `sleep|1000` (the dialog fades out; asserting at once finds it still there), `assert-count|input[role="combobox"][aria-label="Search"]|==|0`.
- **Matching.** Run `goto|/docs`, `click|button[data-search-full]`, `waitfor|input[role="combobox"][aria-label="Search"]|3000`, `type|install`, `sleep|1500`, `assert-count|#fd-search-list [role="option"]|>=|1`, then `shot|results`. The first option was the latest Installation page, with a breadcrumb reading `Docs`, `v1.9.1` and `Install`. Nothing in the code orders results by version, so assert only that there is at least one.
- **Open a result.** As above, then `press|Enter` (the first option is active) or `click|#fd-search-list [role="option"]`, and `assert-url|/docs/Installation`. That holds only while the latest Installation page ranks first. If a frozen page ranks first the URL is `/docs/v1.x.0/Installation`: check that before calling search broken.
- **Empty.** As above with `type|zzqxjvw`, then `assert-count|#fd-search-list [role="option"]|==|0` and `assert-text|#fd-search-list|No results found`.

- **Ctrl+K.** Run `goto|/docs`, `waitfor|#nd-sidebar|8000`, `assert-js|(window.dispatchEvent(new KeyboardEvent("keydown",{key:"k",ctrlKey:true,bubbles:true})),true)`, `sleep|800`, `assert-count|input[role="combobox"]|==|0`. `press` takes only `/`, `Escape`, `Enter` or one character, so a `press|Control+k` step proves nothing.

Recorded runs: all of the above passed on build `b5d5777` (run `20261129T165301Z`), with evidence in `.verify/evidence/<run-id>/`.

## Gotchas

- **Static index.** The layout uses `type: 'static'`, so the client downloads the whole index from `/api/search`. `route.ts` must export `staticGET` as `GET`. The dynamic `GET` returns `[]` without a `query`, which is what broke search until 2026-11-20. A 2-byte `/api/search` means this regressed; the healthy index is about 4 MB.
- Results include frozen versions too, so `install` also matches v1.5.0 pages. The current version ranks first.
- Fetching `/api/search` is not a search proof. Always type into the dialog.
- The dialog input is created on open, so `waitfor` it after the click or key press.
