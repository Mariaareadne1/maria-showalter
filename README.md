# mariashowalter.com — launch holding site (branch `launch`)

While the new site is finished, the domain shows a holding page, and only two pieces are open:

- `/meadow/` — Meadow, built from `Mariaareadne1/meadow-interactive`
- `/pond/` — Pond, built from `Mariaareadne1/pond-interactive`

Every other address (the bare domain, old links, typos) shows the same "coming soon" page
(`index.html` and `404.html` are identical). The old site is untouched on `main`.

Rebuild the two pieces after changing them: `sh build-apps.sh` (it builds each app with its base
path set, from `~/Development/meadow` and `~/Development/pond`, or `APPS_DIR`).

To go live: in the repository's Settings → Pages, set the source branch to `launch`. To go back,
set it to `main`.
