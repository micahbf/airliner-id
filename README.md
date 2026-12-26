# Airliner ID

A static, no-build web app for learning to identify airliners by sight. Illustrated lessons show you where to look; photo quizzes with spaced repetition make it automatic; a field guide covers every family and type.

## Run it

```sh
python3 -m http.server 8765 -d site
# open http://localhost:8765
```

Any static host works if you deploy the `site/` folder as is. Progress is saved in the browser's localStorage under `airliner-id.v2`. The Progress page can sync it across devices (see below), or save and load it by hand as a file or text. Loading replaces that device's progress (with an Undo).

## Course

- 24 families and 69 types, from the A220 to the 777-9 and from the ATR 42 to the A380.
- 27 lessons in 10 stages, coarse to fine:
  1. Silhouette
  2. Manufacturer
  3. Single-aisle families
  4. Widebody families
  5. Regional families, ending with a family checkpoint
  6. Type lessons: Airbus single-aisles
  7. Type lessons: 737
  8. Type lessons: widebodies
  9. Type lessons: regionals
  10. A final exam over every type
- Lessons combine prose, decision flows, to-scale side profiles with door and exit positions, spec comparison tables, annotated photos and in-lesson quick checks.
- Quizzes use look-alike distractors. Missed types are weighted up, and missed photos come back in the "Photos I got wrong" deck. The "All lessons I’ve passed" deck mixes every passed lesson and asks about each plane at the finest level those lessons cover. A wrong answer shows your choice next to the right one.
- Facts were checked against manufacturer airport-planning documents, EASA/FAA type-certificate data sheets and spotter references. The working notes and sources are in `research/`.
- The blueprint drawings are traced from manufacturers' planning drawings (sources and method: `tools/drawings/README.md`). Door positions marked "≈" are read off photos or a low-resolution drawing.

## Layout

```
site/
  index.html      page shell and all CSS
  app.js          routing, block renderers (diagrams, profiles, checks), quiz engine, field guide, progress, credits
  data.js         BINS, GEAR, WINGTIPS, MAKERTELLS, HOW, FAMILIES, TYPES (tells + spec), PAIRS (look-alike tips), PROFILES (length, doors and exits)
  drawings.js     generated aircraft outlines for every diagram (S side, F front, G plan and gear)
  lessons.js      HOME_HERO, SPOTS (photo hotspots), STAGES, LESSONS
  qr.js           vendored qrcode-generator 2.0.4 (MIT), loaded only to show the sync link
  photos.json     generated photo manifest: id, type, file, size, credit, hero/nq flags
  img/            generated photos, 960px JPEG
sync/             Cloudflare Worker that stores synced progress
research/         fact-check notes with sources (Boeing/Douglas, Airbus/COMAC/Sukhoi, regionals)
tools/
  plan3.txt       key | sample size | Wikimedia Commons categories, for every type
  cands/<key>.json  sampled candidates with credit metadata
  picks.txt       hand-reviewed keepers per candidate pool, the hero photo, and no-quiz photos
  drawings/       generator and sources for site/drawings.js
  validate.js     cross-checks lessons, types, pairs, profiles, drawings and photos
  cache/          downloaded candidates (gitignored)
  sheets/         contact sheets for review (gitignored)
```

## Sync

There are no accounts. Turning on sync makes a random code, and every device that opens the `#sync-<code>` link shares one save. The code is the only credential, so the link should be kept private.

- `sync/worker.js` keeps one Durable Object per code, holding the save and a version number. A write must name the version it is based on, or it gets a 409.
- `app.js` syncs on load, when the tab is shown or hidden, and 5 seconds after a change. If two devices have both changed, it merges them entry by entry (`mergeProgress`).
- Deploy with `cd sync && npx wrangler deploy`. Pushing to `main` deploys only the site. If the Worker's address changes, update `SYNC_URL` in `app.js`.
- To run it locally, use `npx wrangler dev --port 8787` in `sync/`. The site uses that when served from `localhost`.

## Adding a type or more photos

Set up once: `python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt`

1. **Sample**:
   ```sh
   .venv/bin/python -I tools/sample3.py KEY 24 "Category A" "Category B" --peraline 3
   ```
   - This draws random files from the categories and their subcategories, with at most N photos per airline.
   - Use precise variant categories ("Airbus A320-214", not "Airbus A320").
2. **Download**: `.venv/bin/python -I tools/fetch.py [KEY...]` fetches anything not yet cached, one image every 5 s, and honours Retry-After. Wikimedia throttles the image server hard; if it says to wait, let it.
3. **Review**: `.venv/bin/python -I tools/sheet.py KEY` (or `KEY:16` for indices from 16 on) builds a numbered contact sheet in `tools/sheets/`. Reject:
   - wrong aircraft;
   - interiors and close-ups;
   - photos where the plane is tiny;
   - near-duplicates and repeated liveries.
4. **Pick**: add `KEY|0 2 3 5 ...|hero 3|noquiz 4 7` to `tools/picks.txt`.
   - `noquiz` marks photos whose whole livery gives the answer away (manufacturer house colours, "First to fly A320neo"). They still appear in lessons, where they are captioned.
   - Several pools can feed one type through `ALIAS` in `build_assets.py` (e.g. `rj85` and `rj100` both feed `rj`).
5. **Hide painted type titles**: many aircraft carry small titles such as "BOEING 737-900ER" or "Airbus A320neo" by the rear door or under the cockpit, and these give quiz answers away. Look at every new pick enlarged (front and rear halves separately: titles can be a few pixels tall). For each title, add its box to `tools/blur.json` as `"photo-id": [[x0, y0, x1, y1], ...]`, in fractions of image width and height, tight to the lettering so doors and windows aren't touched. `build_assets.py` fills each box with a median of the surrounding paint, which erases the letters rather than smearing them into a word-shaped bar. Text recognition (`tools/typetext.py`, macOS Vision) reads the larger titles but misses the tiny ones, so it is only a helper, not a check.
6. **Build**: `.venv/bin/python -I tools/build_assets.py` regenerates `site/img/` and `site/photos.json`. Then check each blurred spot enlarged: no readable type text and no smeared doors or windows.
7. **Teach it**:
   - Add the type to `TYPES` and `PROFILES` in `data.js` and a side view to `drawings.js` (`tools/drawings`), plus `PAIRS` tips for its look-alikes.
   - Add it to a lesson's `quiz.pool` in `lessons.js`.
8. **Check**: `node tools/validate.js`.

After editing `data.js`, `drawings.js`, `lessons.js` or `app.js`, bump the `?v=` number on their script tags in `index.html` so browsers don't mix cached and new files.

Every quick check (`check`) and every `pair` must name its photo (`id`, or `a`/`b`), chosen because the feature the question or caption asks about is clearly visible at app size: a cockpit-window question needs a close nose, a bogie question needs the gear down, an exit-count question needs a side view. `validate.js` fails if one isn't pinned, if the photo is of a different type, or if it is lesson-only (lesson-only photos keep their painted titles). Strips and galleries still pick photos by type, avoiding any photo pinned elsewhere in the lesson.

A check may only ask about what the lessons have taught by that point in the course, and its answer options may only name types and families already introduced. Hotspots in `SPOTS` are `[x%, y%, label]` positions on a specific photo id.

## Notes

- Photos come from Wikimedia Commons and are credited in the app (Credits page).
- Livery is a confound: some types are dominated by one airline. Picks favour a variety of operators, and the lessons tell you to read shape, not paint.
