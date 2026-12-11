# 3D-into-2D Hybrid Explainer Spec (Style 2 — v1)

An agent-executable production specification for building **cel-shaded 3D-into-2D hybrid animated explainers** on `explainer-engine` (`Three.js` + `SVG` + `GSAP` + `FFmpeg`). Built to combine **real 3D architectural/cutaway depth** with **crisp 2D graphic parallax, precision-tracked HUD badges, and cinema movie overlays**—while eliminating 3D-vs-2D sliding, floating props, tiny low-contrast text, and un-aimed guides.

> **EXECUTION ORDER:** Follow **Phase 0 → Phase 5 strictly in sequence**. Never skip Phase 0 (Logic Audit) or Phase 5 (Multi-Timestamp Still QA Gate).

## PHASE 0: Mandatory Engineering, Logic, Scale & Habitat Audit (GATE BEFORE CODING)

Before writing `scene.js`, write a short internal **Logic Spec** verifying these 4 hard rules:

1. **Real-World Proportions & Physical Flow:** Verify how the real mechanism works before modeling. Never distort engineering reality for symmetry.

   * *Example (Septic Tank):* Baffle wall sits at **\~2/3 primary / \~1/3 secondary** (not 50/50). Heavy scum & sludge stay trapped in Chamber 1; a mid-depth transfer slot passes clearer effluent into Chamber 2.

2. **Scale Honesty (No Macro-Micro Mixing):** Never float microscopic entities (bacteria, atoms, cells) at full scale inside macro structures.

   * *Required Pattern:* Isolate microscopic elements inside a **Magnified Microscope Callout Bubble** (circular clipped 2D zoom lens + rotating dashed reticle + 3D-tracked pointer anchored to the exact macro zone).

3. **Unified Ground-Space Rule (Zero Floating/Sliding):** Every physical object anchored to the ground or hero (building, yard trees, bushes, pipes, cutaway tank, surface tree + roots, gravel trench, droplets) **must live inside the exact same 3D coordinate space (`scene3d`)**. Never place ground-attached props (like trees or tree roots) on an approximated 2D SVG layer while a 3D camera zooms—they will drift apart.

4. **Habitat & Zone Logic (`p4` Foreground Framing):** Match foreground framing strictly to the physical zone.

   * *Above-ground / outdoor beats:* Dark sculpted foliage/bushes at the bottom corners.

   * *Underground / cutaway beats:* Strictly geological bedrock/soil framing—never submerged surface plants.

## PHASE 1: Hybrid 3-Canvas DOM Stack, 5-Layer Depth & Exact Camera Lock

### 1. Required HTML Layer Stack (`index.html`)

Stack strictly in this z-order inside `#stage` (`1920×1080`):

1. **`#svg` (`z-index: 1`)** — 2D Background: `p0` sky/moon/stars, `p1` far clouds/hills, and **horizon-locked** 2D ground/soil/aquifer planes.

2. **`<canvas id="c3d">` (`z-index: 2`)** — Real Three.js WebGL renderer (`alpha: true, antialias: true, preserveDrawingBuffer: true`, `setClearColor(0x000000, 0)`), driven deterministically inside `X.every(t)` with `renderer.render(scene3d, camera)` (never `requestAnimationFrame`).

3. **`#svgFg` (`z-index: 3`)** — 2D Foreground: `p4` corner framing, precision-aimed Guide/Drone + X-ray beam, 3D-projected HUD callouts, `400×` microscope bubble, and `fxLayer` cinema overlays.

4. **HTML Subtitles (`z-index: 10`)** — Centered cleanly inside the bottom 2.35:1 cinema letterbox bar (`top: 998px`).

### 2. Anti-Turntable Camera & Exact `proj2D()` Lock Contract

* **NO Turntable Spin on Flat 2D Backdrops:** Never orbit the 3D camera horizontally around a 3D hero while a 2D horizon sits behind it—that creates a floating "green-screen" disconnect. Give architectural heroes a subtle built-in 3/4 angle (`rotation.y = -0.14`) and drive the camera with **eased 2.5D push-in, gentle truck, and vertical underground dives** (`easeInOutCubic`, `easeOutCubic`).

* **Exact 3D-to-2D Projection Helper (`proj2D`):** Every frame, after `camera.updateMatrixWorld()`, project exact 3D world anchors into `1920×1080` SVG screen coordinates:

  ```
  function proj2D(x, y, z, obj = null) {
    _projV.set(x, y, z);
    if (obj) obj.localToWorld(_projV);
    _projV.project(camera);
    return { x: (_projV.x * 0.5 + 0.5) * 1920, y: (-_projV.y * 0.5 + 0.5) * 1080 };
  }
  
  ```

