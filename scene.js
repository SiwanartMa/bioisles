// Orthographic island dioramas. All dimensions are in local scene units.
(() => {
  const T = window.THREE;
  if (!T) return;
  const canvas = $("world");
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {
    return;
  } // The HTML links work even when WebGL is unavailable.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-15, 15, 9, -9, 0.1, 160);
  const pitch = 0.625,
    sin = Math.sin(pitch),
    cos = Math.cos(pitch);
  camera.position.set(0, 60 * sin, 60 * cos);
  camera.lookAt(0, 0, 0);
  const sun = new T.DirectionalLight(0xffefcd, 2.43);
  sun.position.set(-21, 31, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 0.1, far: 80 });
  sun.shadow.normalBias = 0.024;
  sun.shadow.bias = -0.00018;
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xabcfff, 1.57));
  let seed = 43;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (items) => items[Math.floor(random() * items.length)];
  const tau = Math.PI * 2;
  const vec = (x, y, z) => new T.Vector3(x, y, z);
  const animations = [];
  const materials = new Map();
  function group(parent, x = 0, y = 0, z = 0) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function moving(parent, x, y, z, update) {
    const obj = group(parent, x, y, z);
    obj.userData.moves = true;
    animations.push((t) => update(obj, t));
    return obj;
  }
  function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
    if (!materials.has(color))
      materials.set(color, new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.89 }));
    const obj = new T.Mesh(geometry, materials.get(color));
    obj.position.set(x, y, z);
    obj.castShadow = obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  }
  const cube = new T.BoxGeometry(),
    pebble = new T.IcosahedronGeometry(1, 0);
  const round = new T.IcosahedronGeometry(1, 1);
  function box(p, c, x, y, z, w, h, d) {
    const obj = mesh(p, cube, c, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function blob(p, c, x, y, z, w, h = w, d = w, smooth = false) {
    const obj = mesh(p, smooth ? round : pebble, c, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function cylinder(p, c, x, y, z, r, h, rt = r, n = 16) {
    return mesh(p, new T.CylinderGeometry(rt, r, h, n), c, x, y, z);
  }
  function line(p, c, a, b, r, n = 10) {
    const dir = vec(...b).sub(vec(...a));
    const middle = vec(...a).addScaledVector(dir, 0.5);
    const tube = cylinder(p, c, ...middle.toArray(), r, dir.length(), r, n);
    tube.quaternion.setFromUnitVectors(vec(0, 1, 0), dir.normalize());
    return tube;
  }
  function ring(p, c, x, y, z, r, width) {
    return mesh(p, new T.TorusGeometry(r, width, 6, 28), c, x, y, z);
  }
  const navy = 0x21445a,
    white = 0xfcffff,
    wood = 0x915034,
    red = 0xf05434;
  const yellow = 0xffb717,
    slate = 0x506780,
    mint = 0x38c9ba,
    blue = 0x2389dc;
  const forest = [0x088267, 0x139362, 0x37a458, 0x6ebd41, 0x0c8053];
  const paint = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88 });
  const ground = 0.64;
  const islands = skills.map((skill, i) => {
    const obj = group(scene);
    obj.userData.index = i;
    return obj;
  });
  // Bevelled rings share the same jagged outline from reef to meadow.
  function terrain(root, index) {
    const n = 32;
    const angles = Array.from({ length: n }, (_, i) => {
      const a = (i * tau) / n;
      const radius =
        0.94 + 0.09 * random() + 0.055 * Math.cos(3 * a + index) + 0.05 * Math.sin(5 * a - index);
      return [3.45 * radius * Math.cos(a), 2.94 * radius * Math.sin(a)];
    });
    const landColors = [0x94d34e, 0x83d265, 0x78d160, 0x98d157, 0x8bd75f, 0x9bda5f];
    function band(bottom, top, y1, y2, color, cap = false) {
      const positions = [];
      for (let i = 0; i < n; i++) {
        const [x, z] = angles[i],
          [u, v] = angles[(i + 1) % n];
        const a = [x * bottom, y1, z * bottom],
          b = [u * bottom, y1, v * bottom];
        const c = [x * top, y2, z * top],
          d = [u * top, y2, v * top];
        positions.push(...a, ...c, ...b, ...b, ...c, ...d);
        if (cap) positions.push(...c, 0, y2, 0, ...d);
      }
      const geom = new T.BufferGeometry();
      geom.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      geom.computeVertexNormals();
      const obj = mesh(root, geom, color);
      obj.castShadow = y2 > 0.1;
    }
    band(1.1, 1.03, 0.016, 0.026, 0x74e4d6);
    band(1.03, 1, 0.026, 0.038, 0xd8fff3);
    band(1, 0.935, 0.038, 0.135, 0xffe1a1);
    band(0.935, 0.89, 0.135, 0.19, 0xffd68a);
    band(0.89, 0.84, 0.19, 0.46, 0xbe8253);
    band(0.84, 0.842, 0.46, 0.52, 0x6ca749);
    band(0.842, 0.79, 0.52, ground, landColors[index], true);
    for (let j = 0; j < 28; j++) {
      const a = random() * tau,
        radius = 0.86 + random() * 0.18;
      const size = 0.09 + 0.26 * random();
      const x = Math.cos(a) * radius * 3.2,
        z = Math.sin(a) * radius * 2.84;
      if (z > 1.4 && Math.abs(x) < 1.4) continue;
      const stone = blob(
        root,
        pick([0x7d8c8c, 0x929897, 0xb1a899, 0x717e83]),
        x,
        0.16,
        z,
        size * 1.28,
        size * 1.2,
        size,
      );
      stone.rotation.y = random() * 3;
    }
    const deck = group(root, index % 2 === 0 ? -0.5 : 0.65, 0, 2.4);
    deck.rotation.y = index % 2 === 0 ? -0.35 : 0.32;
    for (let j = 0; j < 4; j++) {
      const path = blob(deck, 0xf7d792, 0, 0.216, -0.59 - j * 0.235, 0.34, 0.035, 0.14);
      path.rotation.y = 0.18 * Math.sin(j * 3);
    }
    for (let j = 0; j < 7; j++)
      box(deck, j % 2 ? 0xcc8544 : 0xe5a058, 0, 0.43, j * 0.19 - 0.54, 0.84, 0.1, 0.17);
    for (const x of [-0.37, 0.37])
      for (const z of [-0.5, 0.47]) cylinder(deck, wood, x, 0.29, z, 0.064, 0.64);
    for (let k = 0; k < 72; k++) {
      const theta = random() * tau,
        r = 1.85 + random() * 0.63;
      const x = r * Math.cos(theta),
        z = 0.84 * r * Math.sin(theta);
      if (Math.abs(x) < 1.42) {
        if (Math.abs(x) < 0.89 || z < 1.65 || index === 2) continue;
        blob(root, 0x74bb43, x, ground + 0.014, z, 0.16, 0.032, 0.14);
        for (let b = -1; b <= 1; b++) {
          cylinder(root, 0x429337, x + b * 0.047, ground + 0.061, z, 0.026, 0.14, 0, 4).rotation.z =
            -b * 0.49;
        }
        continue;
      }
      const s = 0.08 + random() * 0.14;
      blob(root, pick([0x42b04c, 0x63bc38, 0x269a5a, 0xc1dc40]), x, ground + 0.04, z, s, s * 0.88, s);
      if (k % 3 === 0) blob(root, pick([white, yellow, red]), x, ground + s * 0.92, z, 0.06);
    }
  }
  function tree(p, x, z, s, kind = 0, y = ground) {
    const base = group(p, x, y, z);
    base.scale.setScalar(s);
    cylinder(base, wood, 0, 0.37, 0, 0.103, 0.76, 0.078, 7);
    const c = pick(forest);
    if (kind === 0) {
      cylinder(base, c, 0, 0.81, 0, 0.49, 0.99, 0.045, 8);
      cylinder(base, c, 0, 1.24, 0, 0.374, 0.93, 0.006, 8);
    } else if (kind === 1) {
      blob(base, c, 0, 0.96, 0, 0.57, 0.67, 0.56, true);
      blob(base, 0x65bc43, -0.21, 1.21, 0.08, 0.36);
    } else {
      for (let j = 0; j < 7; j++) {
        const leaf = group(base, 0, 0.76, 0);
        leaf.rotation.y = (j * tau) / 7;
        blob(leaf, j % 2 ? 0x38ac4c : 0x078f58, 0.36, 0.05, 0, 0.5, 0.1, 0.16).rotation.z = 0.22;
        blob(leaf, j % 2 ? 0x2f9d57 : 0x13974b, 0.79, -0.08, 0, 0.27, 0.074, 0.115).rotation.z = -0.72;
      }
    }
  }
  // The same miniature spreadsheet is used on the conveyor and the alignment stage.
  const coral = 0xf65c35,
    jade = 0x068878,
    violet = 0x844ac3;
  const ease = (value, start, end) => T.MathUtils.smoothstep(value, start, end);
  function sheet(parent, accent, kind) {
    const card = group(parent);
    card.rotation.x = -0.41;
    box(card, navy, 0, 0, -0.06, 1.36, 1.63, 0.16);
    box(card, white, 0, 0, 0.04, 1.3, 1.56, 0.08);
    box(card, accent, 0, 0.596, 0.105, 1.3, 0.36, 0.06);
    for (let j = 0; j < 3; j++) blob(card, white, -0.47 + 0.145 * j, 0.59, 0.16, 0.047);
    if (kind === "chart") {
      for (const [j, height] of [0.42, 0.72, 1.02].entries())
        box(
          card,
          [blue, jade, coral][j],
          -0.38 + j * 0.38,
          -0.63 + height / 2,
          0.145,
          0.26,
          height,
          0.11,
        );
    } else {
      const columns = kind === "tidy" ? 2 : 3;
      const shades = [0x62c4ef, 0x4fd4b4, 0xffbd42];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < columns; col++) {
          const index = row * columns + col;
          const width = 1.17 / columns;
          const color = kind === "tidy" ? (col ? 0xb3e9df : jade) : shades[(col + row) % 3];
          const cell = box(
            card,
            color,
            (col - (columns - 1) / 2) * width,
            0.252 - 0.255 * row,
            0.114,
            width - 0.042,
            0.205,
            0.046,
          );
          if (kind === "source" && [2, 4, 9].includes(index)) cell.material = materials.get(coral);
        }
      }
    }
    combine(card);
    return card;
  }

  function pipeline(p) {
    const belt = group(p, 0, ground, 0.24);
    belt.rotation.y = -0.15;
    for (const x of [-1.86, 1.86]) box(belt, navy, x, 0.3, 0, 0.31, 0.62, 1.04);
    box(belt, navy, 0, 0.68, 0, 4.95, 0.47, 1.13);
    box(belt, coral, 0, 0.58, 0.59, 4.95, 0.27, 0.1);
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.384;
      line(belt, slate, [x, 0.913, -0.52], [x, 0.913, 0.59], 0.17);
      line(belt, white, [x, 0.913, 0.591], [x, 0.913, 0.65], 0.09);
    }
    // Three consecutive states travel with the belt. Each card changes at the amber gates.
    for (const x of [-0.83, 0.83]) {
      box(belt, 0xff8a14, x, 1.89, -0.54, 0.21, 2.14, 0.22);
      box(belt, yellow, x, 2.99, -0.14, 0.24, 0.17, 1.01);
      box(belt, mint, x, 2.87, -0.14, 0.15, 0.085, 0.91);
      box(belt, yellow, x, 0.99, 0.68, 0.16, 0.36, 0.13);
    }
    for (let j = 0; j < 3; j++) {
      const frame = group(belt);
      frame.userData.moves = true;
      const states = [
        sheet(frame, coral, "source"),
        sheet(frame, jade, "tidy"),
        sheet(frame, blue, "chart"),
      ];
      animations.push((t) => {
        const x = ((t * 0.61 + j * 1.66 + 0.83) % 4.98) - 2.49;
        const stage = x < -0.83 ? 0 : x < 0.83 ? 1 : 2;
        frame.position.set(x, 1.96, 0);
        states.forEach((obj, i) => (obj.visible = stage === i));
        const transition = Math.abs(Math.abs(x) - 0.83);
        frame.scale.set(1, 0.84 + 0.16 * ease(transition, 0, 0.24), 1);
        frame.scale.multiplyScalar(1 - ease(Math.abs(x), 1.85, 2.49));
        frame.rotation.y = 0.42 * (1 - ease(transition, 0, 0.29));
      });
    }
    for (let i = 0; i < 6; i++) {
      const chevron = moving(
        belt,
        0,
        0.58,
        0.68,
        (o, t) => (o.position.x = ((i * 0.79 + t * 0.61) % 4.74) - 2.37),
      );
      for (const side of [-1, 1])
        box(chevron, white, 0, side * 0.046, 0, 0.16, 0.045, 0.03).rotation.z = -side * 0.58;
    }
  }
  function databases(p) {
    for (const [x, z, r, count] of [
      [-1.43, -0.62, 0.61, 3],
      [1.49, -0.45, 0.59, 3],
      [0, 0.05, 1.05, 4],
    ]) {
      const drum = group(p, x, ground, z);
      cylinder(drum, navy, 0, 0.09, 0, r + 0.09, 0.18, r + 0.09, 32);
      for (let j = 0; j < count; j++) {
        const y = 0.2 + j * 0.61;
        cylinder(drum, navy, 0, y, 0, r * 0.85, 0.21, r * 0.85, 32);
        cylinder(drum, 0x2464b0, 0, y + 0.28, 0, r, 0.48, r, 32);
        cylinder(drum, 0x5cbdff, 0, y + 0.49, 0, r, 0.1, r * 0.96, 32);
        for (let k = 0; k < 3; k++) {
          const angle = 0.14 + k * 0.225;
          blob(
            drum,
            k === 0 ? yellow : 0x90ffeb,
            r * Math.sin(angle),
            y + 0.26,
            r * Math.cos(angle),
            0.054,
          );
        }
      }
      cylinder(drum, 0x86d7fe, 0, 0.13 + count * 0.61, 0, r * 0.92, 0.055, r * 0.92, 32);
      ring(drum, white, 0, 0.18 + count * 0.61, 0, r * 0.62, 0.038).rotation.x = Math.PI / 2;
    }
    for (const x of [-1.45, 1.45]) {
      box(p, white, x, 0.69, 0.9, 0.13, 0.06, 1.64);
      box(p, white, x * 0.7, 0.69, 1.68, 0.99, 0.06, 0.13);
      const light = moving(p, x, 0.8, 0, (o, t) => (o.position.z = (t % 2) * 0.78));
      blob(light, yellow, 0, 0, 0, 0.105);
    }
  }
  function cleaning(p) {
    const desk = group(p, 0, ground, 0);
    box(desk, navy, 0, 0.17, 0, 4.54, 0.35, 1.57);
    box(desk, jade, 0, 0.38, 0, 4.61, 0.14, 1.63);
    box(desk, white, 0, 0.49, 0, 4.55, 0.11, 1.55);
    const sourceColors = [blue, coral, violet];
    const panels = sourceColors.map((color, i) => {
      const stand = group(desk);
      stand.userData.moves = true;
      const messy = sheet(stand, color, "source");
      const aligned = sheet(stand, jade, "tidy");
      return { stand, messy, aligned };
    });
    const scanner = group(desk);
    scanner.userData.moves = true;
    box(scanner, 0x0adac1, 0, 1.74, 0.63, 0.063, 2.43, 0.055);
    for (const y of [0.59, 2.93]) blob(scanner, yellow, 0, y, 0.63, 0.116);
    const check = group(desk, 0, 0.96, 1.14);
    check.userData.moves = true;
    check.rotation.x = -0.42;
    line(check, jade, [0, 0, -0.17], [0, 0, 0], 0.462, 24);
    line(check, white, [-0.24, 0.01, 0.06], [-0.065, -0.16, 0.06], 0.062);
    line(check, white, [-0.065, -0.16, 0.06], [0.25, 0.19, 0.06], 0.062);
    animations.push((t) => {
      const phase = (t + 2.48) % 6.8;
      const leftToRight = ease(phase, 0.9, 4.45);
      scanner.position.x = -2.23 + 4.46 * leftToRight;
      scanner.visible = phase > 0.9 && phase < 4.45;
      const reset = ease(phase, 5.53, 6.72);
      panels.forEach(({ stand, messy, aligned }, i) => {
        const x = (i - 1) * 1.49;
        const clean = ease(scanner.position.x, x - 0.64, x + 0.44) * (1 - reset);
        stand.position.set(x, 1.65 + (1 - clean) * [0.26, 0.8, 0.08][i], -0.17);
        stand.rotation.z = (1 - clean) * [0.18, -0.14, -0.23][i];
        messy.visible = clean < 0.5;
        aligned.visible = !messy.visible;
      });
      check.scale.setScalar(0.001 + ease(phase, 4.31, 4.72) * (1 - reset));
    });
  }
  function cloud(p) {
    for (let i = -1; i <= 1; i++) {
      const x = i * 1.14;
      const block = group(p, x, ground, 0);
      block.rotation.y = -0.29;
      const h = i === 0 ? 1.55 : 1.06;
      box(block, navy, 0, h / 2, 0, 0.97, h, 0.94);
      for (let k = 0; k < 3; k++) {
        box(block, slate, 0, h - 0.22 - k * 0.295, 0.49, 0.91, 0.205, 0.064);
        box(block, yellow, -0.245, h - 0.22 - k * 0.295, 0.53, 0.264, 0.067, 0.04);
        blob(block, mint, 0.29, h - 0.22 - k * 0.295, 0.55, 0.052);
      }
      box(block, yellow, 0, h, 0, 1.03, 0.16, 1);
      box(block, yellow, 0, 0.065, 0, 1.04, 0.13, 1);
    }
    const c = moving(p, 0, 3, 0, (o, t) => (o.position.y = 3.48 + Math.sin(t * 1.36) * 0.13));
    for (const [x, y, r] of [
      [-1.12, -0.13, 0.64],
      [-0.37, 0.19, 0.85],
      [0.4, 0.07, 0.73],
      [1, -0.17, 0.58],
      [0, -0.24, 0.71],
    ])
      blob(c, white, x, y, 0, r, r * 0.9, r * 0.84, true);
    for (let j = 0; j < 3; j++) {
      const flit = moving(
        p,
        -1 + j,
        0,
        0,
        (o, t) => (o.position.y = 1.85 + ((t * 0.79 + 0.36 * j) % 1.04)),
      );
      box(flit, 0xffca16, 0, 0, 0, 0.07, 0.26, 0.07);
    }
    for (let k = 0; k < 3; k++) {
      const panel = group(p, -1.34 + k * 0.91, 0.95, 1.22);
      panel.rotation.x = 0.57;
      box(panel, white, 0, 0, 0, 0.83, 0.07, 0.79);
      for (let j = 0; j < 3; j++) box(panel, 0x376ba7, (j - 1) * 0.26, 0.05, 0, 0.231, 0.04, 0.72);
    }
  }
  function cells(p) {
    const colors = [0xfa7296, 0x9d65ed, 0x5edbeb, 0xffba25, 0xef609f, 0x9861d4];
    // A floating cluster around a cutaway cell, with an abstract RNA ribbon and readout.
    const positions = [
      [-1.76, 1.41, 0.51],
      [-1.3, 2.45, -0.72],
      [-0.42, 3.04, -0.98],
      [0.58, 3.43, -0.62],
      [1.64, 2.91, -0.74],
      [1.63, 1.1, 1.01],
    ];
    positions.forEach(([x, y, z], i) => {
      const cell = moving(p, x, y, z, (o, t) => (o.position.y = y + 0.16 * Math.sin(t * 1.51 + i)));
      const r = 0.27 + 0.08 * (i % 3);
      blob(cell, colors[i], 0, 0, 0, r, r, r, true);
      blob(cell, white, -r * 0.32, r * 0.55, r * 0.72, r * 0.21);
    });
    const core = group(p, -0.67, 1.82, 0.27);
    core.rotation.x = -0.36;
    core.rotation.z = -0.32;
    const opened = (t) => 0.5 + 0.5 * Math.cos(t * 1.16);
    for (const side of [-1, 1]) {
      const half = moving(core, 0, 0, 0, (o, t) => {
        o.position.y = side * (0.045 + 0.59 * opened(t));
        o.rotation.z = side * 0.36 * opened(t);
      });
      const shell = mesh(half, new T.SphereGeometry(0.86, 24, 10, 0, tau, 0, Math.PI / 2), 0xee548e);
      if (side < 0) shell.rotation.x = Math.PI;
      cylinder(half, 0xffbfcc, 0, 0, 0, 0.84, 0.05, 0.84, 32);
      ring(half, 0xff7d96, 0, 0, 0, 0.84, 0.038).rotation.x = Math.PI / 2;
      blob(half, white, -0.39, side * 0.48, 0.58, 0.114);
    }
    blob(core, violet, 0, 0, 0, 0.39, 0.315, 0.34, true);
    const reader = group(p, 1.38, ground, -0.21);
    reader.rotation.y = -0.24;
    box(reader, navy, 0, 0.13, 0, 1.52, 0.26, 1.3);
    box(reader, white, 0, 0.88, 0, 1.43, 1.39, 1.24);
    box(reader, violet, 0, 1.62, 0, 1.54, 0.23, 1.36);
    box(reader, navy, 0, 0.96, 0.634, 1.24, 0.89, 0.055);
    box(reader, slate, 0, 1.755, 0, 0.94, 0.063, 0.32);
    const bases = [mint, yellow, 0xed5a7f, 0x639bf8];
    for (let j = 0; j < 6; j++) {
      const bar = moving(reader, -0.47 + j * 0.186, 0.62, 0.677, (o, t) => {
        const h = 0.12 + 0.49 * (0.5 + 0.5 * Math.sin(j * 3.8 + t * 3.63));
        o.scale.y = h;
        o.position.y = 0.62 + h * 0.5;
      });
      box(bar, bases[j % 4], 0, 0, 0, 0.131, 1, 0.026);
    }
    const ribbon = new T.CatmullRomCurve3([
      vec(-0.66, 1.84, 0.51),
      vec(0.08, 2.1, 0.79),
      vec(0.59, 2.86, 0.33),
      vec(1.16, 3.05, -0.08),
      vec(1.38, 2.4, -0.2),
    ]);
    mesh(p, new T.TubeGeometry(ribbon, 32, 0.046, 8, false), 0x61399b);
    for (let k = 0; k < 12; k++) {
      const node = moving(p, 0, 0, 0, (o, t) => {
        const u = (k / 12 + t * 0.176) % 1;
        o.position.copy(ribbon.getPointAt(u));
        o.rotation.z = Math.sin(u * tau) * 1.15;
        o.scale.setScalar(0.04 + Math.sin(u * Math.PI) ** 0.36);
      });
      box(node, bases[k % 4], 0, 0.099, 0, 0.115, 0.33, 0.126);
    }
  }
  function spatial(p) {
    const plate = group(p, 0, ground, 0.3);
    plate.rotation.y = 0.24;
    box(plate, navy, 0, 0.105, 0, 3.35, 0.22, 2.61);
    box(plate, white, 0, 0.27, 0, 3.44, 0.19, 2.74);
    const palette = [0x17bcc9, 0x21c496, 0xfac334, 0xfc7446, 0xf14183, 0xb44bc1];
    for (let i = -3; i <= 3; i++)
      for (let j = -2; j <= 2; j++) {
        const x = i * 0.415 + (j % 2) * 0.205,
          z = j * 0.36;
        const level = Math.min(
          5,
          Math.floor(6 * Math.exp(-((x - 0.21) ** 2 + (z + 0.32) ** 2) * 0.92) + random() * 0.84),
        );
        const h = 0.17 + 0.25 * level;
        cylinder(plate, palette[level], x, 0.36 + h / 2, z, 0.226, h, 0.226, 6);
      }
    const scan = moving(plate, 0, 0, 0, (o, t) => (o.position.x = Math.sin(t * 0.81) * 1.5));
    for (const z of [-1.21, 1.21]) {
      cylinder(scan, 0x1777a0, 0, 1.29, z, 0.055, 1.95);
      box(scan, navy, 0, 2.28, z, 0.22, 0.24, 0.25);
    }
    box(scan, 0x19d9ff, 0, 2.28, 0, 0.095, 0.095, 2.4);
    const dish = group(p, -1.57, 0.63, -0.91);
    cylinder(dish, white, 0, 0.95, 0, 0.25, 1.9, 0.16);
    const head = moving(dish, 0, 1.92, 0, (o, t) => (o.rotation.y = 0.62 * Math.sin(t * 0.6)));
    const receiver = group(head);
    receiver.rotation.z = 0.94;
    cylinder(receiver, 0xc5ddf2, 0, 0.28, 0, 0.18, 0.47, 0.86, 20);
    cylinder(receiver, white, 0, 0.52, 0, 0.865, 0.073, 0.86, 20);
    cylinder(receiver, navy, 0, 0.77, 0, 0.036, 0.5);
    blob(receiver, red, 0, 1, 0, 0.11);
  }
  [pipeline, databases, cleaning, cloud, cells, spatial].forEach((build, i) => {
    const p = islands[i];
    terrain(p, i);
    const trees = [
      [-2.22, -0.63, 0.88],
      [-1.7, -1.35, 1.1],
      [1.84, -1.13, 0.95],
      [2.35, -0.37, 0.7],
      [2.12, 0.86, 0.68],
      [-2, 0.94, 0.64],
    ];
    trees.forEach(([x, z, s], j) => {
      if ([0, 2].includes(i) && j >= 3) return;
      if (i === 5 && j === 1) return;
      tree(p, x, z, s * (0.79 + random() * 0.42), i === 3 || i === 0 ? 2 : j % 3 === 0 ? 1 : 0);
    });
    build(p);
  });
  // Merge fixed parts into a vertex-coloured mesh per island. Keep movers independent.

  function combine(parent) {
    const points = [],
      colors = [];
    const v = new T.Vector3();
    function collect(obj, matrix) {
      obj.updateMatrix();
      const local = matrix.clone().multiply(obj.matrix);
      if (obj.isMesh) {
        const g = obj.geometry,
          pos = g.attributes.position;
        const col = obj.material.color;
        for (let i = 0; i < (g.index?.count || pos.count); i++) {
          v.fromBufferAttribute(pos, g.index ? g.index.getX(i) : i).applyMatrix4(local);
          points.push(v.x, v.y, v.z);
          colors.push(col.r, col.g, col.b);
        }
      }
      for (const child of obj.children) collect(child, local);
    }
    for (const child of [...parent.children]) {
      let animated = false;
      child.traverse((obj) => {
        if (obj.userData.moves) animated = true;
      });
      if (animated) continue;
      collect(child, new T.Matrix4());
      parent.remove(child);
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    const result = new T.Mesh(geom, paint);
    result.castShadow = result.receiveShadow = true;
    parent.add(result);
  }
  islands.forEach(combine);
  const tide = { value: 0 };
  const water = new T.ShaderMaterial({
    uniforms: { t: tide, centres: { value: islands.map(() => new T.Vector2()) } },
    vertexShader: `
      varying vec2 ocean;
      varying vec2 screen;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ocean=world.xz;
        gl_Position=projectionMatrix*viewMatrix*world;
        screen=gl_Position.xy;
      }`,
    fragmentShader: `
      uniform float t;
      uniform vec2 centres[6];
      varying vec2 ocean;
      varying vec2 screen;
      float hash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(128.4,311.7)))*4375.541);}
      float noise(vec2 uv){
        vec2 i=floor(uv),f=fract(uv);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=ocean;
        float w=noise(p*.23+t*.025)*.68+noise(p*.61)*.32;
        float d=100.;
        for(int i=0;i<6;i++)d=min(d,length((p-centres[i])*vec2(1.,1.16)));
        d+=w*.74+.09*noise(p*2.1+t*.23)-.42;
        vec3 col=mix(vec3(.185,.709,.89),vec3(.44,.872,.95),w*.81+.24*screen.y);
        col=mix(col,vec3(.235,.89,.858),.8*(1.-smoothstep(3.1,5.,d)));
        col=mix(col,vec3(.57,.97,.87),.65*(1.-smoothstep(3.3,3.77,d)));
        col+=vec3(.08,.05,.02)*(1.-smoothstep(3.75,3.82,d));
        float foam=1.-smoothstep(.024,.058,abs(d-3.73-.10*sin(t*1.4+w*45.)));
        col+=foam*.28*smoothstep(.44,.65,noise(p*2.+t*.25));
        vec2 uv=p*vec2(1.1,2.45);
        float rand=hash(floor(uv));
        vec2 q=fract(uv)-.5;
        q.y+=.13*sin(13.*rand+t*1.34);
        float spark=1.-smoothstep(.04,.11,abs(q.y)+abs(q.x)*.41);
        col+=spark*step(.76,rand)*(.19+.15*sin(t*1.52+rand*73.));
        vec2 v=p*vec2(1.85,6.);
        float shine=noise(v+vec2(.48*t,0.))*.5+noise(v*.71-vec2(t*.61,t*.31))*.5;
        col+=smoothstep(.73,.95,shine)*.15;
        col=mix(col,vec3(.83,.974,1.),.75*smoothstep(.38,1.13,screen.y));
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const sea = new T.Mesh(new T.PlaneGeometry(300, 300), water);
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  const routes = group(scene);
  function route(a, b, offset) {
    const from = islands[a].position.clone(),
      to = islands[b].position.clone();
    const mid = from.clone().lerp(to, 0.5);
    mid.z += offset;
    if (Math.abs(to.z - from.z) > 6) mid.x += offset;
    const path = new T.QuadraticBezierCurve3(from, mid, to);
    const geo = new T.BufferGeometry().setFromPoints(path.getPoints(90));
    const obj = new T.Line(
      geo,
      new T.LineDashedMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.91,
        dashSize: 0.2,
        gapSize: 0.13,
      }),
    );
    obj.computeLineDistances();
    obj.position.y = 0.011;
    routes.add(obj);
  }
  function boat(color) {
    const p = group(scene);
    const body = group(p);
    body.rotation.y = 0.55;
    cylinder(body, wood, 0, 0.14, 0, 0.38, 0.29, 0.62, 8).scale.z = 0.53;
    cylinder(body, white, 0, 0.29, 0, 0.62, 0.065, 0.61, 8).scale.z = 0.53;
    cylinder(body, navy, 0, 0.95, 0, 0.027, 1.34);
    for (const side of [-1, 1]) {
      const sail = group(body);
      const g = new T.BufferGeometry();
      g.setAttribute(
        "position",
        new T.Float32BufferAttribute(
          [0.04 * side, 0.44, 0, 0.56 * side, 0.44, 0, 0.04 * side, side > 0 ? 1.49 : 1.27, 0],
          3,
        ),
      );
      g.computeVertexNormals();
      const piece = mesh(sail, g, side > 0 ? white : color);
      piece.material.side = T.DoubleSide;
    }
    blob(body, white, 0, 1.65, 0, 0.08);
    for (const side of [-1, 1])
      box(body, white, 0.61, 0.043, side * 0.26, 0.92, 0.024, 0.048).rotation.y = -side * 0.37;
    body.scale.setScalar(0.73);
    animations.push((t) => {
      body.rotation.z = 0.085 * Math.sin(t * 1.9 + color);
      body.position.y = 0.037 * Math.sin(t * 1.7);
      body.position.x = Math.sin(t * 0.22 + color) * 0.53;
    });
    return p;
  }
  const fleet = [boat(red), boat(yellow), boat(0xe94e41)];
  const flock = group(scene);
  for (let j = 0; j < 5; j++) {
    const bird = group(
      flock,
      (j - 2) * 0.62,
      0.21 + random() * 0.34,
      Math.abs(j - 2) * 0.42 + random() * 0.32,
    );
    const size = 0.16 + random() * 0.11;
    for (const side of [-1, 1]) {
      const wing = moving(
        bird,
        0,
        0,
        0,
        (o, t) => (o.rotation.z = side * (0.34 + 0.33 * Math.sin(t * 3.1 + j * 2))),
      );
      blob(wing, white, side * size * 0.48, 0, 0, size * 0.76, 0.045, 0.085);
      blob(wing, navy, side * size * 1.13, -0.047, 0, 0.069, 0.028, 0.05);
    }
  }
  const ray = new T.Raycaster();
  let width,
    height,
    unit,
    mobile,
    zoom = 1,
    dx = 0,
    dy = 0;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let previous = 0,
    time = 0,
    hover = -1,
    drag = null;
  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    mobile = width / height < 1.03;
    const cols = mobile ? 2 : 3;
    const rows = 6 / cols;
    const header = width <= 650 || height <= 540 ? 58 : 83;
    const footer = width <= 650 || height <= 540 ? 50 : 72;
    const area = Math.max(180, height - header - footer);
    const columnWidth = width / (cols + 0.2);
    const rowHeight = area / rows;
    unit = Math.max(10, Math.min(columnWidth / (mobile ? 8.6 : 8.85), rowHeight / 7.35));
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(width, height, false);
    const coords = [];
    islands.forEach((p, i) => {
      const col = i % cols,
        row = Math.floor(i / cols);
      const x = (col - (cols - 1) / 2) * Math.min(columnWidth, unit * 11.5);
      const center = (header - footer) / 2 + unit * (mobile ? 0.78 : 0.53);
      const jitter = mobile ? (col === 0 ? -0.31 : 0.31) : col === 1 ? -0.53 : 0.29;
      const y = center + (row - (rows - 1) / 2) * Math.min(rowHeight, unit * 9.35) + unit * jitter;
      p.position.set(x / unit, 0, y / unit / sin);
      coords.push([p.position.x, p.position.z]);
      water.uniforms.centres.value[i].set(p.position.x, p.position.z);
    });
    for (const item of [...routes.children]) {
      routes.remove(item);
      item.geometry.dispose();
      item.material.dispose();
    }
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (c + 1 < cols) route(i, i + 1, i % 2 ? 2.6 : -2.5);
        if (r + 1 < rows) route(i, i + cols, c % 2 ? -3 : 3.6);
      }
    const [left, top] = coords[0],
      [right, bottom] = coords[5];
    if (mobile) {
      fleet[0].position.set(-0.7, 0, (top + coords[2][1]) * 0.5 + 0.15);
      fleet[1].position.set(right + 2.7, 0, top - 3.4);
      fleet[2].position.set(-0.32, 0, (bottom + coords[3][1]) * 0.5 - 0.12);
    } else {
      fleet[0].position.set(left * 0.6, 0, (top + bottom) * 0.5 - 0.95);
      fleet[1].position.set(right * 0.55, 0, top - 2.24);
      fleet[2].position.set(right * 0.51, 0, bottom + 2.21);
    }
    flock.position.set(
      mobile ? 0.18 : right * 0.62,
      1.3,
      mobile ? top - 3.45 : (top + bottom) * 0.5 + 0.65,
    );
    updateCamera();
  }
  function updateCamera() {
    const u = unit * zoom;
    dx = T.MathUtils.clamp(dx, (-width * (zoom - 1)) / 2, (width * (zoom - 1)) / 2);
    dy = T.MathUtils.clamp(dy, (-height * (zoom - 1)) / 2, (height * (zoom - 1)) / 2);
    camera.left = (-width / 2 - dx) / u;
    camera.right = (width / 2 - dx) / u;
    camera.top = (height / 2 + dy) / u;
    camera.bottom = (-height / 2 + dy) / u;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    islands.forEach((p, i) => {
      const x = p.position.x * u + width / 2 + dx;
      const y = (p.position.z * sin + 2.18) * u + height / 2 + dy;
      labels[i].style.left = x + "px";
      labels[i].style.top = y + "px";
      labels[i].style.visibility = x < 0 || x > width || y < 0 || y > height ? "hidden" : "";
    });
    $("in").disabled = zoom >= 2.4;
    $("out").disabled = zoom <= 1;
    $("reset").disabled = zoom <= 1;
    draw();
  }
  function draw() {
    tide.value = time;
    animations.forEach((fn) => fn(time));
    flock.rotation.y = Math.sin(time * 0.19) * 0.4;
    flock.children.forEach((b, i) => (b.position.x = (i - 2) * 0.62 + Math.sin(time * 0.39) * 0.86));
    islands.forEach((root, i) => {
      root.position.y = (hover === i ? 0.13 : 0) + 0.022 * Math.sin(time * 1.68 + i);
    });
    renderer.render(scene, camera);
  }
  function frame(now) {
    if (!paused && !modal.open && now - previous > 30) {
      time += Math.min(0.05, (now - previous) * 0.001);
      previous = now;
      draw();
    }
    requestAnimationFrame(frame);
  }
  function setZoom(value, x = width / 2, y = height / 2) {
    const next = T.MathUtils.clamp(value, 1, 2.4);
    dx = ((dx - x + width / 2) * next) / zoom + x - width / 2;
    dy = ((dy - y + height / 2) * next) / zoom + y - height / 2;
    zoom = next;
    updateCamera();
  }
  function hit(e) {
    ray.setFromCamera({ x: (e.clientX * 2) / width - 1, y: 1 - (e.clientY * 2) / height }, camera);
    const target = ray.intersectObjects(islands, true)[0];
    if (!target) return -1;
    let root = target.object;
    while (root.parent !== scene) root = root.parent;
    return root.userData.index;
  }
  function highlight(index) {
    if (index === hover) return;
    hover = index;
    canvas.style.cursor = index >= 0 ? "pointer" : zoom > 1 ? "grab" : "default";
    labels.forEach((el, i) => el.classList.toggle("active", i === index));
    if (paused) draw();
  }
  labels.forEach((el, i) => {
    el.onpointerenter = () => highlight(i);
    el.onpointerleave = () => highlight(-1);
  });
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, dx, dy, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (!drag) {
      highlight(hit(e));
      return;
    }
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (Math.hypot(x, y) > 6) drag.moved = true;
    if (drag.moved && zoom > 1) {
      dx = drag.dx + x;
      dy = drag.dy + y;
      updateCamera();
    }
  };
  canvas.onpointerup = (e) => {
    if (!e.isPrimary || !drag) return;
    if (!drag.moved) {
      const index = hit(e);
      if (index !== -1) labels[index].click();
    }
    drag = null;
    highlight(-1);
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerleave = () => highlight(-1);
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      setZoom(zoom * Math.exp(-e.deltaY * 0.0017), e.clientX, e.clientY);
    },
    { passive: false },
  );
  $("in").onclick = () => setZoom(zoom + 0.3);
  $("out").onclick = () => setZoom(zoom - 0.3);
  $("reset").onclick = () => setZoom(1);
  function updateMotion() {
    const text = paused ? "Play animation" : "Pause animation";
    $("motion").title = text;
    $("motion").setAttribute("aria-label", text);
    $("motion").innerHTML = icon(paused ? "M7 4l12 8-12 8Z" : "M8 5v14M16 5v14");
  }
  $("motion").onclick = () => {
    paused = !paused;
    updateMotion();
  };
  window.addEventListener("resize", layout);
  canvas.addEventListener("webglcontextlost", () => document.body.classList.add("fallback"));
  canvas.addEventListener("webglcontextrestored", () => {
    document.body.classList.remove("fallback");
    layout();
  });
  updateMotion();
  document.body.classList.remove("fallback");
  layout();
  requestAnimationFrame(frame);
})();
