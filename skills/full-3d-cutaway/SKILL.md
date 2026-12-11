---
name: full-3d-cutaway
description: Universal full-environment 3D cutaway animated explainer style with 5-layer depth (p0-p4), compound 3D shapes, flush Z-plane contact, continuous 1-take camera, 3D hovering Scanner Drone with quaternion-aimed X-ray beam, vibrant 2D cinema HUD, and 6-point pre-render QA gate. Builds on explainer-engine.
---

# Full-Environment 3D Cutaway Explainer Spec (Style 3 — Universal Foundation v1)

A **topic-agnostic, agent-executable production specification** for building **full-environment, edge-to-edge 3D cutaway animated explainers with 2D cinema HUD overlays** on `explainer-engine` (`Three.js` + `SVG` + `GSAP` + `FFmpeg`).

Designed so any AI agent can produce **almost any YouTube explainer topic**—civil engineering, energy plants, cities, nature/geology, factories, vehicles, or biology—while preserving the exact same visual foundation: **zero blank voids, compound detailed 3D shapes, strict 5-layer depth, real-world logic, continuous 1-take camera choreography, non-monotonous living motion, a true 3D Scanner Drone with precision-aimed X-ray beam, and high-contrast cinema HUD overlays**.

> **EXECUTION ORDER:** Follow **Phase 0 → Phase 5 strictly in sequence**. Never skip Phase 0 (Logic & Contact Audit) or Phase 5 (Multi-Timestamp Still QA Gate & Self-Correction).

## PHASE 0: Universal Logic, Scale, Habitat & Flush-Contact Audit (GATE BEFORE CODING)

Before writing a single line of `scene.js`, research the real mechanism and write a short internal **Logic Spec** verifying all 5 rules:

1. **Real-World Proportions & Continuous Physical Flow:** Verify how the real system is built and how matter, fluid, energy, or signals travel from input to output. Never distort engineering reality for lazy symmetry, and never leave solid unexplained walls between connected stages—every transfer must be visibly bridged (e.g., exposed cutaway pipes, ducts, cables, valves, or conduits).

   * *Example:* In a septic system, the baffle sits at **\~2/3 primary / \~1/3 secondary** (not 50/50), scum/sludge stay trapped in Chamber 1, and a visible cutaway bridge pipe links Chamber 2 into the drainfield. In a geothermal plant, injection and production wells must reach the heat reservoir separately, not share one tube.

2. **Scale Honesty (No Macro-Micro Mixing):** Never float microscopic entities (bacteria, atoms, electrons, cells, molecules) at giant cartoon scale inside macro structures.

   * *Required Pattern:* Show subtle ambient 3D particles/motes inside the macro medium, and isolate the detailed microscopic view inside a **Magnified Zoom Bubble (`400×` / `1000×` circular clipped 2D SVG lens + rotating reticle + 3D-tracked dashed pointer)** anchored to the exact macro zone.

3. **Flush-Contact & Zero-Floating-Geometry Rule (Z-Plane Alignment Contract):** Every stacked structural, geological, or organic object must physically rest on its supporting surface at the **exact same Z-depth**.

   * *Critical Failure to Prevent:* Never recess a supporting base (soil, sand, floor slab, bedrock) behind the front Z-depth of objects resting on top of it—that leaves objects floating in air and casting detached void shadows.

   * *Continuous Anchoring:* Any subterranean or internal extension (tree roots, building pilings, drain pipes, power cables) must start directly beneath its visible parent object at the exact same `(X, Z)` and emerge cleanly—never poking out mid-wall from nowhere.

4. **Habitat & Zone Logic:** Every prop, creature, plant, or texture must belong physically to its zone. Never place surface vegetation, outdoor animals, or decorative clutter inside sealed underground, industrial, or vacuum zones.

5. **Zero Blank Studio Void (Full Edge-to-Edge World):** Never float an isolated diorama slab in empty black, gray, or parchment void. Both the upper environment (sky/ceiling/atmosphere) and the lower cross-section (strata/foundation/bedrock) must span edge-to-edge (`width ≥ 54 units`) across the widest establishing and pullback shots.

