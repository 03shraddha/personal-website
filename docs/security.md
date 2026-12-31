# Security

Back to [CONTRIBUTING](../.github/CONTRIBUTING.md).

The site is static. Its data lives in a Supabase project, and the browser reaches it with the public anon key in `script.js`.

## Who can do what

| Action | Who | Where it is set |
|---|---|---|
| Read any table | Anyone | `supabase-security.sql` |
| Add a guestbook note | Anyone | `supabase-security.sql` |
| Change or delete a guestbook note | Admin | `supabase-security.sql` |
| Add, change or delete photos, content entries and projects | Admin | `supabase-security.sql` |
| Upload to the `photos` storage bucket | Admin | `supabase-security.sql` |

The admin is the Supabase Auth user that the `is_admin()` function accepts. Open the site with `?admin=shraddha` to sign in and `?admin=logout` to sign out. The `admin-authenticated` browser flag only shows the admin controls. It grants no access.

## Page rules

`index.html` sets a Content Security Policy that limits where scripts, data and frames load from. `read/index.html` sets a tighter one.
