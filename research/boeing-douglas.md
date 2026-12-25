# Boeing / McDonnell Douglas fact check and ID data

Researched 2026-12-20. Primary source: Boeing *Airplane Characteristics for Airport Planning* (ACAP) PDFs, downloaded from https://www.boeing.com/commercial/airports/plan-manuals and read page by page. Each ACAP is cited by its file URL:

| Short name | Document | URL |
|---|---|---|
| ACAP-737CL | D6-58325-6 Rev E (737-100…-500) | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/737CL_REV_E.pdf |
| ACAP-737NG | D6-58325-7 Rev C, Oct 2025 | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/737NG_REV_C.pdf |
| ACAP-737MAX | D6-38A004 Rev K, Jul 2025 | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/737MAX_RevK.pdf |
| ACAP-744 | D6-58326-1 Rev F | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/747-400_Rev_F.pdf |
| ACAP-748 | D6-58326-3 Rev E, Jan 2026 | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/747-8_Rev_E.pdf |
| ACAP-757 | D6-58327 Rev H | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/757_Rev_H.pdf |
| ACAP-767 | D6-58328 Rev K | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/767_REV_K.pdf |
| ACAP-777A | D6-58329 Rev E (-200/-200ER/-300) | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/777-200-200ER-300_Rev_E.pdf |
| ACAP-777B | D6-58329-2 Rev G (-200LR/-300ER/777F) | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/777-200LR-300ER-F_Rev_G.pdf |
| ACAP-777X | D6-86073 Rev G, Sep 2025 (777-9) | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/777X_Rev_G.pdf |
| ACAP-787 | D6-58333 Rev Q, Oct 2025 | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/787_ACAP_Rev_Q.pdf |
| ACAP-717 | 717-200 ACAP | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/717.pdf |
| ACAP-MD80 | MD-80 series ACAP | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/MD80.pdf |
| ACAP-MD90 | MDC K9099 (MD-90-30/-30ER) | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/MD90.pdf |
| ACAP-MD11 | MD-11 ACAP | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/MD11.pdf |
| ACAP-DC10 | DC-10 ACAP | https://www.boeing.com/content/dam/boeing/v2/airports/acaps/DC10.pdf |

Spotter reference used throughout: **ARG** = Aircraft Recognition Guide.
- ARG-737: https://aircraftrecognitionguide.com/index.php/boeing-737
- ARG-DC9: https://aircraftrecognitionguide.com/douglas-dc-9-mcdonnell-douglas-md-80-md-90
- ARG-F28: https://aircraftrecognitionguide.com/fokker-f28

Door positions are distances **from the nose to the door centreline**, as the ACAPs give them. The "fraction" values are those distances divided by overall length. Use them for the DOORMAPS diagram.

---

## Part 1: Checking existing claims in `site/data.js`

### FAMILIES

**b737**
1. "Long, pointed nose; the cockpit-window line sweeps upward toward the back" → **NUANCE**. The window *top* line is roughly level. What rises toward the back is the **lower edge of the side windows**, which forms a V. Suggested wording: "Long, pointed nose; the bottom edge of the cockpit side windows kinks up into a V at the back." Sources: ARG-737 ("lower edge of the side windows is V-shaped"); https://onemileatatime.com/guides/how-to-tell-airplanes-apart
2. "Sits low on short gear — the engines nearly touch the ground" → **OK**. The MAX nose gear is 8 in taller to keep nacelle clearance, so all 737s still sit low. Source: https://en.wikipedia.org/wiki/Boeing_737_MAX
3. "Classic and NG engines have a flattened 'hamster pouch' bottom" → **NUANCE**. The nickname, and the flattest bottom, belong to the Classic's CFM56-3. That shape comes from moving the gearbox to the 9 o'clock position. The NG's CFM56-7 is "slightly more rounded … but still flattened at the bottom." Suggested wording: "Classic engines are strongly flat-bottomed ('hamster pouch'); NG engines are rounder but still flattened underneath." Sources: https://en.wikipedia.org/wiki/Boeing_737_Classic ; ARG-737
4. "A long dorsal fillet curves forward from the base of the fin" → **OK** for 737-200 Adv, Classic, NG and MAX. The 737-100/200 lacked the triangular dorsal fin on early aircraft. Sources: ARG-737 ("Classic models have a triangular dorsal fin, which the 100/200 lack"); https://en.wikipedia.org/wiki/Boeing_737_Classic
5. "From below, the main wheels sit in open wells with no doors over the tyres" → **OK**. There are small doors on the gear *struts*, but none over the wheels. The outboard tyre and hubcap sit flush with the belly, sealed by rubber blade seals. Sources: ARG-737 ("Main gear: No doors … streamlined rim covers"); https://jalopnik.com/1889504/boeing-737-wheels-exposed-reason-explained/

**b747**
6. "The hump: an upper deck over the front of the fuselage only" / "Four engines" / "Pointed nose under the hump; long, strongly swept wing" → **OK**. Source: ACAP-744 and ACAP-748 general-dimension drawings.

**b757**
7. "Long, skinny single-aisle fuselage" / "Tall landing gear" → **OK**. Source: https://en.wikipedia.org/wiki/Boeing_757
8. "Big engines for a narrowbody, and 4-wheel main bogies" → **OK**. "Four wheels on each main gear." Source: https://en.wikipedia.org/wiki/Boeing_757
9. "Pointed Boeing nose and the same cockpit windows as the 767" → **OK**. Wikipedia: "The forward cockpit windows are the same as the 767's". The 757 nose was widened to take the 767 flight deck. Source: https://en.wikipedia.org/wiki/Boeing_757

**b767**
10. "The smallest Boeing widebody — looks like a chunky 757" / "Pointed nose with 757-style cockpit windows" → **OK**. Source: https://en.wikipedia.org/wiki/Boeing_767 ("shares the 757's forward cockpit windows").
11. "4-wheel main bogies; plain tips, blended winglets, or raked tips (-400ER)" → **OK**. The blended winglets are Aviation Partners retrofits, about 11 ft tall, first fitted in 2008 to American's -300ER. Raked tips on the -400ER take the span from 47.57 m to 51.92 m. Sources: https://en.wikipedia.org/wiki/Boeing_767 ; ACAP-767 §2.2
12. "Shorter and stubbier than a 777, with far smaller engines" → **OK**.

