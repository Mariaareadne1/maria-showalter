# mariashowalter.com (branch `launch`)

GitHub Pages serves this branch at mariashowalter.com. It holds:

- The site itself: home, `/work/`, `/playground/`, `/art/` (Making), `/about/`, `/music/`, and the
  hidden `/writing/`. It is built from `Mariaareadne1/moss-hero` (branch `experiment/art-direction`).
  Republish it from there with `sh scripts/publish-launch.sh`, then push this branch.
- The standalone pieces, which that script leaves alone: `/meadow/`, `/pond/` and `/game-console/`
  (rebuild them with `sh build-apps.sh`), plus `/Strudel/` and `strudel.html`.
- `/see-through/`: the project site for the see-through skill (Mariaareadne1/see-through). Copy it
  from that repo's `site/` after running `node scripts/site.mjs` there, leaving out `vercel.json`.
- The old case studies at `/work/filo/`, `/work/frameflow/` and `/work/iris/`, carried over from `main`.

Wrong addresses show `404.html`. The old site is untouched on `main`. Pages' source branch is set
in the repository's Settings → Pages.

Rebuild the pieces after changing them: `sh build-apps.sh` (it builds each app with its base
path set, from `~/Development/meadow`, `~/Development/pond` and `~/Development/pocket-study`, or `APPS_DIR`).

To go live: in the repository's Settings → Pages, set the source branch to `launch`. To go back,
set it to `main`.
