/* =========================================================
   Dulce emy · Postres en 3D para la portada (Three.js r185, archivos propios)
   - Donas glaseadas, macarons, cake pops, cupcakes y cerezas hechos con formas simples.
   - Flotan alrededor del texto (no detrás), siguen al mouse y,
     al bajar por la página, se dispersan y giran más rápido.
   - Solo dibuja mientras la portada está en pantalla y la pestaña visible.
   Si algo falla, la portada queda con sus fotos (el canvas sigue invisible).
   ========================================================= */
import * as THREE from "../lib/three/three.module.min.js";

const canvas = document.querySelector(".hero-3d");
const hero = canvas && canvas.closest(".hero");
if (canvas && hero) {
  try { iniciar(); } catch (e) { console.warn("[mesa3d]", e); }
}

function iniciar() {
  const celu = () => window.innerWidth < 900;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celu() ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camara.position.set(0, 0, 14);

  // Luz cálida de pastelería: cielo crema, suelo chocolate, un foco blanco y un contraluz rosado
  escena.add(new THREE.HemisphereLight(0xfff1e6, 0x3d2420, 1.7));
  const foco = new THREE.DirectionalLight(0xffffff, 2.4); foco.position.set(4, 6, 8); escena.add(foco);
  const contra = new THREE.DirectionalLight(0xffb8a8, 1.3); contra.position.set(-6, -3, 3); escena.add(contra);

  /* ---------- Materiales y piezas ---------- */
  const mat = (color, rough = 0.55, brillo = 0) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: brillo, clearcoatRoughness: 0.25 });
  const COLORES_CHISPAS = [0xffffff, 0xffe6a8, 0xb3395c, 0x8fc7b8, 0xf6a6c1, 0x6b3b2a];
  const matsChispa = COLORES_CHISPAS.map((c) => mat(c, 0.4, 0.6));
  const geoChispa = new THREE.CapsuleGeometry(0.028, 0.1, 3, 6);
  const azar = (a, b) => a + Math.random() * (b - a);

  function chispa(grupo, pos, normal) {
    const m = new THREE.Mesh(geoChispa, matsChispa[(Math.random() * matsChispa.length) | 0]);
    m.position.copy(pos);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal.clone().cross(new THREE.Vector3(azar(-1, 1), azar(-1, 1), azar(-1, 1))).normalize());
    grupo.add(m);
  }

  // Dona: masa dorada y glaseado solo en la cara de adelante, con chispas encima
  function dona(glaseado) {
    const g = new THREE.Group();
    const R = 0.62, r = 0.3;
    g.add(new THREE.Mesh(new THREE.TorusGeometry(R, r, 24, 48), mat(0xd99a5f, 0.75)));
    const capa = new THREE.Mesh(new THREE.TorusGeometry(R, r * 1.04, 24, 48), mat(glaseado, 0.3, 1));
    capa.scale.set(1, 1, 0.7); capa.position.z = 0.1; g.add(capa);
    for (let i = 0; i < 28; i++) {
      const u = Math.random() * Math.PI * 2, v = azar(0.25, 1.35);
      const rr = R + r * 1.04 * Math.cos(v);
      const pos = new THREE.Vector3(rr * Math.cos(u), rr * Math.sin(u), r * 1.04 * Math.sin(v) * 0.7 + 0.12);
      chispa(g, pos, new THREE.Vector3(Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)).normalize());
    }
    return g;
  }

  // Macaron: dos tapas redondeadas, el "pie" y el relleno
  function macaron(color, relleno) {
    const g = new THREE.Group();
    const tapa = new THREE.SphereGeometry(0.55, 32, 16);
    const m = mat(color, 0.6, 0.2);
    const arriba = new THREE.Mesh(tapa, m); arriba.scale.set(1, 0.4, 1); arriba.position.y = 0.17;
    const abajo = new THREE.Mesh(tapa, m); abajo.scale.set(1, 0.4, 1); abajo.position.y = -0.17;
    const pie = new THREE.CylinderGeometry(0.57, 0.57, 0.07, 32);
    const p1 = new THREE.Mesh(pie, mat(color, 0.95)); p1.position.y = 0.1;
    const p2 = new THREE.Mesh(pie, mat(color, 0.95)); p2.position.y = -0.1;
    const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.16, 32), mat(relleno, 0.5));
    g.add(arriba, abajo, p1, p2, centro);
    return g;
  }

  // Cake pop: bola bañada con chispas y su palito
  function cakePop(color) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20), mat(color, 0.35, 1)));
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 10), mat(0xfff7f1, 0.8));
    palo.position.y = -0.85; g.add(palo);
    for (let i = 0; i < 22; i++) {
      const n = new THREE.Vector3(azar(-1, 1), azar(-0.3, 1), azar(-1, 1)).normalize();
      chispa(g, n.clone().multiplyScalar(0.43), n);
    }
    return g;
  }

  // Cupcake: pirotín con pliegues, crema en remolino y una cereza arriba
  function cupcake(pirotin, crema) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.33, 0.55, 16), mat(pirotin, 0.7));
    base.material.flatShading = true; base.position.y = -0.35; g.add(base);
    const mc = mat(crema, 0.45, 0.3);
    [[0.42, 0.17, 0.02], [0.31, 0.15, 0.24], [0.19, 0.12, 0.43]].forEach(([R, r, y]) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(R, r, 16, 40), mc);
      t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t);
    });
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 20), mc); punta.position.y = 0.6; g.add(punta);
    const c = cereza(); c.scale.setScalar(0.55); c.position.set(0.05, 0.82, 0.05); g.add(c);
    return g;
  }

  // Cereza: esfera brillante con su tallo curvo
  function cereza() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 18), mat(0xc8213a, 0.2, 1)));
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(0.08, 0.55, 0), new THREE.Vector3(0.28, 0.78, 0.05)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 12, 0.025, 6), mat(0x5d7a2e, 0.7)));
    return g;
  }

  const FABRICA = {
    donaRosa: () => dona(0xf6a6c1), donaChoco: () => dona(0x5a2e22), donaCrema: () => dona(0xfff3e0),
    macRosa: () => macaron(0xf2b8c0, 0xfff3ea), macPista: () => macaron(0xc9dba0, 0xfff3ea), macCrema: () => macaron(0xffe6a8, 0x6b3b2a),
    pop: () => cakePop(0xf2c6c0), popChoco: () => cakePop(0x6b3b2a), cupcake: () => cupcake(0xb3395c, 0xfff3ea), cereza
  };

  /* ---------- Dónde va cada postre (en fracción del ancho/alto visible: -1 a 1) ----------
     En PC el texto ocupa la mitad izquierda, así que los postres van a la derecha y en los bordes.
     En celular van en las esquinas y los costados, más chicos. */
  const PC = [
    ["donaRosa", 0.08, 0.8, -1, 1.1], ["macPista", 0.5, 0.86, 0.5, 0.95], ["cupcake", 0.95, 0.45, 0.5, 1.1],
    ["pop", 0.86, -0.62, 1.2, 1], ["macRosa", 0.3, -0.86, 0, 1], ["cereza", -0.3, -0.9, 1, 1.1],
    ["macCrema", -0.92, 0.86, -1.5, 0.85], ["donaChoco", 0.98, -0.05, -2.5, 1.1], ["cereza", -0.5, 0.95, -2.5, 0.9],
    ["popChoco", 0.62, 0.15, -4, 1], ["donaCrema", -0.95, -0.7, -2, 0.9]
  ];
  const CEL = [
    ["cereza", 0.9, -0.94, 0, 0.65], ["macPista", -0.92, 0.42, -0.5, 0.75], ["pop", 0.93, 0.4, 0, 0.7],
    ["donaRosa", -0.88, 0.95, -1, 0.8], ["cupcake", 0.86, 0.96, 0, 0.75], ["macRosa", 0.05, 0.99, -2.5, 0.8]
  ];

  let piezas = [];
  function armar() {
    piezas.forEach((p) => escena.remove(p.obj));
    piezas = (celu() ? CEL : PC).map(([tipo, nx, ny, z, esc], i) => {
      const obj = FABRICA[tipo]();
      escena.add(obj);
      return {
        obj, nx, ny, z, esc, i,
        fase: Math.random() * Math.PI * 2, giro: azar(0.25, 0.6) * (Math.random() < 0.5 ? -1 : 1),
        rx: tipo.startsWith("mac") ? 0.9 + azar(-0.3, 0.3) : azar(-0.6, 0.6), lado: nx < 0 ? -1 : 1
      };
    });
  }

  /* ---------- Tamaño ---------- */
  let ancho = 0, alto = 0, eraCelu = celu();
  function medir() {
    ancho = hero.clientWidth; alto = hero.clientHeight;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto; camara.updateProjectionMatrix();
    if (celu() !== eraCelu) { eraCelu = celu(); armar(); }
  }
  // Mitad del área visible a una profundidad z (para ubicar los postres en los bordes)
  function mitad(z) {
    const h = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * (camara.position.z - z);
    return { w: h * camara.aspect, h };
  }

  /* ---------- Mouse y scroll ---------- */
  const mouse = { x: 0, y: 0 }, suave = { x: 0, y: 0 };
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = (e.clientY - r.top) / r.height * 2 - 1;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = 0; mouse.y = 0; });

  /* ---------- Animación ---------- */
  let antes = performance.now();
  const delta = () => { const a = performance.now(), d = (a - antes) / 1000; antes = a; return d; };
  let t = 0, visible = true, corriendo = false, entrada = 0, primero = true;
  const rebote = (x) => { const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  function cuadro() {
    corriendo = false;
    if (!visible || document.hidden) return;
    const dt = Math.min(delta(), 0.05);
    t += dt; entrada = Math.min(1, entrada + dt / 0.9);
    suave.x += (mouse.x - suave.x) * 0.06; suave.y += (mouse.y - suave.y) * 0.06;
    const p = Math.min(1, Math.max(0, window.pageYOffset / alto)); // 0 arriba, 1 al terminar la portada
    piezas.forEach((q) => {
      const m = mitad(q.z), prof = (q.z + 5) / 7; // los de adelante se mueven más con el mouse
      const aparece = rebote(Math.min(1, Math.max(0, entrada * 1.6 - q.i * 0.06)));
      q.obj.scale.setScalar(Math.max(0.001, q.esc * aparece));
      q.obj.position.set(
        q.nx * m.w * (1 + p * 0.5) + suave.x * 0.5 * prof + q.lado * p * 1.5,
        -q.ny * m.h + Math.sin(t * 1.1 + q.fase) * 0.18 - suave.y * 0.35 * prof + p * (2 + q.i * 0.35),
        q.z
      );
      q.obj.rotation.y += dt * q.giro * (1 + p * 7);
      q.obj.rotation.z = Math.sin(t * 0.7 + q.fase) * 0.25 + p * q.lado * 1.2;
      q.obj.rotation.x = q.rx + Math.cos(t * 0.6 + q.fase) * 0.15 + suave.y * 0.2;
    });
    camara.position.x = suave.x * 0.4; camara.position.y = -suave.y * 0.25; camara.lookAt(0, 0, 0);
    renderer.render(escena, camara);
    if (primero) { primero = false; hero.classList.add("con-3d"); }
    pedir();
  }
  function pedir() { if (!corriendo && visible && !document.hidden) { corriendo = true; requestAnimationFrame(cuadro); } }

  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) { delta(); pedir(); } }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { delta(); pedir(); } });
  new ResizeObserver(medir).observe(hero);

  armar(); medir(); pedir();
}
