(function () {
"use strict";
/* Si algún día se instala analítica, pon aquí su ID (ej. "G-XXXXXXXXXX").
   Mientras esté vacío, la web no carga nada de terceros ni muestra aviso de cookies. */
var ANALYTICS_ID = "";
var KEY = "dulceemy-cookies";
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
function safe(fn, n) { try { fn(); } catch (e) { console.warn("[" + n + "]", e); } }

function initLinks() { $$("a[data-wa],a[data-ext]").forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; }); }

function initReviews() {
  var t = document.querySelector(".rv-track"); if (!t) return;
  var cards = $$(".rv", t); if (!cards.length) return;
  function pos(c) { return c.offsetLeft - cards[0].offsetLeft; }
  function porPaso() { return Math.max(1, Math.floor(t.clientWidth / (cards[0].offsetWidth + 14))); }
  function actual() { var i = 0; cards.forEach(function (c, k) { if (pos(c) <= t.scrollLeft + 2) i = k; }); return i; }
  $$(".rv-btn[data-rv]").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = Math.min(cards.length - 1, Math.max(0, actual() + Number(b.dataset.rv) * porPaso()));
      t.scrollTo({ left: pos(cards[i]), behavior: "smooth" });
    });
  });
}

/* ---- Cookies: rechazar es tan fácil como aceptar; nada se carga sin permiso ---- */
function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
function loadAnalytics() {
  if (!ANALYTICS_ID || window.__gaLoaded) return;
  window.__gaLoaded = true;
  var s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ANALYTICS_ID);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date()); window.gtag("config", ANALYTICS_ID, { anonymize_ip: true });
}
function showBanner() {
  if (document.querySelector(".cookie")) return;
  var base = document.documentElement.getAttribute("data-base") || "";
  var box = document.createElement("div"); box.className = "cookie"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Aviso de cookies");
  box.innerHTML = '<div class="cookie-in"><p>Usamos cookies de analítica solo si lo aceptas, para saber qué partes de la web se usan más. Puedes rechazarlas sin problema. <a href="' + base + 'privacidad/">Más información</a>.</p><div class="cookie-btns"><button type="button" class="cbtn" data-c="no">Rechazar</button><button type="button" class="cbtn" data-c="yes">Aceptar</button></div></div>';
  box.addEventListener("click", function (e) {
    var c = e.target && e.target.getAttribute && e.target.getAttribute("data-c"); if (!c) return;
    var prev = getChoice(); setChoice(c); box.remove();
    if (c === "yes") loadAnalytics(); else if (prev === "yes") location.reload();
  });
  document.body.appendChild(box);
  var first = box.querySelector("button"); if (first) first.focus();
}
function initConsent() {
  if (!ANALYTICS_ID) return;
  $$("[data-cookie-prefs]").forEach(function (b) { b.hidden = false; b.addEventListener("click", showBanner); });
  var c = getChoice();
  if (c === "yes") loadAnalytics(); else if (c === null) showBanner();
}

/* ---- Desplazamiento suave al pulsar los enlaces del menú y los botones que llevan a una sección ---- */
function initSmooth() {
  var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var header = document.querySelector("header");
  var root = document.documentElement;
  var raf = null;
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; root.style.scrollBehavior = ""; } }
  function go(y, done) {
    var start = window.pageYOffset, dist = y - start;
    if (!dist || (mq && mq.matches)) { window.scrollTo(0, y); if (done) done(); return; }
    var dur = Math.min(1400, Math.max(700, Math.abs(dist) * 0.35)), t0 = null;
    root.style.scrollBehavior = "auto";
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      window.scrollTo(0, start + dist * ease(p));
      if (p < 1) { raf = requestAnimationFrame(step); } else { raf = null; root.style.scrollBehavior = ""; if (done) done(); }
    }
    raf = requestAnimationFrame(step);
  }
  ["wheel", "touchstart", "keydown"].forEach(function (ev) { window.addEventListener(ev, stop, { passive: true }); });
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute("href").slice(1); if (!id) return;
    var t = document.getElementById(id); if (!t) return;
    e.preventDefault(); stop();
    var off = header ? header.offsetHeight : 0;
    var y = id === "top" ? 0 : Math.max(0, Math.round(t.getBoundingClientRect().top + window.pageYOffset - off));
    go(y, function () {
      try { history.pushState(null, "", "#" + id); } catch (x) {}
      t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true });
    });
  });
}

