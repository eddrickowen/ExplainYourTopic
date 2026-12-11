// STYLE 2 (v3 Precision-Locked): "3D-into-2D" Hybrid
// All 5 user fixes implemented:
//   1. ZERO floating/sliding on zoom: all ground-attached elements (house, backyard trees, bushes, grass edge,
//      drain pipe, septic tank, gravel trench, surface tree + 3D roots, droplets, aquifer plane) live in the
//      exact same 3D world space — and 2D sky/soil/aquifer horizons lock mathematically via proj2D() every frame!
//   2. Proper 5-layer depth hierarchy: p0 (sky/moon/stars) -> p1 (distant hills/clouds) -> p2 (3D trees & soil strata)
//      -> p3 (3D cel-shaded hero + aimed drone) -> p4 (foreground framing: outdoor foliage in Beat 1, geological bedrock in Beats 2 & 3).
//   3. Precision-aimed Scanner Drone X-ray cone: dynamically projects from the drone lens DIRECTLY onto the
//      relevant hero object (House/Drain Pipe in Beat 1, Perforated Pipe/Gravel Trench in Beat 3) with live scan lines!
//   4. Big, bold, vibrant color-coded HUD pills (24px bold, high-contrast saturated fills) & 42px color-highlighted subtitles!
//   5. Richer color palette: deeper cobalt-to-sunset twilight sky, lush multi-tone foliage, glowing cyan/amber/emerald accents.
X.boot(async (X) => {
  await X.loadVO();
  const THREE = await import('./vendor/three.module.min.js');
  const S = (t, a, p) => X.svg(t, a, p);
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
  const bgDefs = X.root.querySelector('defs');

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smoothstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const easeOutCubic = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
  const easeInOutCubic = (u) => { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const easeOutBack = (u) => { u = clamp(u, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

  // ============================================================================
  // 1. THREE.JS CEL-SHADED 3D RENDERER SETUP (z=2, transparent alpha)
  // ============================================================================
  const canvas = document.getElementById('c3d');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(1920, 1080, false);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene3d = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.2, 200);
  scene3d.add(camera);

  const _projV = new THREE.Vector3();
  function proj2D(x, y, z, obj = null) {
    _projV.set(x, y, z);
    if (obj) obj.localToWorld(_projV);
    _projV.project(camera);
    return {
      x: (_projV.x * 0.5 + 0.5) * 1920,
      y: (-_projV.y * 0.5 + 0.5) * 1080
    };
  }

  // 4-step crisp graphic cel-shading ramp texture
  const rampData = new Uint8Array([
    92, 92, 110, 255,
    158, 158, 174, 255,
    224, 224, 232, 255,
    255, 255, 255, 255,
  ]);
  const toonGrad = new THREE.DataTexture(rampData, 4, 1, THREE.RGBAFormat);
  toonGrad.minFilter = THREE.NearestFilter;
  toonGrad.magFilter = THREE.NearestFilter;
  toonGrad.needsUpdate = true;

  const inkMat = new THREE.LineBasicMaterial({ color: 0x090F1E, transparent: true, opacity: 0.76 });

  function toonMat(hex, opts = {}) {
    return new THREE.MeshToonMaterial(Object.assign({ color: hex, gradientMap: toonGrad }, opts));
  }
  function addEdges(mesh, threshold = 22, mat = inkMat) {
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), mat);
    mesh.add(lines);
    return lines;
  }
  function boxMesh(w, h, d, mat, x = 0, y = 0, z = 0, parent = null, withEdges = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (withEdges) addEdges(m);
    if (parent) parent.add(m);
    return m;
  }

  // Vibrant 3-Point Studio + Rim Lighting Rig
  scene3d.add(new THREE.HemisphereLight(0xD8E8FF, 0x1B2B44, 1.15));
  const keyLight = new THREE.DirectionalLight(0xFFF3DE, 2.3);
  keyLight.position.set(-8, 13, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -12; keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 12; keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0008;
  scene3d.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x22E3F0, 1.5);
  rimLight.position.set(11, 6, -9);
  scene3d.add(rimLight);
  const warmFill = new THREE.DirectionalLight(0xFFA94D, 0.65);
  warmFill.position.set(7, -2, 8);
  scene3d.add(warmFill);

  // Reusable stylized cel-shaded 3D tree builder (planted directly on the exact same 3D ground y=0!)
  function build3DTree(parent, x, y, z, scale = 1.0, seedIdx = 0) {
    const tg = new THREE.Group();
    tg.position.set(x, y, z);
    tg.scale.setScalar(scale);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.25, 8), toonMat(0x7C4A2D));
    tr.position.y = 0.62; tr.castShadow = true; addEdges(tr, 24); tg.add(tr);
    const f1 = toonMat(seedIdx % 2 === 0 ? 0x10B981 : 0x22C55E);
    const f2 = toonMat(seedIdx % 2 === 0 ? 0x059669 : 0x16A34A);
    const f3 = toonMat(0x34D399);
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), f1);
    c1.position.set(0, 1.55, 0); c1.castShadow = true; addEdges(c1, 20); tg.add(c1);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), f2);
    c2.position.set(-0.48, 1.28, 0.14); c2.castShadow = true; addEdges(c2, 20); tg.add(c2);
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), f3);
    c3.position.set(0.46, 1.26, -0.10); c3.castShadow = true; addEdges(c3, 20); tg.add(c3);
    parent.add(tg);
    return tg;
  }

  // ============================================================================
  // 2. THREE.JS BEAT 1 GROUP: HOUSE + 3D YARD TREES + BUSHES + 3D DRAIN PIPE (ALL LOCKED TO y=0!)
  // ============================================================================
  const g3dBeat1 = new THREE.Group();
  scene3d.add(g3dBeat1);

  const housePivot = new THREE.Group();
  g3dBeat1.add(housePivot);

  const matCream   = toonMat(0xF6EFE4);
  const matCream2  = toonMat(0xE6DAC8);
  const matRoof    = toonMat(0xEA580C);
  const matRoofDk  = toonMat(0x9A3412);
  const matFound   = toonMat(0x3B475C);
  const matDoor    = toonMat(0x7C2D12);
  const matCopper  = toonMat(0xF97316);
  const matSlate   = toonMat(0x1E293B);
  const matWinGlow = new THREE.MeshStandardMaterial({ color: 0xFDE047, emissive: 0xF59E0B, emissiveIntensity: 1.05, roughness: 0.2 });
  const matGlassPipe = new THREE.MeshPhysicalMaterial({ color: 0x67E8F9, transparent: true, opacity: 0.38, roughness: 0.14, metalness: 0.05 });

  // Main House Body (bottom at y = 0)
  boxMesh(4.1, 2.35, 2.9, matCream, -0.5, 1.18, 0, housePivot, true);
  boxMesh(4.26, 0.36, 3.06, matFound, -0.5, 0.18, 0, housePivot, true);

  // Pitched Gable Roof
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.40, 0);
  roofShape.lineTo(0, 1.52);
  roofShape.lineTo(2.40, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 3.35, bevelEnabled: false });
  roofGeo.translate(0, 0, -1.675);
  const roofMesh = new THREE.Mesh(roofGeo, matRoof);
  roofMesh.position.set(-0.5, 2.32, 0);
  roofMesh.castShadow = true; roofMesh.receiveShadow = true;
  addEdges(roofMesh, 20);
  housePivot.add(roofMesh);
  boxMesh(0.24, 0.18, 3.45, matRoofDk, -0.5, 3.85, 0, housePivot, true);

  // Side Wing / Garage
  boxMesh(1.95, 1.62, 2.35, matCream2, 2.25, 0.82, -0.15, housePivot, true);
  boxMesh(2.05, 0.32, 2.45, matFound, 2.25, 0.16, -0.15, housePivot, true);
  const wingRoof = boxMesh(2.30, 0.18, 2.70, matRoof, 2.27, 1.72, -0.15, housePivot, true);
  wingRoof.rotation.z = -0.14;
  boxMesh(1.25, 1.02, 0.08, matSlate, 2.25, 0.70, 1.04, housePivot, true);

  // Front Porch, Steps & Glowing Porch Lantern
  boxMesh(1.85, 0.14, 0.92, matRoofDk, -0.5, 1.56, 1.88, housePivot, true);
  boxMesh(0.10, 1.24, 0.10, matCopper, -1.30, 0.91, 2.22, housePivot, true);
  boxMesh(0.10, 1.24, 0.10, matCopper,  0.30, 0.91, 2.22, housePivot, true);
  boxMesh(1.48, 0.18, 0.72, matFound, -0.5, 0.09, 1.88, housePivot, true);
  boxMesh(1.18, 0.12, 0.44, matFound, -0.5, 0.22, 1.74, housePivot, true);
  boxMesh(0.76, 1.26, 0.10, matDoor, -0.5, 0.87, 1.46, housePivot, true);
  const porchLantern = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), new THREE.MeshStandardMaterial({
    color: 0xFEF08A, emissive: 0xF59E0B, emissiveIntensity: 1.6
  }));
  porchLantern.position.set(0.08, 1.32, 1.55);
  housePivot.add(porchLantern);

  // Glowing Windows
  const winGlows = [];
  function addWindow(x, y, z, w, h) {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    boxMesh(w + 0.14, h + 0.14, 0.10, matSlate, 0, 0, 0, wg, true);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), matWinGlow.clone());
    pane.position.set(0, 0, 0.03);
    wg.add(pane);
    winGlows.push(pane.material);
    boxMesh(0.05, h, 0.08, matSlate, 0, 0, 0.05, wg, false);
    boxMesh(w, 0.05, 0.08, matSlate, 0, 0, 0.05, wg, false);
    housePivot.add(wg);
  }
  addWindow(-1.72, 1.46, 1.46, 0.70, 0.70);
  addWindow( 0.72, 1.46, 1.46, 0.70, 0.70);
  addWindow(-0.50, 2.86, 1.46, 0.54, 0.54);

  // Brick Chimney + 3D Smoke Puffs
  boxMesh(0.54, 1.22, 0.54, matRoofDk, -1.65, 3.42, -0.55, housePivot, true);
  boxMesh(0.66, 0.14, 0.66, matSlate, -1.65, 4.06, -0.55, housePivot, true);
  const smokePuffs = [];
  const matSmoke = toonMat(0xCBD5E1, { transparent: true, opacity: 0.78 });
  for (let i = 0; i < 7; i++) {
    const sm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + i * 0.035, 0), matSmoke.clone());
    housePivot.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 7 });
  }
  housePivot.rotation.y = -0.14;

  // REAL 3D CEL-SHADED YARD TREES & BUSHES planted on exact y = 0 ground plane (ZERO floating on zoom!)
  const yardTree3dL1 = build3DTree(g3dBeat1, -4.4, 0, -0.7, 1.15, 0);
  const yardTree3dL2 = build3DTree(g3dBeat1, -5.8, 0, -1.5, 0.88, 1);
  const yardTree3dR1 = build3DTree(g3dBeat1,  5.0, 0, -0.8, 1.02, 1);
  // Low stylized 3D bushes hugging house corners on y = 0
  const bushMat = toonMat(0x16A34A);
  [[-2.9, 0.25, 1.25, 0.42], [-3.4, 0.18, 1.1, 0.30], [3.5, 0.24, 1.0, 0.38], [4.0, 0.18, 0.8, 0.28]].forEach(([bx, by, bz, br]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 0), bushMat);
    b.scale.set(1.25, 0.85, 1.0); b.position.set(bx, by, bz); addEdges(b, 22); g3dBeat1.add(b);
  });

  // 3D Cutaway Underground Drain Pipe descending cleanly from beneath foundation
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.25, 0.15, 0.2),
    new THREE.Vector3(0.25, -0.92, 0.2),
    new THREE.Vector3(1.10, -1.68, 0.25),
    new THREE.Vector3(2.85, -2.18, 0.25),
    new THREE.Vector3(5.00, -2.55, 0.25),
  ]);
  const pipeTube = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 36, 0.24, 14, false), matGlassPipe);
  g3dBeat1.add(pipeTube);
  [0.08, 0.34, 0.62, 0.88].forEach((u) => {
    const pt = pipeCurve.getPoint(u);
    const tan = pipeCurve.getTangent(u);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 8, 16), matCopper);
    ring.position.copy(pt);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    g3dBeat1.add(ring);
  });

  const wastePulses = [];
  const matWaste = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x06B6D4, emissiveIntensity: 1.55 });
  const matWasteWarm = new THREE.MeshStandardMaterial({ color: 0xFBBF24, emissive: 0xEA580C, emissiveIntensity: 1.25 });
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 10, 10), i % 3 === 0 ? matWasteWarm : matWaste);
    g3dBeat1.add(sp);
    wastePulses.push({ mesh: sp, offset: i / 16 });
  }
  g3dBeat1.position.set(-0.35, -0.32, 0);

  // ============================================================================
  // 3. THREE.JS BEAT 2 GROUP: 3D CUTAWAY CONCRETE SEPTIC TANK (2/3 vs 1/3)
  // ============================================================================
  const g3dBeat2 = new THREE.Group();
  g3dBeat2.visible = false;
  scene3d.add(g3dBeat2);

  const matConcrete    = toonMat(0x64748B);
  const matConcreteIn  = toonMat(0x475569);
  const matConcreteTop = toonMat(0x7C8DA4);
  const matPipePVC     = toonMat(0x334155);
  const matScum        = toonMat(0xD97706);
  const matScumChunk   = toonMat(0xB45309);
  const matSludge      = toonMat(0x452414);
  const matEff1        = new THREE.MeshPhysicalMaterial({ color: 0x0E7490, transparent: true, opacity: 0.64, roughness: 0.2 });
  const matEff2        = new THREE.MeshPhysicalMaterial({ color: 0x22D3EE, transparent: true, opacity: 0.58, roughness: 0.12 });
  const matSilt        = toonMat(0x4B5563);

  const wallT = 0.32;
  boxMesh(8.0 + wallT * 2, 3.5 + wallT * 2, wallT, matConcreteIn, 0, 0, -1.5 - wallT / 2, g3dBeat2, true);
  boxMesh(8.0 + wallT * 2, wallT, 3.0 + wallT, matConcrete, 0, -1.75 - wallT / 2, -wallT / 2, g3dBeat2, true);
  boxMesh(8.0 + wallT * 2, wallT, 3.0 + wallT, matConcreteTop, 0, 1.75 + wallT / 2, -wallT / 2, g3dBeat2, true);
  boxMesh(wallT, 3.5, 3.0, matConcrete, -4.0 - wallT / 2, 0, 0, g3dBeat2, true);
  boxMesh(wallT, 3.5, 3.0, matConcrete,  4.0 + wallT / 2, 0, 0, g3dBeat2, true);

  const riser1 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.65, 16), matConcreteTop);
  riser1.position.set(-1.6, 2.38, -0.1); addEdges(riser1, 25); g3dBeat2.add(riser1);
  const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.12, 16), matCopper);
  cap1.position.set(-1.6, 2.74, -0.1); addEdges(cap1, 25); g3dBeat2.add(cap1);

  const riser2 = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.65, 16), matConcreteTop);
  riser2.position.set(2.75, 2.38, -0.1); addEdges(riser2, 25); g3dBeat2.add(riser2);
  const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 16), matCopper);
  cap2.position.set(2.75, 2.74, -0.1); addEdges(cap2, 25); g3dBeat2.add(cap2);

  // 2/3 vs 1/3 Baffle Wall with Mid-Depth Transfer Slot
  boxMesh(0.30, 1.50, 2.94, matConcrete, 1.40,  1.00, 0, g3dBeat2, true);
  boxMesh(0.30, 1.40, 2.94, matConcrete, 1.40, -1.05, 0, g3dBeat2, true);
  const slotFlow = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.34, 1.4), new THREE.MeshStandardMaterial({
    color: 0x22D3EE, emissive: 0x06B6D4, emissiveIntensity: 1.1, transparent: true, opacity: 0.74
  }));
  slotFlow.position.set(1.42, -0.05, 0.25);
  g3dBeat2.add(slotFlow);

  const slotParticles = [];
  const matFlowDot = new THREE.MeshStandardMaterial({ color: 0xA5F3FC, emissive: 0x22D3EE, emissiveIntensity: 1.55 });
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), matFlowDot);
    g3dBeat2.add(p);
    slotParticles.push({ mesh: p, phase: i / 12, yOff: ((i % 3) - 1) * 0.08, zOff: ((i % 4) - 1.5) * 0.28 });
  }

  const inletH = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.8, 14), matPipePVC);
  inletH.rotation.z = Math.PI / 2; inletH.position.set(-4.4, 0.95, 0.15); addEdges(inletH, 28); g3dBeat2.add(inletH);
  const inletV = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.35, 14), matPipePVC);
  inletV.position.set(-3.55, 0.55, 0.15); addEdges(inletV, 28); g3dBeat2.add(inletV);

  const outletH = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.8, 14), matPipePVC);
  outletH.rotation.z = Math.PI / 2; outletH.position.set(4.4, 0.72, 0.15); addEdges(outletH, 28); g3dBeat2.add(outletH);
  const outletV = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.25, 14), matPipePVC);
  outletV.position.set(3.55, 0.35, 0.15); addEdges(outletV, 28); g3dBeat2.add(outletV);

  const inletDrops = [];
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), matWaste);
    g3dBeat2.add(d);
    inletDrops.push({ mesh: d, phase: i / 6 });
  }

  // Chamber 1 (2/3 Primary): Heavy Sludge + Murky Effluent + Bobbing Scum
  boxMesh(5.18, 0.72, 2.86, matSludge, -1.37, -1.38, 0.02, g3dBeat2, false);
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26 + (i % 3) * 0.08, 0), matSludge);
    m.scale.set(1.6, 0.55, 1.2);
    m.position.set(-3.4 + i * 0.62, -1.04, -0.4 + (i % 3) * 0.45);
    g3dBeat2.add(m);
  }
  const c1Eff = new THREE.Mesh(new THREE.BoxGeometry(5.18, 1.48, 2.84), matEff1);
  c1Eff.position.set(-1.37, -0.28, 0.02);
  g3dBeat2.add(c1Eff);

  const c1ScumGroup = new THREE.Group();
  boxMesh(5.14, 0.34, 2.82, matScum, -1.37, 0.64, 0.02, c1ScumGroup, false);
  const scumChunks = [];
  for (let i = 0; i < 12; i++) {
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19 + (i % 3) * 0.06, 0), i % 2 === 0 ? matScum : matScumChunk);
    ch.scale.set(1.5, 0.48, 1.1);
    const bx = -3.65 + i * 0.43, by = 0.80, bz = -0.6 + (i % 4) * 0.42;
    ch.position.set(bx, by, bz);
    c1ScumGroup.add(ch);
    scumChunks.push({ mesh: ch, bx, by, bz, ph: i * 0.75 });
  }
  g3dBeat2.add(c1ScumGroup);

  // Chamber 2 (1/3 Secondary): Clearer Turquoise Effluent + Trace Silt Only
  boxMesh(2.38, 0.14, 2.86, matSilt, 2.77, -1.67, 0.02, g3dBeat2, false);
  const c2Eff = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.28, 2.84), matEff2);
  c2Eff.position.set(2.77, -0.46, 0.02);
  g3dBeat2.add(c2Eff);
  const c2Surf = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.06, 2.80), new THREE.MeshStandardMaterial({
    color: 0x67E8F9, emissive: 0x22D3EE, emissiveIntensity: 0.9
  }));
  c2Surf.position.set(2.77, 0.68, 0.02);
  g3dBeat2.add(c2Surf);

  const tankBubbles = [];
  const matBub = new THREE.MeshStandardMaterial({ color: 0xA5F3FC, emissive: 0x22D3EE, emissiveIntensity: 0.85, transparent: true, opacity: 0.84 });
  for (let i = 0; i < 28; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045 + (i % 3) * 0.022, 8, 8), matBub);
    g3dBeat2.add(b);
    tankBubbles.push({
      mesh: b,
      x: -3.55 + ((i * 1.17) % 4.55),
      z: -0.65 + ((i * 0.67) % 1.45),
      phase: (i * 0.13) % 1,
      speed: 0.28 + (i % 5) * 0.09
    });
  }
  g3dBeat2.position.set(-0.25, -0.15, 0);

  // ============================================================================
  // 4. THREE.JS BEAT 3 GROUP: 3D TREE + 3D ROOTS + GRAVEL TRENCH + PIPE + DROPLETS
  // ============================================================================
  const g3dBeat3 = new THREE.Group();
  g3dBeat3.visible = false;
  scene3d.add(g3dBeat3);

  // 3D Surface Tree seated at y = 1.98 (exact surface plane!) + REAL 3D ROOTS attached directly to trunk base!
  const treeG = build3DTree(g3dBeat3, 3.25, 1.98, 0.0, 0.60, 0);
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x8C5835, emissive: 0x10B981, emissiveIntensity: 0.0, roughness: 0.6 });
  [
    [[3.25, 1.98, 0.0], [2.95, 1.48, 0.05], [2.52, 1.16, 0.08]],
    [[3.25, 1.98, 0.0], [3.22, 1.44, 0.06], [3.16, 1.02, 0.08]],
    [[3.25, 1.98, 0.0], [3.55, 1.46, 0.05], [3.95, 1.14, 0.08]],
  ].forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const rm = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.048, 8, false), rootMat);
    g3dBeat3.add(rm);
  });

  // 3D Perforated Distribution Pipe
  const distPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 8.6, 16), matPipePVC);
  distPipe.rotation.z = Math.PI / 2;
  distPipe.position.set(0, 0.62, 0.15);
  addEdges(distPipe, 26);
  g3dBeat3.add(distPipe);

  const perfSlots = [];
  const perfMeshes = [];
  for (let i = 0; i < 9; i++) {
    const px = -3.4 + i * 0.85;
    const slot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), new THREE.MeshStandardMaterial({
      color: 0x67E8F9, emissive: 0x06B6D4, emissiveIntensity: 1.5
    }));
    slot.position.set(px, 0.34, 0.15);
    g3dBeat3.add(slot);
    perfSlots.push(px);
    perfMeshes.push(slot);
  }

  // 3D Gravel Trench Box + 46 Faceted 3D Gravel Stones
  boxMesh(8.4, 0.18, 2.2, toonMat(0x475569), 0, -0.78, 0, g3dBeat3, true);
  boxMesh(8.4, 1.15, 0.16, toonMat(0x334155), 0, -0.20, -1.05, g3dBeat3, true);
  const gravelMats = [toonMat(0x94A3B8), toonMat(0x64748B), toonMat(0xCBD5E1), toonMat(0x78716C)];
  let seed = 42;
  const sRand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 46; i++) {
    const r = 0.18 + sRand() * 0.16;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), gravelMats[i % gravelMats.length]);
    rock.scale.set(1.25, 0.72 + sRand() * 0.35, 1.0);
    rock.position.set(-3.7 + (i / 45) * 7.4 + (sRand() - 0.5) * 0.25, -0.58 + (i % 3) * 0.24 + (sRand() - 0.5) * 0.08, -0.55 + sRand() * 1.15);
    rock.rotation.set(sRand() * 3, sRand() * 3, sRand() * 3);
    addEdges(rock, 24);
    g3dBeat3.add(rock);
  }

  const gravelBeads = [];
  for (let i = 0; i < 18; i++) {
    const gb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), matFlowDot);
    g3dBeat3.add(gb);
    gravelBeads.push({ mesh: gb, x: perfSlots[i % 9], ph: (i * 0.17) % 1 });
  }

  // Exact-contact 3D Droplets (falling from y=-0.68 to aquifer surface y=-1.72)
  const dropYStart = -0.68;
  const dropYHit   = -1.72;
  const droplets3d = [];
  const matDrop = new THREE.MeshStandardMaterial({ color: 0x67E8F9, emissive: 0x22D3EE, emissiveIntensity: 1.45, roughness: 0.1 });
  for (let i = 0; i < 9; i++) {
    const dg = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.28, 10), matDrop);
    dg.position.set(perfSlots[i], dropYStart, 0.25);
    dg.visible = false;
    g3dBeat3.add(dg);
    droplets3d.push({ mesh: dg, x: perfSlots[i], delay: (i % 3) * 0.07 });
  }

  const hitRings3d = [];
  const splashBeads3d = [];
  for (let i = 0; i < 9; i++) {
    const rg = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.19, 24), new THREE.MeshBasicMaterial({
      color: 0x67E8F9, side: THREE.DoubleSide, transparent: true, opacity: 0
    }));
    rg.rotation.x = -Math.PI / 2;
    rg.position.set(perfSlots[i], dropYHit + 0.02, 0.25);
    g3dBeat3.add(rg);
    hitRings3d.push({ mesh: rg, delay: (i % 3) * 0.07 });

    for (let s = -1; s <= 1; s += 2) {
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), matFlowDot);
      sb.visible = false;
      g3dBeat3.add(sb);
      splashBeads3d.push({ mesh: sb, x: perfSlots[i], dir: s, delay: (i % 3) * 0.07 });
    }
  }

  // ============================================================================
  // 5. 2D SVG BACKGROUND LAYERS (#svg, z=1 — HORIZON-LOCKED TO 3D PLANES!)
  // ============================================================================
  const skyGrad = S('linearGradient', { id: 'skyGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, bgDefs);
  S('stop', { offset: '0%',   'stop-color': '#0B1633' }, skyGrad);
  S('stop', { offset: '55%',  'stop-color': '#18325E' }, skyGrad);
  S('stop', { offset: '88%',  'stop-color': '#2B4C7E' }, skyGrad);
  S('stop', { offset: '100%', 'stop-color': '#5C4355' }, skyGrad);

  const soilGrad = S('linearGradient', { id: 'soilGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, bgDefs);
  S('stop', { offset: '0%',   'stop-color': '#35241C' }, soilGrad);
  S('stop', { offset: '45%',  'stop-color': '#231814' }, soilGrad);
  S('stop', { offset: '100%', 'stop-color': '#120C0E' }, soilGrad);

  const aquiGrad = S('linearGradient', { id: 'aquiGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, bgDefs);
  S('stop', { offset: '0%',   'stop-color': '#06B6D4' }, aquiGrad);
  S('stop', { offset: '35%',  'stop-color': '#0E5A7A' }, aquiGrad);
  S('stop', { offset: '100%', 'stop-color': '#072238' }, aquiGrad);

  // --- BEAT 1 2D BACKGROUND (p0 sky/moon/stars, p1 far hills/clouds, p2 EXACT 3D-horizon-locked ground/soil!) ---
  const bg1 = S('g', { id: 'bg1' });
  const bg1P0 = S('g', {}, bg1);
  S('rect', { x: -120, y: -120, width: 2160, height: 920, fill: 'url(#skyGrad)' }, bg1P0);
  S('circle', { cx: 250, cy: 175, r: 52, fill: '#FDE68A', opacity: '0.18' }, bg1P0);
  S('path', { d: 'M242 145 A30 30 0 1 0 272 195 A24 24 0 1 1 242 145 Z', fill: '#FEF3C7', opacity: '0.92' }, bg1P0);
  const bg1Stars = [];
  for (let i = 0; i < 24; i++) {
    const st = S('circle', { cx: 80 + ((i * 193) % 1780), cy: 82 + ((i * 67) % 340), r: 1.9 + (i % 3) * 0.9, fill: '#E0F2FE', opacity: '0.75' }, bg1P0);
    bg1Stars.push({ el: st, ph: i * 1.3 });
  }

  const bg1P1 = S('g', {}, bg1);
  const bg1Clouds = S('g', {}, bg1P1);
  S('path', { d: 'M140 245 Q185 198 250 212 Q295 170 368 198 Q425 192 448 245 Z', fill: '#284A7A', opacity: '0.68' }, bg1Clouds);
  S('path', { d: 'M1320 200 Q1370 155 1442 172 Q1500 132 1575 166 Q1632 162 1658 200 Z', fill: '#284A7A', opacity: '0.62' }, bg1Clouds);
  S('path', { d: 'M-120 710 Q320 565 760 638 T1540 605 T2060 650 L2060 800 L-120 800 Z', fill: '#142B47' }, bg1P1);

  // Beat 1 Ground & Soil group whose Y is LOCKED EVERY FRAME to exact proj2D(0, 0, 0, g3dBeat1).y!
  const bg1Ground = S('g', {}, bg1);
  S('rect', { x: -120, y: 0, width: 2160, height: 28, fill: '#15803D' }, bg1Ground);
  S('rect', { x: -120, y: 0, width: 2160, height: 8, fill: '#4ADE80', opacity: '0.88' }, bg1Ground);
  S('rect', { x: -120, y: 28, width: 2160, height: 540, fill: 'url(#soilGrad)' }, bg1Ground);
  S('path', { d: 'M-120 110 Q480 88 960 118 T2060 95 L2060 560 L-120 560 Z', fill: '#1B1310', opacity: '0.78' }, bg1Ground);
  S('path', { d: 'M-120 230 Q600 208 1200 238 T2060 212 L2060 560 L-120 560 Z', fill: '#110B0C', opacity: '0.86' }, bg1Ground);

  // --- BEAT 2 2D BACKGROUND ---
  const bg2 = S('g', { id: 'bg2', opacity: '0' });
  const bg2P1 = S('g', {}, bg2);
  S('rect', { x: -120, y: -120, width: 2160, height: 1320, fill: 'url(#soilGrad)' }, bg2P1);
  S('path', { d: 'M-120 190 Q480 165 960 195 T2060 175 L2060 390 L-120 390 Z', fill: '#2B1E18', opacity: '0.72' }, bg2P1);
  S('path', { d: 'M-120 440 Q620 415 1240 450 T2060 425 L2060 740 L-120 740 Z', fill: '#1E1512', opacity: '0.82' }, bg2P1);
  S('path', { d: 'M-120 770 Q540 745 1080 780 T2060 755 L2060 1180 L-120 1180 Z', fill: '#130D0E', opacity: '0.9' }, bg2P1);
  const bg2Dust = [];
  for (let i = 0; i < 32; i++) {
    const d = S('circle', { cx: (i * 197) % 1920, cy: 110 + ((i * 113) % 840), r: 2 + (i % 3), fill: i % 5 === 0 ? '#38BDF8' : '#78716C', opacity: i % 5 === 0 ? '0.5' : '0.35' }, bg2P1);
    bg2Dust.push({ el: d, bx: (i * 197) % 1920, by: 110 + ((i * 113) % 840), ph: i * 0.8 });
  }
  const depthScanLine = S('rect', { x: 42, y: 170, width: 110, height: 24, rx: 4, fill: '#22D3EE', opacity: '0.20' }, bg2P1);
  for (let i = 0; i < 8; i++) {
    const ty = 170 + i * 100;
    S('line', { x1: 50, y1: ty, x2: 80, y2: ty, stroke: '#38BDF8', 'stroke-opacity': '0.45', 'stroke-width': '2' }, bg2P1);
    const lbl = S('text', { x: 90, y: ty + 6, fill: '#7DD3FC', 'fill-opacity': '0.55', 'font-size': '16', 'font-weight': '700' }, bg2P1);
    lbl.textContent = `-${(i + 1) * 0.5}m`;
  }

  // --- BEAT 3 2D BACKGROUND (SURFACE & AQUIFER PLANES LOCKED EVERY FRAME TO 3D proj2D!) ---
  const bg3 = S('g', { id: 'bg3', opacity: '0' });
  S('rect', { x: -120, y: -120, width: 2160, height: 1320, fill: 'url(#soilGrad)' }, bg3);
  // Sky + Grass band locked to proj2D(0, 1.98, 0, g3dBeat3).y!
  const bg3Surface = S('g', {}, bg3);
  S('rect', { x: -120, y: -360, width: 2160, height: 360, fill: 'url(#skyGrad)' }, bg3Surface);
  S('rect', { x: -120, y: -8, width: 2160, height: 26, fill: '#15803D' }, bg3Surface);
  S('rect', { x: -120, y: -8, width: 2160, height: 7, fill: '#4ADE80', opacity: '0.9' }, bg3Surface);
  // Aquifer band locked to proj2D(0, dropYHit, 0.25, g3dBeat3).y!
  const bg3Aquifer = S('g', {}, bg3);
  S('rect', { x: -120, y: 0, width: 2160, height: 420, fill: 'url(#aquiGrad)' }, bg3Aquifer);
  const aquiWave = S('path', { d: 'M-120 0 Q180 -10 480 0 T1080 0 T1680 0 T2160 0 L2160 22 L-120 22 Z', fill: '#67E8F9', opacity: '0.48' }, bg3Aquifer);
  const aquiCaustics = S('g', { opacity: '0.24' }, bg3Aquifer);
  for (let i = 0; i < 6; i++) {
    S('polygon', { points: `${260 + i * 280},2 ${330 + i * 280},2 ${410 + i * 280},280 ${190 + i * 280},280`, fill: '#67E8F9' }, aquiCaustics);
  }
  S('line', { x1: -120, y1: 0, x2: 2060, y2: 0, stroke: '#A5F3FC', 'stroke-width': '3.5', opacity: '0.88' }, bg3Aquifer);

  // ============================================================================
  // 6. 2D SVG FOREGROUND (#svgFg, z=3 — BIG COLORFUL HUD, AIMED DRONE, p4 FRAMING, fxLayer)
  // ============================================================================
  const vigGrad = F('radialGradient', { id: 'vigGrad', cx: '50%', cy: '50%', r: '62%' }, fgDefs);
  F('stop', { offset: '56%', 'stop-color': '#000', 'stop-opacity': '0' }, vigGrad);
  F('stop', { offset: '100%', 'stop-color': '#020617', 'stop-opacity': '0.68' }, vigGrad);

  const emGlow = F('radialGradient', { id: 'emGlow', cx: '50%', cy: '50%', r: '50%' }, fgDefs);
  F('stop', { offset: '0%', 'stop-color': '#10B981', 'stop-opacity': '0.32' }, emGlow);
  F('stop', { offset: '100%', 'stop-color': '#10B981', 'stop-opacity': '0' }, emGlow);

  // Soft cyan X-ray beam gradient
  const xrayGrad = F('linearGradient', { id: 'xrayGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, fgDefs);
  F('stop', { offset: '0%', 'stop-color': '#22D3EE', 'stop-opacity': '0.45' }, xrayGrad);
  F('stop', { offset: '100%', 'stop-color': '#22D3EE', 'stop-opacity': '0.06' }, xrayGrad);

  const microClip = F('clipPath', { id: 'microClip' }, fgDefs);
  F('circle', { cx: 1640, cy: 280, r: 108 }, microClip);

  // BIG, BOLD, COLOR-CODED HUD PILL (23px bold text, saturated color fill, bright border!)
  function hudPill(parent, x, y, text, bgHex, borderHex = '#FFFFFF', align = 'middle') {
    const g = F('g', { transform: `translate(${x},${y})` }, parent);
    const w = Math.max(156, text.length * 16.0 + 54);
    const rx = align === 'start' ? 0 : align === 'end' ? -w : -w / 2;
    F('rect', { x: rx, y: -25, width: w, height: 50, rx: 25, fill: bgHex, 'fill-opacity': '0.94', stroke: borderHex, 'stroke-width': '2.5' }, g);
    F('circle', { cx: rx + 20, cy: 0, r: 5.5, fill: '#FFFFFF' }, g);
    const tx = F('text', { x: rx + 35, y: 8, fill: '#FFFFFF', 'font-size': '22', 'font-weight': '800', 'letter-spacing': '0.8' }, g);
    tx.textContent = text;
    return g;
  }

  function trackedLeader(parent, pillX, pillY, text, bgHex, borderHex, align, dashed = false) {
    const g = F('g', {}, parent);
    const line = F('line', Object.assign({ x1: pillX, y1: pillY, x2: pillX, y2: pillY, stroke: borderHex, 'stroke-width': '3' }, dashed ? { 'stroke-dasharray': '7 5' } : {}), g);
    const ring = F('circle', { cx: pillX, cy: pillY, r: 10, fill: 'none', stroke: borderHex, 'stroke-width': '2.5', opacity: '0.8' }, g);
    const dot  = F('circle', { cx: pillX, cy: pillY, r: 5.5, fill: '#FFFFFF' }, g);
    hudPill(g, pillX, pillY, text, bgHex, borderHex, align);
    return { g, line, ring, dot };
  }
  function updateLeader(ld, pt) {
    ld.line.setAttribute('x1', pt.x.toFixed(1));
    ld.line.setAttribute('y1', pt.y.toFixed(1));
    ld.ring.setAttribute('cx', pt.x.toFixed(1));
    ld.ring.setAttribute('cy', pt.y.toFixed(1));
    ld.dot.setAttribute('cx', pt.x.toFixed(1));
    ld.dot.setAttribute('cy', pt.y.toFixed(1));
  }

  // PRECISION-AIMED SCANNER DRONE (X-ray cone points DIRECTLY at target object coordinates!)
  function buildAimedDrone(parent) {
    const root = F('g', {}, parent);
    const beamPoly = F('polygon', { points: '0,0 0,0 0,0', fill: 'url(#xrayGrad)' }, root);
    const scanLine = F('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: '#67E8F9', 'stroke-width': '3', opacity: '0.85' }, root);
    const body = F('g', {}, root);
    const thruster = F('ellipse', { cx: 0, cy: 26, rx: 13, ry: 5.5, fill: '#38BDF8', opacity: '0.72' }, body);
    F('path', { d: 'M-56,-4 L-34,-15 L-34,15 L-56,7 Z', fill: '#F97316', stroke: '#090F1E', 'stroke-width': '2.5' }, body);
    F('path', { d: 'M56,-4 L34,-15 L34,15 L56,7 Z', fill: '#F97316', stroke: '#090F1E', 'stroke-width': '2.5' }, body);
    F('rect', { x: -36, y: -21, width: 72, height: 42, rx: 17, fill: '#1E293B', stroke: '#38BDF8', 'stroke-width': '2.5' }, body);
    F('circle', { cx: 0, cy: 0, r: 13, fill: '#083344', stroke: '#22D3EE', 'stroke-width': '2.5' }, body);
    F('circle', { cx: 0, cy: 0, r: 6, fill: '#67E8F9' }, body);
    F('line', { x1: 0, y1: -21, x2: 0, y2: -36, stroke: '#94A3B8', 'stroke-width': '2.5' }, body);
    const beacon = F('circle', { cx: 0, cy: -38, r: 5, fill: '#FBBF24' }, body);
    return { root, beamPoly, scanLine, body, thruster, beacon };
  }

  function updateAimedDrone(dr, dx, dy, targetX, targetY, spread, t, tiltDeg = 0) {
    dr.body.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)}) rotate(${tiltDeg.toFixed(1)})`);
    // Compute perpendicular vector to beam direction so X-ray cone flares cleanly across target object!
    const vx = targetX - dx, vy = targetY - dy;
    const len = Math.hypot(vx, vy) || 1;
    const px = (-vy / len) * spread, py = (vx / len) * spread;
    const xL = targetX - px, yL = targetY - py;
    const xR = targetX + px, yR = targetY + py;
    dr.beamPoly.setAttribute('points', `${dx.toFixed(1)},${(dy + 14).toFixed(1)} ${xL.toFixed(1)},${yL.toFixed(1)} ${xR.toFixed(1)},${yR.toFixed(1)}`);
    // Animated X-ray scan bar sweeping along the beam onto the object!
    const su = 0.35 + 0.60 * ((t * 0.9) % 1);
    const sx1 = lerp(dx, xL, su), sy1 = lerp(dy + 14, yL, su);
    const sx2 = lerp(dx, xR, su), sy2 = lerp(dy + 14, yR, su);
    dr.scanLine.setAttribute('x1', sx1.toFixed(1));
    dr.scanLine.setAttribute('y1', sy1.toFixed(1));
    dr.scanLine.setAttribute('x2', sx2.toFixed(1));
    dr.scanLine.setAttribute('y2', sy2.toFixed(1));
    dr.scanLine.setAttribute('opacity', (0.45 + 0.45 * Math.sin(t * 9)).toFixed(2));
    dr.thruster.setAttribute('opacity', (0.45 + 0.45 * Math.abs(Math.sin(t * 14))).toFixed(2));
  }

  // Beat 1 Foreground: Aimed Scanner Drone + Big Cyan Pipe Pill + p4 Outdoor Foliage Framing!
  const fg1 = F('g', { id: 'fg1' });
  const drone1 = buildAimedDrone(fg1);
  const pillPipe = trackedLeader(fg1, 1345, 795, 'HOUSEHOLD DRAIN PIPE', '#0284C7', '#7DD3FC', 'start', true);
  pillPipe.g.setAttribute('opacity', '0');
  // p4 Outdoor Foreground Corner Bushes (proper outdoor framing in Beat 1!)
  const fg1P4 = F('g', {}, fg1);
  F('path', { d: 'M-20 820 Q55 765 125 815 Q185 835 220 1010 L-20 1010 Z', fill: '#062620', opacity: '0.92' }, fg1P4);
  F('path', { d: 'M1940 830 Q1860 775 1790 825 Q1735 845 1705 1010 L1940 1010 Z', fill: '#062620', opacity: '0.92' }, fg1P4);

  // Beat 2 Foreground: Big Color-Coded HUD Pills + 400x Microscope + p4 Geological Bedrock
  const fg2 = F('g', { id: 'fg2', opacity: '0' });
  const b2Header = F('g', { opacity: '0' }, fg2);
  hudPill(b2Header, 725, 135, '2/3 PRIMARY CHAMBER', '#EA580C', '#FED7AA', 'middle');
  hudPill(b2Header, 1235, 135, '1/3 SECONDARY', '#0891B2', '#A5F3FC', 'middle');

  const b2Layers = F('g', { opacity: '0' }, fg2);
  const ldScum   = trackedLeader(b2Layers, 320, 415, 'SCUM', '#D97706', '#FDE68A', 'end');
  const ldEff    = trackedLeader(b2Layers, 320, 560, 'EFFLUENT', '#0284C7', '#7DD3FC', 'end');
  const ldSludge = trackedLeader(b2Layers, 320, 715, 'SLUDGE', '#9A3412', '#FDBA74', 'end');

  const microG = F('g', { opacity: '0' }, fg2);
  const microLine = F('line', { x1: 960, y1: 575, x2: 1540, y2: 325, stroke: '#34D399', 'stroke-width': '3', 'stroke-dasharray': '8 6' }, microG);
  const microTarget = F('circle', { cx: 960, cy: 575, r: 12, fill: 'none', stroke: '#34D399', 'stroke-width': '3' }, microG);
  const microLensG = F('g', {}, microG);
  F('circle', { cx: 1640, cy: 280, r: 112, fill: '#06202A', stroke: '#34D399', 'stroke-width': '5' }, microLensG);
  const microReticle = F('circle', { cx: 1640, cy: 280, r: 102, fill: 'none', stroke: '#22D3EE', 'stroke-width': '1.8', 'stroke-dasharray': '8 6', opacity: '0.68' }, microLensG);
  const microInner = F('g', { 'clip-path': 'url(#microClip)' }, microLensG);
  const microbes = [];
  for (let i = 0; i < 20; i++) {
    const mx = 1560 + ((i * 41) % 160);
    const my = 200 + ((i * 53) % 160);
    if (i % 2 === 0) {
      const rod = F('rect', { x: -12, y: -4.5, width: 24, height: 9, rx: 4.5, fill: i % 4 === 0 ? '#34D399' : '#22D3EE', opacity: '0.94' }, microInner);
      microbes.push({ el: rod, bx: mx, by: my, ph: i * 0.85, rot: i * 38 });
    } else {
      const coc = F('circle', { cx: 0, cy: 0, r: 5.5, fill: '#A7F3D0', opacity: '0.92' }, microInner);
      microbes.push({ el: coc, bx: mx, by: my, ph: i * 1.1, rot: 0 });
    }
  }
  hudPill(microLensG, 1640, 424, '400× BACTERIA', '#059669', '#A7F3D0', 'middle');

  const fg2P4 = F('g', {}, fg2);
  F('path', { d: 'M-20 830 L165 895 L235 1040 L-20 1040 Z', fill: '#070A12', opacity: '0.94' }, fg2P4);
  F('path', { d: 'M1940 820 L1745 890 L1675 1040 L1940 1040 Z', fill: '#070A12', opacity: '0.94' }, fg2P4);

  // Beat 3 Foreground: Aimed Scanner Drone (scanning gravel trench!) + Big Colorful Pills + p4 Geological Bedrock
  const fg3 = F('g', { id: 'fg3', opacity: '0' });
  const drone3 = buildAimedDrone(fg3);
  const dronePulse = F('circle', { cx: 480, cy: 148, r: 16, fill: 'none', stroke: '#34D399', 'stroke-width': '3.5', opacity: '0' }, fg3);
  const b3Labels = F('g', { opacity: '0' }, fg3);
  const ldPipe   = trackedLeader(b3Labels, 355, 415, 'PERFORATED PIPE', '#0284C7', '#7DD3FC', 'end');
  const ldGravel = trackedLeader(b3Labels, 355, 560, 'GRAVEL TRENCH', '#D97706', '#FDE68A', 'end');
  hudPill(b3Labels, 1850, 865, 'CLEAN GROUNDWATER', '#059669', '#A7F3D0', 'end');
  const fg3P4 = F('g', {}, fg3);
  F('path', { d: 'M-20 865 L170 925 L230 1040 L-20 1040 Z', fill: '#050C16', opacity: '0.94' }, fg3P4);
  F('path', { d: 'M1940 860 L1760 920 L1700 1040 L1940 1040 Z', fill: '#050C16', opacity: '0.94' }, fg3P4);

  // --- fxLayer: Cinema Movie Overlays ---
  const fxLayer = F('g', { id: 'fxLayer' });
  const emRim = F('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#emGlow)', opacity: '0' }, fxLayer);
  F('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#vigGrad)', opacity: '0.72' }, fxLayer);
  const cutFlash = F('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#E0F2FE', opacity: '0' }, fxLayer);
  const glitchG = F('g', { opacity: '0' }, fxLayer);
  const glitchSlices = [];
  for (let i = 0; i < 5; i++) {
    glitchSlices.push(F('rect', {
      x: 120 + i * 280, y: 180 + i * 140, width: 420, height: 10 + (i % 3) * 8,
      fill: i % 2 === 0 ? '#22D3EE' : '#F97316', opacity: '0.55'
    }, glitchG));
  }
  F('rect', { x: 0, y: 0, width: 1920, height: 60, fill: '#04070E' }, fxLayer);
  F('rect', { x: 0, y: 980, width: 1920, height: 100, fill: '#04070E' }, fxLayer);

  // ============================================================================
  // 7. SFX CUES
  // ============================================================================
  X.sfx(0.35, 'whoosh', { gain: 0.20 });
  X.sfx(tWaste, 'drop', { gain: 0.22 });
  X.sfx(tUnder - 0.12, 'whoosh', { gain: 0.34 });
  X.sfx(tThree, 'pop', { gain: 0.22 });
  X.sfx(tBact - 0.10, 'chime', { gain: 0.24 });
  X.sfx(tFinal - 0.10, 'whoosh', { gain: 0.28 });
  X.sfx(tHit, 'drop', { gain: 0.32 });
  X.sfx(tReturn, 'chime', { gain: 0.24 });

  // ============================================================================
  // 8. DETERMINISTIC PER-FRAME UPDATE (ZERO SLIDING + AIMED DRONE!)
  // ============================================================================
  X.every((t) => {
    const inBeat1 = t < tUnder;
    const inBeat2 = t >= tUnder && t < tFinal;
    const inBeat3 = t >= tFinal;

    g3dBeat1.visible = inBeat1;
    g3dBeat2.visible = inBeat2;
    g3dBeat3.visible = inBeat3;

    bg1.setAttribute('opacity', inBeat1 ? '1' : '0');
    fg1.setAttribute('opacity', inBeat1 ? '1' : '0');
    bg2.setAttribute('opacity', inBeat2 ? '1' : '0');
    fg2.setAttribute('opacity', inBeat2 ? '1' : '0');
    bg3.setAttribute('opacity', inBeat3 ? '1' : '0');
    fg3.setAttribute('opacity', inBeat3 ? '1' : '0');

    // ---- BEAT 1 ----
    if (inBeat1) {
      const enterU = easeOutBack(clamp(t / 0.60, 0, 1));
      housePivot.scale.set(1, lerp(0.90, 1.0, enterU), 1);

      // Gentle eased 2.5D push-in + underground dive at end
      const pushU = easeInOutCubic(t / tUnder);
      const diveU = smoothstep(tUnder - 0.42, tUnder, t);
      const camX = lerp(-0.15, 0.18, pushU);
      const camY = lerp(1.02, 0.78, pushU) - diveU * 1.15;
      const camZ = lerp(15.6, 14.4, pushU) - diveU * 1.0;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(camX * 0.6, camY - 0.16, 0);
      camera.updateMatrixWorld();

      // EXACT mathematical horizon lock: bg1Ground tracks proj2D(0, 0, 0, g3dBeat1).y to the exact pixel!
      const groundY = proj2D(0, 0, 0, g3dBeat1).y;
      bg1Ground.setAttribute('transform', `translate(0, ${groundY.toFixed(2)})`);

      // Subtle parallax ONLY on distant sky/hills (p0/p1) and foreground bushes (p4)
      const dxPx = -camX * 70;
      bg1P0.setAttribute('transform', `translate(${(dxPx * 0.14).toFixed(1)}, 0)`);
      bg1P1.setAttribute('transform', `translate(${(dxPx * 0.35).toFixed(1)}, 0)`);
      fg1P4.setAttribute('transform', `translate(${(dxPx * 1.25).toFixed(1)}, 0)`);

      bg1Clouds.setAttribute('transform', `translate(${(t * 16).toFixed(1)}, 0)`);
      bg1Stars.forEach((st) => st.el.setAttribute('opacity', (0.4 + 0.55 * Math.abs(Math.sin(t * 2.2 + st.ph))).toFixed(2)));

      // Gentle wind sway on the REAL 3D yard trees (planted on exact y=0 — zero floating!)
      yardTree3dL1.rotation.z = Math.sin(t * 2.0) * 0.035;
      yardTree3dL2.rotation.z = Math.sin(t * 1.8 + 1.0) * 0.04;
      yardTree3dR1.rotation.z = Math.sin(t * 2.1 + 2.0) * 0.035;

      winGlows.forEach((m, idx) => { m.emissiveIntensity = 0.95 + 0.22 * Math.sin(t * 4.5 + idx * 1.7); });
      porchLantern.material.emissiveIntensity = 1.4 + 0.4 * Math.sin(t * 6.5);
      smokePuffs.forEach((sp) => {
        const p = (t * 0.38 + sp.phase) % 1;
        sp.mesh.position.set(-1.65 + Math.sin(p * 5) * 0.20 + p * 0.62, 4.20 + p * 1.85, -0.55);
        sp.mesh.scale.setScalar(0.60 + p * 1.15);
        sp.mesh.material.opacity = (1 - p) * 0.74;
      });

      const flowSpeed = t >= tWaste ? 0.58 : 0.24;
      wastePulses.forEach((wp) => {
        const pu = (t * flowSpeed + wp.offset) % 1;
        wp.mesh.position.copy(pipeCurve.getPoint(pu));
        wp.mesh.scale.setScalar(t >= tWaste ? 1.15 : 0.9);
        wp.mesh.visible = t > 0.2;
      });

      // AIMED SCANNER DRONE: hovers near the house and shoots its X-ray beam DIRECTLY onto the house & drain pipe!
      const drU = easeInOutCubic(smoothstep(0.3, tWaste + 0.7, t));
      const drX = lerp(1440, 1320, drU) + Math.sin(t * 2.2) * 10;
      const drY = lerp(240, 345, drU) + Math.cos(t * 2.6) * 8;
      // Target shifts smoothly from house center (0.0, 1.4, 0.4) down to the drain pipe (0.9, -1.2, 0.25) on "wastewater"!
      const aimX = lerp(0.0, 0.95, drU);
      const aimY = lerp(1.4, -1.25, drU);
      const aimPt2 = proj2D(aimX, aimY, 0.3, g3dBeat1);
      updateAimedDrone(drone1, drX, drY, aimPt2.x, aimPt2.y, 115, t, -6 + Math.sin(t * 1.8) * 3);
      drone1.beacon.setAttribute('opacity', (0.45 + 0.55 * Math.abs(Math.sin(t * 5))).toFixed(2));

      const pipePt3 = pipeCurve.getPoint(0.55);
      updateLeader(pillPipe, proj2D(pipePt3.x, pipePt3.y, pipePt3.z, g3dBeat1));
      pillPipe.g.setAttribute('opacity', smoothstep(tWaste - 0.15, tWaste + 0.30, t).toFixed(2));
    }

    // ---- BEAT 2 ----
    if (inBeat2) {
      const localT = t - tUnder;
      const arriveU = easeOutCubic(clamp(localT / 0.60, 0, 1));
      const zoomU   = easeInOutCubic(smoothstep(tThree - 0.4, tBact + 0.8, t));
      const camX = lerp(0.0, 0.20, zoomU);
      const camY = lerp(1.50, 0.55, arriveU);
      const camZ = lerp(14.8, 13.9, zoomU);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(camX * 0.55, camY - 0.35, 0);
      camera.updateMatrixWorld();

      const dxPx = -camX * 60;
      const dyPx = (camY - 0.55) * 75;
      bg2P1.setAttribute('transform', `translate(${(dxPx * 0.4).toFixed(1)},${(dyPx * 0.4).toFixed(1)})`);
      fg2P4.setAttribute('transform', `translate(${(dxPx * 1.2).toFixed(1)},${(dyPx * 1.2).toFixed(1)})`);
      depthScanLine.setAttribute('y', (160 + ((localT * 95) % 690)).toFixed(1));
      bg2Dust.forEach((d) => d.el.setAttribute('cy', (d.by + Math.sin(t * 1.4 + d.ph) * 8).toFixed(1)));

      const sepU = smoothstep(tThree - 0.4, tThree + 0.6, t);
      c1ScumGroup.position.y = lerp(-0.10, 0.0, sepU);
      scumChunks.forEach((ch) => {
        ch.mesh.position.y = ch.by + Math.sin(t * 2.8 + ch.ph) * 0.032;
        ch.mesh.rotation.z = Math.sin(t * 2.0 + ch.ph) * 0.08;
      });
      c2Surf.position.y = 0.68 + Math.sin(t * 3.4) * 0.022;
      slotFlow.material.emissiveIntensity = 0.9 + 0.4 * Math.sin(t * 5.5);

      inletDrops.forEach((d) => {
        const du = (localT * 1.35 + d.phase) % 1;
        d.mesh.position.set(-3.55 + Math.sin(du * 4) * 0.06, lerp(0.15, -0.55, du * du), 0.15);
      });
      slotParticles.forEach((p) => {
        const pu = (localT * 0.65 + p.phase) % 1;
        p.mesh.position.set(lerp(0.65, 3.15, pu), -0.05 + p.yOff + Math.sin(pu * 6 + p.phase * 8) * 0.06, 0.22 + p.zOff);
      });
      tankBubbles.forEach((b) => {
        const bu = (localT * b.speed + b.phase) % 1;
        b.mesh.position.set(b.x + Math.sin(t * 3.2 + b.phase * 10) * 0.09, lerp(-1.02, 0.54, bu), b.z);
      });

      updateLeader(ldScum,   proj2D(-3.3,  0.72, 1.4, g3dBeat2));
      updateLeader(ldEff,    proj2D(-3.3, -0.22, 1.4, g3dBeat2));
      updateLeader(ldSludge, proj2D(-3.3, -1.32, 1.4, g3dBeat2));

      const bTarget2 = proj2D(0.15, -0.35, 1.4, g3dBeat2);
      microLine.setAttribute('x1', bTarget2.x.toFixed(1));
      microLine.setAttribute('y1', bTarget2.y.toFixed(1));
      microTarget.setAttribute('cx', bTarget2.x.toFixed(1));
      microTarget.setAttribute('cy', bTarget2.y.toFixed(1));

      b2Header.setAttribute('opacity', smoothstep(tUnder + 0.30, tUnder + 0.75, t).toFixed(2));
      b2Layers.setAttribute('opacity', smoothstep(tThree - 0.25, tThree + 0.35, t).toFixed(2));

      const mU = clamp((t - (tBact - 0.70)) / 0.52, 0, 1);
      if (mU > 0) {
        const sc = easeOutBack(mU);
        microG.setAttribute('opacity', Math.min(1, mU * 1.4).toFixed(2));
        microLensG.setAttribute('transform', `translate(1640,280) scale(${sc.toFixed(3)}) translate(-1640,-280)`);
        microReticle.setAttribute('transform', `rotate(${(t * 22).toFixed(1)} 1640 280)`);
        microbes.forEach((mb) => {
          const ox = mb.bx + Math.sin(t * 3.4 + mb.ph) * 11;
          const oy = mb.by + Math.cos(t * 2.8 + mb.ph) * 9;
          mb.el.setAttribute('transform', `translate(${ox.toFixed(1)},${oy.toFixed(1)}) rotate(${(mb.rot + t * 42).toFixed(1)})`);
        });
      } else {
        microG.setAttribute('opacity', '0');
      }
    }

    // ---- BEAT 3 ----
    if (inBeat3) {
      const localT = t - tFinal;
      const glideU = easeInOutCubic(localT / (END - tFinal));
      const camX = lerp(-0.10, 0.10, glideU);
      const camY = lerp(0.82, 0.58, glideU);
      const camZ = lerp(14.7, 13.9, glideU);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(camX * 0.5, camY - 0.65, 0);
      camera.updateMatrixWorld();

      // EXACT mathematical locks for Beat 3 surface horizon & aquifer waterline (ZERO sliding on zoom!)
      const surfY = proj2D(0, 1.98, 0, g3dBeat3).y;
      const aquiY = proj2D(0, dropYHit, 0.25, g3dBeat3).y;
      bg3Surface.setAttribute('transform', `translate(0, ${surfY.toFixed(2)})`);
      bg3Aquifer.setAttribute('transform', `translate(0, ${aquiY.toFixed(2)})`);
      fg3P4.setAttribute('transform', `translate(${(-camX * 85).toFixed(1)}, 0)`);

      // Swaying 3D tree + glowing 3D roots attached directly to trunk!
      treeG.rotation.z = Math.sin(t * 2.1) * 0.04;
      rootMat.emissiveIntensity = smoothstep(tHit, tReturn + 0.5, t) * (1.1 + 0.45 * Math.sin(t * 5));

      perfMeshes.forEach((pm, i) => { pm.material.emissiveIntensity = 1.2 + 0.6 * Math.sin(t * 7 + i * 0.6); });
      gravelBeads.forEach((gb) => {
        const gu = (localT * 0.85 + gb.ph) % 1;
        gb.mesh.position.set(gb.x + Math.sin(gu * 9 + gb.ph * 6) * 0.14, lerp(0.32, -0.68, gu), 0.38);
      });

      droplets3d.forEach((dr) => {
        const dt = t - (tDropStart + dr.delay);
        const dur = 1.15;
        if (dt >= 0 && dt <= dur) {
          const du = dt / dur;
          dr.mesh.position.set(dr.x, lerp(dropYStart, dropYHit, du * du), 0.25);
          dr.mesh.visible = true;
        } else {
          dr.mesh.visible = false;
        }
      });

      hitRings3d.forEach((rg) => {
        const rt = t - (tHit + rg.delay);
        if (rt >= 0 && rt < 1.35) {
          const ru = rt / 1.35;
          rg.mesh.scale.setScalar(0.6 + ru * 3.9);
          rg.mesh.material.opacity = (1 - ru) * 0.90;
        } else {
          rg.mesh.material.opacity = 0;
        }
      });
      splashBeads3d.forEach((sb) => {
        const rt = t - (tHit + sb.delay);
        if (rt >= 0 && rt < 0.48) {
          const ru = rt / 0.48;
          sb.mesh.position.set(sb.x + sb.dir * ru * 0.32, dropYHit + Math.sin(ru * Math.PI) * 0.36, 0.28);
          sb.mesh.visible = true;
        } else {
          sb.mesh.visible = false;
        }
      });

      aquiWave.setAttribute('transform', `translate(${(Math.sin(t * 2.6) * 22).toFixed(1)}, 0)`);
      aquiCaustics.setAttribute('transform', `translate(${(Math.sin(t * 1.4) * 16).toFixed(1)}, 0)`);

      updateLeader(ldPipe,   proj2D(-3.9,  0.62, 0.25, g3dBeat3));
      updateLeader(ldGravel, proj2D(-3.8, -0.25, 0.45, g3dBeat3));

      // AIMED SCANNER DRONE in Beat 3: hovers cleanly below 60px top bar & scans DIRECTLY into the Perforated Pipe & Gravel Trench!
      const d3x = 520 + Math.sin(t * 1.5) * 16;
      const d3y = 148 + Math.cos(t * 2.2) * 8;
      const trenchPt2 = proj2D(-1.35, -0.15, 0.25, g3dBeat3);
      updateAimedDrone(drone3, d3x, d3y, trenchPt2.x, trenchPt2.y, 135, t, 5 + Math.sin(t * 1.8) * 2.5);
      drone3.beacon.setAttribute('fill', t >= tHit ? '#34D399' : '#FBBF24');

      const pRingU = clamp((t - tHit) / 0.85, 0, 1);
      if (pRingU > 0 && pRingU < 1) {
        dronePulse.setAttribute('cx', d3x.toFixed(1));
        dronePulse.setAttribute('cy', d3y.toFixed(1));
        dronePulse.setAttribute('r', (20 + pRingU * 95).toFixed(1));
        dronePulse.setAttribute('opacity', ((1 - pRingU) * 0.88).toFixed(2));
      } else {
        dronePulse.setAttribute('opacity', '0');
      }

      b3Labels.setAttribute('opacity', smoothstep(tFinal + 0.30, tFinal + 0.75, t).toFixed(2));
    }

    // ---- CINEMA OVERLAYS ----
    const flash1 = Math.max(0, 1 - Math.abs(t - tUnder) / 0.16) * 0.55;
    const flash2 = Math.max(0, 1 - Math.abs(t - tFinal) / 0.16) * 0.42;
    cutFlash.setAttribute('opacity', Math.max(flash1, flash2).toFixed(2));

    const glitchAmp = Math.max(0, 1 - Math.abs(t - tBact) / 0.22) * 0.85;
    if (glitchAmp > 0.02) {
      glitchG.setAttribute('opacity', glitchAmp.toFixed(2));
      glitchSlices.forEach((sl, idx) => {
        sl.setAttribute('transform', `translate(${(Math.sin(t * 120 + idx * 19) * 38 * glitchAmp).toFixed(1)},${(Math.cos(t * 80 + idx * 13) * 10 * glitchAmp).toFixed(1)})`);
      });
    } else {
      glitchG.setAttribute('opacity', '0');
    }

    emRim.setAttribute('opacity', smoothstep(tHit, tReturn + 0.6, t).toFixed(2));
    renderer.render(scene3d, camera);
  });

  // ============================================================================
  // 9. BIG, COLOR-HIGHLIGHTED SUBTITLES (42px bold, key words pop in Cyan/Amber/Emerald!)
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
    wastewater: '#38BDF8',
    underground: '#FBBF24',
    septic: '#FB923C',
    tank: '#FB923C',
    three: '#FDE047',
    layers: '#FDE047',
    bacteria: '#34D399',
    clean: '#38BDF8',
    gravel: '#FBBF24',
    nature: '#34D399'
  };
  function formatSubHTML(text) {
    return text.split(' ').map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, '');
      const col = kwColors[clean];
      return col ? `<span style="color:${col}">${word}</span>` : word;
    }).join(' ');
  }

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