* **Mandatory Locks Every Frame:**

  1. **2D Ground & Waterline Horizons:** Translate the 2D grass/soil strip (`bg1Ground`) to exact `proj2D(0, 0, 0, beat1Group).y`, and lock Beat 3 surface & aquifer waterlines to `proj2D(0, surfaceY, 0).y` and `proj2D(0, dropYHit, 0.25).y`.

  2. **HUD Leader Lines:** Update every callout's target dot & line endpoint from its 3D anchor (`updateLeader(pill, proj2D(...))`) so labels never drift off the 3D model during camera movement.

  3. **5-Layer Parallax Restraint:** Apply subtle horizontal parallax **only** to distant backdrop layers (`p0: 0.14x`, `p1: 0.35x`) and foreground corner framing (`p4: 1.25x`)—never fake-scale ground layers independently of the 3D camera.

## PHASE 2: Cel-Shaded 3D Look & 100% Living World Motion

### 1. Graphic Cel-Shading + Crisp Ink Outlines (Fuses 3D with 2D)

* **4-Step Toon Ramp:** Create a 4-pixel `THREE.DataTexture` (`NearestFilter`) passed to `THREE.MeshToonMaterial({ color, gradientMap: toonGrad })` so 3D shading snaps into clean graphic bands instead of muddy smooth Phong shading.

* **Crisp Architectural Ink Edges:** Attach `new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 22), inkMat)` (`color: 0x090F1E, opacity: 0.76`) to all buildings, roofs, concrete walls, baffles, pipes, trees, and faceted gravel rocks.

* **3-Point + Rim Lighting:** Warm cream directional key light (`#FFF3DE`, `castShadow: true`, `2048×2048` shadow map) + cool slate hemisphere fill + strong **Electric Cyan (`#22E3F0`)** back-right rim light + soft warm fill so 3D silhouettes pop cleanly off dark backgrounds.

### 2. Living Sub-Part Contract (`X.every(t)`)

Never leave a beat with only a linear camera pan. Every beat must combine **eased camera choreography** with **continuous secondary life**:

* **Above-Ground Beat:** Elastic `easeOutBack` hero settle, swaying 3D yard trees (`rotation.z`), twinkling stars, drifting clouds, warm flickering windows, pulsing porch lantern, rising 3D chimney smoke puffs, and glowing wastewater pulses streaming down the cutaway 3D pipe.

* **Cutaway Chamber Beat:** Active inlet waterfall drops, individually bobbing 3D scum chunks, sloshing water surface, glowing flow particles streaming visibly *through* the mid-depth baffle slot, 25+ rising 3D bubbles, scrolling depth-ruler scanner bar, and actively swimming microbes inside a rotating-reticle microscope lens.

* **Filtration / Climax Beat:** Swaying 3D surface tree with **3D attached roots** that pulse emerald on clean-water contact, trickling cyan beads weaving through faceted 3D gravel rocks, physics-synced falling droplets, exact-contact 3D water rings + upward splash droplets, and shimmering aquifer caustic rays.

## PHASE 3: Precision-Aimed Guide/Drone, Vibrant Text & Cinema Overlays

### 1. Precision-Aimed Guide / Scanner Drone Rule

Never point a character's gaze, flashlight, or X-ray scanner into empty background space.

* Compute the X-ray beam triangle dynamically every frame from the drone's optical lens `(drX, drY + 14)` onto the **exact 3D-projected hero target** (`aimPt2 = proj2D(targetX, targetY, targetZ, group)`), flaring perpendicular to the beam direction with an animated horizontal **scan bar** sweeping across the target object.

* In multi-focus beats, smoothly interpolate the target anchor (`lerp`) as the narration shifts (e.g., scanning the House first, then sweeping directly onto the Underground Drain Pipe on *"wastewater"*).

### 2. High-Contrast, Color-Coded Typography (YouTube-Readable)

* **HUD Callout Pills:** Never use tiny dark-on-dark badges. Use **bold `22px` (`font-weight: 800`)** white text inside **`50px`-tall saturated color-coded pills** with bright `2.5px` borders and generous width (`Math.max(156, text.length * 16.0 + 54)`):

  * *Primary / Structural:* Warm Terracotta (`#EA580C`)

  * *Fluid / Clean Flow:* Electric Cyan / Blue (`#0284C7` / `#0891B2`)

  * *Organic / Scum / Gravel:* Golden Amber (`#D97706`)

  * *Heavy Sediment / Sludge:* Copper Brown (`#9A3412`)

  * *Bio / Clean Nature:* Vibrant Emerald (`#059669`)

* **Subtitles:** Render at **`42px` bold (`700`)** centered inside the bottom letterbox bar (`top: 998px`) with **keyword color highlighting** (wrap key domain nouns in `<span style="color:...">` using Cyan `#38BDF8`, Amber `#FBBF24`, Yellow `#FDE047`, and Emerald `#34D399`).

### 3. Scene-Aware Cinema Overlays (`#fxLayer` inside `#svgFg`)

* **2.35:1 Letterbox Bars:** Fixed top (`0..60px`) and bottom (`980..1080px`) cinema mattes (`#04070E`). Keep all drones, tree crowns, and badges cleanly below `y = 60px`.