**b777**
13. "Six-wheel main bogies" → **OK**. Source: https://en.wikipedia.org/wiki/Boeing_777
14. "Gigantic engines — the biggest on any twin" → **OK**. Fan diameters: GE90-94B 123 in, GE90-115B 128 in, GE9X 134 in (777X). Sources: https://en.wikipedia.org/wiki/General_Electric_GE90 ; ACAP-777X §1 ("GE9X … 134-inch fan").
15. "Tail cone ends in a flat, vertical knife-edge blade" → **OK**. Wikipedia: "blade-shaped tail cone". OMAAT: "a vertically flat and boxy tail cone". Sources: https://en.wikipedia.org/wiki/Boeing_777 ; https://onemileatatime.com/guides/how-to-tell-airplanes-apart
16. "Long wings without winglets (raked tips on -300ER)" → **NUANCE**. Raked tips are on **all second-generation 777s**: -300ER, -200LR and 777F. The -200, -200ER and -300 have plain tips. The 777-9 has folding wingtips. Suggested wording: "Long wings without winglets; raked tips on -300ER/-200LR/777F; folding tips on 777-9." Sources: https://en.wikipedia.org/wiki/Boeing_777 ; ACAP-777A/B spans: 60.93 m plain, 64.80 m raked.

**b787**
17. "Smooth, rounded nose with only four cockpit windows" → **OK**. "Recognizable by its four-window cockpit". Source: https://en.wikipedia.org/wiki/Boeing_787_Dreamliner
18. "Long, flexible wings that bend upward in flight, with raked tips and no winglet" → **OK**. Source: same.
19. "Sawtooth 'chevron' edges on the engine exhausts" → **OK**. Wikipedia says the engine nacelles have chevrons, and both engine options carry them. Strictly, the chevrons are on the fan-nozzle (nacelle) trailing edge. Source: https://en.wikipedia.org/wiki/Boeing_787_Dreamliner
20. "4-wheel main bogies" → **OK**. Source: ACAP-787 general dimensions drawings (two-axle bogies).

**md**
21. "Rear engines and a T-tail like a CRJ, but a full-size airliner" / "Long, slim fuselage with a long pointed nose" / "Tall fin with the tailplane perched right on top; no winglets" → **OK**. One caveat: the 717 and MD-87 are short. Sources: ARG-DC9 ; https://en.wikipedia.org/wiki/Boeing_717

### TYPES

22. b737classic "Smaller CFM56-3 engines with a very flat bottom" → **OK**. Source: https://en.wikipedia.org/wiki/Boeing_737_Classic
23. b737classic "Short wingspan, usually no winglets" → **OK**. The span is 28.88 m, against 34.32 m on the NG. Aviation Partners blended winglets can be retrofitted to the -300 (as the "-300SP"; ACAP span 31.22 m) and the -500, but **not the -400**. Sources: ACAP-737CL §2.2; https://en.wikipedia.org/wiki/Boeing_737_Classic ; ARG-737
24. b737classic "Many have small 'eyebrow' windows above the cockpit" → **NUANCE**. Every Classic was *built* with eyebrow windows. Boeing deleted them from production only in Jan 2005, and offered cover-plate retrofit kits from 2006. That means early NGs (1997–2005) have them too, and many Classics have them plated over or painted. Suggested wording: "Eyebrow windows above the windshield suggest a Classic or an early NG; their absence proves nothing." Sources: https://boeing.mediaroom.com/2005-01-26-Boeing-Next-Generation-737-Gets-a-Face-Lift ; ARG-737
25. b737-700 "Short NG / One overwing exit per side / Little fuselage ahead of the wing" → **OK**. ARG-737 contrasts the -800's two exits with the -600/-700. The MAX 7 has two exits per side, and Wikipedia says this is "rather than the 737-700's single door." Sources: ARG-737 ; https://en.wikipedia.org/wiki/Boeing_737_MAX
26. b737-800 "Two overwing exits per side / Two full doors per side / Blended winglets or split scimitars" → **OK**. Sources: ARG-737; https://en.wikipedia.org/wiki/Boeing_737_Next_Generation
27. b737-900 "The -900ER adds a pair of exit doors behind the wing" → **OK**. The plain -900 does not have them. Airlines with 189 seats or fewer may deactivate or plug them, but the door outline stays visible. Source: https://en.wikipedia.org/wiki/Boeing_737_Next_Generation
28. b737-900 "Flat-bottomed CFM56-7 engines" → **NUANCE**, as in item 3: "rounder than the Classic but flattened underneath."
29. b737max8 "LEAP-1B engines: rounder, bigger, mounted higher and further forward, with sawtooth exhaust edges" → **OK**. The fan grew from 61 to 69.4 in, the engine is "higher and further forward", and the nacelle has chevrons. Source: https://en.wikipedia.org/wiki/Boeing_737_MAX
30. b737max8 "Split 'AT' winglet: one blade up, one down" → **OK**. Boeing markets it as the "Advanced Technology winglet" and Wikipedia calls it a "split-tip winglet". It is about 2.90 m tall. Sources: https://en.wikipedia.org/wiki/Boeing_737_MAX ; ARG-737
31. b737max8 "Two overwing exits (Ryanair's MAX 8-200 adds a door behind the wing)" → **OK**. On the 8-200 the extra pair of mid-exit doors sits 25.20 m from the nose. Source: ACAP-737MAX §2.7.1 table
32. b737max9 "Extra mid-cabin exit behind the wing (often plugged)" → **OK**. The mid-exit door is 26.70 m from the nose. A plug was involved in the Alaska 1282 accident in January 2024. Sources: ACAP-737MAX §2.7.1; https://en.wikipedia.org/wiki/Boeing_737_MAX
33. b747-400 "Upturned winglets on the tips" → **OK**. The exception is the 747-400D (Japan domestic), which had no winglets and is long retired. Source: ACAP-744 lists a separate "-400 Domestic" drawing.
34. b747-400 "Shorter upper deck than the -8I" / b747-8 "the passenger -8I has a stretched upper deck" → **OK**. Wikipedia: the -8I "has a lengthened upper deck", while the -8F keeps the short -400F-style deck. The ACAPs agree: door 1 sits at 9.50 m on both, but door 2 moves from 18.80 m (-400) to 22.9 m (-8). The 4.1 m forward plug therefore sits under the upper deck. Sources: https://en.wikipedia.org/wiki/Boeing_747-8 ; ACAP-744 §2.7.1; ACAP-748 §2.7.1
35. b747-8 "No winglets: long raked wingtips / Sawtooth GEnx engine exhausts / Longer fuselage" → **OK**. The GEnx-2B has chevrons. Source: https://en.wikipedia.org/wiki/Boeing_747-8
36. b757-200 "Many carry tall blended winglets" → **OK**. These are Aviation Partners retrofits, FAA-approved in 2005, with a later scimitar version. Source: https://en.wikipedia.org/wiki/Boeing_757
37. b757-300 "Tail skid under the rear fuselage" → **OK**. It is a retractable tailskid. Source: https://en.wikipedia.org/wiki/Boeing_757
38. b767-400 "Raked wingtips with no winglet" → **OK**. Source: ACAP-767 §2.2.4 (span 51.92 m)
39. b767-400 "Long main gear legs" → **OK**. The main gear struts are about 18 in (460 mm) longer and set further outboard, for rotation clearance. Sources: https://www.alpa.org/portals/alpa/magazine/2001/Feb2001_FlightEvaluation.htm ; https://flightglobal.com/stretching-a-stretch/22450.article
40. b777-200 "Squarish wingtips with no rake" → **OK** for -200/-200ER. Watch out: the -200LR and 777F have the same short body but *do* have raked tips. Source: ACAP-777B §2.2.1/2.2.3
41. b777-200 "Engines vary: GE, Pratt & Whitney or Rolls-Royce" → **OK**. The options are GE90-94B, PW4000-112 and Trent 800. Source: https://en.wikipedia.org/wiki/Boeing_777
42. b777-300er "GE90-115B — the largest engines you will see" → **NUANCE**. The 777-9's GE9X (134 in fan) is larger. 777-9 test and Lufthansa aircraft are flying, though none is in airline service yet. Suggested wording: "GE90-115B: the largest engine in airline service until the 777-9." Sources: ACAP-777X; https://en.wikipedia.org/wiki/General_Electric_GE90
43. b787-8 / -9 / -10 tells → **OK**. Door spacing in ACAP-787 confirms the stretch pattern: the -9 adds about 3.05 m ahead of the wing and 3.06 m behind it. The -10 adds a further 3.05 m ahead and 2.43 m behind. So "long run of windows both ahead of and behind the wing" is right for the -10. Source: ACAP-787 §2.7.1
44. md80 "Long fuselage / Slim, cigar-shaped JT8D engines" → **NUANCE**. The **MD-87** is 39.75 m long, against 45.06 m, and has a taller fin tip. Suggested addition: "MD-87: short body, taller fin tip — don't call it a 717; check the slim JT8D nacelles." Sources: https://en.wikipedia.org/wiki/McDonnell_Douglas_MD-80 ; ARG-DC9
45. md90 "MD-80-length body with big, round V2500 engines" → **NUANCE**. The MD-90 is about 1.4 m (57 in) *longer* than the MD-80: 46.5 m against 45.06 m. Its engines are IAE V2525-D5/V2528-D5. Sources: ACAP-MD90 §2.2; https://en.wikipedia.org/wiki/McDonnell_Douglas_MD-90
46. b717 "Short body with big, round BR715 engines" → **OK**. It is 37.80 m long with Rolls-Royce BR715s. Sources: ACAP-717 §2.2; https://en.wikipedia.org/wiki/Boeing_717

