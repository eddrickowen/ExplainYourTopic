// STYLE 3 (v2 Full-Environment): Full 3D Cutaway World + Real Layered Detailing + Living FX + 2D Cinema HUD
// Upgrades vs v1:
//   - ZERO blank studio void: edge-to-edge full 3D environment (twilight sky + twinkling stars + crescent moon +
//     drifting 3D clouds + distant mountain ridges + midground hills + yard fence + stone path + glowing garden lamps
//     above ground, and a 48-unit wide stratified geological cross-section underground!)
//   - Real layered grass & terrain detailing: multi-tone undulating turf, overhanging cut-sod lip along the cutaway edge,
//     110+ swaying 3D grass blade tufts, wildflowers, bushes, stone pathway, and wooden yard fence
//   - Real engineering detailing: proper submerged Inlet & Outlet T-baffles, concrete aggregate bevels, 2/3-vs-1/3 baffle slot,
//     organic lumpy scum & sludge mounds, visible gravel + sandy-soil filtration band, detailed house eaves/mullions/railing
//   - Full living FX & continuous 1-take camera glide (zero hard cuts) + precision-aimed Scanner Drone + vibrant 22px HUD pills!
X.boot(async (X) => {
  await X.loadVO();
  const THREE = await import('./vendor/three.module.min.js');
  const W = (w, n = 0) => X.word('main', w, n), L = X.line('main');
  const END = X.vo.duration || 17.52;

  const tWaste  = W('wastewater');
  const tUnder  = W('Underground');
  const tThree  = W('three');
  const tBact   = W('bacteria');
  const tFinal  = W('Finally');
  const tGravel = W('gravel');
  const tReturn = W('returning');

  const tDropStart = tGravel - 0.15;
  const tHit = tDropStart + 1.15;

  const svgFg = document.getElementById('svgFg');
  const fgDefs = svgFg.querySelector('defs');
  const F = (tag, attrs = {}, parent = svgFg) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.appendChild(el);
    return el;
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smoothstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const easeInOutCubic = (u) => { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const easeOutBack = (u) => { u = clamp(u, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

  function evalTrack(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, v0] = keys[i], [t1, v1, ease] = keys[i + 1];
      if (t <= t1) {
        const u = clamp((t - t0) / (t1 - t0), 0, 1);
        return lerp(v0, v1, ease === 'linear' ? u : easeInOutCubic(u));
      }
    }
    return keys[keys.length - 1][1];
  }

  let seed = 77;
  const sRand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ============================================================================
  // 1. THREE.JS FULL-ENVIRONMENT RENDERER & LIGHTING RIG
  // ============================================================================
  const canvas = document.getElementById('c3d');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(1920, 1080, false);
  renderer.setClearColor(0x0B152C, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  // Soft atmospheric horizon fog blends distant hills naturally into twilight sky!
  scene.fog = new THREE.FogExp2(0x162646, 0.014);

  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.2, 220);
  scene.add(camera);

  const _projV = new THREE.Vector3();
  function proj2D(x, y, z, obj = null) {
    _projV.set(x, y, z);
    if (obj) obj.localToWorld(_projV);
    _projV.project(camera);
    return { x: (_projV.x * 0.5 + 0.5) * 1920, y: (-_projV.y * 0.5 + 0.5) * 1080 };
  }

  function flatMat(hex, opts = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color: hex, flatShading: true, roughness: 0.74, metalness: 0.04
    }, opts));
  }
  function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = null) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }

  // Rich Twilight-to-Warm-Key 3-Point Lighting
  scene.add(new THREE.HemisphereLight(0xB8D4FF, 0x1E293B, 1.15));
  const keyLight = new THREE.DirectionalLight(0xFFEBD2, 2.35);
  keyLight.position.set(-14, 20, 15);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -18; keyLight.shadow.camera.right = 18;
  keyLight.shadow.camera.top = 14;   keyLight.shadow.camera.bottom = -14;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38BDF8, 1.25);
  rimLight.position.set(16, 8, -14);
  scene.add(rimLight);
  const warmBounce = new THREE.DirectionalLight(0xFDBA74, 0.50);
  warmBounce.position.set(6, 2, 14);
  scene.add(warmBounce);

  const world = new THREE.Group();
  scene.add(world);

  // ============================================================================
  // 2. FULL EDGE-TO-EDGE SKY, STARS, MOON, CLOUDS & LAYERED DISTANT HILLS (p0 & p1!)
  // ============================================================================
  // Large twilight sky backdrop dome/wall behind the world (zero blank void!)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64; skyCanvas.height = 512;
  const sctx = skyCanvas.getContext('2d');
  const sgr = sctx.createLinearGradient(0, 0, 0, 512);
  sgr.addColorStop(0.0, '#070F24');
  sgr.addColorStop(0.35, '#12244A');
  sgr.addColorStop(0.68, '#23426F');
  sgr.addColorStop(0.86, '#5D4863');
  sgr.addColorStop(1.0, '#9A5B47');
  sctx.fillStyle = sgr; sctx.fillRect(0, 0, 64, 512);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 62),
    new THREE.MeshBasicMaterial({ map: skyTex, fog: false })
  );
  skyBackdrop.position.set(0, 16, -38);
  world.add(skyBackdrop);

  // Glowing Moon + Twinkling 3D Stars (framed cleanly in the visible twilight sky band!)
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0xFEF3C7, fog: false })
  );
  moonMesh.position.set(11.5, 8.6, -28);
  world.add(moonMesh);
  const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(1.85, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0xFDE68A, transparent: true, opacity: 0.18, fog: false })
  );
  moonHalo.position.copy(moonMesh.position);
  world.add(moonHalo);

  const stars3d = [];
  for (let i = 0; i < 55; i++) {
    const sm = new THREE.Mesh(
      new THREE.SphereGeometry(0.065 + (i % 3) * 0.032, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.9, fog: false })
    );
    sm.position.set(-28 + sRand() * 56, 5.2 + sRand() * 6.8, -32);
    world.add(sm);
    stars3d.push({ mesh: sm, ph: sRand() * 6.28 });
  }

  // Drifting Stylized 3D Clouds (p1)
  const clouds3d = [];
  const matCloud = flatMat(0x94A3B8, { roughness: 0.9, emissive: 0x334155, emissiveIntensity: 0.45 });
  [[-12, 7.6, -21, 0.95], [1.5, 8.1, -24, 1.05], [13.5, 7.2, -22, 0.88], [22, 7.8, -25, 1.0]].forEach(([cx, cy, cz, cs], idx) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(cs);
    [[0, 0, 0, 1.0], [-0.95, -0.18, 0.1, 0.72], [0.95, -0.15, -0.1, 0.78], [0.25, 0.35, -0.2, 0.65]].forEach(([px, py, pz, pr]) => {
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 0), matCloud);
      p.scale.set(1.3, 0.65, 0.85); p.position.set(px, py, pz); cg.add(p);
    });
    world.add(cg);
    clouds3d.push({ g: cg, bx: cx, spd: 0.22 + idx * 0.05 });
  });

  // Distant Mountain Silhouette Range (p1) + Gentle Rolling Midground Hills (p2) — low enough for twilight sky to breathe!
  const matMtnFar = flatMat(0x1E3356, { roughness: 0.9 });
  const matHillMid = flatMat(0x1A473B, { roughness: 0.88 });
  const matHillNear = flatMat(0x166534, { roughness: 0.85 });
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(5.2 + sRand() * 3.0, 4.4 + sRand() * 2.8, 6), matMtnFar);
    m.position.set(-30 + i * 5.8 + (sRand() - 0.5) * 1.5, 3.6, -24 - sRand() * 4);
    m.rotation.y = sRand() * 2;
    world.add(m);
  }
  for (let i = 0; i < 14; i++) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(3.4 + sRand() * 1.6, 12, 8), i % 2 === 0 ? matHillMid : matHillNear);
    h.scale.set(1.9, 0.42, 0.95);
    h.position.set(-28 + i * 4.5, 2.15 + (i % 2) * 0.25, -13 - sRand() * 5);
    world.add(h);
  }

  // ============================================================================
  // 3. CONTINUOUS EDGE-TO-EDGE STRATIFIED EARTH & REAL LAYERED GRASS (WIDTH 52!)
  // ============================================================================
  const matGrassDark = flatMat(0x15803D, { roughness: 0.85 });
  const matGrassMid  = flatMat(0x22C55E, { roughness: 0.80 });
  const matGrassLit  = flatMat(0x4ADE80, { roughness: 0.75 });
  const matTopsoil   = flatMat(0x5C3E28, { roughness: 0.90 });
  const matLoam      = flatMat(0x9A7248, { roughness: 0.88 }); // Distinct warm sandy-loam filtration bed!
  const matSubsoil   = flatMat(0x472E1E, { roughness: 0.94 });
  const matClay      = flatMat(0x311F15, { roughness: 0.95 });
  const matBedrock   = flatMat(0x182235, { roughness: 0.88 });
  const matConcrete  = flatMat(0x7C8DA4, { roughness: 0.78 });
  const matConcDark  = flatMat(0x526175, { roughness: 0.82 });
  const matCopper    = flatMat(0xEA580C, { roughness: 0.42, metalness: 0.35 });
  const matPipePVC   = flatMat(0x334155, { roughness: 0.52 });

  // Vast back meadow extending smoothly from Z = -20 to Z = +3.2 (eliminates any horizon drop-off!)
  box(54.0, 0.24, 23.2, matGrassDark, 0, 2.13, -8.4, world);

  // Sculpted Rolling Layered Turf Mounds + Organic Cut-Sod Overhanging Grass Lip along Z = +3.2!
  for (let i = 0; i < 24; i++) {
    const gx = -22 + i * 1.95;
    const lip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.12, 0), i % 2 === 0 ? matGrassMid : matGrassDark);
    lip.scale.set(2.4, 0.42, 0.75);
    lip.position.set(gx, 2.18 + Math.sin(i * 1.1) * 0.04, 3.16);
    lip.castShadow = true; lip.receiveShadow = true;
    world.add(lip);
  }
  // Undulating meadow patches on top surface so grass looks organic, not a flat green board!
  for (let i = 0; i < 18; i++) {
    const px = -14 + i * 1.7 + (sRand() - 0.5) * 0.6;
    const pz = -5.5 + sRand() * 7.8;
    // Skip right under the house patio
    if (px > -7.0 && px < -2.0 && pz > -2.0 && pz < 2.4) continue;
    const patch = new THREE.Mesh(new THREE.CylinderGeometry(1.1 + sRand() * 0.8, 1.4 + sRand() * 0.8, 0.14, 7), i % 2 === 0 ? matGrassMid : matGrassLit);
    patch.position.set(px, 2.26, pz);
    patch.receiveShadow = true;
    world.add(patch);
  }

  // 110+ Individual 3D Swaying Grass Blade Tufts & Tiny Wildflowers across the lawn!
  const grassTufts = [];
  const bladeGeo = new THREE.ConeGeometry(0.055, 0.34, 4);
  bladeGeo.translate(0, 0.17, 0);
  const flowerMats = [flatMat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.3 }), flatMat(0xF9A8D4), flatMat(0xBAE6FD)];
  for (let i = 0; i < 115; i++) {
    const tx = -14.5 + sRand() * 29.0;
    const tz = -4.0 + sRand() * 7.0;
    if (tx > -6.8 && tx < -2.2 && tz > -1.8 && tz < 2.2) continue; // keep stone patio clean
    const tuft = new THREE.Group();
    tuft.position.set(tx, 2.24, tz);
    for (let b = 0; b < 3; b++) {
      const bl = new THREE.Mesh(bladeGeo, b === 0 ? matGrassLit : matGrassMid);
      bl.position.set((b - 1) * 0.06, 0, (b % 2) * 0.04);
      bl.rotation.z = (b - 1) * 0.28;
      bl.scale.setScalar(0.8 + sRand() * 0.55);
      tuft.add(bl);
    }
    if (i % 7 === 0) {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), flowerMats[i % flowerMats.length]);
      fl.position.set(0, 0.32, 0); tuft.add(fl);
    }
    world.add(tuft);
    grassTufts.push({ g: tuft, ph: tx * 0.6 + tz });
  }

  // --- Stratified Underground Geological Cross-Section (Width 54 — Zero Empty Space!) ---
  // 1) Rich Topsoil Humus Band (y = +1.35 .. +2.02)
  box(54.0, 0.68, 22.0, matTopsoil, 0, 1.68, -7.8, world);
  // 2) Back Subsoil Mass (Z = -18 .. +1.2, y = -1.65 .. +1.35)
  box(54.0, 3.00, 19.2, matSubsoil, 0, -0.15, -8.4, world);
  // 3) Front Soil Walls flanking the Septic Tank & Gravel Trench (Z = +1.2 .. +3.2) with distinct Clay & Subsoil strata!
  box(24.35, 1.95, 2.0, matSubsoil, -14.825,  0.375, 2.2, world); // Left upper subsoil
  box(24.35, 1.05, 2.0, matClay,    -14.825, -1.125, 2.2, world); // Left lower clay stratum
  box(0.60,  3.00, 2.0, matSubsoil,   2.65,  -0.15,  2.2, world); // Between tank & gravel (X = +2.35 .. +2.95)
  box(20.05, 1.95, 2.0, matSubsoil,  16.975,  0.375, 2.2, world); // Right upper subsoil
  box(20.05, 1.05, 2.0, matClay,     16.975, -1.125, 2.2, world); // Right lower clay stratum
  box(5.00,  0.40, 2.0, matClay,     -0.15,  -1.45,  2.2, world); // Under tank
  box(4.00,  0.60, 2.0, matSubsoil,   4.95,   1.05,  2.2, world); // Above gravel trench
  // Solid Full-Depth Sand & Sandy-Loam Filtration Bed directly beneath Gravel Trench (flush to Z=3.16 — zero floating rocks!)
  const matSandBed = flatMat(0xB58D5B, { roughness: 0.90 }); // Upper coarse sand filtration band
  const matLoamBed = flatMat(0x7D5636, { roughness: 0.92 }); // Lower fine sandy-loam filtration band
  box(4.00, 0.42, 1.96, matSandBed, 4.95, -0.77, 2.18, world); // y = -0.56 .. -0.98 (gravel physically rests on top!)
  box(4.00, 0.67, 1.96, matLoamBed, 4.95, -1.315, 2.18, world); // y = -0.98 .. -1.65 (sits directly on aquifer)
  // Embedded fine pebbles & soil grains across the front cutaway face of the sand/loam filtration bed
  const grainMats = [flatMat(0x6B4A2E), flatMat(0xC9A678), flatMat(0x57534E)];
  for (let i = 0; i < 30; i++) {
    const gr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.038 + sRand() * 0.042, 0), grainMats[i % grainMats.length]);
    gr.scale.set(1.3, 0.72, 0.45);
    gr.position.set(3.12 + sRand() * 3.66, -1.56 + sRand() * 0.94, 3.17);
    gr.rotation.set(sRand() * 3, sRand() * 3, sRand() * 3);
    world.add(gr);
  }

  // Embedded Subterranean Geological Rocks & Pebbles on the exposed front cross-section face (detailing!)
  const rockMat1 = flatMat(0x57534E);
  const rockMat2 = flatMat(0x44403C);
  for (let i = 0; i < 36; i++) {
    const rx = -15 + sRand() * 30;
    const ry = -1.4 + sRand() * 3.1;
    // Keep tank & gravel openings clean
    if (rx > -2.8 && rx < 2.5 && ry < 1.35) continue;
    if (rx > 2.8 && rx < 7.1 && ry < 0.85) continue;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + sRand() * 0.14, 0), i % 2 === 0 ? rockMat1 : rockMat2);
    st.scale.set(1.4, 0.75, 0.5);
    st.position.set(rx, ry, 3.18);
    st.rotation.set(sRand() * 3, sRand() * 3, sRand() * 3);
    world.add(st);
  }

  // 4) Continuous Glowing Translucent 3D Groundwater Aquifer (y = -2.65 .. -1.65, width 54!)
  const matAquifer = new THREE.MeshPhysicalMaterial({
    color: 0x06B6D4, emissive: 0x0891B2, emissiveIntensity: 0.42,
    transparent: true, opacity: 0.80, roughness: 0.12, metalness: 0.05
  });
  const aquiferMesh = new THREE.Mesh(new THREE.BoxGeometry(54.0, 1.15, 22.0), matAquifer);
  aquiferMesh.position.set(0, -2.22, -7.8);
  world.add(aquiferMesh);
  const aquiRim = new THREE.Mesh(
    new THREE.BoxGeometry(54.0, 0.06, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xA5F3FC, emissive: 0x22D3EE, emissiveIntensity: 1.25 })
  );
  aquiRim.position.set(0, -1.65, 3.12);
  world.add(aquiRim);

  // 5) Deep Bedrock Base (y = -6.5 .. -2.75, fills all the way below bottom of frame!)
  box(54.0, 4.0, 22.0, matBedrock, 0, -4.75, -7.8, world);

  // ============================================================================
  // 4. DETAILED 3D HOUSE, STONE PATHWAY, WOODEN FENCE, GARDEN LAMPS & TREES
  // ============================================================================
  const houseG = new THREE.Group();
  houseG.position.set(-4.55, 2.26, 0.15);
  world.add(houseG);

  const matCream  = flatMat(0xF6EFE4, { roughness: 0.76 });
  const matCream2 = flatMat(0xE6DAC8, { roughness: 0.80 });
  const matRoof   = flatMat(0xEA580C, { roughness: 0.62 });
  const matRoofDk = flatMat(0x9A3412, { roughness: 0.68 });
  const matTrim   = flatMat(0xCBD5E1, { roughness: 0.65 });
  const matWin    = new THREE.MeshStandardMaterial({ color: 0xFDE047, emissive: 0xF59E0B, emissiveIntensity: 1.2, roughness: 0.2 });

  // Stone Patio Base + Stepping Stones leading forward
  box(4.6, 0.08, 3.6, flatMat(0x475569), 0.35, 0.04, 0.15, houseG);
  for (let i = 0; i < 3; i++) {
    box(0.65, 0.06, 0.36, flatMat(0x64748B), 0, 0.03, 1.95 + i * 0.44, houseG);
  }

  // Main House Body + Detailed Stone Foundation + Horizontal Siding Accent Strips
  box(2.85, 1.82, 2.15, matCream, 0, 0.94, 0, houseG);
  box(2.98, 0.26, 2.28, matConcDark, 0, 0.14, 0, houseG);
  box(2.90, 0.06, 2.20, matTrim, 0, 1.84, 0, houseG); // Fascia trim

  // Pitched Terracotta Roof with Overhang & Shingle Ridge Cap
  const rShape = new THREE.Shape();
  rShape.moveTo(-1.68, 0); rShape.lineTo(0, 1.18); rShape.lineTo(1.68, 0); rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 2.55, bevelEnabled: false });
  rGeo.translate(0, 0, -1.275);
  const rMesh = new THREE.Mesh(rGeo, matRoof);
  rMesh.position.set(0, 1.82, 0); rMesh.castShadow = true; rMesh.receiveShadow = true;
  houseG.add(rMesh);
  box(0.20, 0.15, 2.62, matRoofDk, 0, 3.00, 0, houseG);

  // Side Garage Wing with Recessed Door & Eave Trim
  box(1.42, 1.24, 1.80, matCream2, 2.02, 0.64, -0.1, houseG);
  const gRoof = box(1.66, 0.15, 2.05, matRoof, 2.04, 1.32, -0.1, houseG);
  gRoof.rotation.z = -0.14;
  box(0.94, 0.78, 0.08, flatMat(0x1E293B), 2.02, 0.52, 0.81, houseG);

  // Front Porch, Copper Pillars, Steps, Door & Glowing Porch Lantern
  box(1.32, 0.10, 0.72, matRoofDk, 0, 1.22, 1.36, houseG);
  box(0.08, 1.00, 0.08, matCopper, -0.58, 0.70, 1.62, houseG);
  box(0.08, 1.00, 0.08, matCopper,  0.58, 0.70, 1.62, houseG);
  box(1.05, 0.12, 0.50, matConcDark, 0, 0.10, 1.44, houseG);
  box(0.56, 0.98, 0.08, flatMat(0x7C2D12), 0, 0.66, 1.09, houseG);
  const porchLamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshStandardMaterial({
    color: 0xFEF08A, emissive: 0xF59E0B, emissiveIntensity: 1.8
  }));
  porchLamp.position.set(0.38, 1.02, 1.16); houseG.add(porchLamp);

  // Detailed Recessed Windows with Mullions & Warm Flickering Glow
  const winMats = [];
  [[-0.88, 1.12, 1.10, 0.52], [0.88, 1.12, 1.10, 0.52], [0, 2.26, 1.10, 0.42]].forEach(([wx, wy, wz, ws]) => {
    const wm = matWin.clone(); winMats.push(wm);
    box(ws + 0.10, ws + 0.10, 0.08, flatMat(0x1E293B), wx, wy, wz, houseG);
    box(ws, ws, 0.09, wm, wx, wy, wz + 0.01, houseG);
    box(0.04, ws, 0.11, flatMat(0x1E293B), wx, wy, wz + 0.02, houseG);
    box(ws, 0.04, 0.11, flatMat(0x1E293B), wx, wy, wz + 0.02, houseG);
  });

  // Brick Chimney + Mortar Cap + Curling Smoke
  box(0.42, 0.98, 0.42, matRoofDk, -0.88, 2.66, -0.4, houseG);
  box(0.52, 0.10, 0.52, matConcDark, -0.88, 3.16, -0.4, houseG);
  const smokePuffs = [];
  const matSmoke = flatMat(0xE2E8F0, { transparent: true, opacity: 0.78 });
  for (let i = 0; i < 7; i++) {
    const sm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + i * 0.028, 0), matSmoke.clone());
    houseG.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 7 });
  }

  // Wooden Backyard Fence + Glowing Warm Garden Path Lamps (real residential environment detail!)
  const matWood = flatMat(0x8C5A3C, { roughness: 0.85 });
  for (let fx = -11.5; fx <= 11.5; fx += 0.95) {
    box(0.10, 0.65, 0.08, matWood, fx, 2.55, -2.55, world);
  }
  box(23.5, 0.08, 0.06, matWood, 0, 2.72, -2.55, world);
  box(23.5, 0.08, 0.06, matWood, 0, 2.42, -2.55, world);

  const gardenLamps = [];
  [[-1.6, 1.9], [2.5, 1.9], [6.6, 1.9]].forEach(([lx, lz]) => {
    box(0.07, 0.58, 0.07, flatMat(0x1E293B), lx, 2.52, lz, world);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), new THREE.MeshStandardMaterial({
      color: 0xFEF08A, emissive: 0xF59E0B, emissiveIntensity: 1.6
    }));
    bulb.position.set(lx, 2.86, lz); world.add(bulb);
    gardenLamps.push(bulb.material);
  });

  // Detailed Multi-Crown Swaying 3D Trees & Bushes across the full landscape
  const trees = [];
  function addTree(x, z, sc = 1.0, hue = 0) {
    const tg = new THREE.Group();
    tg.position.set(x, 2.25, z);
    tg.scale.setScalar(sc);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.05, 7), flatMat(0x7C4A2D));
    tr.position.y = 0.52; tr.castShadow = true; tg.add(tr);
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.60, 0), flatMat(hue === 0 ? 0x10B981 : 0x22C55E));
    c1.position.set(0, 1.28, 0); c1.castShadow = true; tg.add(c1);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), flatMat(0x059669));
    c2.position.set(-0.36, 1.05, 0.14); c2.castShadow = true; tg.add(c2);
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.40, 0), flatMat(0x34D399));
    c3.position.set(0.34, 1.02, -0.10); c3.castShadow = true; tg.add(c3);
    world.add(tg);
    trees.push({ g: tg, ph: x * 0.7 + z });
  }
  addTree(-9.6, -1.2, 1.25, 0);
  addTree(-7.6, -2.0, 1.12, 1);
  addTree(-6.8,  1.2, 0.85, 1);
  addTree(-1.8, -2.0, 1.00, 0);
  addTree( 1.4, -2.2, 0.92, 1);
  addTree( 4.6,  1.55, 1.15, 0); // Surface tree right above the Drainfield!
  addTree( 6.6, -1.0, 1.05, 1);
  addTree( 7.9,  2.35, 1.12, 0); // Surface tree anchored directly above the deep cutaway roots!
  addTree( 8.8, -1.8, 1.22, 0);
  addTree(10.8,  0.6, 0.95, 1);

  // Real 3D Tree Roots attached directly beneath the surface tree at (7.9, 2.25, 2.35) reaching cleanly down to the aquifer!
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x8C5835, emissive: 0x10B981, emissiveIntensity: 0.0, roughness: 0.65 });
  [
    // Main trunk root descending right below the sod lip
    [[7.90, 2.26, 2.35], [7.88, 2.02, 3.14], [7.78, 1.20, 3.19], [7.52, 0.15, 3.20], [7.32, -0.85, 3.20], [7.22, -1.62, 3.18]],
    [[7.90, 2.26, 2.35], [7.94, 2.00, 3.14], [8.10, 1.15, 3.19], [8.32, 0.05, 3.20], [8.48, -0.95, 3.20], [8.35, -1.62, 3.18]],
    // Secondary organic side-branching root tendrils
    [[7.78, 1.20, 3.19], [7.42, 0.80, 3.20], [7.18, 0.35, 3.19]],
    [[8.10, 1.15, 3.19], [8.48, 0.72, 3.20], [8.76, 0.25, 3.19]],
    [[7.52, 0.15, 3.20], [7.85, -0.45, 3.20], [7.92, -1.25, 3.19]],
  ].forEach((pts, idx) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const rad = idx < 2 ? 0.048 : 0.030;
    world.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, rad, 7, false), rootMat));
  });

  // Drifting Glowing Fireflies above the twilight yard
  const fireflies = [];
  const matFF = new THREE.MeshBasicMaterial({ color: 0xFDE047 });
  for (let i = 0; i < 16; i++) {
    const ff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), matFF);
    world.add(ff);
    fireflies.push({ mesh: ff, bx: -10 + i * 1.4, by: 2.9 + (i % 4) * 0.45, bz: -1.5 + (i % 3) * 1.6, ph: i * 1.1 });
  }

  // ============================================================================
  // 5. EXPOSED CUTAWAY DRAIN PIPE + 2/3-VS-1/3 CONCRETE SEPTIC TANK + GRAVEL TRENCH
  // ============================================================================
  const drainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.35, 2.22, 2.15),
    new THREE.Vector3(-4.35, 1.65, 3.24),
    new THREE.Vector3(-3.65, 0.88, 3.26),
    new THREE.Vector3(-2.55, 0.58, 3.16),
  ]);
  const matGlassPipe = new THREE.MeshPhysicalMaterial({ color: 0x67E8F9, transparent: true, opacity: 0.44, roughness: 0.14 });
  world.add(new THREE.Mesh(new THREE.TubeGeometry(drainCurve, 28, 0.21, 12, false), matGlassPipe));
  [0.18, 0.52, 0.85].forEach((u) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.04, 8, 14), matCopper);
    ring.position.copy(drainCurve.getPoint(u));
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), drainCurve.getTangent(u));
    world.add(ring);
  });

  const wastePulses = [];
  const matWasteC = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x06B6D4, emissiveIntensity: 1.55 });
  const matWasteA = new THREE.MeshStandardMaterial({ color: 0xFBBF24, emissive: 0xEA580C, emissiveIntensity: 1.25 });
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 8), i % 3 === 0 ? matWasteA : matWasteC);
    world.add(sp);
    wastePulses.push({ mesh: sp, off: i / 12 });
  }

  // --- Embedded 2/3 Primary vs 1/3 Secondary Concrete Septic Tank ---
  const tankG = new THREE.Group();
  tankG.position.set(-0.15, 0.0, 2.20);
  world.add(tankG);

  const tWall = 0.18;
  box(5.0, 2.5, tWall, matConcDark, 0, 0, -0.92, tankG);
  box(5.0, tWall, 2.0, matConcrete, 0, -1.16, 0, tankG);
  box(5.0, tWall, 2.0, matConcrete, 0,  1.16, 0, tankG);
  box(tWall, 2.5, 2.0, matConcrete, -2.41, 0, 0, tankG);
  box(tWall, 2.5, 2.0, matConcrete,  2.41, 0, 0, tankG);

  // Inspection Risers poking up through the grass slab with copper bolted lids
  [[-0.85, 0.30], [1.60, 0.28]].forEach(([rx, rr]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr + 0.03, 1.25, 14), matConcrete);
    r.position.set(rx, 1.78, -0.15); r.castShadow = true; tankG.add(r);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(rr + 0.05, rr + 0.05, 0.09, 14), matCopper);
    c.position.set(rx, 2.42, -0.15); c.castShadow = true; tankG.add(c);
  });

  // 2/3 vs 1/3 Baffle Wall with Mid-Depth Transfer Slot
  box(0.18, 0.92, 1.88, matConcrete, 0.91,  0.62, 0, tankG);
  box(0.18, 0.86, 1.88, matConcrete, 0.91, -0.65, 0, tankG);
  const slotFlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.24, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x22D3EE, emissive: 0x06B6D4, emissiveIntensity: 1.2, transparent: true, opacity: 0.78 })
  );
  slotFlow.position.set(0.91, -0.03, 0.25); tankG.add(slotFlow);

  // Realistic Submerged Inlet & Outlet T-Baffle Pipes
  const inH = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.7, 10), matPipePVC);
  inH.rotation.z = Math.PI / 2; inH.position.set(-2.22, 0.58, 0.22); tankG.add(inH);
  const inV = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.92, 10), matPipePVC);
  inV.position.set(-2.02, 0.34, 0.22); tankG.add(inV);

  const outH = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.7, 10), matPipePVC);
  outH.rotation.z = Math.PI / 2; outH.position.set(2.22, 0.45, 0.22); tankG.add(outH);
  const outV = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.88, 10), matPipePVC);
  outV.position.set(2.02, 0.22, 0.22); tankG.add(outV);

  // Chamber 1 (2/3 Primary): Lumpy Heavy Sludge + Murky Effluent + Bobbing Scum Crust
  const matSludge = flatMat(0x452414, { roughness: 0.95 });
  const matScum   = flatMat(0xD97706, { roughness: 0.85 });
  const matEff1   = new THREE.MeshPhysicalMaterial({ color: 0x0E7490, transparent: true, opacity: 0.65, roughness: 0.2 });
  const matEff2   = new THREE.MeshPhysicalMaterial({ color: 0x22D3EE, transparent: true, opacity: 0.60, roughness: 0.12 });

  box(3.12, 0.46, 1.84, matSludge, -0.76, -0.84, 0.04, tankG);
  for (let i = 0; i < 6; i++) {
    const sl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.04, 0), matSludge);
    sl.scale.set(1.6, 0.48, 1.1); sl.position.set(-1.95 + i * 0.48, -0.62, -0.25 + (i % 3) * 0.28); tankG.add(sl);
  }
  const c1Eff = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.98, 1.82), matEff1);
  c1Eff.position.set(-0.76, -0.14, 0.04); tankG.add(c1Eff);

  const c1ScumG = new THREE.Group();
  box(3.10, 0.24, 1.80, matScum, -0.76, 0.46, 0.04, c1ScumG);
  const scumChunks = [];
  for (let i = 0; i < 9; i++) {
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.03, 0), flatMat(i % 2 === 0 ? 0xD97706 : 0xB45309));
    ch.scale.set(1.4, 0.45, 1.0);
    const bx = -2.08 + i * 0.33, by = 0.57, bz = -0.35 + (i % 3) * 0.35;
    ch.position.set(bx, by, bz); c1ScumG.add(ch);
    scumChunks.push({ mesh: ch, by, ph: i * 0.8 });
  }
  tankG.add(c1ScumG);

  // Chamber 2 (1/3 Secondary): Clearer Turquoise Effluent + Thin Trace Silt Only
  box(1.32, 0.09, 1.84, flatMat(0x475569), 1.66, -1.02, 0.04, tankG);
  const c2Eff = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.48, 1.82), matEff2);
  c2Eff.position.set(1.66, -0.24, 0.04); tankG.add(c2Eff);
  const c2Surf = new THREE.Mesh(
    new THREE.BoxGeometry(1.30, 0.04, 1.80),
    new THREE.MeshStandardMaterial({ color: 0x67E8F9, emissive: 0x22D3EE, emissiveIntensity: 0.95 })
  );
  c2Surf.position.set(1.66, 0.50, 0.04); tankG.add(c2Surf);

  const matFlowDot = new THREE.MeshStandardMaterial({ color: 0xA5F3FC, emissive: 0x22D3EE, emissiveIntensity: 1.55 });
  const slotParticles = [];
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.048, 7, 7), matFlowDot);
    tankG.add(p); slotParticles.push({ mesh: p, ph: i / 10, yOff: ((i % 3) - 1) * 0.05 });
  }
  const tankBubbles = [];
  for (let i = 0; i < 20; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.036 + (i % 3) * 0.012, 7, 7), matFlowDot);
    tankG.add(b);
    tankBubbles.push({ mesh: b, x: -2.0 + ((i * 0.83) % 2.65), z: -0.3 + ((i * 0.41) % 0.95), ph: (i * 0.17) % 1, spd: 0.32 + (i % 4) * 0.08 });
  }

  // Glowing 3D Bacteria Motes inside Chamber 1 effluent
  const matBact3d = new THREE.MeshStandardMaterial({ color: 0x34D399, emissive: 0x10B981, emissiveIntensity: 1.8 });
  const bact3d = [];
  for (let i = 0; i < 18; i++) {
    const bm = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.06, 4, 6), matBact3d);
    bm.rotation.z = sRand() * 3.14;
    tankG.add(bm);
    bact3d.push({ mesh: bm, bx: -2.0 + sRand() * 2.5, by: -0.52 + sRand() * 0.72, bz: 0.35 + sRand() * 0.55, ph: i * 0.9 });
  }

  // Visible Cutaway Outlet Bridge Pipe (Chamber 2 -> Gravel Trench) with flowing cyan effluent!
  const outBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 1.05, 12), matGlassPipe);
  outBridge.rotation.z = Math.PI / 2; outBridge.position.set(2.65, 0.45, 3.16); world.add(outBridge);
  const outRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 12), matCopper);
  outRing1.rotation.y = Math.PI / 2; outRing1.position.set(2.38, 0.45, 3.16); world.add(outRing1);
  const outRing2 = outRing1.clone(); outRing2.position.set(2.94, 0.45, 3.16); world.add(outRing2);
  const outBridgeDots = [];
  for (let i = 0; i < 4; i++) {
    const od = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 7), matFlowDot);
    world.add(od); outBridgeDots.push({ mesh: od, ph: i / 4 });
  }

  // --- Right Zone: Perforated Pipe + Faceted Gravel Trench + Falling Droplets ---
  const connPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.95, 14), matPipePVC);
  connPipe.rotation.z = Math.PI / 2; connPipe.position.set(4.65, 0.45, 2.55); world.add(connPipe);

  const perfXs = [];
  const perfMeshes = [];
  for (let i = 0; i < 6; i++) {
    const px = 3.35 + i * 0.64;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 8), new THREE.MeshStandardMaterial({
      color: 0x67E8F9, emissive: 0x06B6D4, emissiveIntensity: 1.55
    }));
    s.position.set(px, 0.28, 2.55); world.add(s);
    perfXs.push(px); perfMeshes.push(s);
  }

  const gMats = [flatMat(0x94A3B8), flatMat(0x64748B), flatMat(0xCBD5E1), flatMat(0x78716C)];
  for (let i = 0; i < 42; i++) {
    const r = 0.14 + sRand() * 0.11;
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), gMats[i % gMats.length]);
    rk.scale.set(1.25, 0.72 + sRand() * 0.3, 1.0);
    rk.position.set(3.15 + (i / 41) * 3.65, -0.52 + (i % 3) * 0.24, 1.85 + sRand() * 1.15);
    rk.rotation.set(sRand() * 3, sRand() * 3, sRand() * 3);
    rk.castShadow = true; rk.receiveShadow = true; world.add(rk);
  }

  const gravelBeads = [];
  for (let i = 0; i < 14; i++) {
    const gb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 7, 7), matFlowDot);
    world.add(gb); gravelBeads.push({ mesh: gb, x: perfXs[i % 6], ph: (i * 0.19) % 1 });
  }

  // Subtle translucent vertical seepage channels on the cutaway face of the solid sand/loam bed
  const seepMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.22 });
  const seepChannels = [];
  for (let i = 0; i < 6; i++) {
    const sc = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.02), seepMat.clone());
    sc.position.set(perfXs[i], -1.10, 3.175);
    world.add(sc);
    seepChannels.push(sc);
  }

  const dropYStart = -0.60;
  const dropYHit   = -1.65;
  const droplets3d = [];
  const matDrop = new THREE.MeshStandardMaterial({ color: 0x67E8F9, emissive: 0x22D3EE, emissiveIntensity: 1.55 });
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.22, 8), matDrop);
    d.position.set(perfXs[i], dropYStart, 3.22); d.visible = false; world.add(d);
    droplets3d.push({ mesh: d, x: perfXs[i], delay: (i % 3) * 0.07 });
  }

  const hitRings3d = [];
  const splashBeads3d = [];
  for (let i = 0; i < 6; i++) {
    const rg = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.14, 22), new THREE.MeshBasicMaterial({
      color: 0xA5F3FC, side: THREE.DoubleSide, transparent: true, opacity: 0
    }));
    rg.rotation.x = -Math.PI / 2; rg.position.set(perfXs[i], dropYHit + 0.03, 3.22); world.add(rg);
    hitRings3d.push({ mesh: rg, delay: (i % 3) * 0.07 });

    for (let s = -1; s <= 1; s += 2) {
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), matFlowDot);
      sb.visible = false; world.add(sb);
      splashBeads3d.push({ mesh: sb, x: perfXs[i], dir: s, delay: (i % 3) * 0.07 });
    }
  }

  // ============================================================================
  // 5B. TRUE 3D HOVERING SCANNER DRONE + PRECISION-AIMED VOLUMETRIC X-RAY BEAM!
  // ============================================================================
  const droneG = new THREE.Group();
  world.add(droneG);
  const matDroneBody = flatMat(0x1E293B, { roughness: 0.35, metalness: 0.45 });
  const matDroneTrim = flatMat(0x475569, { roughness: 0.40, metalness: 0.35 });
  const matDroneGlow = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x06B6D4, emissiveIntensity: 2.0 });
  // Sleek central fuselage + dome + front cyan visor
  const dBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.16, 10), matDroneBody);
  dBody.castShadow = true; droneG.add(dBody);
  const dDome = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), matDroneTrim);
  dDome.position.y = 0.07; droneG.add(dDome);
  const dVisor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), matDroneGlow);
  dVisor.position.set(0, 0.01, 0.27); droneG.add(dVisor);
  // Underside gimballed X-ray scanner lens
  const dLens = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), matDroneGlow);
  dLens.position.set(0, -0.11, 0); droneG.add(dLens);
  // 4 angled arms + spinning glowing cyan rotors
  const droneRotors = [];
  const matRotor = new THREE.MeshBasicMaterial({ color: 0x67E8F9, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  [[-0.42, 0.08, -0.26], [0.42, 0.08, -0.26], [-0.42, 0.08, 0.26], [0.42, 0.08, 0.26]].forEach(([ax, ay, az]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.05), matDroneTrim);
    arm.position.set(ax * 0.55, ay - 0.03, az * 0.55);
    arm.rotation.y = Math.atan2(-az, ax);
    droneG.add(arm);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 8), matDroneBody);
    hub.position.set(ax, ay, az); droneG.add(hub);
    const bladeG = new THREE.Group();
    bladeG.position.set(ax, ay + 0.045, az);
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.20, 16), matRotor);
    disc.rotation.x = -Math.PI / 2; bladeG.add(disc);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.012, 0.035), matDroneGlow);
    bladeG.add(bar);
    droneG.add(bladeG);
    droneRotors.push(bladeG);
  });

  // Volumetric X-Ray Beam Cone (unit height 1.0, apex at origin (0,0,0), extends along +Y so we orient +Y -> target!)
  const beamGeo = new THREE.ConeGeometry(0.65, 1.0, 20, 1, true);
  beamGeo.translate(0, -0.5, 0); // now apex is at y=0, base is at y=-1
  beamGeo.rotateX(Math.PI);      // now apex is at y=0, base is at y=+1
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x22D3EE, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false
  });
  const xrayBeam = new THREE.Mesh(beamGeo, beamMat);
  world.add(xrayBeam);
  // Glowing scan target ring right where the X-ray beam hits the object!
  const scanRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.24, 24),
    new THREE.MeshBasicMaterial({ color: 0x67E8F9, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })
  );
  world.add(scanRing);
  const _dPos = new THREE.Vector3(), _tPos = new THREE.Vector3(), _dirV = new THREE.Vector3(), _upY = new THREE.Vector3(0, 1, 0);

  // ============================================================================
  // 6. 2D CINEMA HUD OVERLAY (#svgFg, z=3 — Aimed Drone + Vibrant 22px Pills + 400x Lens)
  // ============================================================================
  const vigGrad = F('radialGradient', { id: 'vigGrad', cx: '50%', cy: '50%', r: '62%' }, fgDefs);
  F('stop', { offset: '58%', 'stop-color': '#000', 'stop-opacity': '0' }, vigGrad);
  F('stop', { offset: '100%', 'stop-color': '#020617', 'stop-opacity': '0.58' }, vigGrad);

  const emGlow = F('radialGradient', { id: 'emGlow', cx: '50%', cy: '50%', r: '50%' }, fgDefs);
  F('stop', { offset: '0%', 'stop-color': '#10B981', 'stop-opacity': '0.26' }, emGlow);
  F('stop', { offset: '100%', 'stop-color': '#10B981', 'stop-opacity': '0' }, emGlow);

  const microClip = F('clipPath', { id: 'microClip' }, fgDefs);
  F('circle', { cx: 1640, cy: 275, r: 108 }, microClip);

  function hudPill(parent, x, y, text, bgHex, borderHex = '#FFFFFF', align = 'middle') {
    const g = F('g', { transform: `translate(${x},${y})` }, parent);
    const w = Math.max(154, text.length * 16.0 + 54);
    const rx = align === 'start' ? 0 : align === 'end' ? -w : -w / 2;
    F('rect', { x: rx, y: -25, width: w, height: 50, rx: 25, fill: bgHex, 'fill-opacity': '0.94', stroke: borderHex, 'stroke-width': '2.5' }, g);
    F('circle', { cx: rx + 20, cy: 0, r: 5.5, fill: '#FFFFFF' }, g);
    const tx = F('text', { x: rx + 35, y: 8, fill: '#FFFFFF', 'font-size': '22', 'font-weight': '800', 'letter-spacing': '0.8' }, g);
    tx.textContent = text;
    return g;
  }

  function trackedLeader(parent, pillX, pillY, text, bgHex, borderHex, align, dashed = false) {
    const g = F('g', { opacity: '0' }, parent);
    const line = F('line', Object.assign({ x1: pillX, y1: pillY, x2: pillX, y2: pillY, stroke: borderHex, 'stroke-width': '3' }, dashed ? { 'stroke-dasharray': '7 5' } : {}), g);
    const ring = F('circle', { cx: pillX, cy: pillY, r: 10, fill: 'none', stroke: borderHex, 'stroke-width': '2.5', opacity: '0.85' }, g);
    const dot  = F('circle', { cx: pillX, cy: pillY, r: 5.5, fill: '#FFFFFF' }, g);
    hudPill(g, pillX, pillY, text, bgHex, borderHex, align);
    return { g, line, ring, dot };
  }
  function updateLeader(ld, pt) {
    ld.line.setAttribute('x1', pt.x.toFixed(1)); ld.line.setAttribute('y1', pt.y.toFixed(1));
    ld.ring.setAttribute('cx', pt.x.toFixed(1)); ld.ring.setAttribute('cy', pt.y.toFixed(1));
    ld.dot.setAttribute('cx', pt.x.toFixed(1));  ld.dot.setAttribute('cy', pt.y.toFixed(1));
  }

  const ldDrain = trackedLeader(svgFg, 200, 770, 'HOUSEHOLD DRAIN', '#0284C7', '#7DD3FC', 'start', true);

  const b2Hud = F('g', { opacity: '0' }, svgFg);
  const ldPrim   = trackedLeader(b2Hud, 735, 130, '2/3 PRIMARY', '#EA580C', '#FED7AA', 'middle');
  const ldSec    = trackedLeader(b2Hud, 1175, 130, '1/3 SECONDARY', '#0891B2', '#A5F3FC', 'middle');
  const ldScum   = trackedLeader(b2Hud, 228, 395, 'SCUM', '#D97706', '#FDE68A', 'end');
  const ldEff    = trackedLeader(b2Hud, 315, 535, 'EFFLUENT', '#0284C7', '#7DD3FC', 'end');
  const ldSludge = trackedLeader(b2Hud, 315, 675, 'SLUDGE', '#9A3412', '#FDBA74', 'end');

  const microG = F('g', { opacity: '0' }, svgFg);
  const microLine = F('line', { x1: 960, y1: 540, x2: 1540, y2: 320, stroke: '#34D399', 'stroke-width': '3', 'stroke-dasharray': '8 6' }, microG);
  const microTarget = F('circle', { cx: 960, cy: 540, r: 12, fill: 'none', stroke: '#34D399', 'stroke-width': '3' }, microG);
  const microLensG = F('g', {}, microG);
  F('circle', { cx: 1640, cy: 275, r: 112, fill: '#06202A', stroke: '#34D399', 'stroke-width': '5' }, microLensG);
  const microReticle = F('circle', { cx: 1640, cy: 275, r: 102, fill: 'none', stroke: '#22D3EE', 'stroke-width': '1.8', 'stroke-dasharray': '8 6', opacity: '0.68' }, microLensG);
  const microInner = F('g', { 'clip-path': 'url(#microClip)' }, microLensG);
  const microbes = [];
  for (let i = 0; i < 20; i++) {
    const mx = 1560 + ((i * 41) % 160), my = 195 + ((i * 53) % 160);
    if (i % 2 === 0) {
      const rod = F('rect', { x: -12, y: -4.5, width: 24, height: 9, rx: 4.5, fill: i % 4 === 0 ? '#34D399' : '#22D3EE', opacity: '0.94' }, microInner);
      microbes.push({ el: rod, bx: mx, by: my, ph: i * 0.85, rot: i * 38 });
    } else {
      const coc = F('circle', { cx: 0, cy: 0, r: 5.5, fill: '#A7F3D0', opacity: '0.92' }, microInner);
      microbes.push({ el: coc, bx: mx, by: my, ph: i * 1.1, rot: 0 });
    }
  }
  hudPill(microLensG, 1640, 420, '400× BACTERIA', '#059669', '#A7F3D0', 'middle');

  const b3Hud = F('g', { opacity: '0' }, svgFg);
  const ldGravel  = trackedLeader(b3Hud, 360, 445, 'GRAVEL TRENCH', '#D97706', '#FDE68A', 'end');
  const ldAquifer = trackedLeader(b3Hud, 1835, 835, 'CLEAN AQUIFER', '#059669', '#A7F3D0', 'end');

  const fxLayer = F('g', { id: 'fxLayer' }, svgFg);
  const emRim = F('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#emGlow)', opacity: '0' }, fxLayer);
  F('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#vigGrad)', opacity: '0.72' }, fxLayer);
  F('rect', { x: 0, y: 0, width: 1920, height: 60, fill: '#04070E' }, fxLayer);
  F('rect', { x: 0, y: 980, width: 1920, height: 100, fill: '#04070E' }, fxLayer);

  // ============================================================================
  // 7. CONTINUOUS 1-TAKE FULL-ENVIRONMENT CAMERA PATH (ZERO BLANK SPACE, ZERO HARD CUTS!)
  // ============================================================================
  const camAz   = [[0, -0.22], [3.6, -0.10, 'linear'], [5.0, -0.05], [11.1, 0.06, 'linear'], [12.5, 0.08], [15.2, 0.12, 'linear'], [17.52, 0.18]];
  const camEl   = [[0,  0.09], [3.6,  0.08, 'linear'], [5.0,  0.05], [11.1, 0.06, 'linear'], [12.5, 0.07], [15.2, 0.08, 'linear'], [17.52, 0.09]];
  const camDist = [[0,  19.6], [3.6,  17.8, 'linear'], [5.0,  10.2], [11.1,  9.7, 'linear'], [12.5, 10.2], [15.2, 10.6, 'linear'], [17.52, 19.2]];
  const camTx   = [[0, -0.6],  [3.6, -0.4,  'linear'], [5.0, -0.15], [11.1, -0.1, 'linear'], [12.5, 4.75], [15.2, 4.75, 'linear'], [17.52, 0.4]];
  const camTy   = [[0,  1.50], [3.6,  1.25, 'linear'], [5.0,  0.00], [11.1, -0.04,'linear'], [12.5, -0.28],[15.2, -0.40,'linear'], [17.52, 1.40]];
  const camTz   = [[0,  1.2],  [3.6,  1.4,  'linear'], [5.0,  2.2],  [11.1,  2.2, 'linear'], [12.5, 2.2],  [15.2, 2.2,  'linear'], [17.52, 1.3]];

  // ============================================================================
  // 8. SFX CUES
  // ============================================================================
  X.sfx(0.35, 'whoosh', { gain: 0.18 });
  X.sfx(tWaste, 'drop', { gain: 0.22 });
  X.sfx(tUnder - 0.15, 'whoosh', { gain: 0.28 });
  X.sfx(tThree, 'pop', { gain: 0.22 });
  X.sfx(tBact - 0.10, 'chime', { gain: 0.24 });
  X.sfx(tFinal - 0.15, 'whoosh', { gain: 0.24 });
  X.sfx(tHit, 'drop', { gain: 0.32 });
  X.sfx(tReturn, 'chime', { gain: 0.24 });

  // ============================================================================
  // 9. DETERMINISTIC PER-FRAME UPDATE (X.every)
  // ============================================================================
  X.every((t) => {
    const az = evalTrack(camAz, t), el = evalTrack(camEl, t), d = evalTrack(camDist, t);
    const tx = evalTrack(camTx, t), ty = evalTrack(camTy, t), tz = evalTrack(camTz, t);
    camera.position.set(
      tx + Math.sin(az) * Math.cos(el) * d,
      ty + Math.sin(el) * d,
      tz + Math.cos(az) * Math.cos(el) * d
    );
    camera.lookAt(tx, ty, tz);
    camera.updateMatrixWorld();

    // Living Environment Motion: twinkling stars, drifting clouds, swaying grass tufts & trees, fireflies, warm lights
    stars3d.forEach((st) => { st.mesh.material.opacity = 0.35 + 0.60 * Math.abs(Math.sin(t * 2.1 + st.ph)); });
    clouds3d.forEach((c) => { c.g.position.x = c.bx + t * c.spd; });
    trees.forEach((tr) => { tr.g.rotation.z = Math.sin(t * 2.0 + tr.ph) * 0.035; });
    grassTufts.forEach((gt) => { gt.g.rotation.z = Math.sin(t * 2.8 + gt.ph) * 0.10; });
    fireflies.forEach((ff) => {
      ff.mesh.position.set(ff.bx + Math.sin(t * 1.6 + ff.ph) * 0.55, ff.by + Math.cos(t * 2.2 + ff.ph) * 0.25, ff.bz);
    });
    winMats.forEach((m, i) => { m.emissiveIntensity = 1.05 + 0.25 * Math.sin(t * 4.2 + i * 1.6); });
    gardenLamps.forEach((m, i) => { m.emissiveIntensity = 1.45 + 0.35 * Math.sin(t * 5.0 + i * 2.1); });
    smokePuffs.forEach((sp) => {
      const p = (t * 0.36 + sp.phase) % 1;
      sp.mesh.position.set(-0.88 + Math.sin(p * 5) * 0.15 + p * 0.48, 3.25 + p * 1.45, -0.4);
      sp.mesh.scale.setScalar(0.6 + p * 1.15);
      sp.mesh.material.opacity = (1 - p) * 0.74;
    });

    // Active Drain Pipe Wastewater Pulses
    const flowSpd = t >= tWaste ? 0.58 : 0.25;
    wastePulses.forEach((wp) => { wp.mesh.position.copy(drainCurve.getPoint((t * flowSpd + wp.off) % 1)); });

    // Living Septic Tank Interior
    scumChunks.forEach((ch) => { ch.mesh.position.y = ch.by + Math.sin(t * 2.8 + ch.ph) * 0.025; });
    c2Surf.position.y = 0.50 + Math.sin(t * 3.2) * 0.016;
    slotFlow.material.emissiveIntensity = 0.95 + 0.35 * Math.sin(t * 5.2);
    slotParticles.forEach((p) => {
      const pu = (t * 0.65 + p.ph) % 1;
      p.mesh.position.set(lerp(0.35, 2.05, pu), -0.03 + p.yOff + Math.sin(pu * 6) * 0.04, 0.30);
    });
    tankBubbles.forEach((b) => {
      const bu = (t * b.spd + b.ph) % 1;
      b.mesh.position.set(b.x + Math.sin(t * 3 + b.ph * 8) * 0.05, lerp(-0.62, 0.42, bu), b.z);
    });
    bact3d.forEach((bm) => {
      bm.mesh.position.set(bm.bx + Math.sin(t * 2.5 + bm.ph) * 0.08, bm.by + Math.cos(t * 2.2 + bm.ph) * 0.06, bm.bz);
      bm.mesh.rotation.z = bm.ph + t * 1.4;
    });
    outBridgeDots.forEach((od) => {
      const ou = (t * 0.85 + od.ph) % 1;
      od.mesh.position.set(lerp(2.20, 3.15, ou), 0.45, 3.16);
    });

    // Living Gravel Trench + Exact Quadratic Gravity Droplets + Exact-Contact Splashes
    perfMeshes.forEach((pm, i) => { pm.material.emissiveIntensity = 1.2 + 0.55 * Math.sin(t * 7 + i * 0.7); });
    gravelBeads.forEach((gb) => {
      const gu = (t * 0.85 + gb.ph) % 1;
      gb.mesh.position.set(gb.x + Math.sin(gu * 8 + gb.ph * 6) * 0.09, lerp(0.26, -0.62, gu), 2.72);
    });
    const seepOp = 0.14 + 0.22 * smoothstep(tDropStart, tHit, t);
    seepChannels.forEach((sc, i) => { sc.material.opacity = seepOp + 0.06 * Math.sin(t * 6 + i); });
    droplets3d.forEach((dr) => {
      const dt = t - (tDropStart + dr.delay);
      const dur = 1.15;
      if (dt >= 0 && dt <= dur) {
        const du = dt / dur;
        dr.mesh.position.set(dr.x, lerp(dropYStart, dropYHit, du * du), 3.22);
        dr.mesh.visible = true;
      } else dr.mesh.visible = false;
    });
    hitRings3d.forEach((rg) => {
      const rt = t - (tHit + rg.delay);
      if (rt >= 0 && rt < 1.45) {
        const ru = rt / 1.45;
        rg.mesh.scale.setScalar(0.6 + ru * 3.8);
        rg.mesh.material.opacity = (1 - ru) * 0.92;
      } else rg.mesh.material.opacity = 0;
    });
    splashBeads3d.forEach((sb) => {
      const rt = t - (tHit + sb.delay);
      if (rt >= 0 && rt < 0.48) {
        const ru = rt / 0.48;
        sb.mesh.position.set(sb.x + sb.dir * ru * 0.24, dropYHit + Math.sin(ru * Math.PI) * 0.28, 3.24);
        sb.mesh.visible = true;
      } else sb.mesh.visible = false;
    });

    // ---- 3D SCANNER DRONE FLIGHT PATH & PRECISION-AIMED X-RAY BEAM ----
    const dX = evalTrack([[0, -7.2], [1.4, -3.1], [3.8, -2.8, 'linear'], [5.0, -3.35], [11.0, -3.15, 'linear'], [12.5, 6.95], [15.4, 6.75, 'linear'], [17.52, 2.2]], t);
    const dY = evalTrack([[0,  4.2], [1.4,  3.35], [3.8,  3.25, 'linear'], [5.0,  1.25], [11.0,  1.15, 'linear'], [12.5, 1.30], [15.4, 1.20, 'linear'], [17.52, 4.1]], t) + Math.sin(t * 3.8) * 0.08;
    const dZ = evalTrack([[0,  4.4], [1.4,  4.5], [3.8,  4.5, 'linear'], [5.0,  4.6], [11.0,  4.6, 'linear'], [12.5, 4.6], [15.4, 4.6, 'linear'], [17.52, 4.2]], t);
    droneG.position.set(dX, dY, dZ);
    // Subtle banking tilt into motion
    droneG.rotation.z = Math.sin(t * 2.1) * 0.06;
    droneG.rotation.y = evalTrack([[0, 0.3], [3.8, 0.2], [5.0, 0.55], [11.0, 0.45], [12.5, -0.55], [15.4, -0.45], [17.52, 0.0]], t);
    droneRotors.forEach((r, idx) => { r.rotation.y = t * (idx % 2 === 0 ? 28 : -28); });

    // Precision-locked 3D X-ray scan target (always aimed directly onto the active engineering object!)
    const tgtX = evalTrack([[0, -3.9], [1.4, -3.65], [3.8, -3.45, 'linear'], [5.0, -0.95], [7.8, -0.85], [11.0, -0.55, 'linear'], [12.5, 4.95], [15.4, 4.95, 'linear'], [17.52, 1.5]], t);
    const tgtY = evalTrack([[0,  1.1], [1.4,  1.05], [3.8,  0.88, 'linear'], [5.0,  0.35], [7.8, -0.15], [11.0, -0.65, 'linear'], [12.5, -0.15], [15.4, -1.05, 'linear'], [17.52, 0.2]], t);
    const tgtZ = evalTrack([[0, 3.24], [3.8,  3.24], [5.0,  3.16], [11.0,  3.16], [12.5, 3.18], [15.4, 3.20], [17.52, 3.18]], t);

    const beamOn = smoothstep(1.0, 1.45, t) * (1 - smoothstep(15.5, 16.2, t));
    if (beamOn > 0.01) {
      _dPos.set(dX, dY - 0.11, dZ);
      _tPos.set(tgtX, tgtY, tgtZ);
      _dirV.subVectors(_tPos, _dPos);
      const dist = _dirV.length();
      xrayBeam.visible = true;
      xrayBeam.position.copy(_dPos);
      xrayBeam.quaternion.setFromUnitVectors(_upY, _dirV.clone().normalize());
      xrayBeam.scale.set(0.75, dist, 0.75);
      beamMat.opacity = beamOn * (0.17 + 0.05 * Math.sin(t * 9.0));

      scanRing.visible = true;
      scanRing.position.set(tgtX, tgtY, tgtZ + 0.06);
      scanRing.scale.setScalar(0.85 + 0.22 * Math.sin(t * 7.0));
      scanRing.material.opacity = beamOn * 0.78;
    } else {
      xrayBeam.visible = false;
      scanRing.visible = false;
    }
    rootMat.emissiveIntensity = smoothstep(tHit, tReturn + 0.5, t) * (1.3 + 0.45 * Math.sin(t * 5));

    // ---- 3D-PROJECTED 2D HUD UPDATES ----
    const opDrain = smoothstep(tWaste - 0.15, tWaste + 0.25, t) * (1 - smoothstep(tUnder - 0.2, tUnder + 0.2, t));
    ldDrain.g.setAttribute('opacity', opDrain.toFixed(2));
    if (opDrain > 0.01) {
      const dp3 = drainCurve.getPoint(0.55);
      updateLeader(ldDrain, proj2D(dp3.x, dp3.y, dp3.z, world));
    }

    const opB2 = smoothstep(tUnder + 0.65, tUnder + 1.15, t) * (1 - smoothstep(tFinal - 0.35, tFinal + 0.15, t));
    b2Hud.setAttribute('opacity', opB2.toFixed(2));
    if (opB2 > 0.01) {
      ldPrim.g.setAttribute('opacity', '1'); ldSec.g.setAttribute('opacity', '1');
      updateLeader(ldPrim, proj2D(-0.85, 1.35, 0.2, tankG));
      updateLeader(ldSec,  proj2D( 1.60, 1.35, 0.2, tankG));
      const opL = smoothstep(tThree - 0.25, tThree + 0.35, t);
      ldScum.g.setAttribute('opacity', opL.toFixed(2)); ldEff.g.setAttribute('opacity', opL.toFixed(2)); ldSludge.g.setAttribute('opacity', opL.toFixed(2));
      updateLeader(ldScum,   proj2D(-1.95,  0.48, 0.95, tankG));
      updateLeader(ldEff,    proj2D(-1.95, -0.15, 0.95, tankG));
      updateLeader(ldSludge, proj2D(-1.95, -0.84, 0.95, tankG));
    }

    const mIn = clamp((t - (tBact - 0.65)) / 0.50, 0, 1);
    const mOp = Math.min(1, mIn * 1.4) * (1 - smoothstep(tFinal - 0.35, tFinal + 0.15, t));
    if (mOp > 0.01) {
      const sc = easeOutBack(mIn);
      microG.setAttribute('opacity', mOp.toFixed(2));
      microLensG.setAttribute('transform', `translate(1640,275) scale(${sc.toFixed(3)}) translate(-1640,-275)`);
      microReticle.setAttribute('transform', `rotate(${(t * 22).toFixed(1)} 1640 275)`);
      const bt2 = proj2D(0.10, -0.25, 0.95, tankG);
      microLine.setAttribute('x1', bt2.x.toFixed(1)); microLine.setAttribute('y1', bt2.y.toFixed(1));
      microTarget.setAttribute('cx', bt2.x.toFixed(1)); microTarget.setAttribute('cy', bt2.y.toFixed(1));
      microbes.forEach((mb) => {
        mb.el.setAttribute('transform', `translate(${(mb.bx + Math.sin(t * 3.4 + mb.ph) * 11).toFixed(1)},${(mb.by + Math.cos(t * 2.8 + mb.ph) * 9).toFixed(1)}) rotate(${(mb.rot + t * 42).toFixed(1)})`);
      });
    } else microG.setAttribute('opacity', '0');

    const opB3 = smoothstep(tFinal + 0.85, tFinal + 1.35, t) * (1 - smoothstep(15.6, 16.3, t));
    b3Hud.setAttribute('opacity', opB3.toFixed(2));
    if (opB3 > 0.01) {
      ldGravel.g.setAttribute('opacity', '1'); ldAquifer.g.setAttribute('opacity', '1');
      updateLeader(ldGravel,  proj2D(3.25, -0.15, 2.75, world));
      updateLeader(ldAquifer, proj2D(5.85, -1.95, 2.95, world));
    }

    emRim.setAttribute('opacity', smoothstep(tHit, tReturn + 0.6, t).toFixed(2));
    renderer.render(scene, camera);
  });

  // ============================================================================
  // 10. BIG, COLOR-HIGHLIGHTED SUBTITLES (42px bold)
  // ============================================================================
  const sub = X.html('div', {
    style: {
      position: 'absolute', left: '120px', width: '1680px', top: '998px', textAlign: 'center',
      font: "700 42px 'DM Sans', 'DejaVu Sans', sans-serif", color: '#F8FAFC',
      textShadow: '0 3px 12px rgba(0,0,0,0.95)', pointerEvents: 'none', zIndex: '10',
      letterSpacing: '0.3px'
    }
  });
  const kwColors = {
    wastewater: '#38BDF8', underground: '#FBBF24', septic: '#FB923C', tank: '#FB923C',
    three: '#FDE047', layers: '#FDE047', bacteria: '#34D399', clean: '#38BDF8',
    gravel: '#FBBF24', nature: '#34D399'
  };
  const formatSubHTML = (text) => text.split(' ').map((word) => {
    const col = kwColors[word.toLowerCase().replace(/[^a-z]/g, '')];
    return col ? `<span style="color:${col}">${word}</span>` : word;
  }).join(' ');

  const chunks = [];
  let cur = [];
  const push = () => { if (cur.length) chunks.push({ html: formatSubHTML(cur.map((w) => w.w).join(' ')), start: cur[0].start - 0.06, end: cur[cur.length - 1].end + 0.3 }); cur = []; };
  L.words.forEach((w, i) => {
    cur.push(w);
    const ln = cur.map((x) => x.w).join(' ').length, nx = L.words[i + 1];
    if (nx && (ln + nx.w.length + 1 > 48 || (/[.?!,—]$/.test(w.w) && ln > 22))) push();
  });
  push();
  chunks.forEach((c, i) => { if (chunks[i + 1]) c.end = Math.min(c.end, chunks[i + 1].start); });
  let lastHtml = '';
  X.every((t) => {
    let html = '';
    for (const c of chunks) if (t >= c.start && t < c.end) { html = c.html; break; }
    if (lastHtml !== html) { sub.innerHTML = html; lastHtml = html; }
  });

  X.end(END);
});