/* ---- Menú ☰ en celular: abre y cierra la lista de secciones ---- */
function initMenu() {
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("menu");
  if (!btn || !nav) return;
  function set(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }
  btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); } });
  document.addEventListener("click", function (e) { if (!e.target.closest("header")) set(false); });
}

/* ---- Asistente de packs ----
   Hace 4 preguntas (tipo de evento, personas, dulce/salado, montaje) y recomienda un pack.
   Los packs se leen de la misma página (sección #packs), así si cambias un
   pack en el HTML, el asistente lo usa automáticamente. No muestra precios de packs. Nada se envía a ningún servidor. */
function initBot() {
  var box = document.querySelector("[data-chat]"); if (!box) return;
  var log = box.querySelector(".chat-log"), opts = box.querySelector(".chat-opts");
  var WA = "https://api.whatsapp.com/send?phone=56950543031&text=";
  var MONTAJE_MIN = 150000; // compra mínima para el servicio de montaje

  // Leer los packs desde el HTML: "6 a 10 personas" -> de 6 a 10
  var packs = $$(".pack").map(function (el) {
    var t = el.querySelector("h3").textContent.trim();
    var nums = t.match(/\d+/g) || ["0"];
    // El valor del pack no se muestra: solo se usa para saber si llega a la compra mínima del montaje
    return { nombre: "Pack " + t, min: Number(nums[0]), max: Number(nums[nums.length - 1]),
             valor: Number(el.getAttribute("data-valor")) || 0, detalle: el.querySelector("p").textContent.trim() };
  }).sort(function (a, b) { return a.max - b.max; });
  if (!packs.length) return;

  // Sugerencias según preferencia y tipo de evento (productos y precios de la carta).
  // "k" es una palabra del producto: si el pack ya lo trae, no se sugiere.
  var EXTRA = {
    "Más dulce": [{ t: "Shots de postre (24 unidades, desde $28.000)", k: "shots de postre" }, { t: "Mix dulce premium (50 unidades, $25.000)", k: "mix dulce premium" }],
    "Más salado": [{ t: "Mini churrasco (30 unidades, $30.000)", k: "churrasco" }, { t: "Canapés premium (50 unidades, $30.000)", k: "canapés premium" }]
  };
  var EVENTO = {
    "Cumpleaños": [{ t: "Cake pop personalizado (20 unidades, $18.000)" }, { t: "Cupcake con toppers y crema de color (20 unidades, $17.000)" }],
    "Baby shower": [{ t: "Cake pop personalizado (20 unidades, $18.000)" }, { t: "Cupcake con crema de color (20 unidades, $14.000)" }],
    "Reunión o trabajo": [{ t: "Mechada premium (30 unidades, $35.000)", k: "mechada" }, { t: "Mini brioche de ave (30 unidades, $33.000)", k: "brioche" }],
    "Otro": []
  };
  // Para grupos menores al pack más chico: pedidos sueltos de la carta
  var CHICOS = {
    "Más dulce": ["Mix dulce (50 unidades, $18.000)", "Cake pop (20 unidades, $14.000)"],
    "Más salado": ["Tapaditos (30 unidades, $20.000)", "Canapés simples (50 unidades, $19.000)"],
    "Dulce y salado": ["Tapaditos (30 unidades, $20.000)", "Mix dulce (50 unidades, $18.000)"]
  };
  var r = {};

  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function say(html, me) {
    var m = document.createElement("div"); m.className = "msg" + (me ? " me" : "");
    if (me) m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
  }
  function clear() { opts.innerHTML = ""; }
  function choices(list, cb) {
    clear();
    list.forEach(function (txt) {
      var b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.textContent = txt;
      b.addEventListener("click", function () { say(txt, true); cb(txt); });
      opts.appendChild(b);
    });
    var f = opts.querySelector("button"); if (f && box.dataset.started) f.focus({ preventScroll: true });
  }

  function paso1() {
    r = {};
    say("¡Hola! ¿Te ayudo con tu pedido? Cuéntame qué vas a celebrar.");
    choices(["Cumpleaños", "Baby shower", "Reunión o trabajo", "Otro"], function (v) { r.evento = v; paso2(); });
  }
  function paso2() {
    say("¿Cuántas personas serán, más o menos?");
    clear();
    var f = document.createElement("form"); f.className = "num";
    f.innerHTML = '<input type="number" inputmode="numeric" min="1" max="500" required placeholder="Ej: 25" aria-label="Número de personas"><button class="opt" type="submit">Listo</button>';
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = Math.round(Number(f.querySelector("input").value));
      if (!n || n < 1) return;
      say(n + (n === 1 ? " persona" : " personas"), true); r.personas = n; paso3();
    });
    opts.appendChild(f);
    if (box.dataset.started) f.querySelector("input").focus({ preventScroll: true });
  }
  function paso3() {
    say("¿Qué prefieren tus invitados?");
    choices(["Dulce y salado", "Más dulce", "Más salado"], function (v) { r.gusto = v; paso4(); });
  }
  function paso4() {
    say("¿Quieres que dejemos la mesa armada? (servicio de montaje: despacho, vajilla, decoración y personal)");
    choices(["Sí, con montaje", "No, solo los productos"], function (v) { r.montaje = v.indexOf("Sí") === 0; recomendar(); });
  }

  function lista(items) { return items.length ? "<ul><li>" + items.map(esc).join("</li><li>") + "</li></ul>" : ""; }
  function botones(txt) {
    clear();
    var a = document.createElement("a"); a.className = "btn"; a.href = WA + encodeURIComponent(txt);
    a.target = "_blank"; a.rel = "noopener"; a.textContent = "Pedir por WhatsApp";
    var again = document.createElement("button"); again.type = "button"; again.className = "opt link"; again.textContent = "Empezar de nuevo";
    again.addEventListener("click", function () { log.innerHTML = ""; paso1(); });
    opts.appendChild(a); opts.appendChild(again);
  }

  function recomendar() {
    var n = r.personas, base = "¡Hola, Dulce emy! 😊 Usé el asistente de la web. Evento: " + r.evento + ". Personas: " + n +
      ". Preferencia: " + r.gusto + ". Montaje: " + (r.montaje ? "sí" : "no") + ". ";

    // Menos personas que el pack más chico: no se recomienda un pack
    if (n < packs[0].min) {
      var html = "Para <b>" + n + (n === 1 ? " persona" : " personas") + "</b> no tenemos pack, porque el más chico es de " + packs[0].min + " a " + packs[0].max +
        " personas. Pero armamos pedidos a medida. Por ejemplo:" + lista(CHICOS[r.gusto]);
      if (r.montaje) html += "El servicio de montaje pide una compra mínima de $150.000, así que para un evento de este tamaño no aplica.";
      say(html);
      botones(base + "Quiero cotizar un pedido a medida.");
      return;
    }

    var pack = null, i;
    for (i = 0; i < packs.length; i++) { if (packs[i].max >= n) { pack = packs[i]; break; } }
    var grande = !pack; if (grande) pack = packs[packs.length - 1];
    var det = pack.detalle.toLowerCase();

    var html2 = "Para <b>" + esc(r.evento.toLowerCase()) + "</b> con <b>" + n + " personas</b> te recomiendo:" +
      '<span class="rec"><strong>' + esc(pack.nombre) + "</strong>" + esc(pack.detalle) + "</span>";
    if (grande) html2 += "Como son más de " + pack.max + " personas, este pack es la base y te armamos una cotización a medida con más cantidad.<br>";

    // Sugerencias que el pack todavía no trae
    var extras = (EXTRA[r.gusto] || []).concat(EVENTO[r.evento] || []).filter(function (x) { return !x.k || det.indexOf(x.k) === -1; }).slice(0, 3);
    if (extras.length) html2 += "Para complementar, puedes sumar:" + lista(extras.map(function (x) { return x.t; }));
    if (r.gusto !== "Dulce y salado") html2 += "Los packs vienen armados. Si quieres que quede " + r.gusto.toLowerCase() + ", cambiamos parte de la mezcla: lo conversamos por WhatsApp.<br>";

    if (r.montaje) {
      html2 += pack.valor >= MONTAJE_MIN
        ? "Montaje: desde $80.000 adicional."
        : "Montaje: desde $80.000, con compra mínima de $150.000. Este pack no llega al mínimo, así que te conviene sumar algún extra.";
    }
    say(html2);
    botones(base + "Me interesa el " + pack.nombre + ". ¿Me ayudan a cotizar?");
  }

  // La respuesta nueva se ve completa: si es larga, se muestra desde su comienzo
  new MutationObserver(function () {
    var m = log.lastElementChild; if (!m) return;
    log.scrollTop = m.offsetHeight > log.clientHeight - 24 ? m.offsetTop - 12 : log.scrollHeight;
  }).observe(log, { childList: true });
  box.dataset.started = "1";
  initChef(paso1);
}