### PAIRS (Boeing/MD entries)

47. a320f|b737 "…The 737 fin has a long fillet running forward along the spine." → **OK**. The nose wording is fine. Source: ARG-737.
48. a320f|b757, b737|b757 → **OK**. Source: https://en.wikipedia.org/wiki/Boeing_757
49. b757|b767 "Same nose and cockpit, different girth" → **OK**, with a nuance: the windows are the same, but the 767 nose is larger because the fuselage is deeper.
50. a330|b777 "…Nose: blunt Airbus versus rounder Boeing with an upswept window line." → **NUANCE**. Wheels (6 vs 4) and the blade tail cone are the reliable tells. "Upswept window line" has the same issue as item 1. Suggest "the 777's V-shaped lower window edge".
51. a330|b767, a350|b787, b777|b787, b767|b787 → **OK**. The 767 has six cockpit windows (three per side) and the 787 has four. Source: https://onemileatatime.com/guides/how-to-tell-airplanes-apart
52. a350|b777 → **OK**.
53. a340|b747, a380|b747 → **OK**.
54. crj|md, erj|md → **OK**.
55. b737|ejet → **OK**.
56. b737-700|b737-800 → **OK**.
57. b737-800|b737-900 "Both have two overwing exits; the -900ER adds an extra door pair behind the wing and looks longer." → **OK**. Add that a non-ER -900 has no extra door.
58. b737-800|b737max8 "Same length…" → **OK**. Both are 39.47 m, per the ACAPs. Also mention the MAX's more pointed tail cone (ARG-737).
59. b737max8|b737max9 → **OK**.
60. b737-900|b737max9 "Same length and door layout." → **NUANCE**. This holds for the -900**ER**. The plain -900 lacks the mid-exit door. Lengths are 42.11 m (-900/-900ER) and 42.16 m (MAX 9); the MAX ACAP drawing itself says 42.11 m. Sources: ACAP-737NG §2.2.7; https://en.wikipedia.org/wiki/Boeing_737_MAX
61. b737-800|b737classic, b737-700|b737classic → **OK**, except the eyebrow caveat in item 24. Add that the NG fin is visibly taller (ARG-737).
62. b737-700|b737max8 → **OK**.
63. b777-200|b777-300er → **OK**. Caveat: the -200LR has raked tips.
64. 787 pairs → **OK**.
65. b747-400|b747-8 → **OK**.
66. b757-200|b757-300 → **OK**. The -300 is 7.11 m longer.
67. b767-300|b767-400 "The -400ER has raked tips with no winglets, and is longer." → **OK**. Also: it has a small extra exit door just behind the wing, and a door ahead of the wing as standard (see Part 2).
68. md80|md90, b717|md90, b717|md80 → **OK**.

