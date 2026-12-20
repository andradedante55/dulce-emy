/* =========================================================
   Dulce emy · Bandeja de postres en 3D para la portada (Three.js r185, archivos propios)
   - Una bandeja de dos pisos con macarons, cupcakes y donas, hecha con formas simples.
   - Se gira arrastrando con el dedo o el mouse, y gira más rápido al bajar por la página.
   - Unas cerezas y macarons dan vueltas alrededor.
   - Solo dibuja mientras la portada está en pantalla y la pestaña visible.
   Si algo falla, queda la foto real de la bandeja.
   ========================================================= */
import * as THREE from "../lib/three/three.module.min.js";

const canvas = document.querySelector(".stage-3d");
const stage = canvas && canvas.closest(".stage");
if (canvas && stage) {
  try { iniciar(); } catch (e) { console.warn("[bandeja3d]", e); }
}

function iniciar() {
  const celu = window.innerWidth < 900;
  // Con "reducir movimiento": la bandeja no gira sola ni flota; solo se mueve al arrastrarla
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celu ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const MIRA = new THREE.Vector3(0, -0.15, 0);

  // Luz de vitrina: cielo cálido, foco blanco desde arriba y un rebote rosado (el fondo es rosa)
  escena.add(new THREE.HemisphereLight(0xfff4ea, 0x5b4642, 1.6));
  const foco = new THREE.DirectionalLight(0xffffff, 2.6); foco.position.set(3, 7, 6); escena.add(foco);
  const rebote = new THREE.DirectionalLight(0xf2c6c0, 1.1); rebote.position.set(-5, -1, 3); escena.add(rebote);

  /* ---------- Materiales y piezas ---------- */
  const mat = (color, rough = 0.55, brillo = 0) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: brillo, clearcoatRoughness: 0.25 });
  const matsChispa = [0xffffff, 0xffcf4a, 0x2e1a16, 0x8fc7b8, 0xf6a6c1, 0xcfe8a9].map((c) => mat(c, 0.4, 0.6));
  const geoChispa = new THREE.CapsuleGeometry(0.028, 0.1, 3, 6);
  const azar = (a, b) => a + Math.random() * (b - a);
  const ARRIBA = new THREE.Vector3(0, 1, 0);

  function chispa(grupo, pos, normal) {
    const m = new THREE.Mesh(geoChispa, matsChispa[(Math.random() * matsChispa.length) | 0]);
    m.position.copy(pos);
    m.quaternion.setFromUnitVectors(ARRIBA, normal.clone().cross(new THREE.Vector3(azar(-1, 1), azar(-1, 1), azar(-1, 1))).normalize());
    grupo.add(m);
  }

  // Dona acostada: masa dorada con glaseado arriba y chispas
  function dona(glaseado) {
    const g = new THREE.Group(), R = 0.62, r = 0.3;
    g.add(new THREE.Mesh(new THREE.TorusGeometry(R, r, 20, 40), mat(0xd99a5f, 0.75)));
    const capa = new THREE.Mesh(new THREE.TorusGeometry(R, r * 1.04, 20, 40), mat(glaseado, 0.3, 1));
    capa.scale.set(1, 1, 0.7); capa.position.z = 0.1; g.add(capa);
    for (let i = 0; i < 22; i++) {
      const u = Math.random() * Math.PI * 2, v = azar(0.3, 1.3), rr = R + r * 1.04 * Math.cos(v);
      chispa(g, new THREE.Vector3(rr * Math.cos(u), rr * Math.sin(u), r * 0.73 * Math.sin(v) + 0.12),
        new THREE.Vector3(Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)).normalize());
    }
    g.rotation.x = -Math.PI / 2;
    const p = new THREE.Group(); p.add(g); p.userData.alto = r; return p;
  }

  // Macaron acostado: dos tapas, el "pie" y el relleno
  function macaron(color, relleno) {
    const g = new THREE.Group(), tapa = new THREE.SphereGeometry(0.55, 28, 14), m = mat(color, 0.6, 0.2);
    const a = new THREE.Mesh(tapa, m); a.scale.set(1, 0.4, 1); a.position.y = 0.17;
    const b = new THREE.Mesh(tapa, m); b.scale.set(1, 0.4, 1); b.position.y = -0.17;
    const pie = new THREE.CylinderGeometry(0.57, 0.57, 0.07, 28), mp = mat(color, 0.95);
    const p1 = new THREE.Mesh(pie, mp); p1.position.y = 0.1;
    const p2 = new THREE.Mesh(pie, mp); p2.position.y = -0.1;
    g.add(a, b, p1, p2, new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.16, 28), mat(relleno, 0.5)));
    g.userData.alto = 0.39; return g;
  }

  function cereza() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), mat(0xd0213a, 0.2, 1)));
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(0.08, 0.55, 0), new THREE.Vector3(0.28, 0.78, 0.05)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 10, 0.025, 6), mat(0x5d7a2e, 0.7)));
    g.userData.alto = 0.3; return g;
  }

  // Cupcake: pirotín con pliegues, crema en remolino y cereza arriba
  function cupcake(pirotin, crema) {
    const g = new THREE.Group();
    const m = mat(pirotin, 0.7); m.flatShading = true;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.33, 0.55, 16), m); base.position.y = 0.275; g.add(base);
    const mc = mat(crema, 0.45, 0.3);
    [[0.42, 0.17, 0.64], [0.31, 0.15, 0.86], [0.19, 0.12, 1.05]].forEach(([R, r, y]) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, 36), mc); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t);
    });
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 18), mc); punta.position.y = 1.22; g.add(punta);
    const c = cereza(); c.scale.setScalar(0.55); c.position.set(0.05, 1.44, 0.05); g.add(c);
    g.userData.alto = 0; return g;
  }

  /* ---------- La bandeja de dos pisos ---------- */
  const losa = mat(0xfff3e6, 0.25, 1), oro = mat(0xc9a27e, 0.3, 0.8);
  const bandeja = new THREE.Group();
  function plato(radio, y) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio * 0.96, 0.12, 64), losa); p.position.y = y;
    const borde = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.055, 10, 72), oro); borde.rotation.x = Math.PI / 2; borde.position.y = y + 0.05;
    bandeja.add(p, borde);
    return y + 0.06; // altura de la superficie
  }
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.16, 48), losa); pie.position.y = -1.75; bandeja.add(pie);
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.2, 24), oro); tallo.position.y = -1.1; bandeja.add(tallo);
  const piso1 = plato(2.3, -0.45);
  const tallo2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.1, 20), oro); tallo2.position.y = 0.15; bandeja.add(tallo2);
  const piso2 = plato(1.3, 0.72);

  function poner(obj, ang, radio, y, esc) {
    obj.scale.setScalar(esc);
    obj.position.set(Math.cos(ang) * radio, y + (obj.userData.alto || 0) * esc, Math.sin(ang) * radio);
    obj.rotation.y = -ang + azar(-0.4, 0.4);
    bandeja.add(obj);
  }
  const ABAJO = [() => macaron(0xf2b8c0, 0xfff3ea), () => cupcake(0x9c625b, 0xfff3ea), () => dona(0xf6a6c1), () => macaron(0xcfe8a9, 0xfff3ea),
                 () => cupcake(0x2e1a16, 0xffd9de), () => dona(0x5a2e22), () => macaron(0xffcf4a, 0x6b3b2a), () => cupcake(0xcfe8a9, 0xfff3ea)];
  ABAJO.forEach((f, i) => poner(f(), i / ABAJO.length * Math.PI * 2, 1.62, piso1, 0.52));
  const ARRIBA_P = [() => macaron(0xf6a6c1, 0xfff3ea), () => dona(0xfff3e0), () => macaron(0xcfe8a9, 0x6b3b2a)];
  ARRIBA_P.forEach((f, i) => poner(f(), i / 3 * Math.PI * 2 + 0.5, 0.82, piso2, 0.45));
  poner(cupcake(0x9c625b, 0xfff3ea), 0, 0, piso2, 0.62);
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2, r = azar(0.4, 2.1);
    chispa(bandeja, new THREE.Vector3(Math.cos(a) * r, piso1 + 0.03, Math.sin(a) * r), ARRIBA);
  }
  escena.add(bandeja);

  // Sombra suave bajo la bandeja
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshBasicMaterial({ color: 0x4a3733, transparent: true, opacity: 0.35 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -1.84; sombra.scale.set(1, 0.6, 1); escena.add(sombra);

  // Postres que dan vueltas alrededor
  const orbita = new THREE.Group();
  [cereza, () => macaron(0xffcf4a, 0x6b3b2a), cereza, () => macaron(0xf6a6c1, 0xfff3ea), () => dona(0xf6a6c1)].forEach((f, i, arr) => {
    const o = f(), a = i / arr.length * Math.PI * 2;
    o.scale.setScalar(0.5);
    o.position.set(Math.cos(a) * 3.1, -0.6 + Math.sin(a * 2) * 0.9, Math.sin(a) * 3.1);
    o.userData.giro = azar(0.6, 1.4);
    orbita.add(o);
  });
  escena.add(orbita);

  /* ---------- Tamaño y cámara ---------- */
  function medir() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // Aleja la cámara si el espacio es angosto, para que la bandeja entre completa
    const base = w < 600 ? 8.6 : 10.5;
    const dist = camara.aspect < 1 ? base / Math.max(camara.aspect, 0.7) : base;
    camara.position.set(0, 2.4, dist);
    camara.updateProjectionMatrix();
  }

  /* ---------- Arrastrar para girar ---------- */
  let vel = quieto ? 0 : 0.25, giroExtra = 0, x0 = null, ultimoX = 0, mouse = { x: 0, y: 0 };
  canvas.addEventListener("pointerdown", (e) => { x0 = ultimoX = e.clientX; canvas.style.cursor = "grabbing"; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = (e.clientY - r.top) / r.height * 2 - 1;
    if (x0 === null) return;
    const dx = e.clientX - ultimoX; ultimoX = e.clientX;
    bandeja.rotation.y += dx * 0.012; vel = dx * 0.6; // al soltar sigue girando con la fuerza del gesto
  });
  const soltar = () => { x0 = null; canvas.style.cursor = ""; };
  canvas.addEventListener("pointerup", soltar); canvas.addEventListener("pointercancel", soltar);
  canvas.addEventListener("pointerleave", () => { mouse.x = 0; mouse.y = 0; });
  let ultimoScroll = window.pageYOffset;
  window.addEventListener("scroll", () => { const y = window.pageYOffset; if (!quieto) giroExtra += (y - ultimoScroll) * 0.004; ultimoScroll = y; }, { passive: true });

  /* ---------- Animación ---------- */
  let antes = performance.now(), t = 0, entrada = 0, visible = true, corriendo = false, primero = true;
  const delta = () => { const a = performance.now(), d = (a - antes) / 1000; antes = a; return Math.min(d, 0.05); };
  const salto = (x) => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const suave = { x: 0, y: 0 };

  function cuadro() {
    corriendo = false;
    if (!visible || document.hidden) return;
    const dt = delta(); t += dt; entrada = quieto ? 1 : Math.min(1, entrada + dt / 0.8);
    if (x0 === null) { vel += ((quieto ? 0 : 0.25) - vel) * Math.min(1, dt * 1.5); bandeja.rotation.y += vel * dt; }
    bandeja.rotation.y += giroExtra; giroExtra *= 0.85;
    bandeja.scale.setScalar(Math.max(0.001, salto(entrada)));
    bandeja.position.y = quieto ? 0 : Math.sin(t * 1.2) * 0.06;
    if (!quieto) orbita.rotation.y -= dt * (0.35 + Math.abs(vel) * 0.3);
    if (!quieto) orbita.children.forEach((o) => { o.rotation.y += dt * o.userData.giro; o.rotation.x += dt * o.userData.giro * 0.5; });
    suave.x += (mouse.x - suave.x) * 0.06; suave.y += (mouse.y - suave.y) * 0.06;
    camara.position.x = suave.x * 0.8;
    camara.lookAt(MIRA.x, MIRA.y - suave.y * 0.2, MIRA.z);
    renderer.render(escena, camara);
    if (primero) { primero = false; stage.classList.add("con-3d"); const h = stage.querySelector(".stage-hint"); if (h) h.hidden = false; }
    pedir();
  }
  function pedir() { if (!corriendo && visible && !document.hidden) { corriendo = true; requestAnimationFrame(cuadro); } }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) { delta(); pedir(); } }).observe(stage);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { delta(); pedir(); } });
  new ResizeObserver(medir).observe(stage);
  medir(); pedir();
}
