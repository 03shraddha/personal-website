# PRD: "Everything I read in 2026" scroll

Status: draft, decisions made 22 Nov 2026, waiting for go to build
Owner: Shraddha
Date: 22 Nov 2026

## 1. What it is

A single page with one long scroll of everything I read or watched in 2026. Each item shows a screenshot of the page as a visitor first sees it. A side panel shows the title, the date I read it, a link out, and a heart button. Visitors scroll, pick something, and open it.

Model: readsomethingwonderful.com. That site scrolls page screenshots in one column and pins a text panel in the other. The panel changes to match the screenshot in view. The URL changes too, so each item has its own link.

## 2. Why

- The content calendar on /content shows one month at a time. It is hard to browse a whole year there.
- A screenshot tells a visitor more than a title. It shows the source, the headline and the look of the page.
- Hearts show me which items people like.

## 3. Data we have today

Table `content_entries` in Supabase.

| Field | Use on this page |
|---|---|
| date | "Read on 14 Mar 2026" |
| title | Panel heading |
| url | Link out, screenshot source |
| category | article (210), video (85), podcast (27) |
| source | Empty for all 322 rows. We get the site name from the URL. |
| thoughts | My note, shown in the panel when it has text |

322 rows, 1 Jan 2026 to 21 Nov 2026. About 1 new row each day.

## 4. Where it lives

Proposal: `shraddha-kulkarni.com/read` (other names: `/2026`, `/everything-2026`).

- A folder `read/` in the repo with its own `index.html`, CSS and JS. GitHub Pages serves it at `/read`.
- It has its own look. It does not load the main site header, pager or mascot.
- It shares the Supabase project and the CSP rules with the main site.
- Not in the main nav. It can still have a small link from /content if you want.

Other option: a new section on the main site. Simpler to keep in sync, but the main site layout would fight the full-screen scroll. I do not recommend it.

## 5. Page layout

### Desktop (900 px and wider)

- Screenshot column: one screenshot per item, in date order, newest first. Each is a browser-window frame with the page image inside (like the reference).
- Panel column: pinned. It shows the item in view:
  - Date read ("14 Mar 2026") and category chip (article, video, podcast)
  - Title (large)
  - Site name (from the URL, for example "nytimes.com")
  - My note, if any
  - Buttons: "Open" (new tab), "Copy link", heart with count
- A small month index (Jan to Dec) to jump through the year.
- Top bar: page title "Everything I read in 2026", item count, filter chips (All, Articles, Videos, Podcasts, Most loved).

### Phone (under 900 px)

- No pinned panel. Each item is a card: screenshot, then title, date, site, heart and open button below it.

### Scroll behaviour

- Render 20 items first. Add 20 more when the reader gets near the end. All 322 load in about 16 steps.
- Screenshots lazy-load.
- An IntersectionObserver marks the item in view. The panel and the URL hash update (`/read#2026-03-14-the-dark-forest`).
- Opening a hash link scrolls to that item.
- Keyboard: up and down arrows move one item.

## 6. Screenshots

### Capture

- A Node script with Playwright opens each URL at 1280 x 800 and saves the first screen only (above the fold).
- Paywalls: the first screen almost always shows the headline before the wall. We keep that.
- The script tries to close cookie banners and pop-ups (common "Accept" or "Close" buttons, and an overlay-hide CSS rule).
- Videos (YouTube): no screenshot. We use the YouTube thumbnail (`img.youtube.com/vi/<id>/maxresdefault.jpg`).
- Podcasts: screenshot of the episode page. Spotify and Apple pages work.
- Output: WebP, 1280 x 800, about 60 KB each. 322 items is about 20 MB.

### Fallback

If capture fails (block page, captcha, blank page, timeout), the item gets a type card: title in large text, site name, category colour. A manifest file records which items use the fallback. You can replace any of them with your own screenshot.

### Storage

Proposal: Supabase Storage bucket `read-shots` (public read, admin write, same rules as `photos`). File name is the entry id: `read-shots/123.webp`.
Other option: commit them to the repo under `read/shots/`. Simpler, but every image adds to the repo history forever.

### New entries

Proposal: a GitHub Action runs every night. It finds rows with no screenshot, captures them and uploads them. Nothing to do by hand.
Other option: I run `npm run shots` on my laptop now and then.

## 7. Hearts

- New table `content_hearts`: `entry_id`, `count`.
- One RPC `heart_entry(entry_id)`. It adds 1 and returns the new count. SECURITY DEFINER, rate-limited per IP like the guestbook. No direct writes to the table.
- One heart per item per browser (saved in localStorage). A second tap removes it.
- Public counts on each item. "Most loved" filter sorts by count.
- A small admin view for me: top 20 items by hearts.

Limit: anyone can clear localStorage and heart again. Rate limits slow this down. This is not a real vote.

## 8. Look and feel

- Same fonts and highlight colours as the personal site (Inter, peach, blue, lavender for the categories).
- Light only (matches the main site).
- Screenshot frame: thin border, small window dots, soft shadow.
- No sound, no autoplay.

## 9. Performance and safety

- First load under 300 KB before images.
- Images lazy-load with fixed size, so no layout shift.
- All text from the database is escaped before it goes in the page.
- Links open with `rel="noopener noreferrer"`. Only http and https URLs are allowed.
- CSP: allow images from the Supabase storage host and `img.youtube.com`.

## 10. Copyright and fair use

The page shows the first screen of each public page and links to the source. This is like a link preview. I will add a line at the bottom: "Screenshots link to the original. Ask me to remove one at <contact>."

## 11. Out of scope for v1

- Comments on items
- Search box
- Years other than 2026 (the design should allow `/read/2027` later)
- Auto summaries of articles

## 12. Build plan

Work runs in parallel by three Sonnet 5.5 agents. An Opus 5.5 agent reviews all work at the end.

| Agent | Model | Work | Output |
|---|---|---|---|
| A: Screenshots | Sonnet 5.5 | Playwright script, banner removal, YouTube thumbnails, fallback cards, upload to storage, GitHub Action | `tools/shots/`, `.github/workflows/shots.yml`, manifest |
| B: Page | Sonnet 5.5 | `read/index.html`, CSS, JS: scroll, pinned panel, hash links, filters, month index, phone layout | `read/` |
| C: Hearts + data | Sonnet 5.5 | SQL for table, RPC, rate limit, storage policies; JS heart client | `supabase-read.sql`, `read/hearts.js` |
| QC | Opus 5.5 | Review code, security (RLS, XSS, CSP), check page in the browser at desktop and phone width, check 20 random screenshots | Review notes, fixes |

Order:
1. You answer the open questions.
2. Agent C writes the SQL. You run it in Supabase.
3. Agents A and B work at the same time. B uses 10 sample screenshots until A finishes.
4. QC agent reviews. I show you the local preview.
5. You say yes. I push.

## 13. Decisions (22 Nov 2026)

- URL: `shraddha-kulkarni.com/read`
- Layout: like the reference. Screenshots scroll on the left. Panel pinned on the right.
- Hearts: public counts on every item, plus a "Most loved" filter.
- New screenshots: nightly GitHub Action.