## PHASE 1: Universal 5-Layer 3D Environment (`p0`–`p4`) & Continuous 1-Take Camera

### 1. Required HTML Layer Stack (`index.html`)

Stack strictly in this z-order inside `#stage` (`1920×1080`):

1. **`<canvas id="c3d">` (`z-index: 1`)** — Full-bleed opaque Three.js WebGL renderer (`antialias: true, preserveDrawingBuffer: true`, `PCFSoftShadowMap`, `SRGBColorSpace`), driven deterministically inside `X.every(t)` via `renderer.render(scene, camera)` (never `requestAnimationFrame`).

2. **`#svgFg` (`z-index: 2`)** — 2D Cinema HUD overlay: 3D-projected color-coded HUD pills + leader lines, circular zoom/microscope inset, radial vignette, thematic rim glow, and fixed 2.35:1 cinema letterbox bars (`#fxLayer`).

3. **HTML Subtitles (`z-index: 10`)** — Centered cleanly inside the bottom 2.35:1 cinema letterbox bar (`top: 998px`).

### 2. Mandatory 5-Layer Spatial Depth Stack (`p0` → `p4`) Inside Unified 3D World Space

Every topic—whether outdoor landscape, city street, factory cross-section, ocean floor, or planetary crust—must separate depth into **5 distinct Z-bands** with atmospheric color separation (`scene.fog = new THREE.FogExp2(horizonHex, 0.014)`):

| Layer | Z-Depth Band | Universal Role & Framing Rule | 
| ----- | ----- | ----- | 
| **`p0` Far Backdrop / Sky** | `Z = -38 .. -28` | Large vertical gradient `CanvasTexture` (`140×62`, `fog: false`) establishing mood/time of day, plus focal sky/far elements (moon/sun + halo, 50+ twinkling stars, or distant atmospheric glow) placed inside the **visible upper frame band** (`Y = 5.2 .. 12.0`). | 
| **`p1` Distant Horizon** | `Z = -26 .. -19` | Low-contrast distant silhouettes (mountain peaks, city skyline, clouds, distant ridges) kept **low enough** that `p0` sky and celestial elements breathe cleanly above them without being cropped by the top cinema bar. | 
| **`p2` Midground Context** | `Z = -18 .. -8` | Smooth rolling hills, neighboring blocks, or mid-distance terrain (`SphereGeometry` scaled wide & low, e.g., `scale(1.9, 0.42, 0.95)`) softly muted by `FogExp2` so the foreground hero pops. | 
| **`p3` Surface Site & Props** | `Z = -4.0 .. +2.5` | Hero exterior structure(s), ground surface, pathways/roads, boundary fences/walls, warm practical lights, swaying foliage/trees, and ambient atmospheric particles (fireflies, dust motes, steam). | 
| **`p4` Front Cutaway Plane** | `Z = +1.2 .. +3.25` | The primary educational cross-section flush at `Z = +3.20`: organic top edge lip, stratified subsurface layers, exposed cutaway conduits/chambers, flush supporting beds (`Z = 3.16`), active flow/droplets (`Z = 3.22`), and deep base strata extending past the bottom of the frame. | 

### 3. Continuous 1-Take Camera Choreography & Exact `proj2D()` Lock

* **Zero Hard Cuts (Single Continuous Take):** Move the camera fluidly from wide establishing → beat-by-beat cutaway close-ups → wide resolution pullback using keyframed spherical-orbit + target-glide tracks (`camAz`, `camEl`, `camDist`, `camTx`, `camTy`, `camTz`) evaluated via `evalTrack(keys, t)`. Use `easeInOutCubic` for beat-to-beat glides and gentle `'linear'` drift during explanation holds so the camera never feels frozen or robotic.

* **Sky-Breathing Elevation Rule:** Keep wide establishing and pullback camera pitch gentle (`camEl ≈ 0.08–0.10`, `camTy ≈ 1.40–1.50`) so `p0` sky, `p1` horizon, `p3` surface, and `p4` cutaway all balance cleanly inside the 2.35:1 cinema frame.