/* ---- Botón de la chefcita: abre y cierra el panel del asistente ----
   El globo "Hola, ¿te ayudo con tu pedido?" aparece una sola vez por visita,
   cuando la persona ya bajó de la portada. */
function initChef(start) {
  var chef = document.querySelector("[data-chef]"), panel = document.getElementById("chat-panel");
  if (!chef || !panel) return;
  var tip = chef.querySelector(".chef-tip"), btn = chef.querySelector(".chef-btn"), root = document.documentElement;
  var empezado = false, KEY_TIP = "dulceemy-tip";
  chef.hidden = false;
  function visto() { try { sessionStorage.setItem(KEY_TIP, "1"); } catch (e) {} tip.hidden = true; }
  function yaVisto() { try { return sessionStorage.getItem(KEY_TIP) === "1"; } catch (e) { return false; } }
  function abrir() {
    visto(); panel.hidden = false; root.classList.add("chat-open"); btn.setAttribute("aria-expanded", "true");
    if (!empezado) { empezado = true; start(); }
    var f = panel.querySelector(".chat-opts button, .chat-opts input"); if (f) f.focus({ preventScroll: true });
  }
  function cerrar() {
    panel.hidden = true; root.classList.remove("chat-open"); btn.setAttribute("aria-expanded", "false"); btn.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest("[data-chat-open]");
    if (o) { e.preventDefault(); e.stopPropagation(); abrir(); return; }
    if (e.target.closest && e.target.closest("[data-chat-close]")) cerrar();
  }, true);
  chef.querySelector(".chef-tip-x").addEventListener("click", visto);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) cerrar(); });
  if (!yaVisto()) {
    var hero = document.querySelector(".hero");
    var mostrar = function () {
      if (yaVisto() || !panel.hidden) return;
      if (!hero || window.pageYOffset > hero.offsetHeight * 0.6) { tip.hidden = false; window.removeEventListener("scroll", mostrar); }
    };
    window.addEventListener("scroll", mostrar, { passive: true });
  }
}

