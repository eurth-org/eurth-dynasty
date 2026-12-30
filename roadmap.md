# Roadmap

Dynasty draws family trees for fictional royal and noble houses and works out who inherits, at [dynasty.eurth.org](https://dynasty.eurth.org). It was door 6 of Eurth's 2026 advent calendar and opened on 15 December 2026.

Three parts: what comes next, what each release added (newest first), and what's not planned.

## Where to pick up

**30 December 2026.** Live, on @eurth/style 1.18.0 and @eurth/profile 1.1.1, at 0.3.0: eleven succession laws (issue 5) and the suite's shared layouts (issue 2). `npm run check`, `npm run build`, `npm test` (317 tests), `npm run axe` (five pages, both themes, no findings) and `npm run smoke` all pass. The pages were looked at in a browser at desktop and phone width, in both themes. Every push to `main` that passes is deployed; the nightly run keeps the two packages up to date and files an issue here if new ones fail the checks.

Before picking this up again: `git pull` and `npm ci` (the nightly run moves the lockfile), then read `node_modules/@eurth/style/roadmap.md` and `HANDBOOK.md` for what has changed since 1.18.0. The handbook adds duties for every tool often.

Astro needs Node 22.23 or later. On this machine: `export PATH="/opt/homebrew/opt/node@26/bin:$PATH"`.

## Next

### Waiting on Stijn

- **The profile schema.** @eurth/profile describes `dynasty` as names only (house, law, monarch, heir, succession), and the handbook asks sections to stay small. The brief asks for the whole tree in the file, so Dynasty keeps it under keys of its own in its section (`people`, `relations`, `rules`, `reigning`, `founder`, `picks`, `lawId`, `realm`, `format`), which the schema allows. Proposing them to @eurth/profile was put to Stijn, who said not now (28 November 2026).
- **What the shared layouts lack.** Moving onto them (0.3.0) left four small things that are still Dynasty's own. They are raised in [eurth-org/eurth-style#18](https://github.com/eurth-org/eurth-style/issues/18) (30 December 2026); the first and third are also in Seats' issue 9 there. When the suite answers one, take Dynasty's own rule or markup out:
  - A glossary term's picture can't be a link. Dynasty's small diagrams used to open in the tree; in `GlossaryPage` they are pictures only.
  - The `before` slot of `GlossaryPage` and `GalleryPage` leaves no room under what is put in it. Dynasty's line on how to read the pictures has one rule of its own for that (`.dy-key` in `src/styles/drawing.css`).
  - There is no class for several short fields side by side in a card, as many as fit. The person editor keeps one grid rule (`.fields` in `src/tool/PersonEditor.svelte`).
  - `Section` can't be closed. The person editor is a card written by hand, with the suite's classes, so that it can carry its Close button.

### To check by hand

- **The wiki templates, on IIWiki itself.** The Tree chart, Family tree and Ahnentafel exports follow Wikipedia's templates of those names, tile for tile, and the tests check that every line joins up. IIWiki refuses automated requests, so nobody has yet pasted one into an IIWiki page: do that once with an example house, and say if a parameter (`summary`, `boxstyle_`, `collapsed`) is spelt differently there.
- **A look by eye.** The crown's flight has still not been watched, and nobody has used the tool on a real phone.

### Later

- **Matrilineal succession through men** (the sister's son, as in Travancore and among the Ashanti): descent reckoned through mothers, with men on the throne. It is not one of the eleven laws; the guide says so and points to an elective law for now.
- A tighter layout: families are each given their own band, which is safe but wide. Let neighbouring branches tuck under one another.
- Regents: say who governs for a reigning child, and until when.
- Reorder siblings who have no birth years, and twins.
- More than one set of parents for a person (by birth and by adoption), as GEDCOM allows.
- Semi-Salic succession: the male line first, then the nearest woman when it fails.
- A sharing image per tree (a Worker would draw it; ask first, since it leaves "static assets only").

## 30 December 2026: eleven laws, and the shared layouts (0.3.0)

Two issues from this repository: 5, asked for on Discord (matrilineal primogeniture, then female-preference and cognatic primogeniture and more kinds of seniority), and 2 (the layouts of @eurth/style 1.13.0).

- **A law is two choices** (feedback log, 12): how the crown passes (primogeniture, seniority, elective) and how sons and daughters stand (alike, sons first, daughters first, male line only, female line only). That makes eleven laws where there were five. New: female-preference primogeniture, matrilineal primogeniture (women in the female line only, also called enatic or uterine), and seniority that is absolute, male-preference, female-preference or matrilineal. Cognatic primogeniture is what Dynasty calls male-preference primogeniture, and now says so. The law's name and a line about it stand under the two choices.
- **Old links keep their law.** A link stores the law as a number; the new laws were added after the old five, and a test holds the first five in place.
- **A house of queens:** the House of Ilvane, Queendom of Maristead, a seventh example, since a house founded by a king has nobody in line under the laws of the female line. Six more worked examples in the guide, each checked against the engine by the tests, as the first twelve are.
- **The guide** explains female-preference and matrilineal primogeniture and seniority for daughters too, says plainly which of these history used (the Rain Queens of the Balobedu) and which are for fiction, and tells matrilineal primogeniture from matrilineal succession, where a man is followed by his sister's son. Five new glossary terms, three with a diagram.
- **What if** names every law that would give another answer, grouped by answer, in place of one line for each law; a law of one line only says nothing about a house whose founder is not of that line. A Random house draws its law from all ten that are not elective.
- **Someone left out for being a man** is told so: "the law passes over men", or "descends through a man".
- **The suite's layouts** (feedback log, 13): the start page is `MakerPage`; the tool sits in `MakerLayout` with the tree on the left at 1.8, each group of settings a `Section`, the downloads a `Downloads` row, and "Save & share" and "Export" the suite's two cards; the guide, glossary and examples are `GuidePage`, `GlossaryPage` and `GalleryPage`, with their terms and tiles as data. The tool's own styles no longer place anything: no grid, no stacked columns, no media query. What is left is the look of the line of succession and the heir's ring. `Site.astro` is gone; a small `Thanks.astro` carries Dynasty's two lines for the footer. What the layouts could not do is listed under "Next".
- **Changed with it:** the glossary and the examples end with a next step; the glossary's pictures no longer open in the tree (the layout has no link for them); the zoom slider takes the card's width with "Fit to the width" under it; a tile on the examples page says everything in one paragraph.
- **Housekeeping:** the nightly run may now file an issue here when new packages fail the checks (`issues: write`); `launch.yml` is deleted, its door having opened; the README no longer asks anyone to keep the secret.

## 2 December 2026: About, in its own words (0.2.2)

- **What Dynasty does, said by Dynasty** (feedback log, 11): @eurth/style 1.15.0 gives every page an About window (the About pill, the "?" button on the name's line, the ? key). Until now Dynasty's search description stood in there. `about` in `eurth.config.mjs` now says it in two paragraphs: what you draw and what comes back, then how to begin and what you can take away.
- **No `keys`:** Dynasty has no keyboard shortcuts of its own. The arrow keys, Home, End, Enter and Space in the tree act only while a person in it has focus, so they are the tree's own keyboard operation, not shortcuts; the line under the tree still explains them.

## 28 November 2026: the crown (0.2.1)

- **The mark is a crown** (feedback log, 10): Font Awesome's crown, the one the tree puts beside whoever reigns, in the gold of Governmint's coin and with the coin's darker edge, struck with the Eurth yurt in that same darker gold. Three yurts were tried (pale as on the coin, darker gold, ruby red); Stijn chose the darker gold. It replaces the small family tree of 0.2.0 in the header, the favicon, the icons and the sharing image.

## 28 November 2026: up to the handbook of @eurth/style 1.11.0 (0.2.0)

Still waiting for its door. The handbook grew a good deal after Stijn's reviews of Flagwright, Governmint and the starter; this brings Dynasty up to it (issue 1 in this repository lists the points).

- **A mark of its own:** a small family tree whose founder carries the Eurth yurt, with the heir in gold, before the name on every page and as the favicon, the home-screen icon and the mark on the sharing image. (Replaced by the crown in 0.2.1.)
- **Sections as cards:** the house, the law and the throne are three numbered steps; the tree, the line of succession, What if, "Save & share" and "Export" are cards of their own, each under a heading with an icon.
- **Random:** a random house of three generations, with a law drawn by lot and now and then a reason for someone to be left out. It asks before it replaces a tree you have worked on, once. Start again and Remove say what they throw away.
- **"Save & share" and "Export":** the share row with Copy Markdown, the profile's Load and Save and Load GEDCOM in one card; the house as text in the other, Markdown first, then the four wikitext shapes and GEDCOM. The picture's own downloads sit under the picture, and a WebP that a browser can't make is named for what it is.
- **Markdown:** who reigns, the line of succession as a table, who is left out, the whole house, and the link that brings the tree back.
- **Diagrams:** a schematic drawing in the genealogists' convention (a square for a man, a circle for a woman, a crown, numbers for the line, a ring round the heir, a cross for no place, a dagger for the dead). It is what the guide, the glossary and the examples now show.
- **Written pages on the shared parts:** the guide has a contents list, a diagram for every law, two side by side for the house rules, and a closing block; the glossary is cards, fourteen of them with a diagram; the examples are a gallery of tiles. Every picture opens in the tree.
- **The crown** is Font Awesome's, as the handbook asks, in the tree, the diagrams and the downloads.
- **Smaller:** a person's link out can be followed from the editor; a tree just opened is centred on whoever reigns; own lines in the footer's "With thanks"; animated line icons on downloads, notes and the toolbar; `npm run check` now runs svelte-check, which found a variable named `state` shadowing Svelte's own; `npm run smoke`.

## 15 November 2026: built, waiting for its door (0.1.0)

The first version. It goes live on 15 December 2026.

- **The tree:** people with a name, title, birth and death (a year or a full date), sex where the law needs it, notes and a link out; marriages with dates; children, adoption and legitimacy. It lays itself out: generations in rows, spouses side by side, siblings in birth order. Zoom, scroll or drag it; move between people with the arrow keys.
- **Five succession laws:** absolute primogeniture, male-preference primogeniture, agnatic primogeniture, agnatic seniority, and elective monarchy, where you rank the candidates.
- **Four house rules, a switch each:** those born outside marriage, those who renounced (for themselves or for their line), those who married out, and adopted children.
- **The line of succession**, worked out again on every change, with the reason for each place and for everyone left out. The heir has the word "Heir" and a ring, in the tree and in the list.
- **What if:** pick a person and an event (dies, abdicates, renounces, marries out) to see who would reign, how the line would move, and what each other law would have said. "Make it happen" applies it.
- **Saving:** a small tree lives in its link. Any tree saves as the nation's profile file, which brings it back for editing. GEDCOM in and out, for genealogy programs.
- **Exports:** SVG, PNG and WebP in the suite's picture sizes; the line of succession as text; the share row and dialog.
- **Wikitext for IIWiki**, in four shapes: the tree as a `{{Tree chart}}` or a `{{Family tree}}` (IIWiki has both, and they share one way of writing a tree), one person's ancestors as an `{{Ahnentafel}}` (five generations), or a plain table. Each comes with the line of succession as a numbered list.
- **Checks:** dates that can't be, a reigning person recorded as dead, a law that needs to know someone's sex.
- **Undo and redo**, for the visit.
- **Pages:** the tree with how-to and questions, six example houses, a guide to the five laws with twelve worked examples, regencies, pretenders and record-keeping, with sources, and a glossary of 46 terms. The tests run the engine over every worked example in the guide.
- **Delight:** the crown flies to the new monarch when the reigning person changes, with a three-note fanfare if sound is on; "Nice." at 69% zoom; and a toast for anyone who manages to be their own grandparent.
- **The kit:** @eurth/style 1 and @eurth/profile 1, from the starter template: Astro static site with the tool as a Svelte island, the shared shell, security headers, service worker, manifest, and the launch and nightly workflows.

## Not planned

- **Accounts, or trees kept on a server.** A tree lives in its link or its file; nothing is stored.
- **Real genealogy research** (records search, DNA, matching with other trees). Dynasty is for fiction; GEDCOM is there so real tools can open what it makes.
- **Browser storage for "recent trees".** The handbook rules it out for every Eurth tool.
