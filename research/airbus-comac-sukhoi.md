# Airbus / COMAC / Sukhoi: fact-check and visual-ID reference

Research date: 2026-12-20. Scope: A220, A320 family (ceo/neo, LR/XLR, ACF), A330 (ceo/neo), A340, A350, A380, COMAC C919, COMAC C909 (ARJ21), Sukhoi (Yakovlev) Superjet 100.

## Key sources (short names used below)

| Short name | What it is | URL |
|---|---|---|
| AC-A319 | Airbus A319 Aircraft Characteristics – Airport & Maintenance Planning (rev. May 2017, covers A319ceo + A319neo) | https://skybrary.aero/sites/default/files/bookshelf/2368.pdf |
| AC-A320 | Airbus A320 AC (rev. May 2017, covers A320-200 + A320neo) | https://skybrary.aero/sites/default/files/bookshelf/2369.pdf |
| AC-A321 | Airbus A321 AC (rev. May 2017, covers A321-100/-200/neo) | https://skybrary.aero/sites/default/files/bookshelf/2370.pdf |
| AC-A321-22 | Airbus A321 AC (rev. Mar 2022; adds A321neo-ACF and A321neo-XLR) | https://aviation.hawaii.gov/wp-content/uploads/2025/06/Airbus-techdata-AC_A321_0322-2.pdf |
| AC-A330 | Airbus A330 AC (rev. Apr 2013; -200, -200F, -300) | https://skybrary.aero/sites/default/files/bookshelf/2371.pdf |
| AC-A340a | Airbus A340-200/-300 AC (rev. Apr 2013) | https://skybrary.aero/sites/default/files/bookshelf/2372.pdf |
| AC-A340b | Airbus A340-500/-600 AC (rev. Apr 2013) | https://skybrary.aero/sites/default/files/bookshelf/2373.pdf |
| AC-A350 | Airbus A350-900 AC, *preliminary data* (rev. Dec 2012) | https://skybrary.aero/sites/default/files/bookshelf/2374.pdf |
| AC-A380 | Airbus A380 AC (rev. Nov 2012) | https://skybrary.aero/sites/default/files/bookshelf/2375.pdf |
| TCDS-A220 | EASA TCDS EASA.IM.A.570 (BD-500 = A220), Issue 25, 21 Aug 2026 | https://www.easa.europa.eu/en/downloads/20964/en |
| TCDS-SSJ | EASA TCDS EASA.IM.A.176 (RRJ-95 = Superjet 100), Issue 04, Feb 2021 | https://www.easa.europa.eu/en/downloads/7268/en |
| ICAO-C919 | ICAO APAC AOP/SG/8 WP/26 "Airport characteristics of C919" (presented by China, Jul 2024) | https://www.icao.int/sites/default/files/APAC/Meetings/2024/2024%20AOP-SG-8/3-Working%20Papers/WP26-AI9-THE-AIRPORT-CHARACTERISTICS-OF-C919.pdf |
| ARG-x | Aircraft Recognition Guide (enthusiast spotter guide) pages | https://www.aircraftrecognitionguide.com/airbus-a320-family , …/bombardier-cseries , …/airbus-a330 , …/airbus-a340 , …/airbus-a350 , …/comac-c919 , …/sukhoi-superjet |
| ALS | AirlinerSpotter Airbus-vs-Boeing tips | https://airlinerspotter.com/airbus-boeing-spotting-tips.htm |

Note on AC door positions: Airbus's "Door Identification and Location" sheet gives each door's distance "from nose". The PDF text extraction keeps the numbers but loses the arrows pointing at them. I matched each number to a door using the figure's labels, their order and the cargo-door numbers that repeat across the family (fwd cargo 8.16 m is identical on A319/A320/A321). The A320 overwing-exit figure confirms its own value directly ("(FRAME 47) (FROM NOSE) 14.43 m"). Where I inferred the match, it says so.

---

## PART 1 — Verification of existing claims in `site/data.js`

### BINS / `shape` lesson

1. **"Single-aisle jet … 2 wheels per main leg (757 aside)"** (BINS.narrow.tip; also the `shape` lesson) → **NUANCE**. True for essentially every A320-family aircraft you will see. However, the A320 AC lists a "Main Landing Gear Doors (**Bogie**)" figure: Airbus offered a 4-wheel-bogie main gear option for rough runways on early A320s. It is very rare. Suggested wording: "2 wheels per main leg (757 aside; a handful of early A320s had an optional bogie)". Source: AC-A320 list of figures ("FIGURE Doors Clearances - Main Landing Gear Doors (Bogie)").
2. **"Four means 747, A340 or A380"** → **OK** within the app's type list.

### FAMILIES

**a220**
3. "Engines look oversized for the slim fuselage, hung well forward of the wing" → **OK** (the PW1500G is the only engine). Source: TCDS-A220 §5 ("two (2) Pratt & Whitney PW1500G").
4. "Short, stubby proportions — the -100 looks almost toy-like" → **OK** (subjective; the -100 is 34.9 m long, span 35.1 m). Source: TCDS-A220 ("Overall Length 34.9 m", "Wingspan 35.1 m").
5. "Pointed nose with a cockpit-window line that kinks sharply at the back" → **NUANCE**. The better, verifiable tell is that the A220 has **four** cockpit windows (other Airbus single-aisles have six), and their **lower edges zig-zag**. Suggested wording: "Pointed nose with only four cockpit windows (other Airbus narrowbodies have six); the window bottoms zig-zag." Sources: ARG-bombardier-cseries ("four cockpit windows… bottom of the cockpit windows have a zig-zag shape"); Flightradar24 explainer, quoted in search results ("the A220 has four cockpit windows instead of the usual Airbus six") https://www.flightradar24.com/blog/aviation-explainer-series/airbus-narrow-bodies-identification/
6. "Big cabin windows and small upturned winglets" → **OK/NUANCE**. Airbus says the windows are 11 × 16 in, the largest of any single-aisle. The winglets are **canted at about 45°**, not vertical. Also worth adding: a **squared-off (flat-ended) tail cone**, which is unique among its lookalikes. Sources: Airbus A220 cabin page https://aircraft.airbus.com/en/aircraft/airspace-cabin/a220-airspace-cabin ; ARG-bombardier-cseries ("canted winglets, attached at 45 degrees"; "squared off tailcone, which similar aircraft don't have").

**a320f**
7. "Blunt, rounded nose" → **OK**. Source: ALS ("narrow-body Airbus airliner features a 'rounded nose'").
8. "Cockpit windows sit in a level row; the last side window has a sharply angled back edge" → **NUANCE**. The level row is right: the bottom edge of the side windows runs straight across. The second half is imprecise: the rear window's **top rear corner is clipped off diagonally** (the "notch"). The whole back edge is not raked. Suggested wording: "Six cockpit windows whose bottom edge runs level; the last side window has its top-rear corner cut off diagonally." Sources: ALS ("side windshield straight across the bottom… The rear cockpit window is 'notched' on the A300, A310, A318, A319, A320, A321, A330 and A340"); ARG-airbus-a320-family ("top rear corner is slightly cut off").
9. "Round engine nacelles that hang clear below the wing" → **OK**. Source: AC-A320 §2-12 (CFM56/IAE/LEAP/PW1100G nacelles are all circular, on pylons).
10. "Wingtips: tiny arrowhead fences (older ceo) or tall curved sharklets" → **OK**. The AC has separate dimension sheets for "Wing Tip Fence" (span 34.10 m) and "Sharklet" (span 35.80 m). Source: AC-A320 §2-2-0.
11. "Fin rises straight off the fuselage with no long forward fillet" → **NUANCE**. The A320 has a **small curved dorsal fillet**, far shorter than the 737's long one. Suggested wording: "Only a small, short curved fillet at the base of the fin (the 737's runs far forward along the spine)." Source: ARG-airbus-a320-family ("Small curved dorsal fin").

