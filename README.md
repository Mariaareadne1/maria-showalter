# mariashowalter.com

Maria Showalter's website. She is a design engineer and developer in New York, studying computer
science at Barnard College, Columbia University.

This repository holds the built site that GitHub Pages serves at
[mariashowalter.com](https://mariashowalter.com). The `launch` branch is what's live, and `main`
follows it. The source, a Vite and TypeScript site with a three.js moss sculpture on the home page,
lives in a separate private repository. Each publish is built there and committed here.

## What's on the site

- **Home**: the moss sculpture, six projects with short demo clips that play on hover, and a patch
  of sky by the bio where you can draw clouds.
- **Work**: case studies for [LittleTide](https://mariashowalter.com/work/littletide/),
  [SafeScan](https://mariashowalter.com/work/safescan/),
  [Filo](https://mariashowalter.com/work/filo/) and
  [FrameFlow](https://mariashowalter.com/work/frameflow/), plus older projects.
- **Playground**: small interactive pieces you can play with in the page.
- **Making**: music (violin and live-coded sets), photography and writing.
- **About**: who she is and what she's working on.
- **[Design system](https://mariashowalter.com/system/)**: the type, spacing, colour, motion and
  patterns the site is built from.

Some folders are separate pieces built from their own repositories and kept between publishes:
`meadow`, `pond`, `wind-study`, `word-koi`, `mini-dj`, `toggles`, `game-console`, `handheld`, `Strudel`, `see-through` and `work/iris`.
`build-apps.sh` rebuilds the first seven.

## Credits

- The moss sculpture is built on systems adapted from
  [Sylva](https://github.com/MengTo/sylva) by Meng To, used with his permission for this website.
- The wobble on the case-study folders is a port of the membrane model in
  [Jelly UI](https://github.com/jelly-org/jelly-ui) by bmson (MIT).
- [three.js](https://threejs.org) (MIT) and [Mona Sans](https://github.com/github/mona-sans)
  (SIL OFL 1.1).