### LESSONS (Boeing/MD statements)

69. shape: "Single-aisle jets have 2 wheels per main leg (except the 757)." → **OK**.
70. maker, "Nose and windshield": "…with a cockpit-window line that sweeps upward toward the back." → **NUANCE**, same fix as item 1.
71. maker, "Engine nacelles": "Pre-MAX 737 engines are squashed flat on the bottom" → **OK**, with the gradation from item 3.
72. maker, "Tail": "…The 777 tail cone ends in a vertical knife blade." → **OK**.
73. maker, "Wingtips": "…raked tips on 787/777-300ER/747-8." → **NUANCE**. The list is incomplete. Add 767-400ER, 777-200LR and 777F.
74. b737a320, "From below": "The 737's main wheels sit in open wells with no doors over them, so you can see the black tyres." → **OK**. Source: ARG-737.
75. b737a320, "MAX and neo": "Check the nose and fin fillet, which never changed." → **OK**. The MAX did re-contour the *tail cone*, which is now more pointed, but the nose and fillet are unchanged. Source: https://en.wikipedia.org/wiki/Boeing_737_MAX
76. narrows, "757" → **OK**.
77. widetwins, "Wheels" → **OK**.
78. widetwins, "Nose": "…Pointed, older Boeing windows: 767 … Round with Boeing windows: 777." → **OK**.
79. widetwins, "Wingtips": "…Raked with no winglet: 787, 777-300ER, 767-400ER. Blended winglets: many 767-300ERs." → **NUANCE**. Add 777-200LR and 777F to the raked list.
80. widetwins, "Engines": "Sawtooth exhaust edges: 787 (and 747-8)." → **OK**. The 737 MAX also has them, but it is not a widebody.
81. quads, "747" → **OK**.
82. rear, "MD-80/90/717" → **OK**.
83. t-737, "Classic": "…often eyebrow windows above the cockpit, usually no winglets." → **NUANCE**, per item 24.
84. t-737, "NG": "Longer wing, flat-bottomed CFM56-7 engines" → **NUANCE**, per item 3. Add "taller fin than the Classic".
85. t-737, "MAX" → **OK**. Add "more pointed tail cone".
86. t-737, intro "decide the length from the exits" → **OK**. One trap: the MAX 7 has *two* overwing exits per side, like an -800 or MAX 8. Source: ACAP-737MAX §2.7.1.
87. t-boewide: "Each pair has one tell: wingtips for the 747 and 767, sheer length for the 757." → **OK**. Optionally add the -400ER's extra small door behind the wing.
88. t-regional → **OK**.

### DOORMAPS (737 entries) → **WRONG** (positions)

The ACAPs put door 1 further back and the aft door **well forward** of where the current fractions place them. The current maps imply the aft door is about 4–5 m from the tail. In reality it is about 7.5 m from the tail tip on the -700/-800. The overwing exits are also slightly forward of the values used.

