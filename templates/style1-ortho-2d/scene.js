// STYLE 1: Pure Orthographic / Architectural Blueprint Cutaway 2D (v3-beta compliant!)
// Ownable Signature Style:
//   - Palette: Midnight Slate (#080E1A -> #162033) + Warm Terracotta/Copper (#EA580C) + Electric Cyan (#06B6D4) + Warm Cream (#FEF3C7)
//   - Projection: 100% Pure Orthographic Front Architectural Elevation (zero broken fake-3D!)
//   - Guide: Floating Holographic Scanner Drone (sweeping X-ray beam, rotating cyan lens, thruster sparks)
//   - Phase 0 Logic: Real 2/3 primary vs 1/3 secondary concrete tank, thick scum/sludge ONLY in Chamber 1,
//     clear clarified effluent in Chamber 2, bacteria isolated inside a 400x Magnified Microscope Callout Bubble,
//     strictly geological subterranean p4 framing (zero submerged surface plants!).
X.boot(async (X) => {
  await X.loadVO();
  const K = KZ, S = (t, a, p) => X.svg(t, a, p);
  const W = (w, n = 0) => X.word('main', w, n), L = X.line('main');
  const END = X.vo.duration || 17.52;

  const stage = S('g', {});
  S('rect', { x: -40, y: -40, width: 2000, height: 1160, fill: '#080E1A' }, stage);

  const tWaste  = W('wastewater');
  const tUnder  = W('Underground');
  const tThree  = W('three');
  const tBact   = W('bacteria');
  const tFinal  = W('Finally');
  const tGravel = W('gravel');

  // Exact physics contact time in Beat 3: droplets fall y=455 -> y=675 over 1.15s with power1.in (u^2)
  const tDropStart = tGravel - 0.15;
  const tHit = tDropStart + 1.15;

  const PIPE_PORTAL = { x: 1190, y: 785 };

  // Subtle reusable Architectural Blueprint Grid helper
  function drawBlueprintGrid(parent, x, y, w, h, step = 64, op = 0.065) {
    const g = S('g', { opacity: op }, parent);
    for (let gx = x; gx <= x + w; gx += step) {
      S('line', { x1: gx, y1: y, x2: gx, y2: y + h, stroke: '#38BDF8', 'stroke-width': 1 }, g);
    }
    for (let gy = y; gy <= y + h; gy += step) {
      S('line', { x1: x, y1: gy, x2: x + w, y2: gy, stroke: '#38BDF8', 'stroke-width': 1 }, g);
    }
    return g;
  }

  // ============================================================================
  // TYPED SEMANTIC MULTI-LAYER BUILDERS (100% LIVING SUB-PARTS)
  // ============================================================================

  // 1. SIGNATURE GUIDE: FLOATING HOLOGRAPHIC SCANNER DRONE (chassis, rotating cyan optical lens, sweeping X-ray cone, thruster sparks!)
  function buildScannerDrone(parent, x, y, s = 1, beamTarget = null) {
    const g = S('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
    // Optional sweeping translucent X-ray scan cone
    let scanCone = null;
    if (beamTarget) {
      const [tx, ty] = beamTarget;
      scanCone = S('polygon', { points: `0,16 ${tx - 70},${ty} ${tx + 70},${ty}`, fill: X.linear(K.id('scn'), [[0, '#22D3EE', 0.44], [0.7, '#06B6D4', 0.14], [1, '#06B6D4', 0]], 0, 0, 0, 1) }, g);
    }
    const body = S('g', {}, g);
    // Thruster downward sparks
    const thrusters = [-28, 28].map((dx, i) => ({
      el: S('ellipse', { cx: dx, cy: 36, rx: 7, ry: 16, fill: '#38BDF8', opacity: 0.7 }, body),
      ph: i * 1.7
    }));
    // Brushed slate-titanium chassis (layered dome + copper trim + shadow)
    K.glow(body, 0, 0, 95, '#06B6D4', 0.36);
    S('rect', { x: -58, y: -22, width: 116, height: 48, rx: 24, fill: '#1E293B', stroke: '#475569', 'stroke-width': 3 }, body);
    S('path', { d: 'M -48,-18 L 48,-18 Q 52,-18 52,-8 L -52,-8 Q -52,-18 -48,-18 Z', fill: '#64748B', opacity: 0.72 }, body);
    // Warm copper/terracotta signature side stabilizers
    S('rect', { x: -72, y: -6, width: 18, height: 22, rx: 6, fill: '#EA580C' }, body);
    S('rect', { x: 54, y: -6, width: 18, height: 22, rx: 6, fill: '#EA580C' }, body);
    // Top telemetry antenna with pulsing amber beacon
    S('line', { x1: 0, y1: -22, x2: 0, y2: -48, stroke: '#94A3B8', 'stroke-width': 4, 'stroke-linecap': 'round' }, body);
    const beacon = S('g', {}, body);
    K.glow(beacon, 0, -52, 34, '#F97316', 0.75);
    S('circle', { cx: 0, cy: -52, r: 6.5, fill: '#FEF3C7' }, beacon);
    // Central rotating cyan optical scanner lens
    S('circle', { cx: 0, cy: 2, r: 22, fill: '#0F172A', stroke: '#38BDF8', 'stroke-width': 3.5 }, body);
    const lensRing = S('circle', { cx: 0, cy: 2, r: 15, fill: 'none', stroke: '#22D3EE', 'stroke-width': 3, 'stroke-dasharray': '9 7' }, body);
    S('circle', { cx: 0, cy: 2, r: 8, fill: '#E0F2FE' }, body);

    X.every((t) => {
      body.setAttribute('transform', `translate(0,${(Math.sin(t * 2.8) * 9).toFixed(1)}) rotate(${(Math.sin(t * 1.9) * 3.5).toFixed(2)})`);
      lensRing.setAttribute('transform', `rotate(${(t * 95).toFixed(1)} 0 2)`);
      beacon.setAttribute('opacity', (0.65 + 0.35 * Math.sin(t * 5.2)).toFixed(2));
      thrusters.forEach((th) => th.el.setAttribute('ry', (12 + 7 * Math.sin(t * 24 + th.ph)).toFixed(1)));
      if (scanCone) scanCone.setAttribute('opacity', (0.68 + 0.32 * Math.sin(t * 3.8)).toFixed(2));
    });
    return g;
  }

  // 2. PURE ORTHOGRAPHIC MODERN ARCHITECTURAL HOUSE (100% flat front elevation — ZERO broken fake-3D!)
  function buildOrthoHouse(parent, x, y, s = 1) {
    const g = S('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
    // Rising curling chimney smoke puffs
    const smokes = Array.from({ length: 5 }, (_, i) => ({
      el: S('circle', { cx: 122, cy: -265, r: 14, fill: '#94A3B8', opacity: 0 }, g),
      off: i / 5
    }));
    // Clean orthographic brick chimney
    S('rect', { x: 102, y: -265, width: 40, height: 85, rx: 3, fill: '#334155', stroke: '#475569', 'stroke-width': 2 }, g);
    S('rect', { x: 96, y: -273, width: 52, height: 11, rx: 3, fill: '#64748B' }, g);
    // Concrete foundation plinth with architectural reveal line
    S('rect', { x: -206, y: -14, width: 412, height: 20, rx: 3, fill: '#475569' }, g);
    S('rect', { x: -206, y: -14, width: 412, height: 6, fill: '#94A3B8', opacity: 0.65 }, g);
    // Main two-zone architectural facade (flat front elevation, crisp horizontal siding seams!)
    S('rect', { x: -195, y: -180, width: 390, height: 166, fill: '#1E293B', stroke: '#334155', 'stroke-width': 3 }, g);
    for (let sy = -156; sy <= -32; sy += 24) {
      S('line', { x1: -192, y1: sy, x2: 192, y2: sy, stroke: '#0F172A', 'stroke-width': 1.5, opacity: 0.55 }, g);
    }
    // Warm Terracotta/Copper Gable Roof (100% symmetrical orthographic front elevation!)
    S('polygon', { points: '-224,-176 0,-302 224,-176', fill: '#C2410C' }, g);
    S('polygon', { points: '-204,-176 0,-288 204,-176', fill: '#EA580C', opacity: 0.85 }, g);
    // Subtle roof shingle courses
    for (let ry = -265; ry <= -192; ry += 22) {
      const halfW = ((ry + 302) / 126) * 212;
      S('line', { x1: -halfW, y1: ry, x2: halfW, y2: ry, stroke: '#9A3412', 'stroke-width': 2, opacity: 0.55 }, g);
    }
    // Crisp white/cream architectural fascia trim along roof eaves
    S('polyline', { points: '-226,-176 0,-304 226,-176', fill: 'none', stroke: '#FEF3C7', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    S('rect', { x: -222, y: -182, width: 444, height: 10, rx: 3, fill: '#E2E8F0', opacity: 0.88 }, g);

    // Attic circular architectural louver/window
    S('circle', { cx: 0, cy: -228, r: 24, fill: '#FEF3C7', stroke: '#334155', 'stroke-width': 5 }, g);
    S('line', { x1: 0, y1: -252, x2: 0, y2: -204, stroke: '#334155', 'stroke-width': 3 }, g);
    S('line', { x1: -24, y1: -228, x2: 24, y2: -228, stroke: '#334155', 'stroke-width': 3 }, g);

    // Recessed Front Entry Door + Porch Canopy + Living Sconce Lamp
    S('rect', { x: -32, y: -102, width: 64, height: 88, rx: 4, fill: '#9A3412', stroke: '#FEF3C7', 'stroke-width': 3 }, g);
    S('rect', { x: -22, y: -92, width: 44, height: 32, rx: 2, fill: '#FEF3C7', opacity: 0.85 }, g);
    S('circle', { cx: 20, cy: -52, r: 3.5, fill: '#FDE68A' }, g);
    const sconce = S('g', {}, g);
    K.glow(sconce, 48, -82, 52, '#F97316', 0.68);
    K.rays(sconce, 48, -82, 34, { n: 8, color: '#FEF3C7', op: 0.35, speed: 12 });
    S('circle', { cx: 48, cy: -82, r: 5.5, fill: '#FFFDF0' }, sconce);

    // Symmetrical Warm Glowing Orthographic Windows (Left & Right) with subtle flicker
    const wins = [];
    for (const wx of [-152, 76]) {
      const wg = S('g', {}, g);
      K.glow(wg, wx + 38, -96, 85, '#F59E0B', 0.30);
      S('rect', { x: wx, y: -132, width: 76, height: 72, rx: 4, fill: '#FEF3C7', stroke: '#334155', 'stroke-width': 5 }, wg);
      S('rect', { x: wx + 4, y: -128, width: 68, height: 30, fill: '#FFFDF0', opacity: 0.6 }, wg);
      S('line', { x1: wx + 38, y1: -132, x2: wx + 38, y2: -60, stroke: '#334155', 'stroke-width': 4 }, wg);
      S('line', { x1: wx, y1: -96, x2: wx + 76, y2: -96, stroke: '#334155', 'stroke-width': 4 }, wg);
      S('rect', { x: wx - 6, y: -62, width: 88, height: 8, rx: 2, fill: '#94A3B8' }, wg); // window sill
      wins.push({ el: wg, ph: wx * 0.04 });
    }

    // Subtle Blueprint Dimension Ticks flanking the house
    S('line', { x1: -248, y1: -304, x2: -248, y2: 6, stroke: '#38BDF8', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', opacity: 0.42 }, g);
    S('line', { x1: -256, y1: -304, x2: -240, y2: -304, stroke: '#38BDF8', 'stroke-width': 2, opacity: 0.5 }, g);
    S('line', { x1: -256, y1: 6, x2: -240, y2: 6, stroke: '#38BDF8', 'stroke-width': 2, opacity: 0.5 }, g);

    X.every((t) => {
      sconce.setAttribute('opacity', (0.80 + 0.20 * Math.sin(t * 5.0)).toFixed(2));
      wins.forEach((w) => w.el.setAttribute('opacity', (0.90 + 0.10 * Math.sin(t * 3.0 + w.ph)).toFixed(2)));
      for (const sm of smokes) {
        const u = (t * 0.34 + sm.off) % 1;
        sm.el.setAttribute('cx', (122 + u * 50 + Math.sin(t * 2.4 + sm.off * 6) * 12).toFixed(1));
        sm.el.setAttribute('cy', (-275 - u * 105).toFixed(1));
        sm.el.setAttribute('r', (11 + u * 22).toFixed(1));
        sm.el.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.30).toFixed(2));
      }
    });
    return g;
  }

  // 3. FACETED GEOLOGICAL ROCK / GRAVEL STONE (NEVER pitch black!)
  function buildRock(parent, x, y, r, rot = 0, seed = 13, pal = ['#334155', '#475569', '#94A3B8', '#1E293B', '#38BDF8']) {
    const rnd = X.rand(seed);
    const g = S('g', { transform: `translate(${x},${y}) rotate(${rot})` }, parent);
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, rr = r * (0.76 + rnd() * 0.30);
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    S('polygon', { points: pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), fill: pal[0] }, g);
    S('polygon', { points: `${pts[4][0]},${pts[4][1]} ${pts[5][0]},${pts[5][1]} ${pts[6][0]},${pts[6][1]} ${pts[7][0]},${pts[7][1]} 0,0`, fill: pal[1] }, g);
    S('polygon', { points: `${pts[5][0]},${pts[5][1]} ${pts[6][0]},${pts[6][1]} 0,${-r * 0.16}`, fill: pal[2] }, g);
    S('polygon', { points: `${pts[1][0]},${pts[1][1]} ${pts[2][0]},${pts[2][1]} ${pts[3][0]},${pts[3][1]} 0,${r * 0.1}`, fill: pal[3] }, g);
    S('polyline', { points: `${pts[5][0]},${pts[5][1]} ${pts[6][0]},${pts[6][1]} ${pts[7][0]},${pts[7][1]}`, fill: 'none', stroke: pal[4], 'stroke-width': Math.max(1.5, r * 0.045), 'stroke-linecap': 'round', opacity: 0.62 }, g);
    return g;
  }

  // 4. CRATERED MOON (Midnight Slate edition)
  function buildCrateredMoon(parent, x, y, r) {
    const cid = K.id('mC');
    const cp = S('clipPath', { id: cid }, X.defs);
    S('circle', { cx: 0, cy: 0, r }, cp);
    const g = S('g', { transform: `translate(${x},${y})` }, parent);
    const halo = S('g', {}, g);
    K.glow(halo, 0, 0, r * 1.85, '#BAE6FD', 0.28);
    const inner = S('g', { 'clip-path': `url(#${cid})` }, g);
    S('circle', { cx: 0, cy: 0, r, fill: '#CBD5E1' }, inner);
    S('ellipse', { cx: -r * 0.28, cy: -r * 0.20, rx: r * 0.40, ry: r * 0.28, fill: '#94A3B8', opacity: 0.65, transform: 'rotate(-16)' }, inner);
    for (const [cx, cy, cr] of [[-0.35, -0.14, 0.20], [0.22, -0.32, 0.15], [-0.08, 0.24, 0.21], [0.40, 0.14, 0.12]]) {
      const px = cx * r, py = cy * r, pr = cr * r;
      S('circle', { cx: px + pr * 0.12, cy: py + pr * 0.12, r: pr * 1.06, fill: '#F1F5F9', opacity: 0.65 }, inner);
      S('circle', { cx: px, cy: py, r: pr, fill: '#64748B' }, inner);
      S('circle', { cx: px - pr * 0.18, cy: py - pr * 0.18, r: pr * 0.88, fill: '#94A3B8' }, inner);
    }
    S('path', { d: `M ${r * 0.14},${-r * 1.05} A ${r * 0.95},${r * 1.05} 0 0 1 ${r * 0.14},${r * 1.05} L ${r * 1.2},${r * 1.05} L ${r * 1.2},${-r * 1.05} Z`, fill: '#0F172A', opacity: 0.68 }, inner);
    S('path', { d: `M ${-r * 0.15},${-r * 0.96} A ${r * 0.97},${r * 0.97} 0 0 0 ${-r * 0.15},${r * 0.96}`, fill: 'none', stroke: '#F8FAFC', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.88 }, g);
    X.every((t) => halo.setAttribute('opacity', (0.72 + 0.28 * Math.sin(t * 1.8)).toFixed(2)));
    return g;
  }

  // 5. MAGNIFIED 400x MICROSCOPE CALLOUT BUBBLE (Phase 0 Scale Honesty — realistic rod/cocci bacteria inside a zoom lens!)
  function buildMicroscopeBubble(parent, x, y, r, anchorX, anchorY, tIn, tOut) {
    const g = S('g', { opacity: 0 }, parent);
    // Dashed pointer line from lens to Chamber 1 effluent zone
    S('line', { x1: x, y1: y, x2: anchorX, y2: anchorY, stroke: '#34D399', 'stroke-width': 3.5, 'stroke-dasharray': '10 8', opacity: 0.88 }, g);
    S('circle', { cx: anchorX, cy: anchorY, r: 10, fill: '#0F172A', stroke: '#34D399', 'stroke-width': 4 }, g);

    const lens = S('g', { transform: `translate(${x},${y})` }, g);
    const cid = K.id('micClip');
    const cp = S('clipPath', { id: cid }, X.defs);
    S('circle', { cx: 0, cy: 0, r }, cp);

    K.glow(lens, 0, 0, r * 1.45, '#10B981', 0.45);
    const inner = S('g', { 'clip-path': `url(#${cid})` }, lens);
    S('circle', { cx: 0, cy: 0, r, fill: X.radial(K.id('mbg'), [[0, '#064E3B'], [0.65, '#022C22'], [1, '#021712']]) }, inner);
    // Subtle microscope reticle crosshair
    S('line', { x1: -r, y1: 0, x2: r, y2: 0, stroke: '#34D399', 'stroke-width': 1, opacity: 0.22 }, inner);
    S('line', { x1: 0, y1: -r, x2: 0, y2: r, stroke: '#34D399', 'stroke-width': 1, opacity: 0.22 }, inner);
    S('circle', { cx: 0, cy: 0, r: r * 0.55, fill: 'none', stroke: '#34D399', 'stroke-width': 1, 'stroke-dasharray': '6 6', opacity: 0.25 }, inner);

    // Realistic Microscopic Bacteria: Rod-shaped Bacilli + Spherical Cocci + Organic Waste Flocs (NOT fish!)
    const microbes = [];
    const rnd = X.rand(505);
    for (let i = 0; i < 12; i++) {
      const bx = (rnd() - 0.5) * r * 1.35, by = (rnd() - 0.5) * r * 1.35;
      const mg = S('g', {}, inner);
      if (i % 3 !== 0) {
        // Rod-shaped Bacillus bacterium (capsule + glowing inner membrane + DNA nucleoid dots)
        S('rect', { x: -16, y: -6, width: 32, height: 12, rx: 6, fill: '#10B981', stroke: '#A7F3D0', 'stroke-width': 2 }, mg);
        S('circle', { cx: -5, cy: 0, r: 2.5, fill: '#FEF3C7' }, mg);
        S('circle', { cx: 6, cy: 0, r: 2.5, fill: '#FEF3C7' }, mg);
      } else {
        // Spherical Cocci cluster
        S('circle', { cx: -5, cy: 0, r: 7, fill: '#22D3EE', stroke: '#E0F2FE', 'stroke-width': 1.8 }, mg);
        S('circle', { cx: 6, cy: 2, r: 6.5, fill: '#34D399', stroke: '#E0F2FE', 'stroke-width': 1.8 }, mg);
      }
      microbes.push({ el: mg, bx, by, ang: rnd() * 360, ph: rnd() * 6.28 });
    }
    // Lens glass rim + specular arc + "400x BACTERIA" badge
    S('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: '#34D399', 'stroke-width': 6 }, lens);
    S('path', { d: `M ${-r * 0.65},${-r * 0.55} A ${r * 0.85},${r * 0.85} 0 0 1 ${r * 0.35},${-r * 0.78}`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.45 }, lens);
    S('rect', { x: -72, y: r - 18, width: 144, height: 32, rx: 16, fill: '#059669', stroke: '#A7F3D0', 'stroke-width': 2 }, lens);
    S('text', { x: 0, y: r + 4, 'text-anchor': 'middle', 'font-family': 'DM Sans, sans-serif', 'font-weight': 800, 'font-size': 18, fill: '#FFFFFF', text: '400× BACTERIA' }, lens);

    K.fade(g, tIn, 0.32, 0, 1);
    K.fade(g, tOut, 0.25, 1, 0);
    X.every((t) => {
      for (const m of microbes) {
        const dx = Math.sin(t * 2.2 + m.ph) * 14, dy = Math.cos(t * 1.8 + m.ph) * 12;
        m.el.setAttribute('transform', `translate(${(m.bx + dx).toFixed(1)},${(m.by + dy).toFixed(1)}) rotate(${(m.ang + Math.sin(t * 1.5 + m.ph) * 18).toFixed(1)})`);
      }
    });
    return g;
  }

  // 6. SURFACE LIVING TREE (clean architectural organic silhouette + swaying canopy + fireflies)
  function buildLivingTree(parent, x, y, s = 1) {
    const g = S('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
    S('path', { d: 'M -15,0 C -11,-68 -8,-115 -5,-155 L 12,-155 C 14,-112 18,-62 22,0 Z', fill: '#475569' }, g);
    S('path', { d: 'M 4,-155 L 12,-155 C 14,-112 18,-62 22,0 L 10,0 Z', fill: '#94A3B8', opacity: 0.55 }, g);
    const crown = S('g', {}, g);
    K.glow(crown, 4, -198, 150, '#10B981', 0.32);
    S('circle', { cx: -48, cy: -168, r: 54, fill: '#047857' }, crown);
    S('circle', { cx: 52, cy: -165, r: 50, fill: '#065F46' }, crown);
    S('circle', { cx: 4, cy: -214, r: 68, fill: '#10B981' }, crown);
    S('circle', { cx: -12, cy: -228, r: 42, fill: '#34D399', opacity: 0.72 }, crown);
    const flies = Array.from({ length: 4 }, (_, i) => ({
      el: S('circle', { cx: 0, cy: -195, r: 3, fill: '#FEF3C7', opacity: 0 }, g),
      bx: -45 + i * 32, off: i / 4
    }));
    X.every((t) => {
      crown.setAttribute('transform', `rotate(${(2.4 * Math.sin(t * 1.5)).toFixed(2)} 4 -145)`);
      for (const fl of flies) {
        const u = (t * 0.35 + fl.off) % 1;
        fl.el.setAttribute('cx', (fl.bx + Math.sin(t * 3 + fl.off * 6) * 16).toFixed(1));
        fl.el.setAttribute('cy', (-165 - u * 105).toFixed(1));
        fl.el.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.88).toFixed(2));
      }
    });
    return g;
  }

  // ============================================================================
  // BEAT 1: ORTHOGRAPHIC MODERN HOUSE + SCANNER DRONE + UNDERGROUND PIPE CUTAWAY
  // ============================================================================
  X.scene('ortho_home', 0, tUnder + 0.25, (g) => {
    const rig = K.rig(g, [
      { t: 0, x: 960, y: 540, z: 1.07 },
      { t: tUnder - 0.72, x: 975, y: 548, z: 1.0, ease: 'sine.inOut' },
      { t: tUnder + 0.20, x: PIPE_PORTAL.x, y: PIPE_PORTAL.y, z: 22, ease: 'power3.in', pivot: [PIPE_PORTAL.x, PIPE_PORTAL.y] },
    ]);

    const p0 = rig.plane(0.08);
    const p1 = rig.plane(0.24);
    const p2 = rig.plane(0.48);
    const p3 = rig.plane(0.88);
    const p4 = rig.plane(1.38);

    // LAYER 0: Midnight Slate Sky + Blueprint Grid + Cratered Moon + Stars
    S('rect', { x: -400, y: -300, width: 2720, height: 1680, fill: X.radial('sk1', [[0, '#162447'], [0.5, '#0B132B'], [1, '#050814']], 0.55, 0.25, 0.85) }, p0);
    drawBlueprintGrid(p0, -200, -100, 2320, 1280, 72, 0.055);
    K.stars(p0, { n: 90, seed: 21, x: -200, y: -120, w: 2320, h: 720, sparkles: 16 });
    buildCrateredMoon(p0, 1690, 185, 68);

    // LAYER 1: Far Slate Architectural Ridges + Cool Mist
    S('polygon', { points: '-250,740 240,420 720,740', fill: '#0F1B33' }, p1);
    S('polygon', { points: '520,740 1080,385 1620,740', fill: '#111E38' }, p1);
    S('polygon', { points: '1320,740 1840,435 2250,740', fill: '#0F1B33' }, p1);
    S('rect', { x: -300, y: 490, width: 2520, height: 280, fill: X.linear('m1', [[0, '#0EA5E9', 0], [0.55, '#0F172A', 0.45], [1, '#080E1A', 0.85]], 0, 0, 0, 1) }, p1);

    // LAYER 2: Mid Rolling Slate Hills + Subtle Rim Highlight
    S('path', { d: 'M -300,660 Q 340,565 960,640 T 2220,600 L 2220,1040 L -300,1040 Z', fill: '#17253D' }, p2);
    S('path', { d: 'M -300,660 Q 340,565 960,640 T 2220,600', fill: 'none', stroke: '#38BDF8', 'stroke-width': 3.5, opacity: 0.45 }, p2);

    // LAYER 3: Clean Flat Architectural Ground Cutaway + Orthographic Modern House + Scanner Drone + Drain Pipe!
    S('rect', { x: -300, y: 710, width: 2520, height: 500, fill: '#111827' }, p3); // Subterranean soil cross-section
    S('rect', { x: -300, y: 710, width: 2520, height: 34, fill: '#065F46' }, p3); // Crisp orthographic lawn band
    S('line', { x1: -300, y1: 710, x2: 2220, y2: 710, stroke: '#34D399', 'stroke-width': 5, opacity: 0.85 }, p3);
    drawBlueprintGrid(p3, -200, 744, 2320, 320, 48, 0.06);

    // Underground Wastewater Pipe running from House Foundation -> Septic Portal!
    S('path', { d: 'M 710,705 L 710,785 L 1190,785', fill: 'none', stroke: '#475569', 'stroke-width': 36, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p3);
    S('path', { d: 'M 710,705 L 710,785 L 1190,785', fill: 'none', stroke: '#0F172A', 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p3);
    const pipeFlow = S('path', { d: 'M 710,705 L 710,785 L 1190,785', fill: 'none', stroke: '#22D3EE', 'stroke-width': 11, 'stroke-dasharray': '22 18', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.92 }, p3);

    // Glowing Septic Entry Portal
    const portalG = S('g', { transform: `translate(${PIPE_PORTAL.x},${PIPE_PORTAL.y})` }, p3);
    K.glow(portalG, 0, 0, 110, '#06B6D4', 0.72);
    S('circle', { cx: 0, cy: 0, r: 40, fill: '#0F172A', stroke: '#22D3EE', 'stroke-width': 6 }, portalG);
    S('circle', { cx: 0, cy: 0, r: 22, fill: '#22D3EE', opacity: 0.85 }, portalG);
    S('circle', { cx: 0, cy: 0, r: 10, fill: '#FFFFFF' }, portalG);

    // Pure Orthographic Modern House
    buildOrthoHouse(p3, 640, 706, 1.05);

    // Signature Floating Scanner Drone hovering above lawn & scanning the underground drain!
    buildScannerDrone(p3, 1345, 535, 1.15, [-135, 220]);

    K.pill(p3, 1450, 845, 'Septic System', { fill: '#0891B2', t: Math.max(0.6, tWaste - 0.3), out: tUnder - 0.45, anchor: [-210, -56] });

    // Embedded geological rocks in soil cutaway (well clear of pill!)
    buildRock(p3, 380, 840, 30, 15, 71);
    buildRock(p3, 930, 875, 26, -20, 72);
    buildRock(p3, 1730, 865, 32, 12, 73);

    // LAYER 4: Strictly Geological/Slate Foreground Framing (zero cartoon ferns)
    buildRock(p4, 85, 945, 88, 18, 81);
    buildRock(p4, 1840, 950, 94, -22, 82);

    X.every((t) => pipeFlow.setAttribute('stroke-dashoffset', (-t * 145).toFixed(1)));
    X.sfx(tUnder - 0.70, 'zoom_in', { gain: 0.34, dur: 0.85 });
  }, stage);

  // ============================================================================
  // BEAT 2: REAL 2/3 vs 1/3 CONCRETE SEPTIC TANK + 400x MAGNIFIED BACTERIA LENS!
  // ============================================================================
  X.scene('ortho_tank', tUnder - 0.25, tFinal + 0.25, (g) => {
    const fg = S('g', {}, g);
    K.fade(fg, tUnder - 0.25, 0.30, 0, 1);
    K.fade(fg, tFinal - 0.25, 0.32, 1, 0);

    const rig = K.rig(fg, [
      { t: tUnder - 0.25, z: 1.60 },
      { t: tUnder + 0.55, z: 1.0, ease: 'expo.out' },
      { t: tFinal - 0.45, z: 1.05, ease: 'sine.inOut' },
      { t: tFinal + 0.20, x: 1560, y: 460, z: 4.2, ease: 'power3.in', pivot: [1560, 460] },
    ]);

    const p0 = rig.plane(0.10);
    const p1 = rig.plane(0.30);
    const p2 = rig.plane(0.60);
    const p3 = rig.plane(1.00);
    const p4 = rig.plane(1.44);

    // LAYER 0: Geological Subterranean Soil Strata + Blueprint Grid
    S('rect', { x: -500, y: -300, width: 2920, height: 1680, fill: '#0A101F' }, p0);
    S('rect', { x: -500, y: -100, width: 2920, height: 280, fill: '#172033', opacity: 0.9 }, p0);
    S('rect', { x: -500, y: 180, width: 2920, height: 340, fill: '#121A2B', opacity: 0.92 }, p0);
    S('rect', { x: -500, y: 520, width: 2920, height: 360, fill: '#0D1424', opacity: 0.94 }, p0);
    drawBlueprintGrid(p0, -400, -200, 2720, 1480, 64, 0.055);
    const sRnd = X.rand(88);
    for (let i = 0; i < 20; i++) {
      buildRock(p0, -80 + sRnd() * 2080, 90 + sRnd() * 880, 14 + sRnd() * 20, sRnd() * 360, 100 + i);
    }

    // LAYER 1: Gravel Excavation Bedding
    S('rect', { x: 260, y: 785, width: 1400, height: 90, rx: 12, fill: '#1E293B' }, p1);
    for (let i = 0; i < 18; i++) {
      buildRock(p1, 310 + i * 76, 828 + (i % 2) * 14, 17 + (i % 3) * 5, i * 25, 200 + i);
    }
    K.glow(p1, 960, 520, 650, '#06B6D4', 0.14);

    // LAYER 2: Reinforced Concrete Septic Tank Outer Shell + Dual Manholes + Inlet/Outlet Pipes
    const tankX = 380, tankY = 250, tankW = 1160, tankH = 540;
    const wallX = 1140; // EXACT 2/3 PRIMARY CHAMBER (760px = 65.5%) vs 1/3 SECONDARY CHAMBER (400px = 34.5%)!

    S('rect', { x: -120, y: 345, width: 520, height: 46, fill: '#475569' }, p2);
    S('rect', { x: -120, y: 353, width: 520, height: 14, fill: '#94A3B8', opacity: 0.7 }, p2);
    S('rect', { x: 1520, y: 385, width: 520, height: 46, fill: '#475569' }, p2);
    S('rect', { x: 1520, y: 393, width: 520, height: 14, fill: '#94A3B8', opacity: 0.7 }, p2);

    // Dual Manhole Inspection Risers centered over Chamber 1 (760) & Chamber 2 (1340)
    for (const mx of [760, 1340]) {
      S('rect', { x: mx - 64, y: 175, width: 128, height: 85, rx: 5, fill: '#475569' }, p2);
      S('rect', { x: mx - 76, y: 162, width: 152, height: 22, rx: 6, fill: '#94A3B8' }, p2);
      S('rect', { x: mx - 72, y: 164, width: 144, height: 6, rx: 2, fill: '#E2E8F0', opacity: 0.7 }, p2);
    }
    S('rect', { x: tankX - 28, y: tankY - 28, width: tankW + 56, height: tankH + 56, rx: 16, fill: '#334155' }, p2);
    S('rect', { x: tankX - 20, y: tankY - 20, width: tankW + 40, height: 580, rx: 12, fill: '#64748B' }, p2);
    S('rect', { x: tankX, y: tankY, width: tankW, height: tankH, rx: 8, fill: '#090F1D' }, p2);

    // LAYER 3: LOGICALLY ACCURATE 2-CHAMBER SEPARATION + 400x MAGNIFIED BACTERIA CALLOUT BUBBLE!
    const cid = K.id('tClip');
    const cp = S('clipPath', { id: cid }, X.defs);
    S('rect', { x: tankX, y: tankY, width: tankW, height: tankH, rx: 8 }, cp);
    const liq = S('g', { 'clip-path': `url(#${cid})` }, p3);

    // CHAMBER 1 (Left 2/3: x=380..1140) — Primary Settling Effluent
    S('rect', { x: tankX, y: 395, width: wallX - tankX, height: 395, fill: X.linear('ef1', [[0, '#0E7490', 0.88], [0.6, '#155E75', 0.92], [1, '#164E63', 0.96]], 0, 0, 0, 1) }, liq);
    // CHAMBER 2 (Right 1/3: x=1172..1540) — Visibly CLEARER Secondary Clarified Effluent!
    S('rect', { x: wallX + 32, y: 395, width: tankX + tankW - (wallX + 32), height: 395, fill: X.linear('ef2', [[0, '#22D3EE', 0.78], [0.55, '#0891B2', 0.86], [1, '#0E7490', 0.94]], 0, 0, 0, 1) }, liq);
    // Subtle clean water surface shimmer in Chamber 2 (NO thick orange scum!)
    const ch2Wave = S('line', { x1: wallX + 32, y1: 398, x2: tankX + tankW, y2: 398, stroke: '#A5F3FC', 'stroke-width': 5, opacity: 0.85 }, liq);

    // Flowing internal current arrows passing through the mid-depth baffle transfer slot (y=520)!
    const flowLine = S('path', { d: 'M 470,515 L 1110,515 L 1220,515 L 1455,515', fill: 'none', stroke: '#67E8F9', 'stroke-width': 4, 'stroke-dasharray': '24 18', opacity: 0.55 }, liq);

    // CHAMBER 1 ONLY: Thick Buoyant Terracotta/Amber Scum Layer (x=380..1140 ONLY!)
    const scumG = S('g', {}, liq);
    S('rect', { x: tankX - 10, y: 360, width: wallX - tankX + 10, height: 70, fill: '#C2410C' }, scumG);
    S('rect', { x: tankX - 10, y: 356, width: wallX - tankX + 10, height: 22, fill: '#F97316' }, scumG);
    for (let i = 0; i < 10; i++) {
      S('ellipse', { cx: tankX + 38 + i * 74, cy: 366 + (i % 2) * 7, rx: 32, ry: 11, fill: i % 2 ? '#FEF3C7' : '#EA580C', opacity: 0.82 }, scumG);
    }

    // CHAMBER 1: Thick Heavy Settled Sludge Bed (y=660..790)
    S('path', { d: `M ${tankX},662 Q 620,642 840,666 T ${wallX},658 L ${wallX},800 L ${tankX},800 Z`, fill: '#3B2314' }, liq);
    S('path', { d: `M ${tankX},662 Q 620,642 840,666 T ${wallX},658`, fill: 'none', stroke: '#92400E', 'stroke-width': 5, opacity: 0.85 }, liq);
    for (let i = 0; i < 12; i++) {
      S('circle', { cx: tankX + 32 + i * 62, cy: 710 + (i % 3) * 20, r: 8 + (i % 4) * 3.5, fill: i % 2 ? '#78350F' : '#57311B', opacity: 0.78 }, liq);
    }
    // CHAMBER 2: Only a THIN 24px fine trace silt layer at the very bottom!
    S('path', { d: `M ${wallX + 32},766 Q 1340,758 ${tankX + tankW},768 L ${tankX + tankW},800 L ${wallX + 32},800 Z`, fill: '#2B2220', opacity: 0.82 }, liq);

    // Rising subtle anaerobic biogas micro-bubbles inside Chamber 1
    const bubbles = Array.from({ length: 10 }, (_, i) => ({
      el: S('circle', { cx: tankX + 85 + i * 66, cy: 640, r: 3.5 + (i % 3) * 2, fill: '#A5F3FC', stroke: '#FFFFFF', 'stroke-width': 1.2, opacity: 0 }, liq),
      bx: tankX + 85 + i * 66, off: (i * 0.19) % 1
    }));

    // Concrete 2/3 Divider Baffle Wall (x = 1140..1172) with mid-depth clear-zone transfer slot (y = 490..565)!
    S('rect', { x: wallX, y: tankY, width: 32, height: 240, fill: '#64748B' }, liq);
    S('rect', { x: wallX, y: 565, width: 32, height: 230, fill: '#64748B' }, liq);
    S('rect', { x: wallX + 6, y: tankY, width: 7, height: 240, fill: '#94A3B8', opacity: 0.65 }, liq);

    // Inlet & Outlet Curved T-Baffle Pipes
    S('path', { d: 'M 380,368 L 455,368 L 455,475', fill: 'none', stroke: '#94A3B8', 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, liq);
    S('path', { d: 'M 1540,408 L 1465,408 L 1465,515', fill: 'none', stroke: '#94A3B8', 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, liq);
    const inFlow = S('path', { d: 'M 380,368 L 455,368 L 455,475', fill: 'none', stroke: '#F97316', 'stroke-width': 11, 'stroke-dasharray': '16 14', 'stroke-linecap': 'round' }, liq);
    const outFlow = S('path', { d: 'M 1465,515 L 1465,408 L 1540,408', fill: 'none', stroke: '#22D3EE', 'stroke-width': 11, 'stroke-dasharray': '16 14', 'stroke-linecap': 'round' }, liq);

    // Chamber proportion architectural labels (2/3 Primary vs 1/3 Secondary)
    S('text', { x: 760, y: 290, 'text-anchor': 'middle', 'font-family': 'DM Sans, sans-serif', 'font-weight': 700, 'font-size': 22, fill: '#94A3B8', 'letter-spacing': 2, text: 'CHAMBER 1 (2/3 PRIMARY)' }, p3);
    S('text', { x: 1355, y: 290, 'text-anchor': 'middle', 'font-family': 'DM Sans, sans-serif', 'font-weight': 700, 'font-size': 22, fill: '#67E8F9', 'letter-spacing': 2, text: 'CHAMBER 2 (1/3)' }, p3);

    // Clean Layer Callout Pills
    K.pill(p3, 560, 210, '1. Scum', { fill: '#C2410C', t: tThree - 0.1, out: tFinal - 0.35, anchor: [0, 165] });
    K.pill(p3, 1345, 620, '2. Clear Effluent', { fill: '#0891B2', t: tThree + 0.25, out: tFinal - 0.35, anchor: [0, -90] });
    K.pill(p3, 660, 860, '3. Heavy Sludge', { fill: '#78350F', t: tThree + 0.50, out: tFinal - 0.35, anchor: [0, -135] });

    // PHASE 0 SCALE HONESTY: 400x Magnified Microscope Callout Bubble for Bacteria!
    buildMicroscopeBubble(p3, 1020, 485, 112, 825, 535, tBact - 0.30, tFinal - 0.30);

    // LAYER 4: Strictly Geological Subterranean Bedrock Boulders in corners
    buildRock(p4, 105, 140, 82, 22, 41);
    buildRock(p4, 1815, 150, 76, -30, 42);
    buildRock(p4, 125, 910, 90, -18, 43);
    buildRock(p4, 1805, 905, 86, 26, 44);

    X.every((t) => {
      scumG.setAttribute('transform', `translate(0,${(Math.sin(t * 2.2) * 4.5).toFixed(1)})`);
      ch2Wave.setAttribute('transform', `translate(0,${(Math.cos(t * 2.4) * 3).toFixed(1)})`);
      inFlow.setAttribute('stroke-dashoffset', (-t * 110).toFixed(1));
      outFlow.setAttribute('stroke-dashoffset', (-t * 110).toFixed(1));
      flowLine.setAttribute('stroke-dashoffset', (-t * 65).toFixed(1));
      for (const b of bubbles) {
        const u = (t * 0.48 + b.off) % 1;
        b.el.setAttribute('cx', (b.bx + Math.sin(t * 4 + b.off * 8) * 9).toFixed(1));
        b.el.setAttribute('cy', (650 - u * 215).toFixed(1));
        b.el.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.72).toFixed(2));
      }
    });
    X.sfx(tBact - 0.15, 'sparkle', { gain: 0.34 });
  }, stage);

  // ============================================================================
  // BEAT 3: GRAVEL DRAINFIELD + EXACT-CONTACT AQUIFER + STRICTLY GEOLOGICAL p4!
  // ============================================================================
  X.scene('ortho_drainfield', tFinal - 0.25, END + 0.1, (g) => {
    const fg = S('g', {}, g);
    K.fade(fg, tFinal - 0.25, 0.30, 0, 1);

    const rig = K.rig(fg, [
      { t: tFinal - 0.25, x: 960, y: 540, z: 1.36 },
      { t: tFinal + 0.60, x: 960, y: 540, z: 1.0, ease: 'expo.out' },
      { t: END, x: 960, y: 528, z: 0.94, ease: 'sine.inOut' },
    ]);

    const p0 = rig.plane(0.10);
    const p1 = rig.plane(0.30);
    const p2 = rig.plane(0.62);
    const p3 = rig.plane(1.00);
    const p4 = rig.plane(1.44);

    // LAYER 0: Midnight Slate Sky (top) + Deep Aquifer Backdrop (bottom) + Blueprint Grid
    S('rect', { x: -400, y: -300, width: 2720, height: 660, fill: X.radial('sk3', [[0, '#132A4E'], [0.55, '#0B1630'], [1, '#050914']], 0.5, 0.25, 0.85) }, p0);
    K.stars(p0, { n: 65, seed: 55, x: -150, y: -80, w: 2220, h: 400, sparkles: 12 });
    S('rect', { x: -400, y: 340, width: 2720, height: 960, fill: X.linear('aqB', [[0, '#162033'], [0.48, '#0F253D'], [1, '#082F49']], 0, 0, 0, 1) }, p0);
    drawBlueprintGrid(p0, -300, 340, 2520, 740, 64, 0.05);

    // LAYER 1: Gravel Filtration Trench (34 individual faceted basalt/granite stones)
    S('rect', { x: 260, y: 390, width: 1400, height: 220, rx: 14, fill: '#111827', opacity: 0.92 }, p1);
    const gRnd = X.rand(606);
    for (let i = 0; i < 34; i++) {
      const gx = 310 + (i % 17) * 80 + (gRnd() - 0.5) * 24;
      const gy = 485 + Math.floor(i / 17) * 65 + (gRnd() - 0.5) * 20;
      buildRock(p1, gx, gy, 17 + gRnd() * 14, gRnd() * 360, 400 + i);
    }

    // LAYER 2: Flat Orthographic Grass Surface + Perforated Distribution Pipe
    S('rect', { x: -300, y: 340, width: 2520, height: 34, fill: '#065F46' }, p2);
    S('line', { x1: -300, y1: 340, x2: 2220, y2: 340, stroke: '#34D399', 'stroke-width': 5, opacity: 0.9 }, p2);
    S('rect', { x: 220, y: 405, width: 1480, height: 48, rx: 24, fill: '#334155' }, p2);
    S('rect', { x: 226, y: 411, width: 1468, height: 14, rx: 7, fill: '#94A3B8', opacity: 0.78 }, p2);
    const pipeFlow3 = S('line', { x1: 240, y1: 429, x2: 1680, y2: 429, stroke: '#22D3EE', 'stroke-width': 10, 'stroke-dasharray': '28 20', 'stroke-linecap': 'round', opacity: 0.9 }, p2);
    const holes = [440, 620, 800, 980, 1160, 1340, 1520];
    for (const hx of holes) S('ellipse', { cx: hx, cy: 448, rx: 10, ry: 5, fill: '#0F172A' }, p2);

    // LAYER 3: Luminous Clean Aquifer + Physics-Synced Falling Droplets + Exact-Contact Ripples + Surface Tree + Scanner Drone!
    S('path', { d: 'M -300,675 Q 480,658 960,675 T 2220,675 L 2220,1140 L -300,1140 Z', fill: X.linear('aqS', [[0, '#06B6D4', 0.88], [0.45, '#0284C7', 0.92], [1, '#0C4A6E', 0.98]], 0, 0, 0, 1) }, p3);
    const aqSurface = S('path', { d: 'M -300,675 Q 480,658 960,675 T 2220,675', fill: 'none', stroke: '#A5F3FC', 'stroke-width': 5, opacity: 0.92 }, p3);
    K.glow(p3, 960, 740, 560, '#22D3EE', 0.30);

    const droplets = holes.map((hx, idx) => {
      const dg = S('g', { opacity: 0 }, p3);
      K.glow(dg, 0, 0, 24, '#22D3EE', 0.72);
      S('path', { d: 'M 0,-12 C 8,-2 10,4 10,9 A 10,10 0 1 1 -10,9 C -10,4 -8,-2 0,-12 Z', fill: '#67E8F9', stroke: '#FFFFFF', 'stroke-width': 2 }, dg);
      return { el: dg, hx, delay: (idx % 3) * 0.08 };
    });

    const ripples = holes.map((hx, idx) => ({
      el: S('ellipse', { cx: hx, cy: 675, rx: 10, ry: 4, fill: 'none', stroke: '#E0FCFF', 'stroke-width': 4, opacity: 0 }, p3),
      hx, delay: (idx % 3) * 0.08
    }));
    const splashes = holes.flatMap((hx, idx) => [-1, 1].map((dir) => ({
      el: S('circle', { cx: hx, cy: 675, r: 4, fill: '#FFFFFF', opacity: 0 }, p3),
      hx, dir, delay: (idx % 3) * 0.08
    })));
    X.sfx(tHit, 'sparkle', { gain: 0.36 });

    // Glowing Tree Roots drawing clean water up to the surface tree!
    const rootsG = S('g', { opacity: 0.35 }, p3);
    for (const d of ['M 1520,340 C 1510,450 1440,560 1370,685', 'M 1520,340 C 1530,460 1560,570 1545,695', 'M 1520,340 C 1560,440 1630,550 1675,685']) {
      S('path', { d, fill: 'none', stroke: '#34D399', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.85 }, rootsG);
    }
    buildLivingTree(p3, 1520, 342, 0.88);

    // Scanner Drone hovering cleanly above the grass surface (well below 60px top bar!)
    buildScannerDrone(p3, 440, 215, 0.90, [140, 445]);

    K.pill(p3, 960, 825, 'Clean Water Returned', { fill: '#059669', t: tHit + 0.15, out: END - 0.2, anchor: [0, -135] });

    // LAYER 4: PHASE 0 HABITAT LOGIC — Strictly Geological Subterranean Bedrock (ZERO submerged surface ferns!)
    buildRock(p4, 95, 920, 92, 16, 91, ['#1E293B', '#334155', '#64748B', '#0F172A', '#38BDF8']);
    buildRock(p4, 1830, 920, 96, -24, 92, ['#1E293B', '#334155', '#64748B', '#0F172A', '#38BDF8']);

    X.every((t) => {
      pipeFlow3.setAttribute('stroke-dashoffset', (-t * 125).toFixed(1));
      aqSurface.setAttribute('transform', `translate(${(Math.sin(t * 2.2) * 14).toFixed(1)},0)`);
      for (const dr of droplets) {
        const dt = t - (tDropStart + dr.delay);
        if (dt > 0 && dt < 1.15) {
          const u = dt / 1.15;
          dr.el.setAttribute('transform', `translate(${dr.hx},${(455 + (u * u) * 220).toFixed(1)})`);
          dr.el.setAttribute('opacity', '1');
        } else dr.el.setAttribute('opacity', '0');
      }
      for (const rp of ripples) {
        const ru = (t - (tHit + rp.delay)) / 0.85;
        if (ru > 0 && ru < 1) {
          rp.el.setAttribute('rx', (12 + ru * 76).toFixed(1));
          rp.el.setAttribute('ry', (5 + ru * 20).toFixed(1));
          rp.el.setAttribute('opacity', ((1 - ru) * 0.92).toFixed(2));
        } else rp.el.setAttribute('opacity', '0');
      }
      for (const sp of splashes) {
        const su = (t - (tHit + sp.delay)) / 0.65;
        if (su > 0 && su < 1) {
          sp.el.setAttribute('cx', (sp.hx + sp.dir * su * 36).toFixed(1));
          sp.el.setAttribute('cy', (675 - Math.sin(su * Math.PI) * 36).toFixed(1));
          sp.el.setAttribute('opacity', ((1 - su) * 0.95).toFixed(2));
        } else sp.el.setAttribute('opacity', '0');
      }
      rootsG.setAttribute('opacity', (0.35 + 0.65 * K.prog(t, tHit, tHit + 0.7, 'power2.out')).toFixed(2));
    });
  }, stage);

  // ============================================================================
  // SCENE-AWARE MOVIE OVERLAYS (fxLayer ABOVE stage, BELOW subtitles)
  // ============================================================================
  const fxLayer = S('g', { 'pointer-events': 'none' });

  const vigGrad = S('radialGradient', { id: 'dynVig', cx: '50%', cy: '50%', r: '68%' }, X.defs);
  S('stop', { offset: '0%', 'stop-color': '#020617', 'stop-opacity': '0' }, vigGrad);
  S('stop', { offset: '52%', 'stop-color': '#020617', 'stop-opacity': '0.02' }, vigGrad);
  S('stop', { offset: '78%', 'stop-color': '#020617', 'stop-opacity': '0.46' }, vigGrad);
  S('stop', { offset: '100%', 'stop-color': '#02040D', 'stop-opacity': '0.86' }, vigGrad);
  S('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#dynVig)' }, fxLayer);

  const vintageBurnL = S('rect', { x: 0, y: 0, width: 420, height: 1080, fill: X.linear('vBL', [[0, '#EA580C', 0.22], [0.42, '#0EA5E9', 0.08], [1, '#0EA5E9', 0]], 0, 0, 1, 0), opacity: 0.7 }, fxLayer);
  const natureGlow = S('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: X.radial('nGl', [[0, '#10B981', 0], [0.66, '#10B981', 0], [1, '#10B981', 0.32]], 0.5, 0.5, 0.78), opacity: 0 }, fxLayer);

  const flareG = S('g', { opacity: 0.62 }, fxLayer);
  S('ellipse', { cx: 0, cy: 0, rx: 580, ry: 6, fill: X.radial('flC', [[0, '#FFFFFF', 0.88], [0.24, '#22D3EE', 0.6], [1, '#22D3EE', 0]]) }, flareG);

  const mRnd = X.rand(909);
  const motes = [];
  for (let i = 0; i < 20; i++) {
    const bx = mRnd() * 1920, by = mRnd() * 1080, mr = 2.2 + mRnd() * 5.2;
    motes.push({ el: S('circle', { cx: bx, cy: by, r: mr, fill: i % 2 ? '#BAE6FD' : '#FEF3C7', opacity: 0.14 }, fxLayer), bx, by, vx: (mRnd() - 0.3) * 14, vy: -8 - mRnd() * 11, ph: mRnd() * 6.28, baseOp: 0.09 + mRnd() * 0.14 });
  }

  const glitchG = S('g', { opacity: 0 }, fxLayer);
  const glitchSlices = [
    S('rect', { x: 0, y: 210, width: 1920, height: 16, fill: '#22D3EE', opacity: 0.38 }, glitchG),
    S('rect', { x: 0, y: 380, width: 1920, height: 10, fill: '#EA580C', opacity: 0.42 }, glitchG),
    S('rect', { x: 0, y: 520, width: 1920, height: 24, fill: '#FFFFFF', opacity: 0.20 }, glitchG),
    S('rect', { x: 0, y: 690, width: 1920, height: 12, fill: '#22D3EE', opacity: 0.42 }, glitchG),
  ];
  S('rect', { x: 0, y: 0, width: 22, height: 1080, fill: '#22D3EE', opacity: 0.48 }, glitchG);
  S('rect', { x: 1898, y: 0, width: 22, height: 1080, fill: '#EA580C', opacity: 0.48 }, glitchG);
  for (let sy = 80; sy < 970; sy += 20) S('line', { x1: 0, y1: sy, x2: 1920, y2: sy, stroke: '#FFFFFF', 'stroke-width': 1.2, opacity: 0.12 }, glitchG);

  const cutFlash = S('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: X.radial('cF3', [[0, '#FFFFFF', 1], [0.5, '#BAE6FD', 0.8], [1, '#06B6D4', 0.4]]), opacity: 0 }, fxLayer);

  // 2.35:1 Cinema Letterbox Bars
  S('rect', { x: 0, y: 0, width: 1920, height: 60, fill: '#02040A' }, fxLayer);
  S('rect', { x: 0, y: 970, width: 1920, height: 110, fill: '#02040A' }, fxLayer);
  S('line', { x1: 0, y1: 60, x2: 1920, y2: 60, stroke: '#38BDF8', 'stroke-width': 1, opacity: 0.18 }, fxLayer);
  S('line', { x1: 0, y1: 970, x2: 1920, y2: 970, stroke: '#38BDF8', 'stroke-width': 1, opacity: 0.18 }, fxLayer);

  X.every((t) => {
    for (const m of motes) {
      m.el.setAttribute('cx', (((m.bx + t * m.vx) % 1980 + 1980) % 1980 - 30).toFixed(1));
      m.el.setAttribute('cy', (((m.by + t * m.vy) % 1140 + 1140) % 1140 - 30).toFixed(1));
      m.el.setAttribute('opacity', (m.baseOp * (0.65 + 0.35 * Math.sin(t * 2.6 + m.ph))).toFixed(2));
    }

    let shakeX = 0, shakeY = 0, glitchAmp = 0;

    if (t < tUnder) {
      const fp = K.prog(t, tWaste - 0.2, tWaste + 1.0, 'sine.inOut');
      vigGrad.setAttribute('cx', `${K.lerp(38, 60, fp).toFixed(1)}%`);
      vigGrad.setAttribute('cy', `${K.lerp(52, 70, fp).toFixed(1)}%`);
      vigGrad.setAttribute('r', `${K.lerp(72, 62, fp).toFixed(1)}%`);
      vintageBurnL.setAttribute('opacity', (0.65 + 0.22 * Math.sin(t * 1.4)).toFixed(2));
      natureGlow.setAttribute('opacity', '0');
      flareG.setAttribute('transform', `translate(${PIPE_PORTAL.x},${PIPE_PORTAL.y}) scale(0.85,0.85)`);
      flareG.setAttribute('opacity', (0.42 + 0.24 * Math.sin(t * 4.0)).toFixed(2));
      const diveU = K.prog(t, tUnder - 0.28, tUnder, 'power2.in');
      if (diveU > 0) glitchAmp = Math.max(glitchAmp, diveU * 0.68);
    } else if (t < tFinal) {
      const p = K.prog(t, tThree - 0.2, tBact + 0.4, 'sine.inOut');
      vigGrad.setAttribute('cx', '50%');
      vigGrad.setAttribute('cy', '50%');
      vigGrad.setAttribute('r', `${K.lerp(74, 54, p).toFixed(1)}%`);
      vintageBurnL.setAttribute('opacity', '0.14');
      natureGlow.setAttribute('opacity', '0');
      flareG.setAttribute('transform', `translate(1020,485) scale(${(0.70 + 0.25 * p).toFixed(2)},0.85)`);
      flareG.setAttribute('opacity', (0.30 + 0.25 * Math.sin(t * 4.2)).toFixed(2));
      const gdt = t - (tBact - 0.12);
      if (gdt > 0 && gdt < 0.32) {
        const env = Math.sin((gdt / 0.32) * Math.PI);
        glitchAmp = Math.max(glitchAmp, env * 0.72);
        shakeX = Math.sin(t * 85) * 6 * env;
        shakeY = Math.cos(t * 98) * 5 * env;
      }
    } else {
      vigGrad.setAttribute('cx', '50%');
      vigGrad.setAttribute('cy', '52%');
      vigGrad.setAttribute('r', '66%');
      vintageBurnL.setAttribute('opacity', '0.20');
      flareG.setAttribute('transform', 'translate(960,675) scale(0.95,0.85)');
      flareG.setAttribute('opacity', (0.38 + 0.32 * K.prog(t, tHit, tHit + 0.5)).toFixed(2));
      const idt = t - tHit;
      if (idt > 0 && idt < 0.50) {
        const decay = Math.exp(-idt * 5.8);
        shakeX = Math.sin(t * 72) * 6 * decay;
        shakeY = Math.cos(t * 86) * 5 * decay;
        natureGlow.setAttribute('opacity', (0.32 + 0.52 * decay).toFixed(2));
        if (idt < 0.12) glitchAmp = Math.max(glitchAmp, (1 - idt / 0.12) * 0.50);
      } else {
        natureGlow.setAttribute('opacity', (0.36 * K.prog(t, tHit, tHit + 0.6)).toFixed(2));
      }
    }

    const fdt = Math.abs(t - tUnder);
    cutFlash.setAttribute('opacity', fdt < 0.22 ? ((1 - fdt / 0.22) * 0.70).toFixed(2) : '0');
    stage.setAttribute('transform', (shakeX || shakeY) ? `translate(${shakeX.toFixed(1)},${shakeY.toFixed(1)})` : '');

    if (glitchAmp > 0.02) {
      glitchG.setAttribute('opacity', glitchAmp.toFixed(2));
      glitchSlices.forEach((sl, idx) => sl.setAttribute('transform', `translate(${(Math.sin(t * 130 + idx * 17) * 40 * glitchAmp).toFixed(1)},${(Math.cos(t * 85 + idx * 21) * 14 * glitchAmp).toFixed(1)})`));
    } else {
      glitchG.setAttribute('opacity', '0');
    }
  });

  // Subtitles centered cleanly inside bottom cinema letterbox bar
  const sub = X.html('div', {
    style: {
      position: 'absolute', left: '140px', width: '1640px', top: '1002px', textAlign: 'center',
      font: "600 35px 'DM Sans', 'DejaVu Sans', sans-serif", color: '#ffffff',
      textShadow: '0 2px 10px rgba(0,0,0,0.9)', pointerEvents: 'none'
    }
  });
  const chunks = [];
  let cur = [];
  const push = () => { if (cur.length) chunks.push({ text: cur.map((w) => w.w).join(' '), start: cur[0].start - 0.06, end: cur[cur.length - 1].end + 0.3 }); cur = []; };
  L.words.forEach((w, i) => {
    cur.push(w);
    const ln = cur.map((x) => x.w).join(' ').length, nx = L.words[i + 1];
    if (nx && (ln + nx.w.length + 1 > 54 || (/[.?!,—]$/.test(w.w) && ln > 24))) push();
  });
  push();
  chunks.forEach((c, i) => { if (chunks[i + 1]) c.end = Math.min(c.end, chunks[i + 1].start); });
  X.every((t) => {
    let txt = '';
    for (const c of chunks) if (t >= c.start && t < c.end) { txt = c.text; break; }
    if (sub.textContent !== txt) sub.textContent = txt;
  });

  X.end(END);
});
