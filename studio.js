import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { finishes } from "./model";

export function studio(host, select, onAvailabilityChange) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;

  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  host.append(canvas);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.4;
  const sun = new T.DirectionalLight(0xfff7eb, 1.9);
  sun.position.set(-3.2, 7, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, bottom: -5, top: 5 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.005;
  sun.shadow.radius = 5;
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xe3cec0, 1.8));
  const floor = new T.Mesh(
    new T.PlaneGeometry(80, 80),
    new T.ShadowMaterial({ opacity: 0.14 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const group = new T.Group();
  scene.add(group);
  let width,
    height,
    dirty = true;
  function fit() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h || !width) return;
    const aspect = w / h;
    renderer.setSize(w, h);
    const size = Math.max((width + 1.25) / aspect, height + 2.25);
    Object.assign(camera, {
      top: size / 2,
      bottom: -size / 2,
      left: (-size * aspect) / 2,
      right: (size * aspect) / 2,
    });
    camera.updateProjectionMatrix();
    dirty = true;
  }
  new ResizeObserver(fit).observe(host);
  function reset() {
    controls.autoRotate = false;
    camera.position.set(4, 3.8, 9).add(controls.target);
    controls.update();
    dirty = true;
  }
  reset();
  controls.addEventListener("change", () => (dirty = true));
  canvas.addEventListener("webglcontextlost", () => {
    controls.autoRotate = false;
    onAvailabilityChange(false);
  });
  canvas.addEventListener("webglcontextrestored", () => onAvailabilityChange(true));
  renderer.setAnimationLoop(() => {
    if (controls.autoRotate) controls.update();
    if (dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
  });
  const ray = new T.Raycaster();
  let start;
  canvas.onpointerdown = (e) => (start = [e.clientX, e.clientY]);
  canvas.onpointerup = (e) => {
    if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5)
      return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - rect.x)) / rect.width - 1,
        y: 1 - (2 * (e.clientY - rect.y)) / rect.height,
      },
      camera,
    );
    const hit = ray.intersectObjects(group.children)[0];
    if (hit?.object.userData.index != null) select(hit.object.userData.index);
  };
  function draw(p, decor) {
    for (const m of group.children) {
      m.geometry.dispose();
      m.material.map?.dispose();
      m.material.dispose();
    }
    group.clear();
    const wood = finishes[p.finish][1];
    const grain = document.createElement("canvas");
    grain.width = 256;
    grain.height = 512;
    const ctx = grain.getContext("2d");
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, 256, 512);
    if (p.finish < 2)
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = i % 2 ? "#49230311" : "#ffe6b51c";
        ctx.fillRect(
          (i * 73) % 256,
          ((i * 151) % 600) - 140,
          1,
          30 + ((i * 47) % 180),
        );
      }
    const texture = new T.CanvasTexture(grain);
    texture.colorSpace = T.SRGBColorSpace;
    function mesh(geo, x, y, z, color, index) {
      const m = new T.Mesh(
        geo,
        new T.MeshStandardMaterial(
          color === wood ? { map: texture } : { color },
        ),
      );
      m.castShadow = m.receiveShadow = true;
      m.position.set(x, y, z);
      m.userData.index = index;
      group.add(m);
      return m;
    }
    function box(w, h, d, x, y, z, c = wood, i) {
      return mesh(new RoundedBoxGeometry(w, h, d, 1, 0.009), x, y, z, c, i);
    }
    const ink = "#282522",
      cream = "#eee4ce",
      red = "#cb481f";
    width = p.width;
    height = p.height * 0.864 + 0.32;
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        box(0.065, 0.32, 0.065, x * (width / 2 - 0.14), 0.16, z * 0.29, ink);
    box(width - 0.2, 0.08, 0.65, 0, 0.29, 0, ink);
    for (let j = 0; j <= p.height; j++)
      box(width, 0.045, 0.82, 0, 0.32 + j * 0.864, 0);
    for (let i = 0; i <= p.width; i++)
      box(0.045, height - 0.32, 0.82, i - width / 2, (height + 0.32) / 2, 0);
    p.fronts.forEach((kind, i) => {
      const x = (i % p.width) - width / 2 + 0.5,
        y = 0.752 + Math.floor(i / p.width) * 0.864;
      box(0.96, 0.83, 0.03, x, y, -0.395, wood, i);
      for (let k = 0; k < kind; k++) {
        const cy = y + (k - (kind - 1) / 2) * 0.404;
        box(0.938, 0.806 / kind - 0.008, 0.045, x, cy, 0.41, wood, i);
        box(
          0.105,
          0.024,
          0.048,
          x + (kind === 1 ? 0.317 : 0),
          cy + 0.08,
          0.45,
          ink,
          i,
        );
      }
      if (!kind && decor && i % 3 !== 0) {
        for (let a = 0; a < 5; a++) {
          const h = 0.34 + ((a * 7 + i) % 4) * 0.055;
          box(
            0.083,
            h,
            0.39,
            x - 0.35 + a * 0.094,
            y - 0.41 + h / 2,
            0.095,
            [cream, ink, "#88846b", red, cream][a],
            i,
          );
        }
      } else if (!kind && decor) {
        for (let a = 0; a < 3; a++)
          box(
            0.54 - a * 0.03,
            0.072,
            0.44,
            x + 0.04,
            y - 0.368 + a * 0.075,
            0.06,
            [ink, cream, "#a69b83"][a],
            i,
          );
      }
    });
    if (decor) {
      const x = -width / 2 + 0.42,
        y = height + 0.023;
      const cyl = (r, b, h, dy, c) =>
        mesh(new T.CylinderGeometry(r, b, h, 48), x, y + dy, 0, c);
      cyl(0.19, 0.2, 0.04, 0.02, red);
      cyl(0.034, 0.034, 0.38, 0.22, red);
      mesh(
        new T.SphereGeometry(0.34, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2),
        x,
        y + 0.39,
        0,
        red,
      ).scale.y = 0.74;
      box(0.56, 0.065, 0.41, -x, y + 0.034, 0.02, cream);
      box(0.51, 0.06, 0.36, -x, y + 0.097, 0.02, ink);
      mesh(
        new T.TorusGeometry(0.144, 0.055, 16, 40),
        -x,
        y + 0.31,
        0.02,
        "#a78768",
      );
    }
    const target = new T.Vector3(0, height / 2 + 0.15, 0);
    camera.position.add(target.clone().sub(controls.target));
    controls.target.copy(target);
    controls.update();
    fit();
  }
  return {
    draw,
    reset,
    spin: () => (controls.autoRotate = !controls.autoRotate),
  };
}