**a330**
12. "Widebody twin with the blunt Airbus nose and level cockpit windows" → **OK** (the notched rear window applies here too). Source: ALS.
13. "Small upturned winglets (A330neo: big curved sharklets)" → **OK**. The ceo winglet is 2.74 m tall and canted about 45°. The neo has "A350-inspired" curved sharklets and a 64 m span. Sources: Wikipedia A330 https://en.wikipedia.org/wiki/Airbus_A330 ; Wikipedia A330neo https://en.wikipedia.org/wiki/Airbus_A330neo ; ARG-airbus-a330.
14. "Two 4-wheel main bogies and nothing on the centerline" → **OK**. Source: Wikipedia A330 ("two four-wheel bogie main legs… not the three found on the A340").
15. "Long and slender for a widebody" → **OK** (subjective).

**a340**
16. "Four smallish engines under a long, thin wing — an A330 with four engines" → **NUANCE**. True for the -200/-300 (CFM56-5C). The -500/-600 carry much larger Trent 500s. Suggested wording: "…(slim CFM56s on the -200/-300; noticeably bigger Trent 500s on the -500/-600)". Source: Wikipedia A340 https://en.wikipedia.org/wiki/Airbus_A340 .
17. "An extra main gear leg on the centerline" → **OK** (twin-wheel on the -200/-300, 4-wheel bogie on the -500/-600). Sources: AC-A340a §2-9 ("A Centerline Landing Gear (CLG) with twin wheel assembly"); AC-A340b §2-9 ("A Centerline Landing Gear (CLG) with four wheel bogie assembly").
18. "Same blunt nose and small winglets as the A330" → **OK**. Source: ARG-airbus-a340 ("has the A330's nose and cockpit windows… canted winglets at 45 degrees").

**a350**
19. "Black 'raccoon mask' painted around the cockpit windows" → **NUANCE**. It is paint: it gets stripped and reapplied at repaint. It appears on virtually every A350. **But it is not unique to the A350.** Airbus adopted the same mask for the **A330neo** in 2015. Some sources also claim it on some A321neo/XLR; I could not confirm that (**UNVERIFIED**). Suggested wording: "Black 'mask' painted around six large, curved cockpit windows (the A330neo wears the mask too, so check the window shapes and wingtips)." Sources: FlightGlobal https://www.flightglobal.com/dubai-a330neo-to-have-a350s-characteristic-mask/118791.article ("A330neo… will have the same external cockpit appearance"); Wikipedia A330neo ("black 'mask' outline, similar to the A350"); Jalopnik https://jalopnik.com/1950596/why-airbus-a350-has-black-mask-around-cockpit-windows/ ("dark paint around the cockpit glass"; claims A321neo/XLR, unconfirmed); Sam Chui blog on a stripped A350 (via search) https://samchui.com/?p=20550 .
20. "Wingtips curl smoothly upward into a blended sharklet" → **OK**. The device curves upward over its last 4.4 m. Source: Wikipedia A350 https://en.wikipedia.org/wiki/Airbus_A350 .
21. "Huge Trent XWB engines with plain, unserrated exhausts" → **OK (with caveat)**. There are no Boeing-style chevrons. One secondary source mentions "small, low-amplitude serrations", but no official source confirms them, and photos show a plain nozzle edge. Source: airtraveler.club (via search) https://www.airtraveler.club/insider/aircraft-engines/boeings-jet-engine-chevrons-cut-noise-but-add-permanent-fuel-penalty/ ; Jalopnik A350 vs 787 https://jalopnik.com/1962034/airbus-a350-vs-boeing-787-differences (787 "distinctive sawtooth pattern"; A350 "smooth").
22. "Smooth, rounded nose that flows into the windshield" → **OK**. Six curved windows with rounded corners. Source: ARG-airbus-a350; Wikipedia A350 ("six-panel flightdeck windscreen").

**a380**
23. "Two full-length decks of windows, nose to tail" → **OK**. Source: ALS.
24. "Four engines under an enormous, thick wing with small wingtip fences" → **OK**. The fences "extend above and below the wing surface". They are small relative to the 79.75 m span. The A380plus split scimitars were never fitted to production aircraft. Source: Wikipedia A380 https://en.wikipedia.org/wiki/Airbus_A380 .
25. "Bulbous nose; the whole aircraft looks tall and rounded" → **OK** (height 24.09 m). Sources: ALS ("bulbous nose"); Wikipedia A380.

### TYPES

