# Multi-Layer, Logic-First & Cinema-Overlay Explainer Spec (v3-beta)

An agent-executable production specification for building high-contrast, multi-layer animated explainers on `explainer-engine` (`kit.js` + GSAP + FFmpeg). Designed to generalize across **any topic** (engineering, science, biology, architecture, space) while enforcing **real-world technical logic**, **perspective integrity**, **100% living object sub-parts**, and **scene-aware movie overlays**.

> **EXECUTION ORDER:** Follow **Phase 0 → Phase 5 strictly in sequence**. Never skip Phase 0 (Logic Audit) or Phase 5 (Still QA Gate).

## PHASE 0: Mandatory Engineering, Logic & Scale Audit (GATE BEFORE CODING)

Before writing a single line of `scene.js`, write a short internal **Logic Spec** verifying these 4 hard rules:

1. **Real-World Proportions & Physical Flow:** Research or verify the actual mechanism before drawing. Never distort engineering reality for visual symmetry.

   * *Example (Septic Tank):* Divider wall sits at **\~2/3 primary / \~1/3 secondary** (not 50/50). Thick scum & sludge stay trapped in Chamber 1; a mid-depth baffle transfer slot passes mostly clarified effluent into Chamber 2.

2. **Scale Honesty (No Macro-Micro Mixing):** Never place microscopic entities (bacteria, atoms, viruses, molecules) floating at full-scale inside macro structures (buildings, concrete tanks, organs).

   * *Required Pattern:* Show microscopic elements inside a dedicated **Magnified Microscope Callout Bubble** (circular clipped zoom lens + glowing ring + pointer line anchored to the exact zone).

3. **Perspective Integrity (No Broken Pseudo-3D):** Never bolt a flat front-facing 2D facade onto an angled fake-3D side wall without a true projection. Choose **one** consistent projection for architectural/mechanical heroes:

   * **Orthographic Architectural Cutaway** (clean flat front elevation; all depth comes from parallax planes, lighting, and cutaway layers), **OR**

   * **Strict 30° Isometric Grid**, **OR**

   * **3D-into-2D Hybrid** (cel-shaded/rim-lit real 3D model rendered via Three.js/Blender and composited onto `p3`).

4. **Habitat & Environment Logic:** Every parallax plane (`p0`–`p4`) must belong to its true physical zone.

   * *Example:* Surface characters and plants stay strictly **above ground**. Subterranean `p4` foreground framing uses **geological layers** (faceted rock strata, roots, clay, gravel)—never surface ferns submerged in an aquifer.

## PHASE 1: 5-Plane Parallax Stack & Topic-Adaptive Palette

Every beat must maintain **5 independent parallax depth planes (`p0`–`p4`)** on `K.rig(g, keys).plane(depth)` with distinct lightness bands and separation cues (mist, rim light, or contact shadow).

| Plane | Depth | Role | Tonal & Separation Rule | 
| ----- | ----- | ----- | ----- | 
| **`p0` Deep Backdrop** | `0.08–0.12` | Sky/void, deep soil strata, or aquifer depth | Darkest radial/linear base; low contrast so hero silhouettes read instantly. | 
| **`p1` Far Layer** | `0.22–0.32` | Far mountains, distant structures, gravel bedding, background elements | Muted mid-dark tone + **atmospheric mist/haze strip** in front to separate from `p2`. | 
| **`p2` Midground** | `0.45–0.62` | Mid ridges, cutaway tank/machine outer shell, pipes, orbital/energy rings | Mid-saturation tone + **4–6px directional rim highlights** facing the light source. | 
| **`p3` Hero Plane** | `0.84–1.00` | Main subject, cutaway interior, fluid layers, character/guide, callout pills | Highest contrast & brightest accents + dark contact shadows (`opacity: 0.72–0.78`). | 
| **`p4` Foreground** | `1.35–1.48` | Corner framing matched to the zone (surface outcrops/foliage OR bedrock/roots) | Dark sculpted multi-facet framing (never flat `#000`) with subtle rim highlights; must stay clear of subtitles and hero faces. | 

**Topic-Adaptive Palette Rule:** Do not default blindly to purple space. Define 4 intentional color roles for your channel/topic (e.g., *Midnight Slate + Warm Terracotta/Copper + Electric Cyan* for engineering, or *Deep Indigo + Emerald + Warm Amber* for nature/science).