* **Exact 3D-to-2D Projection Helper (`proj2D`):** Every frame, immediately after `camera.updateMatrixWorld()`, project exact 3D world anchors into `1920×1080` SVG coordinates so every 2D HUD leader line stays welded to its 3D target with zero drift:

  ```
  function proj2D(x, y, z, obj = null) {
    _projV.set(x, y, z);
    if (obj) obj.localToWorld(_projV);
    _projV.project(camera);
    return { x: (_projV.x * 0.5 + 0.5) * 1920, y: (-_projV.y * 0.5 + 0.5) * 1080 };
  }
  
  ```

## PHASE 2: Universal Shape Detailing, Stratified Materials & Living Motion

### 1. The Compound Shape & Detailing Rule (NEVER Primitive Boxes)

Never represent a real-world object as a single flat box, cylinder, or green rectangle. Construct **every** hero structure, machine, terrain surface, and natural feature using this 4-step compound formula:

1. **Accurate Primary Silhouette:** Start with the real-world silhouette and proportions (e.g., pitched roof with overhang + side wing, cylindrical turbine housing, asymmetric 2/3-vs-1/3 chamber).

2. **Structural Trim, Caps & Connectors:** Add contrasting secondary geometry that gives scale—foundations, fascia trim, flange collars/copper rings around pipe joints, mortar caps, bolted inspection lids, railings, or rivets.

3. **Mandatory Surface Sub-Shapes, Facade Cladding & Recessed Openings (Applies to ALL Hero Shapes):** Never leave any hero wall, tower tier, machine housing, or vehicle as a smooth plain primitive (`BoxGeometry` / `CylinderGeometry`). Every hero object must include **visible real-world sub-shapes** matching its physical counterpart:

   * *Architecture / Towers / Landmarks:* Vertical mullions/fins (`≥ 3` per face), horizontal floor/spandrel bands + lit window strips (`≥ 1` band every `0.35–0.50` units of height), observation/mechanical rings, terrace parapets, and a recessed glazed lobby + entrance canopy with columns:

     ```
     // Procedural facade sub-shape loop (apply to every building/tower tier)
     [-w * 0.34, 0, w * 0.34].forEach((mx) => {
       const fin = new THREE.Mesh(new THREE.BoxGeometry(0.032, h, d + 0.035), ribMat);
       fin.position.set(mx, h / 2, zOff); wg.add(fin);
     });
     for (let fl = 1; fl <= Math.floor((h - 0.25) / 0.36); fl++) {
       const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.025, 0.055, d + 0.025), spandrelMat);
       band.position.set(0, fl * 0.36, zOff); wg.add(band);
       if (fl % 2 === 0) {
         const win = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, 0.075, d + 0.015), litWinMat);
         win.position.set(0, fl * 0.36 + 0.11, zOff); wg.add(win);
       }
     }
     ```

   * *Industrial / Machines / Vehicles:* Flanges, bolted collars, cooling fins, recessed vents/grilles, pressure gauges, pipe joints, and structural ribs.

   * *Nature / Biology / Geology:* Branching roots/vessels, layered bark/membrane shells, and surface micro-relief.

4. **Organic Edge Transitions & Micro-Scatter (Anti-Flat Rule):**

   * *Natural Surfaces:* Layer a base ground plane + an **overhanging cut edge lip** along `Z = +3.16` (overlapping flattened faceted shapes) + undulating multi-tone terrain patches + **80–120+ scattered micro-props** (wind-swaying 3-blade grass tufts, wildflowers, pebbles, gravel grains, boulders).

   * *Underground / Internal Strata:* Break solid cross-sections into at least **3–4 color-separated strata** (e.g., topsoil, subsoil, lower clay, bedrock—or steel shell, insulation, core, casing) accented with 25–35+ embedded surface rocks/fasteners protruding slightly (`Z = 3.17–3.18`) across solid cutaway walls. Ensure all strata fit cleanly inside the underground camera frame so deeper layers (like bedrock) are never cropped off.

