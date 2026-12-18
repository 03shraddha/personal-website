# AGENTS.md

This is Shraddha Kulkarni's personal website, a static site on GitHub Pages at https://shraddha-kulkarni.com/.

- Edit text, links, projects and quotes in `content.js`. It is the content file.
- Page structure is in `index.html`, styling in `styles.css`, behaviour in `script.js`.
- The `/read` page lives in `read/`. Its screenshots come from `tools/shots`.
- There is no build step. Open `index.html` in a browser to preview.
- Pushing to `main` deploys the site.
- Never rely on the `admin-authenticated` browser flag for security. Writes are guarded by the database policies in `supabase-security.sql`.
- Never commit keys. The Supabase anon key in `script.js` is public by design.
- Keep sentences short and plain in every page you write.

Read [CONTRIBUTING](.github/CONTRIBUTING.md) for how the pieces fit and the order of work. Read the [docs](docs/) for guides and reference. [CLAUDE.md](CLAUDE.md) holds the earlier notes for Claude Code.