## PHASE 2: Typed Semantic Multi-Layer Objects & 100% Living Sub-Parts

Every hero, secondary, and background prop must be instantiated by a **named semantic builder function** following two contracts:

1. **Multi-Layer Anatomy (`>= 3` Internal Layers, Zero Pitch-Black Blobs):** Every builder must include (a) base form/material, (b) surface detail/texture (craters, shingles, concrete aggregate, gravel facets, geological bands, mullions), and (c) directional lighting (shadowed plane/terminator + crisp sunlit/starlit rim).

2. **100% Living Sub-Part Contract (`X.every(t)`):** Audit every sub-part of every builder. If a sub-part naturally emits light, moves, flows, or reacts in reality, it **must animate continuously**—never leave luminous or physical sub-parts static.

### Generalizable Builder Blueprints (Adapt to Any Topic)

| Archetype | Required Internal Layers | Required Living Sub-Part FX (`X.every(t)`) | 
| ----- | ----- | ----- | 
| **Character / Guide** | Layered body/shade/rim, blinking eyes, expressive tilt/arm, signature light/tool (e.g., lantern antenna or scanner drone) | Swaying light/antenna (`±5°`), rotating light rays, expanding pulse ring, rising sparks, breathing ground light pool | 
| **Building / Machine** | Strict orthographic or 3D-hybrid shell, beveled roof/casing, material texture, recessed windows/vents, foundation | Flickering interior window light, porch/status lamp rays, rising chimney smoke or exhaust wisps, moving gauges/gears | 
| **Fluid / Energy Chamber** | Clipped interior cavity, physically accurate separated layers, baffles/pipes, directional flow indicators | Wave bobbing on top surfaces, scrolling `stroke-dashoffset` flow lines, rising bubbles/sparks, shimmering reflections | 
| **Microscopic Callout Lens** | Circular clipped zoom bubble, glowing outer ring, dashed pointer anchored to macro zone, distinct microbe/particle shapes | Swimming/oscillating microbes or particles, pulsing nuclei, subtle lens scan shimmer (never mixed at macro scale) | 
| **Terrain / Rocks / Flora** | Multi-faceted slopes/stones (lit + mid + shadow planes + rim, never `#000`), snow/soil/gravel strata | Shimmering ridge/rim glints, drifting mist ribbons, swaying foliage fronds, rising pollen/firefly motes | 

## PHASE 3: Scene-Aware Movie Overlays (`fxLayer`)

Wrap all scenes inside a root `<g id="stage">` so camera shake **never** moves static cinema bars or subtitles. Stack strictly in this order: `<g id="stage">` → `<g id="fxLayer">` → HTML Subtitles.

| Overlay | Placement & Scene-Driven Trigger | 
| ----- | ----- | 
| **2.35:1 Cinema Letterbox** | Global fixed matte bars (`top: 0..60px`, `bottom: 970..1080px`, `1px` inner edge line at `0.12` opacity). Center subtitles cleanly inside the bottom bar (`top: 1002px`). | 
| **Dynamic Focus / Pressure Vignette (`#dynVig`)** | Animate radial gradient `(cx, cy, r)` per beat: shift `(cx, cy)` onto the active hero in establishing shots; shrink `r` (`74% → 48%`) during tension/climax beats to funnel viewer attention. | 
| **Edge Light-Burn / Rim Glow** | Subtle warm vintage film edge burn on establishing shots; brief thematic rim glow (molten orange for heat/impact, emerald-cyan for clean/nature) on key reveals. | 
| **Anamorphic Flare & Dust Bokeh** | Horizontal light streak tracking the primary luminous source per beat + 20–24 softly drifting out-of-focus dust motes. | 
| **Glitch, RGB Split & Camera Shake** | Use **sparingly** as dramatic punctuation only: Cut/Dive transition (brief RGB edge split + optical flash), Climax beat (`0.35s` horizontal RGB slice-shift + scanlines + micro shake), Impact beat (`±10–14px` damped shake + 2-frame chromatic shock). | 

## PHASE 4: Physics-Synced Timing & FFmpeg Cinema Post-Pass

### 1. Exact Surface-Contact Math (`tHit`)

Never eyeball when a falling or moving object touches a surface. Solve `tHit` from the exact GSAP easing curve before placing impact FX or SFX:

* `power1.in` = quadratic ($u^2$) → $u = \sqrt{\Delta y / D}$

* `power2.in` = **cubic (**$u^3$**)** → $u = (\Delta y / D)^{1/3}$

* `power3.in` = quartic ($u^4$) → $u = (\Delta y / D)^{1/4}$

Lock **all** impact responses—shockwaves, ripples, ejecta sparks, camera shake, glitch pulse, and `X.sfx(tHit, 'thud')`—to `tHit`. Whenever any `X.sfx(...)` timestamp changes, re-run `--cues` and `sound.py` (`-15 LUFS`) before rendering video.

### 2. FFmpeg Cinema Finishing Pass (Bloom + Color Grade + 35mm Grain)

Render raw 24 fps H.264 at `--crf 16`, then run this finishing pass to add highlight halation, balanced filmic contrast (rich deep shadows, clean neutral whites), and organic temporal grain:

```
VF="split[base][hi];[hi]lutyuv=y='if(gt(val,188),(val-188)*3.0,0)':u=128:v=128,gblur=sigma=14[bloom];\
[base][bloom]blend=all_mode=screen:all_opacity=0.22,\
colorbalance=rs=-0.02:gs=-0.01:bs=0.05:rm=0.01:gm=0.00:bm=0.02:rh=0.00:gh=0.01:bh=0.02,\
eq=contrast=1.06:saturation=1.12:brightness=0.01,noise=alls=4:allf=t+u"

ffmpeg -y -i raw.mp4 -vf "$VF" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4

```

## PHASE 5: Mandatory Pre-Render Visual QA Gate (PASS / FAIL)

Before running the full 24 fps render, export `--stills` (1 per beat + `tHit - 0.08s` + `tHit + 0.07s`) and visually inspect every still. **FAIL = fix and re-check before rendering:**

* \[ \] **Logic & Proportions:** Do chamber ratios, fluid/mechanical flows, and habitats match real-world physics from Phase 0?

* \[ \] **Scale & Perspective:** Are microscopic elements isolated in a zoom bubble? Are buildings/machines free of broken fake-3D angles?

* \[ \] **Headroom & Clearance:** Are all character tops/antennas cleanly below the `60px` top letterbox bar? Zero overlaps between callout pills and props/rocks?

* \[ \] **Exact Impact Sync:** Does `tHit - 0.08s` show **zero** impact FX, and `tHit + 0.07s` show impact FX firing right on surface contact?

* \[ \] **Depth & Overlays:** Are all 5 parallax planes (`p0`–`p4`) visually distinct, living sub-parts visibly lit/active, and subtitles razor-sharp inside the bottom cinema bar?

## Master Prompt Template (v3-beta)

> Produce an animated explainer on **\[TOPIC\]** using `explainer-engine` (`kit.js`) by strictly following `kurzgesagt-multilayer-guide-v3-beta.md` in order (**Phase 0 → Phase 5**).
>
> 1. **Phase 0 (Logic Audit):** Verify real-world proportions, flow, scale honesty (use a magnified zoom bubble for anything microscopic), consistent perspective (pure orthographic cutaway, strict 30° isometric, or 3D-into-2D hybrid—no broken fake-3D), and habitat logic (no surface plants underground).
>
> 2. **Phase 1–2 (5-Plane Depth & Living Objects):** Build 5 high-contrast parallax planes (`p0`–`p4`) per beat with a topic-fitted palette, typed multi-layer semantic builders (zero pitch-black blobs), and 100% living `X.every(t)` animations on every luminous or physical sub-part.
>
> 3. **Phase 3–4 (Overlays, Sync & Grade):** Wrap scenes in `<g id="stage">`, layer `<g id="fxLayer">` above it (2.35:1 cinema letterbox with subtitles in bottom bar, dynamic focus/pressure vignette, vintage/thematic edge glow, anamorphic flare, bokeh motes, and beat-specific RGB glitch + camera shake), compute exact `tHit` from GSAP easing powers, sync `--cues` + `sound.py` (`-15 LUFS`), and finish with the FFmpeg bloom/grading/35mm-grain pass.
>
> 4. **Phase 5 (QA Gate):** Export and inspect per-beat plus pre-contact/contact stills (`--stills`) and pass all 5 QA checks before the final 24 fps render.