/* ---- Movimiento 3D (v11) ----
   Todo se mueve en respuesta al scroll o al mouse; nada parpadea ni hace esperar:
   1) Portada: el título y las 4 fotos se inclinan con el mouse; al bajar, las fotos se dispersan.
   2) Cinta de productos: avanza al bajar.
   3) Fotos del catálogo: se inclinan en 3D según su posición en pantalla, y siguen al mouse.
   4) Tortas: carrusel 3D que se gira arrastrando o con las flechas.
   5) Postres en 3D detrás de la portada (js/mesa3d.js), se cargan después de la página.
   Si el celular o el computador tienen activado "reducir movimiento", no se anima nada. */
function initMotion() {
  var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mq && mq.matches) return;
  var root = document.documentElement;
  root.classList.add("m3d");
  var fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hero = document.querySelector(".hero"), h1 = hero && hero.querySelector("h1");
  var pila = $$(".pila-card"), cinta = document.querySelector(".cinta-fila");
  var ring = initRing();
  var fotos = $$(".gallery .ph").filter(function (ph) { return !ph.closest(".ring-on"); });
  var mouse = { x: 0, y: 0 }, suave = { x: 0, y: 0 };

  // Posición de cada foto de la portada (en anchos de foto) para PC y celular. Igual que en el CSS.
  var BASE_PC = [[-.55, -.4, 0, -10, 16], [.5, -.5, 40, 8, -14], [-.4, .45, 80, 6, 12], [.45, .38, 120, -7, -10]];
  var BASE_CEL = [[-1.05, -.1, 0, -9, 0], [-.36, .08, 40, 4, 0], [.36, -.08, 80, -3, 0], [1.05, .1, 120, 8, 0]];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function frame() {
    var vh = window.innerHeight, y = window.pageYOffset;
    suave.x += (mouse.x - suave.x) * 0.12; suave.y += (mouse.y - suave.y) * 0.12;
    if (hero) {
      var hh = hero.offsetHeight;
      if (y < hh + 50) {
        var p = clamp(y / hh, 0, 1);
        if (h1) { h1.style.setProperty("--tilty", (suave.x * 12).toFixed(2) + "deg"); h1.style.setProperty("--tiltx", (-suave.y * 9).toFixed(2) + "deg"); }
        var pc = window.innerWidth >= 900, base = pc ? BASE_PC : BASE_CEL, w = pila[0] ? pila[0].offsetWidth : 0;
        pila.forEach(function (c, i) {
          var b = base[i], lado = b[0] < 0 ? -1 : 1, abre = 1 + Math.abs(suave.x) * 0.12;
          var x = b[0] * w * abre + lado * p * w * 1.4 + suave.x * (10 + i * 6);
          var yy = b[1] * w - p * w * (0.6 + i * 0.35) + suave.y * (8 + i * 5);
          var rz = b[3] + lado * p * 28, ry = b[4] + suave.x * 14;
          c.style.transform = "translate3d(" + x.toFixed(1) + "px," + yy.toFixed(1) + "px," + b[2] + "px) rotate(" + rz.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg)";
        });
      }
    }
    if (cinta) {
      var r0 = cinta.getBoundingClientRect();
      if (r0.bottom > 0 && r0.top < vh) cinta.style.setProperty("--cx", (-(y * 0.45) % (cinta.scrollWidth / 2)).toFixed(1) + "px");
    }
    fotos.forEach(function (ph) {
      var r = ph.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var t = ((r.top + r.height / 2) - vh / 2) / vh; // -0.5 arriba, 0 al centro, 0.5 abajo
      ph.style.setProperty("--rx", (clamp(t, -0.7, 0.7) * 34).toFixed(1) + "deg");
      ph.querySelector("img").style.setProperty("--py", (t * -24).toFixed(1) + "px");
    });
    if (ring) ring.scroll(vh);
    // Sigue animando mientras el mouse no se asiente
    if (Math.abs(mouse.x - suave.x) > 0.002 || Math.abs(mouse.y - suave.y) > 0.002) pedir();
  }
  var pend = false;
  function pedir() { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; frame(); }); } }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir, { passive: true });

  if (fino && hero) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = (e.clientY - r.top) / r.height * 2 - 1; pedir();
    });
    hero.addEventListener("pointerleave", function () { mouse.x = 0; mouse.y = 0; pedir(); });
  }
  // Inclinación al pasar el mouse por fotos y packs
  if (fino) {
    $$(".gallery .ph, .pack").forEach(function (el) {
      if (el.closest(".ring-on")) return;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--hx", (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(1) + "deg");
        el.style.setProperty("--hy", (-((e.clientY - r.top) / r.height - 0.5) * 12).toFixed(1) + "deg");
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--hx", "0deg"); el.style.setProperty("--hy", "0deg"); });
    });
  }
  frame();
  cargar3D();
}