* **Dynamic Vignette + Thematic Rim Glow + Punctuation FX:** Radial vignette (`#vigGrad`), brief optical cut flash on transitions, short horizontal RGB slice glitch (`0.22s`) on bio/data reveals, and soft emerald/thematic rim bloom on resolution beats.

## PHASE 4: Exact Physics-Contact Math (`tHit`) & FFmpeg Cinema Post-Pass

1. **Exact Surface-Contact Math:** Solve `tHit` from the exact gravity/easing power before placing splash beads, expanding rings, or `X.sfx(tHit, 'drop')`:

   * Quadratic gravity (`du * du`, `power1.in`): `y = lerp(dropYStart, dropYHit, du * du)` → contact occurs at exact `tHit = tDropStart + dur + delay`.

   * Re-run `--cues` and `sound.py` (`-15 LUFS`) whenever any SFX timestamp changes.

2. **FFmpeg Cinema Finishing Pass:** Render raw 24 fps H.264 at `--crf 16`, then run bloom + balanced filmic color grade + subtle 35mm temporal grain:

   ```
   VF="split[base][hi];[hi]lutyuv=y='if(gt(val,188),(val-188)*3.0,0)':u=128:v=128,gblur=sigma=14[bloom];\
   [base][bloom]blend=all_mode=screen:all_opacity=0.22,\
   colorbalance=rs=-0.02:gs=-0.01:bs=0.05:rm=0.01:gm=0.00:bm=0.02:rh=0.00:gh=0.01:bh=0.02,\
   eq=contrast=1.06:saturation=1.12:brightness=0.01,noise=alls=4:allf=t+u"
   
   ffmpeg -y -i raw.mp4 -vf "$VF" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4
   
   ```

## PHASE 5: Mandatory Pre-Render Multi-Timestamp Visual QA Gate (PASS / FAIL)

Before running the full 24 fps render, export `--stills` covering **early & late zoom of Beat 1** (e.g., `0.80,2.60`), **mid Beat 2**, and **pre-contact + post-contact Beat 3** (`tHit - 0.10s`, `tHit + 0.15s`), and visually inspect every frame. **FAIL = fix and re-check before rendering:**

* \[ \] **Zero Floating / Sliding on Zoom:** Compare Beat 1 early vs. late stills—do the 3D house, 3D trees, 3D bushes, and 2D grass horizon stay 100% locked together with zero gap or drift?

* \[ \] **Precision-Aimed Drone / Guide:** Does the drone's X-ray cone and scan bar land directly on the active hero object (never empty sky, hills, or dirt)?

* \[ \] **Logic, Scale & Habitat:** Are chamber ratios accurate (e.g., 2/3 vs. 1/3), microbes isolated in the `400×` lens, and `p4` corners matched to the zone (foliage outdoors, bedrock underground)?

* \[ \] **Big Colorful Text & Headroom:** Are all HUD pills `22px` bold, color-coded, generously padded (no text clipping borders), zero overlap with props, and all tree crowns/drones cleanly below the `60px` top bar?

* \[ \] **Exact Impact Sync:** Does `tHit - 0.10s` show **zero** impact ripples/splashes, and `tHit + 0.15s` show ripples & splash beads firing dead-on the projected waterline?

## Master Prompt Template (Style 2 — 3D-into-2D Hybrid)

> Produce an animated explainer on **\[TOPIC\]** using `explainer-engine` (`Three.js` + `SVG` + `GSAP`) by strictly following `hybrid-3d-into-2d-guide-v1.md` in order (**Phase 0 → Phase 5**).
>
> 1. **Phase 0 (Logic & Ground-Space Audit):** Verify real-world proportions, physical flow, scale honesty (`400×` microscope zoom bubble for anything microscopic), zone-accurate `p4` framing, and place **all ground-attached props** inside the unified 3D scene so nothing floats on zoom.
>
> 2. **Phase 1–2 (Hybrid Stack, Locked Camera & Living 3D):** Layer `#svg` (`z=1`), transparent cel-shaded Three.js `<canvas id="c3d">` (`z=2`, 4-step toon ramp + `EdgesGeometry` ink outlines + 3-point/cyan rim rig), `#svgFg` (`z=3`), and subtitles (`z=10`). Use eased 2.5D push-in/truck/dive camera moves (zero turntable spin), lock 2D horizons and HUD leaders every frame via `proj2D()`, and animate all 3D & 2D living sub-parts inside `X.every(t)`.
>
> 3. **Phase 3–4 (Aimed Drone, Vibrant Text & Cinema Grade):** Aim the Scanner Drone's X-ray cone + live scan bar directly onto the active 3D hero target, use `22px` bold saturated color-coded HUD pills and `42px` keyword-highlighted subtitles inside the 2.35:1 bottom bar, solve exact `tHit` physics contact, sync `--cues` + `sound.py` (`-15 LUFS`), and finish with the FFmpeg bloom/color-grade/35mm-grain pass.
>
> 4. **Phase 5 (Multi-Timestamp QA Gate):** Export and visually inspect early/late zoom stills + mid-cutaway + pre/post-contact stills (`--stills`) and pass all 5 QA checks before the final 24 fps render.