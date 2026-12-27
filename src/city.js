import { residentMap } from "./resident-map.js";
import * as T from "three";
import { random } from "./sim.js";

const pi = Math.PI,
  half = pi / 2;
const cube = new T.BoxGeometry(),
  leaf = new T.DodecahedronGeometry(0.55),
  round = new T.CylinderGeometry(0.5, 0.5, 1, 16);
const roof = new T.CylinderGeometry(0.04, 0.7, 1, 4).rotateY(pi / 4);
const mat = new T.MeshLambertMaterial({ flatShading: true });
const tmp = new T.Object3D(),
  color = new T.Color();
function place(x, y, z, w, h, d, ry = 0, rz = 0) {
  tmp.position.set(x, y, z);
  tmp.rotation.set(0, ry, rz);
  tmp.scale.set(w, h, d);
  tmp.updateMatrix();
  return tmp.matrix;
}
const glass = 0x42637c,
  milk = 0xfff5df,
  iron = 0x526273;
const cars = [
  0xef6d50, 0x376898, 0x77b7c4, 0xedf1eb, 0xb6c6cc, 0xffffed, 0x30445c,
  0xb94e44,
];
const foliage = [0x68ae47, 0x439151, 0x87bb46, 0x9dcb4d, 0x49a158, 0x2c8b60];
const walls = [0xffe6bb, 0xfff6da, 0xe3baa0, 0xf6d8b5, 0xffce92, 0xf5f1dc];
const roofs = [0xdb6647, 0xbb5338, 0xf4995b, 0xc05338, 0x58778b];
export function city(el, select, personSelect) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-50, 50, 30, -30, 0.1, 550);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  el.append(renderer.domElement);
  scene.background = new T.Color(0x8cca95);
  const sun = new T.DirectionalLight(0xfff0d9, 2.44);
  sun.position.set(-64, 105, 49);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -108,
    right: 108,
    top: 107,
    bottom: -107,
    near: 1,
    far: 300,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(innerWidth < 700 ? 2048 : 4096);
  sun.shadow.bias = -0.00014;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.3;
  scene.add(sun, new T.HemisphereLight(0xe1efff, 0xffebdc, 1.58));
  const staticScene = new T.Group();
  scene.add(staticScene);
  let batches = new Map(),
    seed = { seed: 234 };
  const r = () => random(seed),
    pick = (a) => a[Math.floor(r() * a.length)];
  function box(x, y, z, w, h, d, c, ry = 0, g = cube, rz = 0) {
    if (!batches.has(g)) batches.set(g, []);
    batches.get(g).push([place(x, y, z, w, h, d, ry, rz).clone(), c]);
  }
  function flush() {
    for (const [g, list] of batches) {
      const mesh = new T.InstancedMesh(g, mat, list.length);
      list.forEach(([matrix, c], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color.set(c));
      });
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      staticScene.add(mesh);
    }
    batches.clear();
  }
  function tree(x, z, h = 1.95 + r() * 1.65) {
    box(x, h * 0.25, z, 0.17, h * 0.5, 0.17, 0x876445);
    const c = pick(foliage);
    box(x, h * 0.7, z, h * 0.62, h * 0.74, h * 0.63, c, r() * 6, leaf);
    if (r() < 0.42)
      box(
        x + 0.39,
        h * 0.58,
        z + 0.28,
        h * 0.44,
        h * 0.56,
        h * 0.48,
        pick(foliage),
        r() * 5,
        leaf,
      );
  }
  function hedge(x, z, w, d) {
    box(x, 0.43, z, w, 0.68, d, 0x70ae49);
  }
  function street() {
    box(0, -1, 0, 520, 1, 480, 0x81bc67);
    box(-35.5, -0.31, 0, 147, 0.5, 192, 0x505b69);
    box(96, -0.31, 0, 76, 0.5, 192, 0x505b69);
    box(48, -0.29, 0, 18.8, 0.2, 448, 0x26b6c8);
    for (let i = 0; i < 650; i++)
      box(
        39 + r() * 18,
        -0.175,
        r() * 200 - 100,
        0.22 + r() * 0.92,
        0.012,
        0.05 + r() * 0.12,
        pick([0x60d6d4, 0x38aabf, 0x71cfd4, 0x139eb9]),
      );
    for (const x of [38, 58]) {
      box(x, -0.21, 0, 1.4, 0.55, 192, 0xb09c87);
      box(x, 0.09, 0, 1.46, 0.12, 192, 0xe3d7be);
      for (let i = -92; i < 96; i += 4)
        if (Math.abs(i % 48) > 4) tree(x, i, 2.2);
    }
    for (let z = -96; z <= 96; z += 48) {
      box(48, -0.17, z, 21, 0.34, 4.4, 0x56616d);
      for (const side of [-1, 1]) {
        box(48, 0.07, z + side * 2.2, 20, 0.2, 0.58, 0xf4e7d5);
        box(48, 0.58, z + side * 2.38, 20, 0.12, 0.12, milk);
        for (let j = 38; j < 59; j += 2)
          box(j, 0.34, z + side * 2.38, 0.12, 0.54, 0.12, milk);
      }
      for (let x = 38; x <= 58; x += 2) box(x, 0.02, z, 1.05, 0.02, 0.09, milk);
    }
    for (const z of [-19, 14, 63, -59]) {
      box(46, 0.05, z, 1.65, 0.56, 4.3, milk, 0, round);
      box(46, 0.49, z, 1.24, 0.49, 2.2, glass);
      box(46, 0.8, z, 1.4, 0.2, 2.45, milk);
      box(46, 1.16, z, 0.12, 0.66, 0.12, iron);
    }
    for (let i = 0; i < 850; i++) {
      const x = r() * 330 - 160,
        z = r() * 270 - 135;
      if ((x < -110 || x > 134 || Math.abs(z) > 99) && Math.abs(x - 48) > 10)
        tree(x, z, 2 + r() * 4);
    }
    flush();
  }
  function roads(x, z) {
    box(x, 0.02, z, 20.4, 0.25, 20.4, 0xd0ccc2);
    box(x, 0.155, z, 18.75, 0.06, 18.75, 0xe2dfcf);
    for (const sign of [-1, 1]) {
      for (let i = -7; i <= 7; i += 2) {
        box(x + i, -0.04, z + 12 * sign, 1.08, 0.025, 0.092, 0xffefd2);
        box(x + 12 * sign, -0.04, z + i, 0.092, 0.025, 1.08, 0xffefd2);
      }
      for (let i = 0; i < 7; i++) {
        const v = 10.57 + i * 0.46;
        box(
          x + sign * 9.31,
          -0.035,
          z + 12 - 1.4 + i * 0.46,
          0.99,
          0.022,
          0.245,
          0xfaf7ed,
        );
        box(
          x + 12 - 1.4 + i * 0.46,
          -0.035,
          z + sign * 9.31,
          0.245,
          0.022,
          0.99,
          0xfaf7ed,
        );
      }
      for (const offset of [-6, 0, 6])
        tree(x + offset, z + sign * 9.2, 1.95 + r() * 1.03);
      for (const offset of [-5, 4])
        tree(x + sign * 9.2, z + offset, 2.05 + r());
      box(x + 9.65 * sign, 1.3, z + 9.7 * sign, 0.1, 2.36, 0.1, iron);
      box(x + 9.65 * sign, 2.49, z + 10 * sign, 0.23, 0.14, 0.85, 0x384655);
      box(x + 9.65 * sign, 2.42, z + 10.29 * sign, 0.19, 0.09, 0.29, 0xffe392);
    }
  }
  function building(x, z, w, d, f, style) {
    const h = f * 1.53,
      base = 0.19,
      wall = style === "clinic" ? 0xf7f5ed : pick(walls),
      accent = pick([0xde5d43, 0x239683, 0xf49e35, 0x489ec7]);
    box(x, base + h / 2, z, w, h, d, wall);
    box(x, 0.42, z, w + 0.13, 0.48, d + 0.13, 0xaaa398);
    for (const axis of [0, 1]) {
      const length = axis ? d : w,
        depth = axis ? w : d;
      const face = (t, y, offset, a, b, e, c) =>
        axis
          ? box(x + offset, y, z + t, e, b, a, c)
          : box(x + t, y, z + offset, a, b, e, c);
      for (const side of [-1, 1]) {
        const v = side * (depth / 2 + 0.027);
        const count = Math.floor(length / 1.37);
        for (let j = 0; j < f; j++) {
          const y = base + 0.87 + j * 1.53;
          if (j === 0 && style === "shop") {
            face(0, y, v, length - 0.6, 1.23, 0.12, glass);
            const n = Math.ceil(length / 0.5);
            for (let k = 0; k < n; k++)
              face(
                ((k + 0.5) / n - 0.5) * length,
                1.65,
                v + side * 0.41,
                length / n,
                0.26,
                0.92,
                k % 2 ? milk : accent,
              );
            for (let k = -1; k <= 1; k++)
              face(
                k * length * 0.27,
                0.83,
                v + side * 0.08,
                0.12,
                1.3,
                0.08,
                milk,
              );
          } else if (style === "clinic" || style === "school") {
            face(
              0,
              y,
              v,
              length - 0.7,
              0.8,
              0.08,
              style === "clinic" ? 0x56a8bf : glass,
            );
            for (let k = 1; k < count; k++)
              face(
                length * (k / count - 0.5),
                y,
                v + side * 0.07,
                0.12,
                0.87,
                0.11,
                milk,
              );
          } else {
            for (let k = 0; k < count; k++) {
              const pos = length * ((k + 0.5) / count - 0.5);
              const door = !j && k === Math.floor(count / 2);
              face(
                pos,
                y - (door ? 0.19 : 0),
                v,
                0.85,
                door ? 1.24 : 0.86,
                0.072,
                door ? 0x655448 : glass,
              );
              if (j > 0 && k % 3 === 1 && style === "housing") {
                face(pos, y - 0.44, v + side * 0.22, 1.38, 0.14, 0.64, milk);
                face(pos, y - 0.2, v + side * 0.51, 1.38, 0.4, 0.095, 0x9caeae);
              }
            }
          }
        }
      }
    }
    box(x, h + 0.22, z, w + 0.31, 0.21, d + 0.31, milk);
    if (
      style === "villa" ||
      (style === "housing" && r() < 0.6) ||
      style === "school"
    ) {
      box(x, h + 0.99, z, w + 0.65, 1.58, d + 0.65, pick(roofs), 0, roof);
      box(x + 0.95, h + 1.59, z + 0.62, 0.55, 1.35, 0.66, 0xedcfaa);
    } else {
      box(x, h + 0.35, z, w - 0.48, 0.13, d - 0.48, 0xb4b6b4);
      for (let i = 0; i < 3; i++) {
        const a = x + (r() - 0.5) * w * 0.6,
          b = z + (r() - 0.5) * d * 0.6;
        box(a, h + 0.66, b, 1, 0.6, 1.26, 0xe7e4da);
        box(a, h + 0.98, b, 0.69, 0.04, 0.71, 0x8a999c);
      }
    }
  }
  function tower(x, z, w, d, f, n) {
    const h = 1.24 * f,
      c = [0x3e859f, 0x4b718e, 0x438fa9, 0x5999b0][n % 4];
    box(x, h / 2 + 0.16, z, w, h, d, c);
    for (let i = 1; i <= f; i++) {
      const y = i * 1.24;
      box(
        x,
        y,
        z,
        w + 0.21,
        n % 2 ? 0.2 : 0.29,
        d + 0.21,
        n === 1 ? 0xbed5db : 0xeff0e6,
      );
      box(x, y - 0.22, z, w + 0.04, 0.18, d + 0.04, 0x37647e);
    }
    for (const s of [-1, 1])
      for (let j = -2; j <= 2; j++) {
        const width = j === -2 || j === 2 ? 0.27 : 0.085;
        box(
          x + j * w * 0.243,
          h / 2 + 0.2,
          z + (s * d) / 2,
          width,
          h,
          0.17,
          0xcadfdc,
        );
        box(
          x + (s * w) / 2,
          h / 2 + 0.2,
          z + j * d * 0.243,
          0.17,
          h,
          width,
          0xcadfdc,
        );
      }
    box(x, h + 0.26, z, w + 0.37, 0.4, d + 0.37, 0xf8f4df);
    box(x, h + 0.5, z, w - 0.62, 0.14, d - 0.62, 0x9aabac);
    box(x - 0.6, h + 1, z - 0.7, w * 0.55, 1.04, d * 0.42, 0xdce1dc);
    for (let k = -1; k <= 1; k++)
      box(x + k * 1.24, h + 0.79, z + 1.56, 0.91, 0.57, 1.09, 0xfaf6eb);
    if (f > 12) {
      box(x, h + 2.7, z, 0.12, 3.3, 0.12, iron);
      box(x, h + 4.38, z, 0.18, 0.28, 0.18, 0xf75343);
    }
  }
  function park(x, z) {
    box(x, 0.19, z, 18.8, 0.1, 18.8, 0x90c955);
    for (const a of [0, half, pi * 0.25, -pi * 0.25])
      box(x, 0.245, z, 1.18, 0.06, a % half === 0 ? 19 : 25, 0xffe0ac, a);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        for (let i = 0; i < 12; i++) {
          const u = 1.2 + r() * 7.4,
            v = 1.2 + r() * 7.4;
          if (Math.abs(u - v) > 1.15 && u + v > 5.3)
            tree(x + a * u, z + b * v, 2.7 + r() * 2);
        }
        box(x + 3 * a, 0.57, z + b * 1.2, 1.62, 0.42, 0.45, 0xa66137);
      }
    for (const [y, w, h, c] of [
      [0.27, 7.6, 0.14, 0xffe0ac],
      [0.43, 5.4, 0.48, milk],
      [0.7, 4.76, 0.1, 0x35c5df],
      [1, 1.18, 0.69, 0xe5d9b4],
      [1.42, 2, 0.17, milk],
      [1.65, 0.48, 0.65, 0x83e4ff],
      [2.03, 0.21, 0.92, 0xc2f6ff],
    ])
      box(x, y, z, w, h, w, c, 0, round);
    for (let i = 0; i < 10; i++)
      box(
        x + 1.63 * Math.sin(i * 0.63),
        1,
        z + 1.63 * Math.cos(i * 0.63),
        0.15,
        0.62,
        0.15,
        0xafebff,
      );
  }
  function block({ x, z, type }) {
    roads(x, z);
    if (type === "park") return park(x, z);
    if (type === "station" || type === "centre") {
      const station = type === "station",
        accent = station ? 0x2561c4 : 0x9e5fc1;
      building(x, z - 3.3, 14, 8, 3, "school");
      box(x, 3.45, z + 0.95, 14.25, 0.8, 0.4, accent);
      box(x, 2.2, z + 1.6, 5, 0.25, 2.3, accent);
      for (const j of [-1, 1])
        box(x + j * 2, 1.2, z + 2.5, 0.15, 2, 0.15, iron);
      if (station) {
        for (let j = -2; j < 3; j++) {
          box(x + 3 * j, 0.55, z + 5.8, 1.3, 0.65, 2.65, milk);
          box(x + 3 * j, 1, z + 5.8, 1.1, 0.52, 1.46, glass);
          box(x + 3 * j, 1.31, z + 5.8, 0.97, 0.23, 0.46, accent);
        }
        box(x + 5.9, 4.2, z + 2, 0.16, 8, 0.16, iron);
        box(x + 6.95, 7.6, z + 2, 2, 1.12, 0.1, accent);
      } else {
        box(x, 0.35, z + 5.4, 4.6, 0.3, 4.6, 0xdbc792, 0, round);
        for (const j of [-6, -4, 4, 6]) tree(x + j, z + 5, 3.6);
        for (const j of [-1, 0, 1])
          box(x + j * 2, 4.05, z + 1, 0.9, 1.6, 0.24, milk);
      }
      return;
    }
    if (type === "tower") {
      tower(x - 4, z - 4, 6.8, 7.5, z === -12 ? 16 : 10, 1);
      tower(x + 4.25, z - 3.8, 6.5, 6.9, z === -12 ? 11 : 8, 0);
      tower(x - 3.65, z + 4.67, 7.2, 5.8, 7, 2);
      for (let j = 1; j <= 7; j += 2) tree(x + j, z + 6.9);
      hedge(x + 4, 0.88 + z, 6, 0.65);
      return;
    }
    if (type === "clinic") {
      building(x, z - 3, 14, 7, 4, type);
      building(x - 4, z + 3.5, 6, 6, 3, type);
      for (const a of [0, 1]) {
        box(
          x,
          5.18,
          z + 0.65,
          a ? 0.75 : 2.62,
          a ? 2.62 : 0.75,
          0.25,
          0xf2434a,
        );
        box(
          x - 4,
          5.29,
          z + 3.5,
          a ? 0.94 : 3.58,
          0.12,
          a ? 3.58 : 0.94,
          0xf2434a,
        );
      }
      box(x + 3, 1.79, z + 1.87, 6, 0.26, 2.6, 0x38b2ba);
      for (let j = 1; j <= 5; j += 4)
        box(x + j, 0.99, z + 2.9, 0.15, 1.68, 0.15, iron);
      for (let j = 1; j < 8; j += 1.4)
        box(x + j, 0.2, z + 6.2, 0.08, 0.04, 3, milk);
      return;
    }
    if (type === "school") {
      building(x, z - 4, 15, 6, 3, type);
      box(x, 0.22, z + 4.4, 12, 0.09, 7.6, 0x46a889);
      for (let i of [-1, 1]) {
        box(x + i * 5.8, 0.29, z + 4.4, 0.09, 0.06, 7.2, milk);
        box(x, 0.29, z + 4.4 + i * 3.6, 11.6, 0.06, 0.09, milk);
      }
      box(x, 0.29, z + 4.4, 0.1, 0.05, 7.2, milk);
      return;
    }
    if (type === "villa") box(x, 0.21, z, 18, 0.14, 18, 0x9aca62);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const villa = type === "villa",
          shops = type === "shop";
        const xx = x + a * 4.5,
          zz = z + b * 4.46;
        building(
          xx,
          zz,
          villa ? 5.2 : 6.4 + r(),
          villa ? 4.7 : 5.8 + r(),
          villa ? 2 : shops ? 2 + Math.floor(r() * 2) : 3 + Math.floor(r() * 3),
          type,
        );
        if (villa) {
          hedge(xx, zz + 3.72, 6.8, 0.54);
          tree(xx - 3.41, zz);
        }
        tree(xx + 3.7, zz + 3.55);
      }
  }
  const picker = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  let state,
    mode = "",
    tiles = [],
    dots = [],
    selection,
    dirty = true,
    lastTime = -1;
  const patients = residentMap(el, () => state, project, personSelect);
  function rebuild(s) {
    state = s;
    staticScene.children.forEach((m) => m.dispose());
    staticScene.clear();
    seed.seed = 456;
    street();
    for (const b of state.blocks) {
      seed.seed = (b.x + 1000) * 671 + b.z * 782 + 78781;
      block(b);
      flush();
    }
    renderer.shadowMap.needsUpdate = true;
    overlay(mode);
  }
  const tint = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  function overlay(key) {
    dirty = true;
    mode = key;
    tiles.forEach((m) => {
      scene.remove(m);
      m.material.dispose();
    });
    tiles = [];
    patients.refresh(key === "patients");
    if (!key || key === "normal" || key === "patients") return;
    for (const b of state.blocks) {
      const m = new T.Mesh(cube, tint.clone()),
        v = state.local[b.d];
      const ratio =
        key === "safety"
          ? v.safety / 100
          : key === "sick"
            ? (v.sick / (1 + v.pop)) * 35
            : key === "income"
              ? (v.income - 1600) / 2200
              : v.happy / 100;
      m.material.color.setHSL(
        T.MathUtils.clamp(key === "sick" ? 1 - ratio : ratio, 0, 1) * 0.34,
        0.93,
        0.51,
      );
      m.position.set(b.x, 0.36, b.z);
      m.scale.set(20, 0.06, 20);
      scene.add(m);
      tiles.push(m);
    }
  }
  function highlight(b) {
    dirty = true;
    if (!selection) {
      selection = new T.Mesh(
        cube,
        new T.MeshBasicMaterial({
          color: 0x4ffabe,
          opacity: 0.58,
          transparent: true,
        }),
      );
      scene.add(selection);
    }
    selection.visible = !!b;
    if (b) {
      selection.scale.set(20.6, 0.16, 20.6);
      selection.position.set(b.x, 0.49, b.z);
    }
  }
  const movers = new T.InstancedMesh(cube, mat, 3500);
  movers.frustumCulled = false;
  scene.add(movers);
  seed.seed = 7;
  for (let i = 0; i < 400; i++) {
    const person = i >= 160,
      vertical = r() < 0.5,
      side = r() < 0.5 ? -1 : 1;
    let lane = vertical
      ? Math.floor(r() * 7) * 24 - 84
      : Math.floor(r() * 7) * 24 - 72;
    let kind = person
      ? "walk"
      : i % 8 === 0
        ? "bus"
        : i % 4 === 1
          ? "taxi"
          : i % 11 === 0
            ? "patrol"
            : "car";
    dots.push({
      vertical,
      lane,
      side,
      kind,
      n: r(),
      speed: person ? 0.9 + r() * 0.6 : kind === "bus" ? 3 : 3 + r() * 2,
      offset: r() * 185,
      c:
        kind === "patrol"
          ? 0x2265cc
          : kind === "bus"
            ? 0x1e99db
            : kind === "taxi"
              ? 0xffc321
              : pick(cars),
    });
  }
  function move(time) {
    let i = 0;
    for (const o of dots) {
      const { vertical: v, lane, side, kind, c } = o,
        person = kind === "walk",
        bus = kind === "bus";
      if (
        (kind === "patrol" &&
          o.n >=
            (state.policy.patrols * Math.min(1, state.policy.police / 100)) /
              24) ||
        (bus && o.n >= state.policy.buses / 102) ||
        (kind === "taxi" && o.n >= state.policy.taxis / 290) ||
        (kind === "car" && o.n > state.metrics.traffic / 76)
      )
        continue;
      const t = (((time * o.speed + o.offset) % 184) - 92) * side;
      const a = lane + (person ? 2.62 : 0.86) * side * (v ? -1 : 1);
      if (!v && Math.abs(t - 48) < 12 && lane % 48 !== 0) continue;
      function part(y, w, h, d, col, offset = 0) {
        movers.setMatrixAt(
          i,
          place(
            v ? a : t + offset,
            y,
            v ? t + offset : a,
            v ? d : w,
            h,
            v ? w : d,
          ),
        );
        movers.setColorAt(i++, color.set(col));
      }
      if (person) {
        if (
          (Math.abs(t) % 24 < 2.5 && v) ||
          (!v && Math.abs(t) % 24 > 9.5 && Math.abs(t) % 24 < 14.5)
        )
          continue;
        part(0.56, 0.29, 0.76, 0.29, c);
        part(1.07, 0.27, 0.27, 0.27, 0xf2bc89);
      } else {
        const length = bus ? 4.6 : 1.95;
        part(0.14, length * 0.9, 0.29, 0.94, 0x293447);
        part(0.38, length, 0.4, 0.91, c);
        part(
          bus ? 0.86 : 0.67,
          bus ? 4.5 : 1.21,
          bus ? 0.62 : 0.34,
          0.83,
          0x233f57,
        );
        part(bus ? 1.21 : 0.86, bus ? 4.6 : 1.02, 0.12, 0.88, bus ? milk : c);
        if (bus)
          for (let j = -2; j <= 2; j++)
            part(0.87, 0.09, 0.68, 0.89, c, j * 0.82);
        if (kind === "patrol") {
          part(0.88, 1.12, 0.16, 0.9, milk);
          part(1.06, 0.28, 0.2, 0.8, 0x219aff);
        }
        if (kind === "taxi") part(0.99, 0.37, 0.16, 0.36, 0xffde44);
        part(0.38, 0.06, 0.13, 0.76, 0xfff0c2, (length / 2) * side);
      }
    }
    movers.count = i;
    movers.instanceMatrix.needsUpdate = true;
    movers.instanceColor.needsUpdate = true;
  }
  let angle = 0.53,
    pitch = 0.635,
    zoom = 1,
    cx = 4,
    cz = 3,
    w,
    h;
  function update() {
    dirty = true;
    w =
      Math.min(
        155,
        Math.max(
          62,
          Math.min(innerWidth / 12, (innerWidth / innerHeight) * 73),
        ),
      ) / zoom;
    h = (w * innerHeight) / innerWidth;
    Object.assign(cam, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    cam.position.set(
      cx + 190 * Math.sin(angle) * Math.cos(pitch),
      3 + 190 * Math.sin(pitch),
      cz + 190 * Math.cos(angle) * Math.cos(pitch),
    );
    cam.lookAt(cx, 3, cz);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(innerWidth, innerHeight);
    update();
  }
  addEventListener("resize", resize);
  resize();
  function control(action, factor = 1) {
    if (action === "home") {
      angle = 0.53;
      pitch = 0.635;
      zoom = 1;
      cx = 4;
      cz = 3;
    }
    if (action === "rotate") angle += (factor * pi) / 4;
    if (action === "zoom") zoom = Math.min(3.6, Math.max(0.64, zoom * factor));
    if (action === "tilt") pitch = pitch < 0.84 ? 1.22 : 0.635;
    update();
  }
  function project(x, y, z) {
    const p = new T.Vector3(x, y, z).project(cam);
    return [((1 + p.x) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2];
  }
  const pointers = new Map();
  let dragged = false,
    down,
    lastDist;
  el.oncontextmenu = (e) => e.preventDefault();
  el.onwheel = (e) => {
    e.preventDefault();
    control("zoom", Math.exp(-e.deltaY * 0.001));
  };
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    dragged = pointers.size > 1;
    down = e;
    lastDist = null;
  };
  el.onpointermove = (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    pointers.set(e.pointerId, e);
    const dx = e.clientX - prev.clientX,
      dy = e.clientY - prev.clientY;
    if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 5)
      dragged = true;
    if (!dragged) return;
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      if (lastDist) control("zoom", dist / lastDist);
      lastDist = dist;
    } else if (e.buttons === 2 || e.shiftKey) {
      angle -= dx * 0.008;
      pitch = Math.max(0.38, Math.min(1.4, pitch + dy * 0.006));
    } else {
      const fx = (dx * w) / innerWidth,
        fz = (dy * h) / innerHeight / Math.sin(pitch);
      cx = Math.max(
        -88,
        Math.min(111, cx - fx * Math.cos(angle) - fz * Math.sin(angle)),
      );
      cz = Math.max(
        -80,
        Math.min(80, cz + fx * Math.sin(angle) - fz * Math.cos(angle)),
      );
    }
    update();
  };
  el.onpointercancel = (e) => pointers.delete(e.pointerId);
  el.onpointerup = (e) => {
    pointers.delete(e.pointerId);
    if (dragged || pointers.size) return;
    if (patients.hit(e.clientX, e.clientY)) return;
    picker.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    const hit = picker.intersectObjects(staticScene.children, false)[0];
    const point =
      hit?.point || picker.ray.intersectPlane(ground, new T.Vector3());
    if (point)
      select(
        state.blocks.find(
          (b) => Math.abs(b.x - point.x) <= 11 && Math.abs(b.z - point.z) <= 11,
        ),
      );
  };
  function render(t, visible) {
    patients.draw(t);
    if (!dirty && visible === movers.visible && (!visible || t === lastTime))
      return;
    dirty = false;
    lastTime = t;
    movers.visible = visible;
    if (visible) move(t);
    renderer.render(scene, cam);
  }
  return {
    render,
    focus(block) {
      if (block) {
        cx = block.x;
        cz = block.z;
        zoom = Math.max(zoom, 1.4);
        update();
      }
    },
    rebuild,
    highlight,
    control,
    overlay,
    project,
    get angle() {
      return angle;
    },
  };
}