5. **True X-Ray Cutaway Window (Zero Empty Black Holes):** When revealing deep 3D multi-row structures inside earth, rock, or casing (such as foundation piles, roots, or buried conduits), **never** carve out an empty black void around them. Keep solid backing strata behind the structure and place a **translucent X-ray front slice** (`MeshStandardMaterial({ transparent: true, opacity: 0.42, depthWrite: false })`) across the cutaway window so the surrounding dirt/rock visibly wraps every 3D depth row.

### 2. Stylized Flat-Shaded PBR Look & 3-Point Lighting Rig

* **Materials:** Use `MeshStandardMaterial({ flatShading: true, roughness: 0.74–0.94, metalness: 0.04 })` for tactile low-poly craft, paired with `MeshPhysicalMaterial({ transparent: true, opacity: 0.44–0.80, roughness: 0.12–0.20 })` for glass cutaway tubes, liquids, and glowing reservoirs.

* **3-Point + Rim Lighting Rig:**

  * Cool-sky / dark-ground `HemisphereLight(0xB8D4FF, 0x1E293B, 1.15)`

  * Warm directional key light (`0xFFEBD2`, intensity `2.35`, `castShadow: true`, `2048×2048` shadow map, `bias: -0.0006`)

  * Electric Cyan back-right rim light (`0x38BDF8`, intensity `1.25`) + warm front bounce (`0xFDBA74`, intensity `0.50`) so silhouettes separate cleanly from dark backgrounds.

### 3. The 3-Tier Living Motion Contract (`X.every(t)`)

Never leave a beat monotonous with only a slow camera pan. Every frame must layer **three simultaneous tiers of deterministic motion**:

* **Tier 1 (Camera Choreography):** Eased beat transitions + subtle continuous drift.

* **Tier 2 (Ambient Environment Life):** Phase-offset wind sway on trees and micro-tufts (`Math.sin(t * spd + ph)`), twinkling stars, drifting clouds, bobbing fireflies/dust motes, gently flickering warm windows/lamps, curling rising smoke/steam puffs.

* **Tier 3 (Active Mechanism & Process Flow):** Streaming pulses along `CatmullRomCurve3` pipes/conduits, bobbing floating layers, sloshing liquid surfaces, rising bubbles, swimming ambient motes, pulsing outlets, percolating particles, exact-contact gravity drops + splashes, and glowing state-change feedback (e.g., roots or circuits illuminating when energy/clean water arrives).

## PHASE 3: True 3D Scanner Drone, Aimed X-Ray Beam & Vibrant 2D Cinema HUD

### 1. True 3D Hovering Scanner Drone + Quaternion-Aimed Volumetric X-Ray Cone

Build the guide drone inside the **same 3D world space** (`droneG`) so it shares scene lighting, shadows, and 1-take camera parallax:

* **3D Build:** Matte dark chassis + dome + glowing cyan front visor + gimballed underside emitter lens + 4 angled arms with 4 counter-rotating glowing cyan rotor discs (`r.rotation.y = t * ±28`), plus subtle hover bob and banking tilt.

* **Precision-Aimed Volumetric X-Ray Beam (Never Scans Empty Space):** Build an open unit-height cone (`ConeGeometry(0.65, 1.0, 20, 1, true)`) with its **apex at `(0,0,0)`** extending along `+Y`. Every frame, orient and scale it directly from the drone's emitter lens (`_dPos`) onto the exact 3D world coordinates of the active beat's mechanism (`_tPos`), placing a pulsing **3D Scan Ring** directly on the target surface:

  ```
  _dirV.subVectors(_tPos, _dPos);
  xrayBeam.position.copy(_dPos);
  xrayBeam.quaternion.setFromUnitVectors(_upY, _dirV.clone().normalize());
  xrayBeam.scale.set(0.75, _dirV.length(), 0.75);
  scanRing.position.set(tgtX, tgtY, tgtZ + 0.06);
  
  ```