26. **a220-100** "Shortest A220 — very stubby" → **OK** (34.9 m). "One overwing exit per side" → **OK**. TCDS exit arrangement for the -100 is "C – III – C": a Type C door pair at front and rear, plus one Type III overwing pair. Source: TCDS-A220 §1.19.
27. **a220-300** "Two overwing exits per side" → **WRONG**. The EASA TCDS lists the -300 (BD-500-1A11) as "**C – III – C**", exactly the same as the -100: one Type III pair over the wing. The 149-seat option uses an "over-performing Type III pair" with a dual-lane slide, not an extra exit. The arithmetic agrees: Type C pairs at 55 seats each plus a Type III pair at 35 gives 145, the baseline MPSC. A 2013 high-density concept had two pairs but was not certified. Corrected wording: "Noticeably longer (38.7 m vs 34.9 m; a 3.4 m longer centre fuselage); **still one overwing exit per side**, so judge by length or window count." Sources: TCDS-A220 §2.19 ("145 C – III - C"; "149 C – III* - C Option C25631002"); ARG-bombardier-cseries ("The -300 also has a single overwing exit"); Wikipedia A220 https://en.wikipedia.org/wiki/Airbus_A220 (3.4 m longer centre fuselage).
28. **a319** "Short and stubby: the wing sits well back along the body" → **WRONG**. The A319's overwing exit sits at 37.9% of length; the A320's sits at 38.4%. The wing is not further back. The A319 loses 1.60 m ahead of the wing and 2.12 m behind it (from AC door stations), so the shortening is mostly *behind* the wing. Corrected wording: "Short and stubby, with noticeably little cabin behind the wing." Sources: AC-A319 §2-7-0 (OW exit 12.83 m, aft door 25.81 m, length 33.84 m); AC-A320 §2-7-0 (OW 14.43 m, aft door 29.53 m, length 37.57 m).
29. **a319** "One overwing exit per side" → **NUANCE**. One is standard, but the AC shows a **second, optional overwing exit** (at 13.68 m). High-density A319s, notably easyJet's, have two per side and so look like A320s by exit count. Corrected wording: "Usually one overwing exit per side (high-density A319s such as easyJet's have two — then judge by length)." Sources: AC-A319 Door Identification ("EMERGENCY EXIT DOOR (LH) (OPTIONAL) OVERWING"); ARG-airbus-a320-family ("Normally one overwing exit per side, but easyJet aircraft have two").
30. **a319** "Little fuselage behind the wing" → **OK** (see #28).
31. **a320** "Balanced proportions" → **OK**. "Two overwing exits per side, side by side" → **OK** (14.43 m and 15.28 m from nose). "Only two full doors per side (front and back)" → **OK**. Source: AC-A320 §2-7-0.
32. **a321** "Long, stretched fuselage" → **OK** (44.51 m). "Four doors per side: extra ones just ahead of and just behind the wing" → **OK** for the ceo and the classic (non-ACF) neo. Doors are at 5.04 / 13.82 / 24.76 / 36.47 m. Door 3 sits above the wing's trailing-edge root area. Source: AC-A321 §2-7-0. "Usually no overwing exits" → **NUANCE**. *No* A321ceo has overwing exits. The overwing exits belong to the A321neo-ACF, which has been the standard A321neo layout since 2020. Corrected wording for a321 (ceo): "No overwing exits." Sources: AC-A321 (no OW exits in ceo door ID); Wikipedia A321neo https://en.wikipedia.org/wiki/Airbus_A321neo ("ACF became the standard A321neo layout from 2020").
33. **a320neo** "A320 length with two overwing exits" → **OK**. "Huge round nacelles that reach well forward of the wing and nearly graze the ground" → **NUANCE**. The neo fans are 78 in (LEAP-1A) and 81 in (PW1100G), and the nacelles do sit further forward and lower. "Nearly graze" overstates it. The AC ground-clearance tables put neo nacelle clearance in the same rough band as the ceo, about 0.45–0.6 m depending on engine and weight. That is an approximate read: text extraction scrambled the table, so verify in AC-A320 §2-3-0 before quoting a number. Corrected wording: "Huge round nacelles that reach well forward of the wing, with visibly less gap to the ground than on the ceo." Sources: Wikipedia A321neo (fan diameters); AC-A320 §2-3-0 Ground Clearances (N1 values for CFM, IAE, PW1100G, LEAP-1A). "Sharklets are standard, but many older A320s have them too — judge by the engines" → **OK**. Source: ARG-airbus-a320-family ("Neo versions have sharklets as standard, though some ceo aircraft have them too").
34. **a321neo** "Doors vary: the classic four per side, or overwing exits replacing the door behind the wing" → **WRONG**. In the Airbus Cabin Flex (ACF) layout, the door **ahead** of the wing (door 2) is deleted. Two pairs of overwing exits are added (18.70 m and 19.54 m from nose). The door **behind** the wing (door 3) stays, moved about 2 m **aft** (24.76 → 26.82 m). Operators may plug door 3 or one overwing pair for low-density cabins. A plugged door still shows its outline, but it carries no slide. Corrected wording: "Doors vary: older neos have the classic four per side; most (ACF, standard since 2020) delete the door ahead of the wing and add two overwing exits per side, with the door behind the wing moved slightly aft." Sources: AC-A321-22 "Door Identification and Location for A321NEO-ACF and A321NEO-XLR" (labels: Door 1, Overwing exit fwd/aft, Door 3, Door 4); Wikipedia A321neo ("replaces the second pair of doors ahead of the wing (L2/R2) with two pairs of Type III+ overwing exits… and moves L3/R3 further aft"; "the L3/R3 doors or one pair of overwing exits can be replaced with plugs"); Runway Girl Network https://runwaygirlnetwork.com/2018/03/flexible-door-distribution-enables-airbus-to-offer-multiple-a321-configs/ .
35. **a330-200** "The short A330 — short run of fuselage from wing to tail" → **OK** (58.82 m vs 63.66 m). "Fin looks tall for the body" → **OK/NUANCE**. The -200 fin was raised 1.04 m to make up for the shorter tail moment arm. From 2004 a fin 0.5 m shorter than that original -200 fin was introduced. Overall height is 17.39 m (-200) vs 16.79 m (-300). ARG warns that the difference is "not clearly visible". Use it as a supporting cue, not the main one. Sources: Wikipedia A330 ("the vertical stabiliser height of the -200 was increased by 104 cm"; 2004 fin "50 cm shorter"); Airbus A330-200 page https://aircraft.airbus.com/en/aircraft/a330-advanced-to-boost-profitability/a330-200 (17.39 m); Airbus A330-300 page https://aircraft.airbus.com/en/aircraft/a330-advanced-to-boost-profitability/a330-300 (16.79 m); ARG-airbus-a330. "Small upturned winglets" → **OK**.
36. **a330-300** "The long A330 — a long run of windows behind the wing" → **OK**. "Small upturned winglets" → **OK**.
37. **a330neo** "Big curved sharklets instead of small winglets" → **OK**. "Huge Trent 7000 engines with a wide fan" → **OK**: the Trent 7000 is the only engine, with a 112 in fan vs 97 in before. Worth adding: the black cockpit mask (see #19). Source: Wikipedia A330neo.
38. **a340-300** "Four slim, small engines" → **OK** (CFM56-5C). "Two-wheel centerline gear leg" → **OK**. "Same length as an A330-300" → **OK** (63.69 m; Airbus's A330-300 page gives 63.66 m). Sources: AC-A340a (63.69 m; twin-wheel CLG); Wikipedia A340.
39. **a340-600** "Extremely long and thin" → **OK** (75.36 m). "Bigger, fatter Trent 500 engines" → **OK**. "Four-wheel centerline bogie" → **OK**. Worth adding: one **overwing emergency exit per side** between doors 2 and 3, which no other A340 has. Sources: AC-A340b (75.36 m; CLG "four wheel bogie"; -600 door ID includes "OVERWING EMERGENCY EXIT DOOR").
40. **a350-900** "4-wheel main bogies" → **OK**. "Standard length" → **OK** (66.8 m). Source: Wikipedia A350 ("four-wheel bogies"); AC-A350 (66.80 m).
41. **a350-1000** "6-wheel main bogies (the -900 has 4)" → **OK**. "Longer fuselage, especially ahead of the wing" → **NUANCE**. The 7 m / 11-frame stretch is split **six frames ahead of the wing and five behind**, so it is close to even. Corrected wording: "About 7 m longer, stretched both ahead of and behind the wing." Sources: Wikipedia A350 (73.79 m; 11 frames); FlightGlobal (via search) https://flightglobal.com/paris-a350-1000-diverges-from-commonality-with-sisters/100903.article ("five-frame stretch aft of the wing and a six-frame stretch forward"; pre-production article).
42. **a380** "Only one version: if it has two full decks, you are done" → **OK**. Only the A380-800 passenger version was built; the A380F and A380plus were never built. Source: Wikipedia A380.

### PAIRS (Airbus-related)

43. `a320f|b737` (Airbus half): "A320 is blunt and round" → **OK**.
44. `a220|a320f` → **OK**, but add the stronger tells: four cockpit windows (vs six), squared-off tail cone, and 45° canted winglets. Source: ARG-airbus-a320-family ("Airbus A220: Four cockpit windows, a flat tail cone, and canted winglets").
45. `a220|ejet` "A220's engines are far bigger relative to the body, and its fin and nose are more angular. E-Jets have a tall fin and a smooth wrap-around windshield" → **NUANCE**. Both have four-pane windshields. Better A220 tells: squared tail cone and 45° canted winglets. E-Jets have a narrower body, a pointier tail cone and a triangular dorsal fin. Source: ARG-bombardier-cseries; ARG-sukhoi-superjet (E-Jet: "triangular dorsal fin… four cockpit windows").
46. `a320f|ejet` and `a320f|b757` (Airbus halves) → **OK** (A320 has 2 wheels per main leg). Source: ALS ("A321 has two 2-wheel main gear assemblies, while the 757 has two 4-wheel").
47. `a330|b777` → **OK** (6- vs 4-wheel bogies; no winglets on the 777). Can add: the 777 tail cone is flat and blade-like. Source: ARG-airbus-a350 ("777 also has a flat, square tailcone").
48. `a330|b767` "A330 has the blunt Airbus nose and small winglets; the 767 has a pointed Boeing nose and is shorter and stubbier" → **NUANCE**. Many 767s also have winglets (retrofit blended winglets), so winglet *presence* is weak. Better tells: the A330's notched rear cockpit window and level window bottom vs the 767's V-shaped side windows; and gear tilt (767 bogies tilt nose-down/forward when unloaded, A330 bogies tilt rearward). Sources: ARG-airbus-a330 ("forward-tilted main gear bogeys. The A330's bogeys tilt backward when unloaded"); ALS.
49. `a330|a350` "The A350 wears the black window mask and curls its wingtips smoothly upward. The A330 has plain windows and small separate winglets" → **WRONG for the A330neo**, which has both the mask and curled sharklets. Corrected wording: "The A330ceo has plain windows and small canted winglets. The A330neo copies the A350's mask and curved tips, so look at the cockpit glass: the A330 keeps its old flat panes with the notched last window, while the A350 has six large curved panes with rounded corners. The A350 also has almost no dorsal fillet, and its last row of cabin windows runs straight rather than stepping up." Source: ARG-airbus-a350 and ARG-airbus-a330.
50. `a350|b787` "A350: black window mask, curled wingtips, plain exhausts. 787: four plain cockpit windows, raked tips with no winglet, sawtooth exhausts" → **OK**. Sources: Jalopnik A350 vs 787; ARG-airbus-a350.
51. `a350|b777` → **OK**. The A350-1000 and 777 share 6-wheel bogies; tell them apart by the A350's curled tips and mask vs the 777's flat blade tail cone. Source: ARG-airbus-a350.
52. `a340|b747`, `a340|a380`, `a380|b747`, `a330|a340` → **OK**.
53. `a319|a320` "Count overwing exits: one per side on the A319, two on the A320" → **NUANCE**: see #29. Add "if two exits but short and stubby, it can be a high-density A319".
54. `a320|a321` → **OK**.
55. `a319|a321` → **OK**.
56. `a320|a320neo` → **OK**.
57. `a321|a321neo` "some neo cabins swap the door behind the wing for overwing exits" → **WRONG** (see #34). Corrected: "most neos (ACF) swap the door *ahead of* the wing for two overwing exits per side."
58. `a320neo|a321neo` → **OK**.
59. `a319|a320neo` → **OK** (with the #29 caveat).
60. `a350-1000|a350-900` → **OK**.
61. `a330-200|a330-300` → **OK**. Optionally add "the -200's fin is a little taller (overall height 17.39 vs 16.79 m)".
62. `a330-300|a330neo` and `a330-200|a330neo` → **OK**. Add the black cockpit mask on the neo.
63. `a340-300|a340-600` → **OK**. Add the -600's overwing exit.
64. `a220-100|a220-300` "One overwing exit and stubby (-100), versus two exits and longer (-300)" → **WRONG** (see #27). Corrected: "Both have one overwing exit per side; the -300 is 3.8 m longer — count windows between the front door and the overwing exit, or judge proportions."

### LESSONS (Airbus statements only)

65. `maker` pair caption "Airbus A320neo: blunt round nose; the window row sits level" → **OK**.
66. `maker` tells "Airbus noses are blunter and rounder, with a level window row… tell those two apart by the A350's black window mask" → **OK** for A350 vs 787 (also 6 vs 4 cockpit windows). Exception: the A220 has a pointed nose with four zig-zag-bottomed windows, so it does not follow the "Airbus = blunt, level" rule. Add a caveat.
67. `maker` "Airbus nacelles are round and hang clear below the wing" → **OK**.
68. `maker` "an A320 stands noticeably taller" → **OK**.
69. `maker` "the A320 fin rises straight off the fuselage" → **NUANCE** (small curved fillet; see #11).
70. `maker` "Wingtips — Airbus: small arrowhead fences, sharklets, curled A350 tips" → **NUANCE**. This omits the **canted (~45°) winglets** on the A330ceo/A340 and on the A220, which are common sights. Corrected: "Airbus: small arrowhead fences (A320ceo, A380), sharklets (A320 family, A330neo), canted 45° winglets (A330ceo, A340, A220), curled A350 tips." Sources: Wikipedia A330; ARG-airbus-a340; ARG-bombardier-cseries; Wikipedia A380.
71. `maker` pair caption "A350: the black 'raccoon mask' around the windows is an Airbus signature" → **OK** (it is Airbus; note the A330neo shares it).
72. `b737a320` "On an A320 the belly is closed up" → **OK**. The A320 main gear has doors that close over the bay (AC figures "Main Landing Gear Doors"). Source: AC-A320 list of figures.
73. `b737a320` "neo engines are huge. Check the nose and fin fillet, which never changed" → **OK**.
74. `narrows` A220 "Big windows, a pointed nose, very clean lines" → **OK**. Add four cockpit windows and the flat tail cone.
75. `widetwins` "6-wheel bogies: 777 (or A350-1000). 4-wheel: 767, 787, A330, A350-900" → **OK**.
76. `widetwins` "Black mask: A350 … Blunt classic Airbus: A330" → **NUANCE**: the A330neo also has the mask (#19). Corrected: "Black mask with big curved panes: A350. Black mask on the old flat-paned A330 windshield: A330neo. Blunt, plain: A330ceo."
77. `widetwins` "Small canted winglets: A330ceo. Curled: A350, and the A330neo's sharklet" → **OK**.
78. `quads` "A340 — a single, long, slim deck; four small engines; a centerline gear leg" → **NUANCE**: the engines are only small on the -200/-300 (#16).
79. `t-a320` intro "Same nose, same wing, different length" → **OK**. Caption "A319: one overwing exit" → **OK** for the pictured Air France A319. Caption "A321: four doors, no overwing exits" → **OK** for the pictured Aeroflot A321-211 (ceo).
80. `t-airwide` → nothing factual to check.

### DOORMAPS (A319/A320/A321)

Current values in `data.js` vs Airbus AC (distance from nose ÷ overall length):

| Type | data.js doors | AC doors (m → fraction) | data.js overwing | AC overwing (m → fraction) | Verdict |
|---|---|---|---|---|---|
| A319 (len 33.84 m) | 0.12, 0.87 | 5.04 → **0.149**; 25.81 → **0.763** | 0.5 | 12.83 → **0.379** (optional 2nd: 13.68 → 0.404) | **WRONG** |
| A320 (len 37.57 m) | 0.11, 0.88 | 5.04 → **0.134**; 29.53 → **0.786** | 0.48, 0.52 | 14.43 → **0.384**; 15.28 → **0.407** | **WRONG** |
| A321 (len 44.51 m) | 0.09, 0.36, 0.63, 0.90 | 5.04 → **0.113**; 13.82 → **0.310**; 24.76 → **0.556**; 36.47 → **0.819** | [] | none | **WRONG** (positions); exit count OK |
| A321neo ACF (add?) | — | 5.04 → 0.113; 26.82 → 0.603; 36.47 → 0.819 | — | 18.70 → 0.420; 19.54 → 0.439 | new |

- Lengths in data.js (33.8 / 37.6 / 44.5) are **OK**.
- The main errors: the overwing exits sit at about **38–41%** of overall length, not mid-fuselage. The rear door sits at about **76–82%**, because the long tail cone/APU section extends behind it.
- Sources: AC-A319, AC-A320, AC-A321, AC-A321-22 (§2-7-0 "Door Location (Sheet 2 of 2)"). A320 overwing exit: "(FRAME 47) (FROM NOSE) 14.43 m". The A321 2022 revision gives 5.02 / 13.84 / 24.79 / 36.58 m, which agrees within 0.1 m.

### SPOTS (labels checked against the actual image files)

81. `a320-15` (Air Berlin D-ALTL, A320 with wingtip fences): "Blunt, round nose" OK; "Level window row" OK; "Two overwing exits" OK (marker lands on the exits); "Round nacelle hangs below wing" OK; "Short rounded tail cone" OK. All markers land on the right features.
82. `a321-02` (Aeroflot VQ-BOH, A321-211 ceo): Door 1–4 markers all land on the doors. "Door 2 — ahead of wing" OK. "Door 3 — behind wing" → **NUANCE**: in this photo door 3 sits above the wing's trailing-edge root, so "over the back of the wing" or "just aft of the wing root" is more accurate.
83. `a319-06` (Air France F-GRHK A319-111): "One overwing exit" OK; "Door 1" OK. "Rear door — close behind the wing" → **NUANCE/WRONG**: the rear door is far aft (76% of length), well behind the trailing edge, so "close behind the wing" misdescribes it. Use "Rear door". (The A319's tell is the short distance from wing to tail overall, not a door hugging the wing.)
84. `a350-1000-05` (Qatar A7-ANI A350-1041): "Black raccoon mask" OK; "6-wheel bogie" OK (6 wheels visible); "Curled wingtip" OK. "Plain exhaust, no chevrons" OK factually, but the marker (x 49%) sits on the nacelle body slightly ahead of the nozzle. Suggest x ≈ 51.

---

## PART 2 — Verified visual-ID data per type

Abbreviations: OW = overwing exit. Door positions are metres from the nose (AC §2-7-0). "Per side" counts are for one side; Airbus layouts are symmetric.

### Airbus A220-100 (BD-500-1A10)
- **Size:** length 34.9 m, span 35.1 m (TCDS-A220).
- **Exits:** C – III – C: one Type C door at the front and one at the rear, plus **one Type III OW exit per side**. MPSC 127 (TCDS-A220 §1.19). Door positions in metres: **UNVERIFIED** (no A220 AC obtained).
- **Engines:** PW1500G geared turbofan only (PW1519G/1521G/1524G). Large-diameter nacelles with separate fan exhaust (TCDS-A220 §5; ARG-sukhoi-superjet lookalike section, "separate fan exhausts").
- **Wingtip:** small winglet canted about 45° (ARG-bombardier-cseries).
- **Gear:** 2 wheels per main leg (ARG-airbus-a320-family / Airliner Spotter A220 guide via search: "two dual-wheel main landing gear"; https://airlinerspotter.com/airbus-a220-spotting-guide.htm).
- **Nose/cockpit:** pointed, streamlined nose; **4 cockpit windows** with zig-zag lower edges (ARG-bombardier-cseries). **Squared-off tail cone** (ARG).
- **Cabin windows:** 11 × 16 in, the largest of any single-aisle per Airbus (Airbus A220 cabin page).
- **Status (2026):** about 565 A220s in service with 25 operators (both variants) (Wikipedia A220). The A220-500/"A221" stretch was not launched as of the 2026 Annual Press Conference (Wikipedia A220).

### Airbus A220-300 (BD-500-1A11)
- **Size:** length 38.7 m, span 35.1 m (TCDS-A220). The centre fuselage is 3.4 m longer than the -100's (Wikipedia A220).
- **Exits:** **C – III – C, the same as the -100** (one OW exit per side). MPSC 145, or 149 with Option C25631002's over-performing Type III exit and dual-lane slide (TCDS-A220 §2.19).
- **Engines/wingtip/gear/nose:** as the -100. The -300 has slightly reinforced main gear with one more brake pair (Wikipedia A220).
- **Gotcha:** exit count does NOT separate the -100 from the -300. Use length and the number of windows ahead of the OW exit (ARG-bombardier-cseries: "differ only in fuselage length… count the cabin windows").

### Airbus A319ceo
- **Size:** length 33.84 m; span 34.10 m (wingtip fences) or 35.80 m (sharklets) (AC-A319 §2-2-0).
- **Doors/exits:** 2 Type-C-size passenger doors per side (5.04 m, 25.81 m) and **1 OW exit per side at 12.83 m**, plus an **optional 2nd OW at 13.68 m** (AC-A319 §2-7-0). easyJet A319s have two (ARG-airbus-a320-family).
- **Engines:** CFM56-5A/5B (short fan nozzle, exposed core) or IAE V2500 (long single-exhaust nacelle) (ARG-airbus-a320-family: "V2500 engines have single exhaust nacelles"; AC-A320 ground clearances distinguish "N1 (CFM)" and "N1 (IAE)").
- **Wingtip:** small wingtip fence that projects both above and below the tip, or retrofit/forward-fit sharklet (AC-A319; ARG).
- **Gear:** 2 wheels per main leg.
- **Nose:** six cockpit windows, level bottom edge, top-rear corner of the last window clipped (ALS; ARG).
- **Gotcha:** the A319 is shortened more behind the wing (2.12 m) than ahead of it (1.60 m) relative to the A320 (derived from AC-A319/AC-A320 door stations).

### Airbus A319neo
- **Size:** length 33.84 m, span 35.80 m; the AC covers "A319-100 A319neo" together (AC-A319).
- **Doors/exits:** as the A319ceo (same AC door sheet).
- **Engines:** LEAP-1A or PW1100G-JM (78 in / 81 in fans) (Wikipedia A321neo family page).
- **Wingtip:** sharklets standard.
- **Status:** a rare type. Individual deliveries continue (e.g. one A319neo to Air China in Oct 2026, per CAPA's Airbus Oct-2026 delivery report https://centreforaviation.com/news/airbus-reports-202-commercial-aircraft-orders-and-74-deliveries-for-oct-2026-1378941). Full operator list and count: **UNVERIFIED**.

### Airbus A320ceo
- **Size:** length 37.57 m; span 34.10 m (fences) or 35.80 m (sharklets) (AC-A320 §2-2-0).
- **Doors/exits:** 2 passenger doors per side (5.04 m, 29.53 m); **2 OW exits per side** (14.43 m at frame 47, and 15.28 m) (AC-A320 §2-7-0).
- **Engines:** CFM56-5 or IAE V2500 (as A319).
- **Wingtip:** fences, or sharklets from about 2012 (ARG-airbus-a320-family: "some ceo aircraft have them too").
- **Gear:** 2 wheels per main leg. A rare optional 4-wheel main bogie existed (AC-A320 figure "Main Landing Gear Doors (Bogie)").
- **Nose:** as A319.

### Airbus A320neo
- **Size/doors:** identical to the A320ceo (the AC covers "A320-200 A320neo" on the same door sheet) (AC-A320).
- **Engines:** LEAP-1A (78 in fan) or PW1100G-JM (81 in fan) (Wikipedia A321neo). Nacelles are larger and further forward. ARG notes "visible thrust reverser guide rails" on neo nacelles (ARG-airbus-a320-family). A reliable external tell between LEAP-1A and PW1100G: **UNVERIFIED** (use the model suffix -251N vs -271N or registration data).
- **Wingtip:** sharklets always.

### Airbus A321ceo
- **Size:** length 44.51 m; span 34.10 m (fences) or 35.80 m (sharklets) (AC-A321).
- **Doors/exits:** **4 doors per side, no OW exits**: door 1 at 5.04 m, door 2 at 13.82 m (ahead of the wing), door 3 at 24.76 m (over/just aft of the wing root), door 4 at 36.47 m (AC-A321 §2-7-0). The A321-100 and -200 cannot be told apart externally (ARG-airbus-a320-family).
- **Engines:** CFM56-5B or V2500.
- **Gear:** 2 wheels per main leg.

### Airbus A321neo (classic layout)
- Same doors as the A321ceo (AC-A321: "A321-100 A321-200 A321neo").
- **Engines:** LEAP-1A / PW1100G. **Wingtip:** sharklets; span 35.80 m (Wikipedia A321neo).

### Airbus A321neo ACF ("Airbus Cabin Flex"; standard from 2020; also the LR and XLR)
- **Doors/exits per side:** door 1 at 5.04 m; **two OW exits at 18.70 m and 19.54 m** (upward-opening Type III+); **door 3 moved aft to 26.82 m**; door 4 at 36.47 m. **No door ahead of the wing** (AC-A321-22 "Door Location for A321NEO-ACF and A321NEO-XLR").
- **Options:** door 3 or one OW pair can be plugged for low-density cabins (Wikipedia A321neo). The ACF designation ends in "X", e.g. A321-25*NX (ARG-airbus-a320-family).
- **First ACF delivery:** Turkish Airlines, July 2018 (Wikipedia A321neo).

### Airbus A321LR
- Externally identical to the A321neo ACF; its extra fuel (up to 3 ACTs) is internal. "Looks the same as the ACF externally" (ARG-airbus-a320-family; Wikipedia A321neo). First delivery: Arkia, 13 Nov 2018.

### Airbus A321XLR (A321-253NY / -271NY)
- **Structure:** a permanent Rear Centre Tank (12,900 L) and strengthened gear for 101 t MTOW. Visible changes are the inboard flap, switched from **double-slotted to single-slotted**, and a modified belly fairing (Wikipedia A321neo). The AC also shows an XLR-only "unpressurized-compartment ventilation air-intake" on the lower fuselage around frames 45–50 (AC-A321-22 fig. 5-4-6-991-006).
- **Visual tell (two enthusiast sources, not Airbus):** the wing-to-body (belly) fairing extends further aft and ends **beneath door 3**; on other A321neos it ends before that door (ARG-airbus-a320-family; Flightradar24 narrowbody guide as quoted in search results). The single-slot flap is only visible with flaps extended. **In practice the XLR is hard to separate from an A321neo/LR in photos; registration or operator data is the reliable check.**
- **Status:** EASA TC 19 Jul 2024; first delivery to Iberia 30 Oct 2024; first revenue flight 6 Nov 2024. Operators named include Iberia, Aer Lingus, Qantas (from Sep 2025) and Saudia (May 2026). Full late-2026 operator list: **UNVERIFIED** (Wikipedia A321neo).

### Airbus A330-200
- **Size:** length 58.82 m, height 17.39 m, span 60.3 m (Airbus A330-200 page).
- **Doors per side:** door 1 at 5.85 m, door 2 at 14.56 m, door 3 at 32.77 m (an **emergency-exit door, visibly smaller**), door 4 at 45.63 m. No OW exits (AC-A330 §2-7-0, §2-7-3).
- **Engines:** GE CF6-80E1, PW4000 or RR Trent 700 (Wikipedia A330). Per ARG, the options differ mainly in nacelle exhaust design.
- **Wingtip:** 2.74 m canted winglet (Wikipedia A330).
- **Gear:** two 4-wheel main bogies, no centre gear (Wikipedia A330).
- **Fin:** taller than the -300's (+1.04 m originally; post-2004 fin 0.5 m lower than that) (Wikipedia A330).
- **Freighter:** the A330-200F has a nose-gear blister fairing under the forward fuselage and no cabin windows (Wikipedia A330; ARG-airbus-a330).

### Airbus A330-300
- **Size:** length 63.66 m (Airbus) / 63.67 m (AC); height 16.79 m; span 60.3 m (Airbus A330-300 page; AC-A330).
- **Doors per side:** 5.85 m / 17.74 m / 35.96 m (smaller emergency-exit door 3) / 50.96 m; no OW exits (AC-A330 §2-7-0).
- Engines, wingtip and gear as the -200.

### Airbus A330-800neo
- **Size:** span 64.00 m, height 17.39 m. Length: Airbus's brochure gives 58.82 m, the same as the -200, but its product page gives 58.36 m. **Conflict in Airbus's own data**; 58.82 m is consistent with "retaining the A330-200 fuselage" (Airbus A330-800 page https://aircraft.airbus.com/en/aircraft/a330/a330-800 ; Wikipedia A330neo).
- **Doors:** same fuselage as the -200 (Wikipedia A330neo); door stations presumed identical but **UNVERIFIED** (no A330neo AC obtained).
- **Engines:** Trent 7000 only (112 in fan). **Wingtip:** curved sharklets. **Cockpit:** black mask. Nacelles have a short core cone (ARG-airbus-a330).
- **Status:** a rare type. About 7–8 delivered: Kuwait Airways 4, Uganda Airlines 2, Air Greenland 1 (Wikipedia A330neo operator table, which totals 8).

### Airbus A330-900neo
- **Size:** length 63.66–63.69 m, span 64 m (Wikipedia A330neo).
- Doors as the -300 (presumed; **UNVERIFIED**). Trent 7000, sharklets and mask as the -800.

### Airbus A340-200
- **Size:** length 59.42 m, span 60.3 m, height 17.03 m (AC-A340a; Wikipedia A340).
- **Doors per side:** 5.85 / 17.74 / 33.83 (emergency-exit door 3) / 46.69 m; no OW exits (AC-A340a §2-7-0).
- **Engines:** 4 × CFM56-5C, with single exhaust (ARG-airbus-a340).
- **Gear:** 2 × 4-wheel main bogies plus a **2-wheel centreline leg** (AC-A340a).
- **Tell vs -300:** door 2 lines up with the wing-root leading edge (ARG-airbus-a340). This is consistent with the AC: door 2 is at the same station on both, but the -300 adds 2.13 m between door 2 and the wing.
- **Status:** only 28 built. No scheduled airline use identified; remaining examples are government/VIP (e.g. Royal Brunei/Brunei government, Qatar Amiri Flight) (Wikipedia A340). Exact remaining count: **UNVERIFIED**.

### Airbus A340-300
- **Size:** length 63.69 m, span 60.3 m, height 16.99 m (AC-A340a; Wikipedia A340).
- **Doors:** 5.85 / 17.74 / 35.96 / 50.96 m, the same stations as the A330-300 (AC-A340a).
- **Engines:** CFM56-5C. **Gear:** 2-wheel centre leg (AC-A340a; Wikipedia A340 caption).
- **Status:** Lufthansa still operates the -300 until 2027 (Breaking Travel News via search https://www.breakingtravelnews.com/news/article/lufthansa-bids-farewell-to-its-last-airbus-a340-600-and-continues-its-fleet/). Other large operators: Mahan Air, Conviasa, Edelweiss, Swiss (Wikipedia A340 operator list). Late-2026 per-airline counts: **UNVERIFIED**.

### Airbus A340-500
- **Size:** length 67.93 m, span 63.45 m, height 17.53 m (AC-A340b; Wikipedia A340).
- **Doors per side:** 5.85 / 18.61 / 37.67 / 54.14 m; **no OW exit** (AC-A340b).
- **Engines:** 4 × Trent 553, with separate fan exhaust and a conical plug (Wikipedia A340; ARG-airbus-a340).
- **Gear:** **4-wheel centreline bogie** (AC-A340b).
- **Status:** "As of May 2025, there are no longer any commercial A340-500 in service"; remaining aircraft are private/government (Wikipedia A340).

### Airbus A340-600
- **Size:** length 75.36 m, span 63.45 m, height 17.93 m (AC-A340b; Wikipedia A340).
- **Doors per side:** door 1 at 5.85 m, door 2 at 23.91 m, **OW emergency exit at 34.09 m**, door 3 (emergency exit) at 47.46 m, door 4 at 61.58 m (AC-A340b).
- **Engines:** 4 × Trent 556. **Gear:** 4-wheel centreline bogie (AC-A340b).
- **Status:** **Lufthansa retired the type on 18/19 Oct 2026** (last flight Washington Dulles to Frankfurt) (AirlineGeeks https://airlinegeeks.com/2026/10/19/lufthansa-retires-a340-600/ ; Air Journal https://www.air-journal.fr/en/2026-10-19-lufthansa-the-a340-600-bids-farewell-after-nearly-23-years-of-service-5281209.html). Remaining operators reportedly include Mahan Air and Conviasa (One Mile at a Time https://onemileatatime.com/news/lufthansa-retires-airbus-a340-600/). Fleet counts: **UNVERIFIED**.

### Airbus A350-900
- **Size:** length 66.8 m, span 64.75 m (AC-A350 prelim; Wikipedia A350).
- **Doors per side:** 4 passenger doors at 6.85 / 18.85 / 37.93 / 52.55 m; no OW exits (AC-A350 §2-7-0, preliminary data, so stations may differ slightly on production aircraft).
- **Engines:** Trent XWB-84, with no chevrons.
- **Wingtip:** curled blended tip (last 4.4 m curves up).
- **Gear:** 4-wheel main bogies (Wikipedia A350).
- **Nose:** six large curved panes with rounded corners and the black mask; almost no dorsal fillet; last row of cabin windows straight (ARG-airbus-a350).
- **Variant gotcha:** the -900ULR looks identical (ARG-airbus-a350).

### Airbus A350-1000
- **Size:** length 73.79 m (+7 m, 11 frames: 6 ahead and 5 behind the wing); span 64.75 m. The wing has a 30 cm inboard trailing-edge extension (Wikipedia A350; FlightGlobal).
- **Doors:** 4 per side (Type A+ since 2019, raising the exit limit to 480). Door stations: **UNVERIFIED** (no -1000 AC obtained).
- **Engines:** Trent XWB-97.
- **Gear:** **6-wheel main bogies** (Wikipedia A350).
- **Status (A350 family):** about 748 in service with 38 operators (Wikipedia lead; the article is internally inconsistent).
- **A350F:** first flight 29 Sep 2026, entry into service 2027 (not in service yet). It is 70.8 m long, shorter than the -1000, with a main-deck cargo door behind the wing (Wikipedia A350; Airbus 2026-09 livery story https://www.airbus.com/en/newsroom/stories/2026-09-unpacking-the-a350fs-new-livery).

### Airbus A380-800
- **Size:** length 72.72–72.73 m, span 79.75 m, height 24.09 m (AC-A380; Wikipedia A380).
- **Doors per side:** 5 main-deck (M1–M5, with M3 an emergency-exit door) and 3 upper-deck (U1–U3) (AC-A380 Door Identification). Stations from the AC figure, with label matching **inferred**: main deck at 6.32 / 20.94 / 32.68 / 44.74 / 53.63 m; upper deck at 16.5 / 40.3 / 49.19 m; cargo doors at 11.73 / 48.07 / 51.09 m.
- **Engines:** Trent 900 or Engine Alliance GP7200. A visual difference between them: **UNVERIFIED**.
- **Wingtip:** fences extending above and below the tip.
- **Gear:** 22 wheels in total, with 6-wheel body gears (Wikipedia A380). The 4-wheel wing gears are inferred from the total.
- **Status:** 189 in service with 12 operators as of May 2025 (Emirates 116) (Wikipedia A380). Late-2026 figure: **UNVERIFIED**.

### COMAC C919
- **Size:** length 38.9 m, span 35.8 m, tail height 11.95 m, wheelbase 13.47 m (ICAO-C919 Table 1). Wikipedia gives 33.6 m span without winglets and 35.4 m with them, which conflicts with ICAO's 35.8 m; use ICAO.
- **Cockpit:** **4-piece double-curved windshield** (ICAO-C919 §1.2). The side windows have **V-shaped lower edges** (ARG-comac-c919).
- **Wingtip:** "integrated design winglets" (ICAO-C919). They are broad and turn up only slightly (ARG-comac-c919).
- **Engines:** CFM LEAP-1C with a Nexcelle nacelle and integrated electrically operated thrust reverser (Wikipedia C919 https://en.wikipedia.org/wiki/Comac_C919).
- **Exits:** C919 STD/ER have **two small OW exits** (per side); the shortened C919-600 has one per side (ARG-comac-c919, single enthusiast source). Passenger door count and positions: **UNVERIFIED**.
- **Gear:** 2 wheels per main leg (ARG-comac-c919).
- **Status (Dec 2026):** 47 delivered: China Eastern 20, Air China 13, China Southern 13, COMAC Express 1. The C919-600 short version first flew 29 Jul 2026; the C919-800 stretch is in development (Wikipedia C919).

### COMAC C909 (formerly ARJ21-700)
- **Rename:** formally rebranded C909 at the Zhuhai Airshow, Nov 2024 (Wikipedia C909 https://en.wikipedia.org/wiki/Comac_C909).
- **Size:** length 33.46 m, span 27.28 m, height 8.44 m; cabin width 3.14 m (Wikipedia C909).
- **Layout:** 2 × GE CF34-10A **rear-fuselage-mounted** engines, T-tail, 25° wing with **winglets** (Wikipedia C909).
- **Heritage:** fuselage cross-section the same as the MD-80/MD-90 (Wikipedia C909).
- **Doors/exits:** **UNVERIFIED**. Seat maps show an exit row mid-cabin (seatmaps.com C909 pages), suggesting OW exits, but I found no authoritative source.
- **Status:** about 210 in commercial service (Mar 2026). Operators include Chengdu Airlines (launch), Air China, China Eastern, China Southern; TransNusa (Indonesia), Lao Airlines (from Mar 2025), and VietJet (wet-lease from Apr 2025). There is also a converted freighter (C909 CCF) (Wikipedia C909).

### Sukhoi (Yakovlev) Superjet 100 (RRJ-95) / SJ-100
- **Size:** length 29.94 m, span 27.80 m, height 10.28 m (TCDS-SSJ §4). The SJ-100 with standard "sabrelet" wingtips is listed at 29.7 m span (Wikipedia SSJ100 https://en.wikipedia.org/wiki/Sukhoi_Superjet_100).
- **Engines:** 2 × PowerJet SaM146 (TCDS-SSJ §5) with a single mixed exhaust and rear-hinged side thrust-reverser doors. The SJ-100 uses the Russian PD-8, whose nacelle rear slides back (ARG-sukhoi-superjet).
- **Exits:** **no overwing exits**, with **4 main doors (2 per side)** (seatmaps.com Severstal SSJ page via search; The Conversation/phys.org https://phys.org/news/2019-05-passenger-planes-cabin-crew-exits.pdf). The TCDS lists the special condition "D-01 Type C Passenger Exits" and an evacuation-approved maximum of 103 passengers (TCDS-SSJ §20). Two Type C pairs are rated for 110 passengers, consistent with no OW exits.
- **Cockpit:** **six windows** (unlike the E-Jet and A220, which have four) (ARG-sukhoi-superjet).
- **Wingtip:** slightly bent-up raked tips. Sabrelets were flight-tested from Dec 2017, offered as retrofit, and are standard on the SJ-100 (Wikipedia SSJ100; ARG).
- **Fin:** no dorsal fin (ARG).
- **Status (Dec 2026):** the existing fleet flies with Aeroflot, Rossiya, Yamal, Red Wings, Azimuth, Gazpromavia, etc. (about 160 in service in Apr 2023; current count **UNVERIFIED**). The import-substituted SJ-100 is **not yet type-certificated**: its avionics were certified 4 Dec 2026 and the PD-8 engine in Jun 2026, and Rostec says deliveries begin in H2 2027 (Air Journal https://www.air-journal.fr/en/2026-12-07-superjet-sj-100-russia-certifies-its-100-per-cent-domestically-produced-avionics-without-thales-5280302.html ; airdatanews https://www.airdatanews.com/russia-certifies-domestically-developed-avionics-for-sj-100-as-aircraft-approval-remains-pending/).

---

## PART 3 — Confusion pairs: decisive tells

**Within Airbus**
- **A319 vs A320:** count OW exits (1 vs 2), but high-density A319s (easyJet) have 2. Then judge the very short cabin behind the wing (A319 rear door 12.98 m behind its (first) OW exit vs 15.10 m on the A320). (AC-A319; AC-A320; ARG-airbus-a320-family)
- **A320 vs A321ceo:** two doors and two OW exits vs four doors and no OW exits. (AC-A320; AC-A321)
- **A321ceo/classic neo vs A321neo ACF:** the classic has a full door *ahead* of the wing; the ACF has none there and instead two OW exits over the wing, with the behind-wing door shifted aft. (AC-A321; AC-A321-22)
- **A320neo vs A321neo ACF:** both have two OW exits per side. The A321 is 7 m longer and has an extra full door behind the wing. (AC-A320; AC-A321-22)
- **ceo vs neo (A319/A320/A321):** engine size and position (78–81 in fans hung further forward). Wingtips are not decisive, because ceos can have sharklets. (ARG-airbus-a320-family; Wikipedia A321neo)
- **A321neo vs A321XLR:** belly fairing extends back to below door 3 on the XLR (enthusiast sources). Single-slot inboard flap visible only when extended. Otherwise use the registration. (ARG-airbus-a320-family; Wikipedia A321neo)
- **A220-100 vs A220-300:** both have one OW exit per side. Use length (34.9 vs 38.7 m) and the window count ahead of the OW exit. (TCDS-A220; ARG-bombardier-cseries)
- **A220 vs A320 family:** four cockpit windows (vs six), squared-off tail cone, 45° canted winglets. (ARG-airbus-a320-family)
- **A330-200 vs A330-300:** length (58.8 vs 63.7 m). Door 2 is at 14.56 m from the nose on the -200 vs 17.74 m on the -300. The fin is slightly taller on the -200 but hard to see. (AC-A330; ARG-airbus-a330)
- **A330ceo vs A330neo:** canted winglets vs curved sharklets; bigger nacelles with a short core cone; the neo usually wears the black mask. (ARG-airbus-a330; Wikipedia A330neo)
- **A330neo vs A350:** both may have mask and curved tips. The A350's six panes are large, curved and round-cornered. The A330 keeps flat panes with a notched last window, a bigger dorsal fillet, and a last row of cabin windows that steps up. (ARG-airbus-a350; ARG-airbus-a330)
- **A330 vs A340:** two vs four engines; the A340 has a centreline gear leg. (ARG-airbus-a340; Wikipedia A330)
- **A340-200 vs -300:** length (59.4 vs 63.7 m); door 2 is in line with the wing-root leading edge on the -200 and clearly ahead of it on the -300. (ARG-airbus-a340; AC-A340a)
- **A340-300 vs -600:** -600 is 75.4 m long, has larger Trent engines with a conical plug, a 4-wheel centre bogie (vs 2-wheel) and an OW exit. (AC-A340a/b; ARG-airbus-a340)
- **A340-500 vs -600:** both have Trents and 4-wheel centre bogies. The -600 is 7.4 m longer and has an OW exit per side; the -500 has none. (AC-A340b)
- **A350-900 vs -1000:** 4- vs 6-wheel main bogies. (Wikipedia A350; ARG-airbus-a350)
- **A380 vs anything:** two full-length decks. (ALS)

**Cross-manufacturer**
- **C919 vs A320neo:** four cockpit windows with V-bottomed side windows (C919) vs six with a level bottom and clipped last window (A320). C919 winglets are broad and only slightly upturned, vs the A320neo's tall sharklets. (ICAO-C919; ARG-comac-c919; ARG-airbus-a320-family)
- **C919 vs 737 MAX:** the 737 has a long pointed nose, long nose-gear doors and a large triangular dorsal fillet, and sits lower. The C919 has the four-pane windshield and a regular fin. (ARG-comac-c919)
- **C919 vs A220:** both have four cockpit windows. The A220 is smaller, with a flat, squared-off tail cone and 45° canted winglets. (ARG-comac-c919; ARG-bombardier-cseries)
- **C909/ARJ21 vs CRJ900:** both have rear engines, a T-tail and winglets. The C909 body is much fatter: its *cabin* (3.14 m) is wider than the CRJ900's entire fuselage (2.7 m), and it seats 5-abreast vs 4. (Wikipedia C909; Wikipedia CRJ700 series https://en.wikipedia.org/wiki/Bombardier_CRJ700_series)
- **C909/ARJ21 vs MD-80:** same fuselage cross-section, but the C909 has winglets (no MD-80 has them) and is far shorter (33.5 m vs about 45 m). (Wikipedia C909; Wikipedia MD-80 https://en.wikipedia.org/wiki/McDonnell_Douglas_MD-80)
- **Superjet 100 vs A220:** the A220 has four cockpit windows, a squared tail cone, canted winglets and separate fan exhausts. The SSJ has six windows, a single mixed exhaust and slim engines. The SSJ also has no overwing exits. (ARG-sukhoi-superjet; ARG-bombardier-cseries)
- **Superjet 100 vs E-Jet (E170/175):** six vs four cockpit windows. The E-Jet has a narrower fuselage, a triangular dorsal fin and separate fan exhausts; the SSJ has no dorsal fin. (ARG-sukhoi-superjet)
- **A330 vs 777:** 4- vs 6-wheel main bogies. The 777 has no winglets, a flat blade tail cone and much larger engines. (Wikipedia A330; ARG-airbus-a350)
- **A330 vs 767:** cockpit windows (A330: level bottom, notched last window; 767: V-shaped side windows). Unloaded bogies tilt rearward on the A330 and forward on the 767. The 767-300 is also much shorter. Winglets are not decisive, because many 767s have them. (ALS; ARG-airbus-a330)
- **A330 vs 787:** the 787 has a four-pane windshield, raked wingtips with no winglet and sawtooth nacelle chevrons. The A330 has six flat panes and canted winglets (ceo) or sharklets (neo). (Jalopnik A350-vs-787; ARG-airbus-a350)
- **A350 vs 787:** six cockpit panes with a black mask (A350) vs four panes (787). Curled winglet vs a smoothly upswept wing with no separate winglet. Plain nacelle edge vs sawtooth chevrons. (Jalopnik https://jalopnik.com/1962034/airbus-a350-vs-boeing-787-differences ; ARG-airbus-a350)
- **A350-1000 vs 777-300ER:** both have 6-wheel bogies. The A350 has the mask and curled tips; the 777 has plain windows, a flat blade tail cone and no winglets. (ARG-airbus-a350)
- **A340 vs 747:** the 747 has the hump. **A380 vs 747:** the A380's upper deck runs the full length. (ALS)

---

## Summary of verdicts that need changes in data.js

- WRONG: A220-300 "two overwing exits" (#27, #64); A319 "wing sits well back" (#28); A321neo "overwing exits replacing the door behind the wing" (#34, #57); `a330|a350` "A330 has plain windows" (#49, wrong for A330neo); DOORMAPS fractions for A319/A320/A321 (table above); SPOT a319-06 "Rear door — close behind the wing" (#83).
- NUANCE: 2-wheels-per-leg rule (#1); A220 nose wording (#5) and winglet angle (#6); A320 rear-window wording (#8); A320 fin fillet (#11); A340 "small engines" (#16, #78); A350 mask also on A330neo (#19, #76); A319 optional second OW exit (#29, #53); A321ceo "usually" → "never" (#32); A320neo "nearly graze" (#33); A330-200 fin (#35); A350-1000 stretch distribution (#41); `a220|ejet` (#45); `a330|b767` (#48); `maker` fin and wingtip lists (#69, #70); SPOT a321-02 door 3 (#82); SPOT a350-1000-05 marker x (#84).
- UNVERIFIED: A220 door stations; A350-1000, A330neo door stations; C919 passenger doors; C909 exits; LEAP-1A vs PW1100G external tell; A380 engine tell; mask on A321neo/XLR; late-2026 fleet counts for A319neo, A340, A380, Superjet, A321XLR operators.
