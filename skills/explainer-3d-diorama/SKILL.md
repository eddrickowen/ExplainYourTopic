---
name: explainer-3d-diorama
description: Makes calm educational / corporate explainers set in small 3D dioramas — one floating cut-away world block at a time (a core-sample slab, a tile mosaic, a factory island) centred on a seamless parchment or fog ground, a slow orbiting camera that never cuts, soft contact shadows, layered cross-sections, ideas told as physical object swaps (flip-swap, turf peel, mosaic split, rain-and-pile), faceless mannequins, burned-in subtitles or thin HUD callouts, and a calm narrator. Real three.js (WebGL) rendered frame-by-frame inside the engine. Use for "3D diorama explainer", "isometric 3D miniature", "low-poly explainer like Let's Talk About Soil", "clay render corporate explainer like Munters", "museum-miniature / tilt-shift 3D", NGO or science-policy films (soil, water, climate, cities), B2B service or process explainers with a model on a plinth. Builds on explainer-engine.
---
# 3D diorama explainer (parchment low-poly · clay fog)

> `ENGINE` = `engine/` (the **explainer-engine** runtime: renderer, voice, score, QA). Starter assets live in `assets/template/` and `assets/sample/`.

One small world at a time, presented like a museum miniature: a slab of soil with visible strata, a city block, a
garden cut in half to show its layers. It floats centred on a seamless vignetted ground, lit softly from the upper left,
while the camera holds, drifts and occasionally glides to a new framing. Every claim becomes a physical event on the hero
object (it tumbles over and lands as something else, a turf sheet peels back, tiles split away, drops rain into a jar).
Two skins: **parchment low-poly** (flat-shaded facets on a warm radial backdrop, white subtitles: an NGO / science
film) and **clay fog** (white clay in navy fog, thin white HUD callouts: corporate service). Original work only: your own
topic, models, mannequins and organisation; never a client's product cabinet, van livery, logos or partner wall.

## 1. Signature traits
- **One hero diorama, centred** at 40–60 % of frame width on a 30–40° three-quarter view, lots of empty ground around it.
- **Cut-away world block.** Tiles are core samples: coloured top, dark soil sides (topsoil band), floating a little
  above the ground with a soft contact shadow. Cross-sections show strata, roots, pipes, groundwater.
- **Flat-shaded low poly** (icosahedron trees, prism roofs, box cars, faceted lawns with per-face colour noise), or
  matte white clay in fog for the corporate skin.
- **The camera never cuts.** Near-holds (drift ≈ 1°/s) broken up by eased arrival moves; set changes hide inside camera
  moves, flips, splits and the act-break fade to black.
- **Objects act, not people.** Flip-swap, peel, split, rain-and-pile, glow, count. Faceless mannequins appear as "us".
- **Every statistic gets a human-scale proxy** (20 drops into a measuring jar, per person, a city).
- **Minimal text.** One-line burned-in subtitles (parchment) or thin line callouts / counters (clay); never headlines.
- **Calm narration** at 105–135 WPM over an ambient pad bed; physical foley on events.

## 2. Target metrics
QA compares `out/qa/metrics.json` with this table.

| metric | target (60–90 s piece) | reference sample |
|---|---|---|
| cuts_per_min | 0–0.5 | 0.0 |
| scene_changes_per_min | 6–13 | 9.61 |
| scene_len_median s | 3–7 | 2.5 |
| motion_mean / p90 | 6–8.5 / 17–20 | 7.04 / 22.0 |
| hold_frac | 0.11–0.25 | 0.196 |
| colourfulness | 28–32 | 31.9 |
| brightness | 0.54–0.60 | 0.538 |
| dark_frame_frac | 0.08–0.17 | 0.133 |
| WPM overall | 105–135 | 119.4 |
| loudness LUFS | −16 | −16.0 |

## 3. Script formula
| % runtime | beat | sample ("Where the Rain Goes") |
|---|---|---|
| 0–14 % | **Poetic hook in three short sentences** over a dark-to-light reveal | "Rain falls on a city. / On roofs, on roads, on parking lots. / And almost none of it soaks in." |
| 14–26 % | **Statistic with a physical proxy**, one per set, contrasted | "On a forest floor, about one drop in ten runs off. / In a dense city, more than half does." (20 drops → jars at 10 % / 55 %) |
| 26–38 % | **The loss**: list of nouns, one event each, then a dark set | "it picks up oil, tyre dust and fertiliser, / and storm drains carry it, often untreated, into the river." |
| 38–40 % | **Fade to black → the turn** | "But there is a gentle fix." |
| 40–75 % | **How it works**: the object opens (peel → split) into a layered cross-section; one label per spoken noun | "Water pools… Mulch traps the grit. A sandy soil mix filters the rest. Microbes break down oil, and roots take up nutrients. Cleaner water seeps down…" |
| 75–82 % | **Time passes** (day–night, a small character beat) | "In a day or two it's dry again, too soon for mosquitoes to breed." |
| 82–96 % | **Scale up + hope**: the tile becomes one of a mosaic | "One garden is small. Street by street, they make a city a sponge again." |
| 96–100 % | **CTA → paper wipe → end card** (org wordmark, one line) | "It can start with the rain on your own roof." |

- Sentences of 5–12 words; lists delivered noun by noun; statistics only with a proxy and only if verified.
- **Kokoro:** `bm_george` speed **0.95** (≈ 154 wpm while speaking), `lead` 1.0, `tail` 3–4 (end card). Gaps 0.4–0.6 inside a beat, 0.7–0.9 between beats, **1.5 before the turn** (plays over black). Overall ≈ 118 WPM. For the clay / corporate skin use `am_michael` at 1.0 with 0.25–0.4 gaps (≈ 134 WPM).

