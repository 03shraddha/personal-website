# Reading screenshots

Captures the first screen of every URL in Supabase `content_entries` for the /read page.
Output goes to `read/shots/<id>.webp` plus `read/shots/manifest.json`.

## Run

    cd tools/shots
    npm ci            # or npm install
    npx playwright install chromium
    npm run shots                      # all missing entries
    npm run shots -- --limit 10        # first 10 missing
    npm run shots -- --ids 12,40,77    # force recapture of these ids
    npm run shots -- --concurrency 2

The script reads the Supabase URL and anon key from `script.js` (override with the
`SUPABASE_URL` and `SUPABASE_ANON_KEY` env vars). The anon key is public by design.

## Rules

- YouTube links use the video thumbnail (1280x720 WebP). Status `youtube`.
- X posts that are X Articles use the article cover and title (from api.fxtwitter.com). Status `cover`.
  Other X posts use the public embed of the post.
- Only http and https links are opened.
- Other links open at 1280x800, banners and overlays are dismissed, media is blocked and muted. Status `ok`.
- Blocked pages, errors, HTTP 400+, and blank images get status `fallback` and no file. Fallbacks retry after 7 days.
- Existing images are never recaptured unless you pass `--ids`.

## Manual override

Drop `read/shots/override/<id>.webp|png|jpg` in place and run `npm run shots`.
The file is converted to `read/shots/<id>.webp` with status `ok` (reason `override`).
Overrides are never overwritten by a normal run or by `--ids`. An override is converted
again only when its bytes change (the manifest keeps a short hash in `src`).

## Deleted entries

When a row leaves `content_entries`, the next run removes its manifest row and its
`<id>.webp`. If more than 10% of rows vanish at once, the run skips this step and logs it.

## Nightly job

`.github/workflows/shots.yml` runs at 21:00 UTC (02:30 IST) and commits new files.