* **HUD Clearance Rule:** Keyframe the drone into open negative space adjacent to each beat's hero so it never overlaps any 2D HUD pill or blocks the cutaway flow.

### 2. High-Contrast, Color-Coded 2D Cinema HUD (`#svgFg`)

* **HUD Callout Pills:** Bold **`22px` (`font-weight: 800`)** white text inside **`50px`-tall saturated color-coded pills** with `2.5px` bright borders and generous width (`Math.max(154, text.length * 16.0 + 54)`):

  * *Primary / Structural / Heat:* Warm Terracotta (`#EA580C`)

  * *Fluid / Clean Flow / Airflow:* Electric Blue / Cyan (`#0284C7` / `#0891B2`)

  * *Organic / Filter / Active Zone:* Golden Amber (`#D97706`)

  * *Heavy / Sediment / Core:* Copper Brown (`#9A3412`)

  * *Bio / Clean Output / Nature:* Vibrant Emerald (`#059669`)

* **Subtitles:** Render at **`42px` bold (`700`)** centered inside the bottom 2.35:1 letterbox bar (`top: 998px`) with **keyword color highlighting** (`#38BDF8` Cyan, `#FBBF24` Amber, `#FDE047` Yellow, `#34D399` Emerald).

* **Cinema Framing (`#fxLayer`):** Fixed 2.35:1 top (`0..60px`) and bottom (`980..1080px`) letterbox mattes (`#04070E`), radial vignette (`#vigGrad`), and thematic resolution rim glow (`#emGlow`).

## PHASE 4: Exact Physics-Contact Math (`tHit`) & FFmpeg Cinema Finishing Pass

1. **Exact Surface-Contact Math:** Solve impact timestamp `tHit` directly from the motion equation before placing splash rings, impact sparks, state-change glows, or `X.sfx(tHit, ...)`:

   * Quadratic gravity (`du * du`): `y = lerp(yStart, yHit, du * du)` → contact occurs at exact `tHit = tStart + dur + delay`.

   * Place cutaway droplets/impacts on the front cutaway plane (`Z = 3.22`) so they remain 100% visible across flush supporting layers.

   * Re-run `--cues` and `sound.py` (`-15 LUFS`) whenever any SFX timestamp changes.

2. **FFmpeg Cinema Finishing Pass:** Render raw 24 fps H.264 at `--crf 16`, then run highlight bloom + balanced filmic color grade + subtle 35mm temporal grain:

   ```
   VF="split[base][hi];[hi]lutyuv=y='if(gt(val,188),(val-188)*3.0,0)':u=128:v=128,gblur=sigma=14[bloom];\
   [base][bloom]blend=all_mode=screen:all_opacity=0.22,\
   colorbalance=rs=-0.02:gs=-0.01:bs=0.05:rm=0.01:gm=0.00:bm=0.02:rh=0.00:gh=0.01:bh=0.02,\
   eq=contrast=1.06:saturation=1.12:brightness=0.01,noise=alls=4:allf=t+u"
   
   ffmpeg -y -i raw.mp4 -vf "$VF" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4
   
   ```

## PHASE 5: Mandatory Pre-Render QA Gate & Self-Correction Playbook

Before running the full 24 fps render, export `--stills` covering **Beat 1 establishing**, **Beat 2 close-up cutaway**, **Beat 3 pre-contact** (`tHit - 0.10s`), **Beat 3 post-contact** (`tHit + 0.25s`), and **wide pullback** (`END - 0.60s`), and visually inspect every frame.

### 1. 6-Point PASS / FAIL Checklist

* \[ \] **Zero Blank Space & Visible Sky Band:** Do wide shots fill 100% of the frame edge-to-edge with all 5 depth layers (`p0`–`p4`) clearly readable?

* \[ \] **Compound Shapes, Facade Sub-Shapes & True X-Ray Soil:** Do ALL hero buildings/machines have visible real-world sub-shapes (vertical mullions/ribs, horizontal floor/window bands, flanges, recessed canopies—zero smooth windowless boxes), and do cutaway internals sit inside solid/translucent X-ray strata (zero empty black holes)?

