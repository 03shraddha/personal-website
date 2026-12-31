# Contributing

This is a static personal site. There is no build step. Install nothing to run the site: open the files in a browser. Install the screenshot tool only when you capture reading screenshots.

## Preview and deploy

Open `index.html` in a browser to preview. Pushing to `main` deploys through GitHub Pages. The `CNAME` file sets the domain to shraddha-kulkarni.com.

## How the pieces fit

| Piece | Files | Job |
|---|---|---|
| Page | `index.html`, `404.html` | Sections: hello, about, work, made by me, content worth consuming, camera roll, guestbook, buy me a coffee |
| Style | `styles.css` | All styling, breakpoints and the `--color-*` variables. Highlight colours are `peach`, `blue` and `lavender` |
| Behaviour | `script.js` | Navigation, tabs, modals, the guestbook and the Supabase calls |
| Content | `content.js` | The text, experiences, projects, communities, links, quotes and poems |
| Reading page | `read/index.html`, `read/read.css`, `read/read.js`, `read/shots/` | The `/read` scroll of page screenshots |
| Screenshot tool | `tools/shots/` | Captures the screenshots for `/read` |
| Database | `supabase-setup.sql`, `supabase-security.sql`, `supabase-clean-urls.sql` | Tables, access policies and clean URLs |
| Agent files | `llms.txt`, `agents.txt`, `robots.txt`, `sitemap.xml` | What crawlers and agents read |
| Test | `test_mobile_cards.py` | Mobile project card behaviour |

The browser loads `content.js` and `script.js`. `script.js` reads and writes the Supabase tables `guestbook_notes`, `photos`, `page_views`, `content_entries` and `projects`.

## Order of work

1. Edit `content.js` for text, or the page files for structure and style.
2. Open `index.html` and check the change at desktop and phone width.
3. Run the mobile card test when you touch project cards.
4. Push to `main`.

## Commands

Run the mobile card test from the repository root:

```
python scripts/with_server.py --server "python -m http.server 3333" --port 3333 -- python test_mobile_cards.py
```

Capture reading screenshots:

```
cd tools/shots
npm install
npx playwright install chromium
npm run shots
```

More options are in [the reading screenshots page](../docs/reading-shots.md).

## Admin mode

Open the site with `?admin=shraddha` to sign in with Supabase Auth. Open it with `?admin=logout` to sign out. The browser flag only shows the admin controls. The database policies decide what a write may do. See [the security page](../docs/security.md).