| Map | len (m) | door 1 | overwing | mid-exit | aft door | Source |
|---|---|---|---|---|---|---|
| 737-700 | 33.63 | 5.03 m → **0.150** | 1 per side; position **UNVERIFIED**, estimated 13.7–14.7 m → about 0.41–0.44 (from the MAX 7's 14.48/15.44 m less its 0.76 m forward plug) | – | 26.04 m → **0.774** | ACAP-737NG §2.7.1, §2.7.5; ACAP-737MAX |
| 737-800 | 39.47 | 5.03 → **0.127** | 16.71, 17.68 → **0.423, 0.448** (MAX 8 values; the -800 shares the fuselage, and door 1 and aft door match exactly between the two ACAPs. Direct NG figure **UNVERIFIED**) | – | 31.88 → **0.808** | ACAP-737NG §2.7.5; ACAP-737MAX §2.7.1 |
| 737-900ER / MAX 9 | 42.11 | 5.03 → **0.119** | 18.29, 19.25 → **0.434, 0.457** | 26.70 → **0.634** | 34.52 → **0.820** | ACAP-737MAX §2.7.1 |

Note: ACAP-737NG §2.7.5 lists the -900 aft door at "108 ft 1 in (32.92 m)". That contradicts the geometry: the -900 is 2.64 m longer than the -800, so the door should be at about 34.5 m, and the MAX 9 ACAP says 34.52 m for the same body. Treat 32.92 m as a document error. Use 34.52 m.

### SPOTS

89. b737-800-06 labels: "Long, pointed nose", "Two overwing exits", "Flat-bottomed nacelle", "Dorsal fillet", "Short gear — sits low" → **OK**. "Window line sweeps up" → **NUANCE**; change it to "V-shaped lower window edge" (item 1). Label *coordinates* were not checked against the photo (**UNVERIFIED**).
90. b787-9-13 "Four-pane windshield" → **WRONG**. The 787 has four cockpit windows *in total*: two windshields plus one side window each side. It does not have a four-pane windshield. Change to "Four-window cockpit". "Sawtooth chevrons", "4-wheel bogie" and "Long wing, no winglet" are **OK**. "Raked tip, no winglet" would be more precise.
91. b777-300er-11: "6-wheel bogies", "GE90 — enormous", "Rounded nose", "Very long fuselage" → **OK**. Coordinates **UNVERIFIED**.

---

## Part 2: ID data by type

Lengths and spans come from the ACAP general-dimension drawings (§2.2) unless noted. "Doors" means full-size floor-level doors per side. "OW" means overwing exits per side.

### 737 Classic (-300 / -400 / -500)
- **Length / span:** -300 33.40 m, -400 36.40 m, -500 31.01 m. Span 28.88 m; -300 with winglets ("-300W"/-300SP) 31.22 m. Source: ACAP-737CL §2.2.3–2.2.6.
- **Doors / exits:** 2 doors per side. Door 1 is at 5.03 m on all 737s. Aft door: -300 26.04 m (0.780), -400 29.08 m (0.799), -500 about 23.65 m (0.763). The ACAP prints "77 ft 7 in (26.04 m)" for the -500, a metric typo; 77 ft 7 in is 23.65 m. OW: **-300: 1, -400: 2, -500: 1**. Sources: ACAP-737NG §2.7.1/2.7.5 (covers all models); ARG-737.
- **Engines:** CFM56-3, with the flattest-bottomed nacelle of any 737 ("hamster pouch"). Source: https://en.wikipedia.org/wiki/Boeing_737_Classic
- **Wingtips:** plain. Blended winglet retrofits exist on the -300 and -500, never the -400. Sources: ARG-737; Wikipedia Classic.
- **Gear:** 2 wheels per main leg, no wheel-well doors. Source: ARG-737.
- **Cockpit / nose:** 6 main windows (3 per side) plus eyebrow windows as built, often plated or painted over. Source: Boeing 2005 release (above); ARG-737.
- **Gotchas:** The fin is smaller than on the NG. Telling a -300 from a -500 needs length or a window count (ARG-737).
- **Status (late 2026):** small numbers remain, mostly freighters and secondary operators. Exact count **UNVERIFIED**. Source: https://en.wikipedia.org/wiki/Boeing_737_Classic

### 737 NG (-600 / -700 / -800 / -900 / -900ER)
- **Length:** -600 31.24, -700 33.63, -800 39.47, -900/-900ER 42.11 m. **Span:** 34.32 m plain, 35.79 m with blended winglets. Source: ACAP-737NG §2.2.
- **Doors / OW:** 2 doors per side on all; the -900ER adds a mid-exit door aft of the wing, giving 3. OW: -600 1, -700 1, -800 2, -900 2, -900ER 2. Positions: door 1 at 5.03 m. Aft door: -600 23.65, -700 26.04, -800 31.88 m; -900 should be about 34.52 m (see the DOORMAPS note). -900ER mid-exit about 26.70 m, inferred from the MAX 9 on the same body (**inferred**). Sources: ACAP-737NG §2.7.5; ACAP-737MAX §2.7.1; ARG-737; Wikipedia NG.
- **Engines:** CFM56-7B; the nacelle is rounder than the Classic's but still flattened underneath. Source: ARG-737.
- **Wingtips:** -600 plain. Most -700s and nearly all -800s have blended winglets. Split Scimitar retrofits (Aviation Partners, from 2014) are available for -700/-800/-900/-900ER; they have no rake, but resemble the MAX tip. Sources: Wikipedia NG; ARG-737.
- **Gear:** 2 wheels per leg, uncovered. The -900ER and some others have a tail skid (two-position on the Short Runway Package). Source: Wikipedia NG.
- **Cockpit:** 6 windows. Eyebrows on aircraft delivered before about 2005.
- **Gotchas:** The NG fin is taller than the Classic's. The NG wing extends further outboard of the flaps. Source: ARG-737.
- **Status:** large fleets remain in service; production ended (the P-8 and BBJ continue on the derivative line). Source: https://en.wikipedia.org/wiki/Boeing_737_Next_Generation

### 737 MAX 7 / 8 / 8-200 / 9 / 10
- **Length:** MAX 7 35.56, MAX 8 and 8-200 39.47, MAX 9 42.11 (ACAP; Wikipedia 42.16), MAX 10 43.79 m. **Span:** 35.92 m (all). Source: ACAP-737MAX §2.2.
- **Doors / exits (ACAP-737MAX §2.7.1, distances from nose):**

| | door 1 | OW exits (per side) | mid-exit door | aft door |
|---|---|---|---|---|
| MAX 7 | 5.03 | 2: 14.48, 15.44 | – | 27.97 |
| MAX 8 | 5.03 | 2: 16.71, 17.68 | – | 31.88 |
| MAX 8-200 | 5.03 | 2: 16.71, 17.68 | 25.20 | 31.88 |
| MAX 9 | 5.03 | 2: 18.29, 19.25 | 26.70 (often plugged) | 34.52 |
| MAX 10 | 5.03 | 2: 19.30, 20.27 | 28.06 | 36.20 |

- **Engines:** CFM LEAP-1B, with a 69.4 in fan (61 in on the NG). It is mounted higher and further forward, has chevrons, and is nearly round with only a slightly flat bottom. Sources: Wikipedia MAX; ARG-737.
- **Wingtips:** the Advanced Technology split winglet (up and down blades, about 2.9 m), with no raked tip, unlike the Split Scimitar. Sources: Wikipedia MAX; ARG-737.
- **Gear:** 2 wheels per leg. The nose strut is 8 in taller. The **MAX 10 has a semi-levered main gear** (telescoping strut) that is 9.5 in taller, with the wheels sitting slightly aft of the strut. Sources: Wikipedia MAX; ARG-737.
- **Tail cone:** re-contoured and more pointed than on the NG. Sources: Wikipedia MAX; ARG-737.
- **Gotchas:** The MAX 7 has 2 OW exits per side, unlike the -700's single exit. It is 35.56 m long, 30 in longer forward and 46 in longer aft than the -700. MAX 10 vs MAX 9: about 1.6 m longer; levered gear. MAX 8-200 vs MAX 9: the 8-200 has a mid-exit door but the shorter MAX 8 body.
- **Status (Dec 2026):** MAX 8/9 in wide service. **MAX 7 certified by the FAA on 3 Aug 2026**, with first delivery to Southwest reported on 15 Dec 2026. **MAX 10 certified on 20 Oct 2026**, with deliveries expected to start in 2027 (WestJet, United). Sources: https://leehamnews.com/2026/08/03/boeing-finally-secures-faa-type-certificate-for-737-max-7/ ; https://www.faa.gov/newsroom/federal-aviation-administration-issues-certification-boeing-737-max-10 ; https://www.khaleejtimes.com/business/faa-certifies-boeings-737-max-10-clearing-way-for-deliveries ; https://en.wikipedia.org/wiki/Boeing_737_MAX. The 15 Dec Southwest delivery comes from Wikipedia only (**not independently confirmed**).

### 747-400 / -400F
- **Length** 70.67 m. **Span** 64.44 m (ACAP also shows 64.92 m). Source: ACAP-744 §2.2.1.
- **Doors:** 5 per side on the main deck: 9.50, 18.80, 30.61, 40.74, 55.14 m (fractions .134/.266/.433/.576/.780). The -400F has only door 1L and 5L (5L at 55.00 m). Source: ACAP-744 §2.7.1.
- **Engines:** CF6-80C2, PW4000 or RB211-524G/H, all without chevrons. Source: ACAP-744 §2.2.1 engine table.
- **Wingtips:** canted winglets, except the -400D. **Gear:** four 4-wheel main bogies (2 wing, 2 body) and a 2-wheel nose.
- **-400F:** the short upper deck (from the -200), no main-deck windows, and a nose cargo door. Source: ACAP-744 §2.2.2.
- **Status:** Scheduled passenger operations continue only with Lufthansa (to about 2028), Air China and Rossiya. Asiana retired its last in 2024. Many -400Fs still fly. Sources: https://www.gatechecked.com/?p=3457 ; https://airlinegeeks.com/2024/08/02/boeing-747-400-retirement-draws-closer/ (secondary sources; counts **UNVERIFIED**).

### 747-8I / 747-8F
- **Length** 76.25 m. **Span** 68.40 m. Source: ACAP-748 §2.2.
- **Doors (8I):** 5 per side: 9.5, 22.9, 34.7, 46.3, 60.8 m (fractions .125/.300/.455/.607/.797). The 8F has only 1L. Source: ACAP-748 §2.7.1.
- **Engines:** GEnx-2B67 with chevrons. **Wingtips:** raked, no winglet. **Upper deck:** stretched on the -8I and short on the -8F. Windows are about 8% larger than on the -400. Source: https://en.wikipedia.org/wiki/Boeing_747-8
- **Status:** production ended; the last aircraft (an -8F for Atlas) was delivered on 31 Jan 2023. In passenger service with Lufthansa, Korean Air (being sold to the USAF SAOC programme) and Air China, plus VIP/government aircraft. Source: Wikipedia 747-8.

### 757-200 / -300
- **Length:** -200 47.32 m, -300 54.43 m. **Span** 38.05 m without winglets. Span with blended winglets **UNVERIFIED**. Source: ACAP-757 §2.2.
- **Doors (ACAP-757 §2.7.1):**
  - -200, door 1: 5.05 m (0.107)
  - -200, door 2: 13.99 m (0.296)
  - -200, door 4: 38.23 m (0.808)
  - -300: door 1 5.05 (0.093), door 2 13.99 (0.257), door 3 (smaller exit door aft of the wing) 35.99 (0.661), door 4 45.34 (0.833). The -300 also has 2 OW exits per side (Wikipedia; visible in the ACAP drawing).
  - The -200 comes in two layouts. In the "four-door" layout, a smaller door 3 sits aft of the wing (its position is not given in the ACAP: **UNVERIFIED**). In the "overwing-exit" layout, door 3 is replaced by 2 OW exits per side.
  - The ACAP table's second column header wrongly says "757-200"; it is the -300.
  - Sources: ACAP-757 §2.4.1–2.4.2, §2.7.1; https://en.wikipedia.org/wiki/Boeing_757
- **Engines:** RB211-535 or PW2037/2040. Telling them apart visually is **UNVERIFIED**; not used.
- **Gear:** 4-wheel main bogies. The -300 has a retractable tailskid. **Cockpit:** same forward windows as the 767.
- **Status:** in service with Delta and United (passenger) and large freighter fleets. Current counts **UNVERIFIED**.

### 767-200/-200ER, -300/-300ER, -300F, -400ER
- **Length:** -200 48.51, -300 54.94, -400ER 61.37 m. **Span:** 47.57 m, or 51.92 m with the -400ER's raked tips. Span with -300ER winglets **UNVERIFIED** (winglets about 3.35 m tall). Sources: ACAP-767 §2.2; Wikipedia 767.
- **Doors (ACAP-767 §2.7.1):** door 1 at 5.70 m on all. Door 2, ahead of the wing, is optional on the -300/-300ER at 15.96 m (0.290) and standard on the -400ER at 19.34 m (0.315). Aft door: -200 36.12 (0.745), -300 42.55 (0.774), -400ER 48.95 (0.798).
- **Exits:**
  - -200: usually 1 OW per side, with an optional second.
  - -300: either 2 OW per side, or door 2 plus 1 OW. Some high-density layouts add a smaller aft exit.
  - -400ER: door 2 plus a smaller Type I exit **behind the wing**, and no OW exits.
  - -300F: a single forward-left door.
  - Sources: Wikipedia 767; ACAP-767 §2.4. The position of the -400ER's aft-of-wing exit is **UNVERIFIED**.
- **Engines:** CF6-80C2, PW4000 or RB211-524H (-300ER); CF6-80C2 or PW4000 (-400ER). **Gear:** 4-wheel bogies. The -400ER struts are 18 in longer, set further outboard, and carry 777 wheels and brakes. The -300 and -400ER have a tailskid.
- **Cockpit:** same as the 757, 6 windows.
- **Status:** passenger service continues (Delta, United). 767-300F production ends after 2027; the KC-46 continues. UPS is buying more 767-300Fs. Sources: Wikipedia 767; https://www.aircargonews.net/airlines/boeing-delays-777-8f-to-2028-and-will-end-767f-production-in-2027

### 777-200 / -200ER / -200LR / -300 / -300ER / 777F
- **Length:** -200/-200ER/-200LR/777F 63.73 m; -300/-300ER 73.86 m. **Span:** 60.93 m (-200/-200ER/-300) or 64.80 m (-200LR/-300ER/F, raked tips). Sources: ACAP-777A/B §2.2.
- **Doors (Type A):**
  - -200/-200ER/-200LR: 4 per side, at 6.75, 17.07, 36.33, 49.54 m (.106/.268/.570/.777). Door 3 is just aft of the wing.
  - -300/-300ER: 5 per side, at 6.75, 17.07, 32.92, 46.46, 59.66 m (.091/.231/.446/.629/.808). Door 3 sits at the wing leading edge, door 4 just aft of the wing.
  - 777F: door 1 only (6.74 m).
  - Sources: ACAP-777A §2.7.1; ACAP-777B §2.7.1.
- **Engines:**
  - -200/-200ER: GE90-94B (123 in fan; visibly the fattest), PW4000-112 (112 in) or Trent 800 (110 in). Telling the PW from the RR by eye is **UNVERIFIED**.
  - -300: PW, RR or GE.
  - -300ER/-200LR/777F: GE90-110B/-115B only.
  - Sources: https://en.wikipedia.org/wiki/Boeing_777 ; GE90 article.
- **Gear:** 6-wheel bogies. **Tail cone:** vertical blade. **Cockpit:** 6 windows.
- **Gotchas:** The -200LR and 777F have the short body *with* raked tips. The 777F has no cabin windows. The -300 (non-ER) is long but has *plain* tips.
- **Status:** all in service; 777F production continues. The FAA has given an exemption allowing 35 more 777Fs from 2028 to 2031. Source: https://www.aircargonews.net/freighter-operator/2026/12/ups-orders-boeing-777fs-and-777-8fs/

### 777X: 777-9 and 777-8F
- **777-9:** length 76.73 m. Span 71.76 m extended, **64.85 m with the tips folded**, which happens automatically on the ground. Engines GE9X-105B1A (134 in fan, **no chevrons**). Source: ACAP-777X §1, §2.2, §10.
- **777-9 doors:** 4 Type A per side at 6.76, 23.47, 42.72, 61.80 m, plus an **optional smaller exit/service door at 50.06 m** behind the wing. Source: ACAP-777X §2.7.1.
- **Status (Dec 2026):** not certified and not in airline service. The first Lufthansa aircraft flew in May 2026; first delivery is expected in 2027. Sources: https://www.boeing.com/features/2026/05/lufthansas-first-777-9-takes-flight ; https://aviationa2z.com/index.php/2026/10/06/boeing-777x-faces-these-5-new-hurdles-before-first-delivery-in-2027/ ; https://www.ch-aviation.com/news/173831-lufthansa-keeps-a340s-longer-as-b777-9-delays-extend-to-2q27
- **777-8F:** entry into service targeted for 2028. Dimensions and status details **UNVERIFIED**; one report says it was rolled out in April 2026, unconfirmed by Boeing. Source: https://cargofacts.com/allposts/freighter-aircraft/boeing-pushes-777-8f-eis-to-2028/

### 787-8 / -9 / -10
- **Length:** -8 56.72, -9 62.81, -10 68.30 m. **Span** 60.12 m (all). Source: ACAP-787 §2.2.
- **Doors:** 4 per side (ACAP-787 §2.7.1):

| | D1 | D2 | D3 | D4 |
|---|---|---|---|---|
| 787-8 | 6.30 (.111) | 15.32 (.270) | 32.39 (.571) | 43.56 (.768) |
| 787-9 | 6.30 (.100) | 18.36 (.292) | 35.43 (.564) | 49.66 (.791) |
| 787-10 | 6.30 (.092) | 21.41 (.313) | 38.48 (.563) | 55.14 (.807) |

- **Engines:** GEnx-1B or Trent 1000, both with chevrons. **Wingtips:** raked, no winglet. **Gear:** 4-wheel bogies. **Cockpit:** 4 windows. Source: Wikipedia 787.
- **Status:** in production and service. Source: Wikipedia 787.

### MD-80 series (MD-81/82/83/88, MD-87)
- **Length:** MD-81/82/83/88 45.06 m; MD-87 39.75 m. **Span** 32.87 m. Source: https://en.wikipedia.org/wiki/McDonnell_Douglas_MD-80
- **Exits:** forward entry door on the left and service door on the right. 2 Type III OW exits per side. A tail-cone exit with ventral stairs. Long-body high-density layouts have an aft Type I door ahead of the left engine; the MD-87 lacks it. Sources: ACAP-MD80 §2.4 (MD-81/82/83/88 layout: "Emergency exits 20×36 in Type III" ×2 each side, "Aft service door (C) 27×60 in Type I"); ARG-DC9.
- **Engines:** JT8D-209/-217/-219, in long slim nacelles with a lower strake.
- **Tail:** early aircraft have the pointed DC-9 cone; later ones (from 1987) have a flat "beaver"/"screwdriver" cone. The MD-87 has a taller fin tip. **Gear:** 2 wheels per leg. Sources: Wikipedia MD-80; ARG-DC9.
- **Gotchas:** the MD-88 looks externally identical to the MD-82/83 (glass cockpit only).
- **Status:** 116 in service as of Aug 2022 (Aeronaves TSM, World Atlantic, LASER, Everts, USA Jet), plus MD-87 air tankers (Erickson). The Dec 2026 count is **UNVERIFIED**.

### MD-90
- **Length** 46.5 m, **span** 32.87 m. Source: ACAP-MD90 §2.2.
- **Doors:** forward entry door (B, left), service door (A, right), 2 Type III OW exits per side, an aft Type I door (C) on the left, and a tail-cone entry door (D). Source: ACAP-MD90 §2.4.1.
- **Engines:** IAE V2525-D5/V2528-D5, in large round nacelles with no reverser fairings. **Tail:** MD-87-style. Sources: Wikipedia MD-90; ARG-DC9.
- **Status:** **no longer in airline service**; Delta flew the last commercial flights on 2 June 2020. Source: https://en.wikipedia.org/wiki/McDonnell_Douglas_MD-90

### Boeing 717-200
- **Length** 37.80 m, **span** 28.45 m. Sources: ACAP-717 §2.2; https://en.wikipedia.org/wiki/Boeing_717
- **Doors:** forward main entry door (left, about 4.4 m from the nose) and service door (right). **2 Type III OW exits per side**. A tail-cone emergency exit. **No aft side door** and no ventral airstair. Sources: ACAP-717 §2.4, §2.7.
- **Engines:** BR715, much fatter than JT8Ds. **Tail:** flat cone, MD-87-style fin. Source: ARG-DC9.
- **Status:** Delta (about 80, retiring by about 2030) and Hawaiian (being replaced by 737-800s from 2028). The last QantasLink aircraft left service in Dec 2024. Source: Wikipedia 717.

### DC-10 (-10/-30/-40) and MD-11
- **DC-10 length:** -10 55.55 m; -30 55.35 m; -40 55.54 m. **Span:** -10 47.35 m; -30 50.39 m. **No winglets.**
  - Gear: the **-10 has no centreline gear**; the -30 and -40 add a centreline main gear.
  - Engines: CF6-6 (-10), CF6-50 (-30), JT9D (-40; bulged tail inlet).
  - Doors: 4 per side (1L/R 32×76 in; 2–4 42×76 in).
  - Sources: https://en.wikipedia.org/wiki/McDonnell_Douglas_DC-10 ; ACAP-DC10 §2.4.1.
- **MD-11:** length 61.6 m, about 6.2 m longer than the DC-10-30. Span 51.97 m excluding winglets. **Upper and lower winglets.** Horizontal tail about 30% smaller, with a ballast fuel tank. Engines CF6-80C2 or PW4460/4462. Centreline gear. 4 doors per side (1L–4L). Sources: https://en.wikipedia.org/wiki/McDonnell_Douglas_MD-11 ; ACAP-MD11 §2.4.1. The upper/lower winglet split comes from general knowledge plus photos; Wikipedia says only "winglets", so **partly UNVERIFIED** wording.
- **Status (late 2026):**
  - All MD-11s were grounded by FAA emergency AD on 8 Nov 2025, after the UPS 2976 crash. The grounding was lifted on 11 May 2026.
  - **UPS retired its MD-11s permanently** (Jan 2026). FedEx (retirement by 2032) and Western Global are returning theirs to service.
  - DC-10: about 10 airworthy as of Dec 2024. These are 10 Tanker (firefighting), Omega KDC-10 tankers, Orbis MD-10 and a few cargo MD-10s.
  - Which of those flew after May 2026 is **UNVERIFIED**.
  - Sources: Wikipedia MD-11, DC-10; https://www.freightwaves.com/news/ups-and-fedex-halt-md-11-flying-to-conduct-safety-review ; https://www.air-journal.fr/en/2026-06-29-fedex-is-bringing-its-md-11fs-back-into-service-a-gradual-return-for-the-cargo-giant-by-the-end-of-2026-5282845.html

---

## Part 3: Confusion pairs (decisive tells)

- **737 vs A320 family:** Look at the nose first. The 737 has a long pointed nose with a V-kinked lower window edge; the A320's is blunt and round, and its rear side window has a clipped top corner. The 737 sits lower and its main wheels are exposed in flight. Sources: ARG-737; https://onemileatatime.com/guides/how-to-tell-airplanes-apart
- **757 vs A321:** The 757 has 4-wheel main bogies (10 wheels in all); the A321 has 2 wheels per leg. The 757 also stands much taller and has a pointed Boeing nose. Source: OMAAT guide; Wikipedia 757.
- **767 vs A330:** The A330 has the blunt Airbus nose and small upturned winglets on every ceo. The 767 has a pointed nose and either plain tips or tall blended winglets, and is shorter and stubbier. The A330 has 4 doors per side, against 2–3 doors plus OW exits on most 767s. Source: OMAAT guide.
- **777 vs A350-1000:** Both have 6-wheel bogies. The A350 has a black "raccoon mask" around the cockpit windows and curled sharklet tips. The 777 has plain windows, plain or raked tips, and a vertical blade tail cone. Source: OMAAT guide.
- **787 vs A350-900:** Both are sleek. The 787 has **4** cockpit windows and chevron exhausts. The A350 has 6 masked windows, plain exhausts and an upturned curled tip, where the 787 has a raked tip. Source: OMAAT guide.
- **747 vs A380:** The 747's upper deck is a partial hump; the A380 has two full-length decks of windows. Source: OMAAT guide.
- **747-400 vs 747-8:** Look at the wingtips: the -400 has winglets, the -8 raked tips. The -8 also has chevron exhausts and a longer upper deck on the -8I. Source: Wikipedia 747-8.
- **767-300ER vs 767-400ER:** The -400ER has raked tips, a standard door ahead of the wing, a small extra exit just behind the wing, and no OW exits. Source: Wikipedia 767.
- **777-200ER vs 777-200LR / 777F:** All three are the same length. The -200LR and 777F have raked tips; the 777F has no windows. Sources: ACAP-777B; Wikipedia 777.
- **777-300ER vs 777-9:** The 777-9 has folding wingtip hinges (tips are folded on the ground), larger GE9X nacelles without chevrons, and a longer body (76.7 m against 73.9 m). Source: ACAP-777X.
- **MD-11 vs DC-10:** The MD-11 has winglets and the DC-10 has none; this is the quickest check. The MD-11 is also about 6 m longer, with a smaller tailplane and a reshaped tail cone. Sources: https://www.key.aero/article/whats-difference-between-dc-10-and-md-11 ; Wikipedia MD-11.
- **DC-10-10 vs DC-10-30:** Look for the centreline main gear (on the -30, not the -10). Source: Wikipedia DC-10.
- **MD-80 vs MD-90 vs 717:** Look at the engines. The MD-80 has slim JT8D cigars; the MD-90 and 717 have large round V2500/BR715 nacelles. Then length: the 717 is 37.8 m and the MD-90 46.5 m. Sources: ARG-DC9; ACAPs.
- **MD-87 vs 717:** Both are short with flat tail cones and tall fins. The MD-87 has slim JT8Ds; the 717 has fat BR715s. Source: ARG-DC9.
- **MD-80 / 717 vs Fokker 100:** The Fokker has a blunt tail cone that splits open as an airbrake (with actuator fairings visible), a large triangular dorsal fin, nearly D-shaped cockpit side windows and oval cabin windows. The Douglas types have a pointed or flat tail cone and almost no dorsal fin. Sources: ARG-F28; ARG-DC9.
- **717 vs CRJ900:** The CRJ has winglets, only 4-abreast seating (small, low-set windows), four cockpit windows on the long versions, and much smaller engines. The 717 has no winglets, 5-abreast seating and a longer nose. Sources: ARG-F28 (CRJ notes); Wikipedia 717.
- **737-800 vs MAX 8:** Same length and exits. The MAX has round chevron nacelles mounted further forward, a split AT winglet, and a pointed tail cone. Source: ARG-737.
- **737-700 vs MAX 7:** The -700 has 1 OW exit per side; the MAX 7 has 2, and is 1.9 m longer. Sources: ACAP-737MAX; Wikipedia MAX.
- **MAX 9 vs MAX 10:** The MAX 10 is about 1.6 m longer and has levered main gear, with the wheels set aft of the strut. Both have the mid-exit door. Sources: ACAP-737MAX; ARG-737.
- **MAX 8-200 vs MAX 9:** Both have a mid-exit door behind the wing. The 8-200 is MAX 8 length (39.5 m) and is mostly in Ryanair group colours. Source: ACAP-737MAX §2.7.1.