* \[ \] **Flush Contact & Zero Floating Geometry:** Does every stacked layer physically rest on its support at the same Z-depth (`Z = 3.16`) with zero hollow gap shadows, and do roots/pipes connect directly to their parent objects?

* \[ \] **True 3D Drone & Volumetric X-Ray Lock:** Is the 3D Scanner Drone clear of all HUD pills, with its X-ray cone and scan ring landing dead-on the active mechanism?

* \[ \] **Engineering Logic, Continuous Flow & Scale Honesty:** Are real-world proportions accurate, all connected chambers visibly bridged, and microscopic elements isolated in the `400×` zoom bubble?

* \[ \] **Vibrant HUD & Exact Impact Sync:** Are pills `22px` bold with zero overlap, subtitles `42px` keyword-highlighted, `tHit - 0.10s` free of premature splashes, and `tHit + 0.25s` firing dead-on contact?

### 2. Universal Self-Correction Playbook (`Symptom → Root Cause → Exact Fix`)

If any QA still fails, diagnose and patch using this table, then re-render `--stills` until all 6 checks PASS:

| Visual Failure Symptom | Root Cause | Exact Fix | 
| ----- | ----- | ----- | 
| **Blank empty space around the edges** | Cutaway slab is too narrow (`width < 40`) or sky backdrop is missing. | Extend ground, strata, and aquifer to `width ≥ 54`; add `140×62` gradient sky backdrop (`Z = -38`) + `FogExp2`. | 
| **Sky, moon, or stars are cropped off** | Midground hills/mountains are too tall or `camEl` pitch is too steep. | Lower `camEl` to `0.08–0.10`, raise `camTy` slightly (`1.4–1.5`), flatten hills (`scale.y ≈ 0.42`), place moon/stars at `Y = 5.2..11.0`. | 
| **Objects look flat, boxy, or "toy-like"** | Built from smooth primitive boxes without facade sub-shapes, trim, or scatter. | Add vertical mullions/ribs, horizontal spandrel + lit window bands (`0.36u` step), recessed canopies/openings, overhanging cut-edge lip (`Z = 3.16`), and 80+ micro-props. |
| **Cutaway piles/internals float in an empty hole** | Surrounding soil/casing was deleted instead of using an X-ray slice. | Keep solid backing strata behind the 3D cluster and add a translucent X-ray front slice (`opacity: 0.42, depthWrite: false`) so dirt/rock visibly wraps all depth rows. | 
| **Rocks / props look like they float over dirt** | Supporting layer is recessed behind the front Z-depth of objects resting on it. | Bring the supporting bed flush to `Z = 3.16` directly touching the underside of the props; move visible flow/droplets onto the front cutaway face (`Z = 3.22`). | 
| **Roots or pipes poke out mid-wall** | Underground path starts inside the soil wall with no surface parent above it. | Place a visible surface parent (tree/building) at the same `(X, Z)` near the cutaway edge and start the curve directly underneath it, emerging just below the cut lip. | 
| **Two chambers seem disconnected** | Solid cutaway wall hides the transfer pipe between Stage A and Stage B. | Add a visible translucent glass cutaway bridge pipe (`Z = 3.16`) with copper joint rings and animated flow pulses connecting both chambers. | 
| **Drone X-ray beam misses or hits HUD** | Static beam angle or drone keyframed inside HUD pill territory. | Compute beam orientation dynamically with `setFromUnitVectors(_upY, dir)` toward `_tPos`; shift drone keyframes into open negative space (`dX`, `dY`). | 
| **Splash / glow fires too early or late** | Impact effect uses a guessed timestamp instead of the exact gravity formula. | Solve `tHit = tStart + dur + delay` directly from the droplet easing curve (`du * du`), and bind splash rings, splash beads, and `X.sfx(tHit)` to that exact variable. | 

## Topic Adaptation Blueprint (Applying the Same Foundation to Any Subject)