/* ---- Carrusel 3D de tortas ----
   Las 6 fotos se ponen en un anillo. Se gira con las flechas, arrastrando, y un poco al bajar. */
function initRing() {
  var g = document.querySelector(".gallery.tortas"), ctrl = document.querySelector(".ring-ctrl");
  if (!g || !ctrl) return null;
  var items = $$(".ph", g), n = items.length; if (n < 3) return null;
  var paso = 360 / n, inner = document.createElement("div");
  inner.className = "ring-in";
  items.forEach(function (it) { inner.appendChild(it); });
  g.appendChild(inner); g.classList.add("ring-on"); ctrl.hidden = false;
  var radio = 0, meta = 0, actual = 0, extra = 0, anim = null;

  function medir() {
    var w = inner.offsetWidth;
    radio = Math.round((w / 2 + 14) / Math.tan(Math.PI / n));
    items.forEach(function (it, i) { it.style.transform = "rotateY(" + (i * paso) + "deg) translateZ(" + radio + "px)"; });
    pintar();
  }
  function pintar() {
    var total = actual + extra;
    inner.style.transform = "translateZ(" + (-radio) + "px) rotateY(" + total.toFixed(2) + "deg)";
    items.forEach(function (it, i) {
      var a = (i * paso + total) * Math.PI / 180;
      it.style.setProperty("--dim", ((1 - Math.cos(a)) * 0.35).toFixed(2));
    });
  }
  function animar() {
    actual += (meta - actual) * 0.14;
    if (Math.abs(meta - actual) < 0.05) { actual = meta; anim = null; } else anim = requestAnimationFrame(animar);
    pintar();
  }
  function ir(m) { meta = m; if (!anim) anim = requestAnimationFrame(animar); }
  $$("[data-ring]", ctrl).forEach(function (b) {
    b.addEventListener("click", function () { ir(Math.round(meta / paso) * paso - Number(b.dataset.ring) * paso); });
  });
  // Arrastrar con el dedo o el mouse (el scroll vertical del celular sigue funcionando)
  var x0 = null, m0 = 0;
  g.addEventListener("pointerdown", function (e) { x0 = e.clientX; m0 = meta; g.classList.add("drag"); try { g.setPointerCapture(e.pointerId); } catch (x) {} });
  g.addEventListener("pointermove", function (e) { if (x0 === null) return; ir(m0 + (e.clientX - x0) * 0.35); });
  function soltar() { if (x0 === null) return; x0 = null; g.classList.remove("drag"); ir(Math.round(meta / paso) * paso); }
  g.addEventListener("pointerup", soltar); g.addEventListener("pointercancel", soltar);
  window.addEventListener("resize", medir, { passive: true });
  medir();
  return {
    scroll: function (vh) {
      var r = g.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      extra = -(((r.top + r.height / 2) - vh / 2) / vh) * 40; // se endereza cuando las tortas están al centro
      pintar();
    }
  };
}

