# Reading screenshots

Setup is in [CONTRIBUTING](../.github/CONTRIBUTING.md).

The tool in `tools/shots` captures the first screen of every URL in the Supabase table `content_entries` for the `/read` page. Output goes to `read/shots/<id>.webp` and `read/shots/manifest.json`.

## Commands

| Command | Result |
|---|---|
| `npm run shots` | Captures every missing entry |
| `npm run shots -- --limit 10` | Captures the first 10 missing entries |
| `npm run shots -- --ids 12,40,77` | Recaptures these ids |
| `npm run shots -- --concurrency 2` | Sets how many pages load at once |

Run them from `tools/shots` after `npm install` (or `npm ci`) and `npx playwright install chromium`. The script reads the Supabase URL and anon key from `script.js`. The `SUPABASE_URL` and `SUPABASE_ANON_KEY` environment variables override them.

## Rules

| Source | What it captures | Status |
|---|---|---|
| YouTube link | The video thumbnail, 1280x720 WebP | `youtube` |
| X Article | The article cover and title, from api.fxtwitter.com | `cover` |
| Other X post | The public embed of the post | |
| Other link | The first screen at 1280x800, banners and overlays dismissed, media blocked and muted | `ok` |
| Blocked page, error, HTTP 400 or higher, blank image | No file | `fallback` |

Only http and https links open. Fallbacks retry after 7 days. Existing images are never recaptured unless you pass `--ids`.

## Manual override

Put a file at `read/shots/override/<id>.webp`, `.png` or `.jpg`, then run `npm run shots`. The tool converts it to `read/shots/<id>.webp` with status `ok`. A normal run or `--ids` never overwrites an override. The tool converts it again only when its bytes change.

## Deleted entries

When a row leaves `content_entries`, the next run removes its manifest row and its image. When more than 10 percent of rows vanish at once, the run skips this step and logs it.

For the page design, read the [reading scroll PRD](reading-scroll-PRD.md).