| Topic Domain | `p0`–`p2` Backdrop | `p3` Surface Site | `p4` Cutaway Cross-Section | `400×` Zoom Lens | 3D Scanner Drone Target | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **Civil / Utilities** *(Septic, Water, Subway)* | Twilight sky, moon, clouds, distant peaks & hills | House/street, fence, lamps, layered grass, trees | Stratified soil, pipes, 2/3-vs-1/3 tanks, gravel+sand bed, aquifer | Bacteria / water filter pores | Drain pipe → Chambers → Filtration bed | 
| **Energy / Industrial** *(Geothermal, Nuclear, Battery)* | Dusk sky, clouds, industrial skyline / ridges | Power plant / cooling towers, perimeter lights, yard | Deep rock strata, injection/production wells, heat exchanger, turbine | Steam molecules / lithium ions | Intake well → Reactor/Core → Turbine | 
| **Earth / Nature** *(Volcano, Aquifer, Carbon Cycle)* | Atmospheric sky, sun/moon, clouds, mountain chain | Forest canopy, river/meadow, layered turf, wildlife | Crust, mantle, magma chamber, fault conduits, bedrock | Mineral crystals / CO₂ exchange | Surface vent → Magma chamber → Conduit | 
| **Biology / Medical** *(Lung, Heart, Tooth, Skin)* | Soft clinical/organic atmospheric gradient (`p0`–`p2`) | Exterior anatomical surface with layered organic texture | Flush layered tissue strata (epidermis/dermis/muscle/vessels) | Alveoli / red blood cells / enamel | Outer barrier → Vessel flow → Cellular site | 

## Master Prompt Template (Style 3 — Universal Full-Environment 3D Cutaway)

> Produce an animated explainer on **\[TOPIC\]** using `explainer-engine` (`Three.js` + `SVG` + `GSAP`) by strictly following `full-3d-cutaway-explainer-guide-v1.md` in order (**Phase 0 → Phase 5**).
>
> 1. **Phase 0 (Logic, Scale, Habitat & Flush-Contact Audit):** Research real-world proportions and continuous physical flow (visibly bridge every connected stage with cutaway conduits), isolate microscopic details in a `400×` zoom HUD bubble, match all props to their physical habitat, enforce **zero blank studio void** (`width ≥ 54`), and verify **flush Z-plane contact (`Z = 3.16`)** so no stacked geometry or roots float.
>
> 2. **Phase 1–2 (5-Layer Full 3D World, Compound Shapes & 3-Tier Living Motion):** Build an opaque Three.js `<canvas id="c3d">` (`z=1`) with all 5 depth layers (`p0` sky/celestial → `p1` horizon silhouettes → `p2` midground with `FogExp2` → `p3` detailed surface site → `p4` multi-stratum cutaway cross-section). Construct every structure and terrain feature using the **4-step Compound Shape Rule** (never flat primitive boxes). Drive a **continuous 1-take camera** (zero hard cuts) via `evalTrack()`, lock 2D HUD leaders via `proj2D()`, and animate all 3 tiers of living motion inside `X.every(t)`.
>
> 3. **Phase 3–4 (3D Scanner Drone, Vibrant 2D HUD & Cinema Pass):** Add a true 3D hovering quad-rotor Scanner Drone with a quaternion-aimed volumetric cyan X-ray cone + target scan ring locked onto each beat's active mechanism (clear of all HUD pills). Use `22px` bold color-coded HUD pills and `42px` keyword-highlighted subtitles inside the 2.35:1 bottom cinema bar, solve exact `tHit` physics contact, sync `--cues` + `sound.py` (`-15 LUFS`), and finish with the FFmpeg bloom/color-grade/35mm-grain pass.
>
> 4. **Phase 5 (Multi-Timestamp QA Gate & Self-Correction):** Export and visually inspect establishing, close-up cutaway, pre/post-contact, and wide pullback stills (`--stills`). Pass all 6 QA checks—using the Self-Correction Playbook to diagnose and fix any failure—before running the final 24 fps render.