/* ---- Postres 3D: se cargan cuando la página ya terminó de cargar, y solo si el equipo puede ---- */
function cargar3D() {
  var c = document.querySelector(".hero-3d"); if (!c) return;
  var con = navigator.connection; if (con && con.saveData) return;
  try { var gl = document.createElement("canvas").getContext("webgl2"); if (!gl) return; } catch (e) { return; }
  function go() { var s = document.createElement("script"); s.type = "module"; s.src = "js/mesa3d.js?v=11"; document.body.appendChild(s); }
  if (document.readyState === "complete") setTimeout(go, 150); else window.addEventListener("load", function () { setTimeout(go, 150); });
}

/* ---- Botones flotantes: en celular se esconden al bajar y vuelven al subir ---- */
function initFab() {
  var root = document.documentElement, last = window.pageYOffset, pend = false;
  function frame() {
    pend = false;
    var y = window.pageYOffset, dy = y - last; last = y;
    var alFinal = y + window.innerHeight > root.scrollHeight - 500;
    if (y < 300 || alFinal || dy < -2) root.classList.remove("fab-quiet");
    else if (dy > 2) root.classList.add("fab-quiet");
  }
  window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(frame); } }, { passive: true });
}

function boot() {
  safe(initLinks, "initLinks"); safe(initReviews, "initReviews"); safe(initConsent, "initConsent"); safe(initSmooth, "initSmooth"); safe(initMenu, "initMenu"); safe(initBot, "initBot"); safe(initMotion, "initMotion"); safe(initFab, "initFab");
  document.documentElement.classList.add("is-ready");
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
