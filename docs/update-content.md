# Update the site's content

Setup and commands are in [CONTRIBUTING](../.github/CONTRIBUTING.md).

Edit `content.js`. Save, then refresh the browser.

| Key | What it changes |
|---|---|
| `RESUME_URL` | The resume link on the whole site |
| `CONTENT.helloIntro` | The intro text on the landing page |
| `CONTENT.experiences` | Work history, with expanded text |
| `CONTENT.projects` | Project cards |
| `CONTENT.socialLinks` | Social media links |

Keep quotes around all text. For a link, update both its text and its url. To highlight text, set `highlight` to `peach`, `blue` or `lavender`. Set it to an empty string for no highlight.

Theme colours sit at the top of `styles.css` as `--color-*` custom properties.
