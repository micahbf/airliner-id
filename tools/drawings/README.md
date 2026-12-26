# Blueprint drawings

These scripts generated `site/drawings.js`. The renderers that style it are in `site/app.js` ("diagrams").

## Format

Centimetres, SVG y (down), ground at y = 0. Paths are relative `M l z`.

- `S[type]` side view, nose left. `L` length, `b` body, `l` faint lines, `e` engines, `v` near wing with `vp` pylons, `vc` flap-track fairings and `vo` root line, `h` tailplane, `r` rear engines (wing drawn over them), `g` cockpit glass, `n`/`m` nose/main wheels `[x, r]`, `w` windows `"x,y;..."` with `ws` [stroke width, height], `wy` window-row height, `y` [belly, crown, top, wingtip], `p` propeller `[x, height, radius]`. Door boxes are `[centre height, width, height]`: `dd` doors, `do` overwing exits, `du` upper deck, `dx` exceptions keyed by position. Door positions come from `PROFILES` in `data.js`.
- `F[key]` front view, right half only: `s` half-span, `h` height, `o` fill, `l` lines, `e`/`el` engines, `t`/`to` wingtip, `tf` folded wingtip.
- `G[key]` from below, nose left: `o` outline, `t` tyres `[x, y, length, width]`. `G.raked` is the 787-10 from above.

## Sources

The source files are the manufacturers' copyright and are not in the repo.

- **Boeing, Douglas, 717**: [3-view CAD files](https://www.boeing.com/commercial/airports/3-view)
- **Airbus A319 to A380**: [AutoCAD 3-view drawings](https://aircraft.airbus.com/en/customer-care/fleet-wide-care/airport-operations-and-aircraft-characteristics/autocad-3-view-aircraft-drawings); A220, A320neo and A321neo from the airport-planning PDFs
- **Embraer, Bombardier CRJ, De Havilland Dash 8, ATR**: airport-planning PDFs
- **COMAC C919, ARJ21**: low-resolution planning drawings, redrawn as clean curves
- **Superjet 100**: SuperJet International drawing on Commons (CC BY-SA 2.0)
- **Fokker 100, Avro RJ85**: traced from photos `f100-14` and `rj85-12` (GFDL 1.2)

## Not taken directly from a drawing of that exact type

- A220-300, E175, E190, CRJ700, CRJ1000, ERJ-135, Dash 8-300 and Fokker 70 are a sibling's outline, lengthened or shortened.
- Window rows are evenly spaced or borrowed for the 737-700/800/900, A220, C919, Dash 8-100/300, E175 and Fokker 70; read off photos for the CRJ1000, ERJ-135, E190 and Dash 8-100.
- Wings of stretched and shortened models are the base model's, moved to fit. ATR, Dash 8 and Avro RJ wings are still faint lines only.
- Gear-door bumps are smoothed off the belly line.
- Landing-gear legs, braces and doors in side views are drawn by `gearLeg` in `app.js` from the wheel positions: realistic in form, not traced per type.
- Dash 8 wheels, some ground clearances, and the A340 centre leg position are approximate.

## Regenerating

This was a one-off pipeline with hand-made corrections per type, kept for reference. It needs the source drawings, converted to polylines, in `work/`:
`pdfpl.py` / `scan.py` / `trace.py` (read PDF, DXF, scans) → `views.py` (split a sheet into views) → `ext.py TYPE` (extract one side view) → `post.py` (corrections in `fix.py`, `clean.py`; jet engines redrawn in `engines.py`; wings, tailplanes and the C919 traced in `wings.py`, using the sheet calibrations in `cal.json`) → `build.py` (writes `$OUT`).
`profiles_in.json` is the copy of `PROFILES` it read; `conf.py` expects it at `work/prof_new.json`. To fix one shape, editing its path in `drawings.js` is usually quicker.