## 4. Visual system
| role | parchment low-poly | clay fog |
|---|---|---|
| backdrop (CSS radial on the stage) | `#e2d9ad → #d5ca99 → #bfb381 → #9d915f → #8b8050` | `#4a6d92 → #3a5c7e → #2a3c51 → #1b2738` + `FogExp2(0x2c4058, 0.06)` |
| paper mottling | `X.paper('#808080')` overlay blend, 0.55 | same, 0.3 |
| soil / strata | soil `#2e2119`, mid `#3d2c20`, topsoil band `#241a13` | clay grey `#777e83` |
| hero locals | grass `#737d44 / #5f6a35 / #858f52`, leaves `#4e6b2a…#7c8f45`, walls `#e2d8c3`, roofs `#8a5a44 #7b6a5c`, asphalt `#56575a` | white clay `#d6d1cc` |
| cross-section | mulch `#6b4a2f`, sandy soil mix `#a5885a`, gravel `#8d8b84` + pebbles `#c4c0b6`, roots `#e2cfa4`, groundwater `#4a7fa6` | — |
| water | `#4f8cbf` Phong (shininess 90, slight emissive); polluted `#6f6a44` | dark glossy plane with grid |
| one accent | ochre raincoat `#c49a35` / warm windows at night `#f2c37a` | emissive windows `#f1c27a`, warning red `#c0392b` |
| dark sets | shade layer `#15120d` at 0.86 (storm, underground, night) | night navy `#1b2d3e` |
| text | white Inter 500: subtitles 36 px at y 1004, labels 34 px | white Inter/Montserrat 500 HUD numbers 30–36 px |

Light: hemisphere (sky `#fff3dc`, ground `#6d5e40`, 1.45) + one shadow-casting key from the upper left (az −40°, el 52°, 2.6) + a cool fill. PCF shadows, radius 5, 2048 map; the shadow frustum follows the camera target.

## 5. Characters & objects (`assets/template/kit.js` → `const D = await DIO.init(X, {skin})`)
| builder | what it makes |
|---|---|
| `D.tile({w,d,h,top,soil,bands})` | core-sample slab, top at y = 0; `.userData.body` |
| `D.tree({seed,h,kind,crowns})` | trunk + 1–3 jittered icosahedron crowns or a 2-cone conifer |
| `D.house({w,d,h,flat,floors,cols,winW,winH,roofMat})` | box + extruded gable (or flat roof), window grid in `D.windowMat` |
| `D.car({color,s,ry})`, `D.cloud({seed,n,size})`, `D.plant({kind:'grass'|'flower'|'reed'|'shrub'})` | props |
| `D.mannequin({coat,trousers,s})` | faceless low-poly person (≈ 0.18 u tall), `.userData.body/head` for idle sway |
| `D.jar({h,r,glass})` → `{group,set(level)}` | measuring jar with a half mark: the statistic proxy |
| `D.dropGeo(size)`, `D.waterMat()`, `D.blob(w,d)` | teardrop lathe, water material, soft contact shadow |
| `D.box`, `D.mesh`, `D.group`, `D.mat(color,{phong,basic,opacity,unique,emissive})`, `D.jitter(geo,amt,seed)` | low-level |

Rules: chunky, ≤ 50 k triangles and ≤ 2–3 k draw calls per frame on an iGPU, flat shading everywhere, per-face colour noise on big surfaces, people small and faceless, the hero object is the actor. Use `{unique:true}` for any material you animate.

## 6. Motion grammar
**Everything is a function of t.** `D.anim(obj, {'position.y': [[t, v, ease], …], scale: […], visible: […], color: [[t,[r,g,b]]]})`, `D.track(keys)`, `D.prog(t,t0,t1,ease)`, `D.onFrame(fn)`. Keys hold outside their range; the ease shapes the segment arriving at a key. Colours are sRGB triplets.

**Camera** (`D.camKeys` over `D.rig {az, el, r, tx, ty, tz, fov, keyAz, shadowSize}`), written as a path of states:
- **near-hold drift**: `none`, 40 % of written travel while a line plays (gives 15–20 % holds)
- **arrival**: `power3.inOut`, 0.8–1.2 s, landing 0.1–0.2 s after the stressed word
- **reveal / pull-back / crane**: `power2.inOut` or `sine.inOut`, 1.6–2.8 s
- **push into a cut face**: `power2.inOut`, 1.5–2 s

## 7. Build recipe
1. Copy `assets/template/` to the project (it carries `vendor/three.module.min.js` r170 and `kit.js`).
2. Write `script.json` (beat map §3), then run `engine/make.sh <proj> --draft --workers 2` once to generate `data/vo.json`.
3. In `scene.js`, read every time from words (`X.word`), build each diorama once, give each a visibility window (`D.onFrame(t => g.visible = …)` / `D.window`), and move the ground (`D.anim(D.ground, {'position.y': …})`) to sit 0.2 below the current slab.
4. Write the camera as one `camPath` of states: arrival per claim, drift between.
5. Looks over time: `D.fade`, `D.shade`, `D.light`, `D.night`.
6. Labels (`D.label`) and `D.subtitles({size: 36, top: 1004, until})` last; then `X.end(END)`.
7. Export stills at every beat: `node engine/render.js <proj> --stills …`, then `engine/make.sh <proj> --draft --skip-tts`, measure with `engine/qa/analyze_video.py`, then full render with `--workers 2`.
