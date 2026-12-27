<table align="right"><tr><td><img width="400" src="docs/demo.gif" alt="The curtains open on the home page, the background changes to sunny and then spring, and the writing page opens"></td></tr></table>

# My personal website

My corner of the internet: my work, my writing and videos, the things I read, and a camera roll.

**Open it:** [shraddha-kulkarni.com](https://shraddha-kulkarni.com)

## What to try

- Open the curtains on the home page.
- Press **mode** at the bottom right for sunny or spring.
- Browse [what I read in 2026](https://shraddha-kulkarni.com/read/).
- Leave a note in the [guestbook](https://shraddha-kulkarni.com/guestbook).

## How it is built

The site is plain HTML, CSS and JavaScript on GitHub Pages, with no build step. Supabase stores the guestbook, photos, projects and reading list.

| File | What it holds |
|---|---|
| `index.html` | Page structure and sections |
| `content.js` | Text and links that are easy to edit |
| `script.js` | Navigation, modes and Supabase calls |
| `styles.css` | Layout, colours and phone styles |
| `read/` | The reading page |
| `tools/shots/` | Script that takes the reading page screenshots |

## Run it locally

```bash
git clone https://github.com/03shraddha/personal-website.git
cd personal-website
python3 -m http.server 3333
```

Then open `http://localhost:3333`. The local copy uses the live Supabase data, so a guestbook note you post there is real.
