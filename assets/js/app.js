/* rrc™ — edición de reels: montaje de la página a partir de datos.js, vídeo, visor y movimiento. */
(() => {
  const D = window.DATOS;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conHover = matchMedia("(hover: hover)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };

  /* ---------- formato ---------- */
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const fechaLarga = (iso) => { const [a, m, d] = iso.split("-").map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
  const fechaCorta = (iso) => { const [a, m] = iso.split("-").map(Number); return `${MESES[m - 1]} ${a}`; };
  const miles = (n) => n >= 1e6 ? (n / 1e6).toFixed(2).replace(".", ",").replace(/0$/, "") + " M"
    : n >= 1000 ? (Math.round(n / 100) / 10).toString().replace(".", ",").replace(/,0$/, "") + " mil" : String(n);
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const urlReel = (r) => `https://www.instagram.com/reel/${r.codigo}/`;

  const porCuenta = {};
  for (const r of D.todos) (porCuenta[r.cuenta] ||= []).push(r);
  for (const c in porCuenta) porCuenta[c].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const total = D.todos.reduce((s, r) => s + r.vistas, 0);
  const destacados = (c) => D.destacados.filter((r) => r.cuenta === c);
  const titulos = Object.fromEntries(D.destacados.map((r) => [r.codigo, r.titulo]));

  $$("[data-medido]").forEach((el) => (el.textContent = fechaLarga(D.medido)));
  $$("[data-n-reels]").forEach((el) => (el.textContent = porCuenta.hermetikproject.length));

  let lenis = null;
  const visor = $("#visor"), vv = $("#visor-video");

  /* ---------- vídeo: un <video> perezoso dentro de cada miniatura ---------- */
  const medio = (r, clase) => `
    <span class="${clase}">
      <img src="${r.poster}" alt="" loading="lazy" decoding="async">
      <video muted loop playsinline preload="none" data-src="${r.video}"></video>
    </span>`;
  function reproducir(cont) {
    const v = cont.querySelector("video");
    if (!v || visor.open) return;
    if (!v.src) v.src = v.dataset.src;
    v.play().then(() => v.classList.add("activo")).catch(() => {});
  }
  const parar = (cont) => { const v = cont.querySelector("video"); if (v) v.pause(); };

  /* ---------- portada ---------- */
  const rp = D.destacados.find((r) => r.portada);
  const vp = $("#video-portada");
  vp.poster = rp.poster;
  vp.src = rp.video;
  vp.setAttribute("aria-label", `Reel de ${D.cuentas[rp.cuenta].nombre}: ${rp.titulo}`);
  $("#pie-portada").parentElement.innerHTML =
    `<span>${D.cuentas[rp.cuenta].nombre} · ${rp.titulo.toLowerCase()}</span><span>${miles(rp.vistas)} vistas</span>`;
  if (!quieto) vp.play().catch(() => {});

  // código de barras: el número que lleva debajo es el total de vistas
  (function codigoBarras(svg, semilla) {
    let x = 0, n = semilla % 233280, out = "";
    while (x < 160) {
      n = (n * 9301 + 49297) % 233280;
      const w = 1 + (n % 4), g = 1 + ((n >> 3) % 3);
      if (x + w > 160) break;
      out += `<rect x="${x}" y="0" width="${w}" height="40" fill="currentColor"/>`;
      x += w + g;
    }
    svg.innerHTML = out;
  })($("#codigo-portada"), total);
  $("#cifra-codigo").textContent = String(total);

  /* ---------- datos de cada cliente ---------- */
  $$("[data-cuenta]").forEach((dl) => {
    const rs = porCuenta[dl.dataset.cuenta];
    const suma = rs.reduce((s, r) => s + r.vistas, 0);
    if (rs.length === 1) { dl.remove(); return; } // un solo vídeo: sus vistas ya están en la lámina
    dl.innerHTML = `<div><dt>reels</dt><dd>${rs.length}</dd></div>
      <div><dt>vistas</dt><dd>${miles(suma)}</dd></div>
      <div><dt>el más visto</dt><dd>${miles(Math.max(...rs.map((r) => r.vistas)))}</dd></div>`;
  });

  /* Hermetik: hoja de contactos */
  const herm = destacados("hermetikproject");
  const mejorHerm = Math.max(...herm.map((r) => r.vistas));
  const circulo = `<svg class="circulo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M52 3 C 82 2, 98 20, 97 50 C 96 80, 80 98, 49 97 C 18 96, 3 78, 4 48 C 5 22, 22 5, 58 6"/></svg>`;
  $('[data-lista="hermetikproject"]').append(...herm.map((r, i) => {
    const el = html(`<button class="contacto-foto" type="button">
      <span class="contacto-foto__cab"><span>H—${String(i + 1).padStart(2, "0")}</span><span>${mmss(r.duracion)}</span></span>
      ${medio(r, "contacto-foto__img")}
      <span class="contacto-foto__titulo">${r.titulo}</span>
      <span class="contacto-foto__vistas">${miles(r.vistas)}<small>vistas · ${fechaCorta(r.fecha)}</small></span>
      ${r.vistas === mejorHerm ? circulo : ""}
    </button>`);
    el.setAttribute("aria-label", `Ver «${r.titulo}», Hermetik, ${miles(r.vistas)} vistas`);
    el.addEventListener("click", () => abrirVisor(r));
    return el;
  }));

  /* Xtra2: láminas */
  $('[data-lista="xtra2upv"]').append(...destacados("xtra2upv").map((r, i) => {
    const el = r.principal
      ? html(`<button class="lamina lamina--principal" type="button">
          ${medio(r, "lamina__img")}
          <span class="lamina__datos">
            <span class="lamina__cab"><span>Tráiler · ${mmss(r.duracion)}</span><span>${fechaCorta(r.fecha)}</span></span>
            <span class="lamina__titulo">${r.titulo}</span>
            <span class="lamina__texto">${r.detalle}</span>
            <span class="lamina__vistas">${miles(r.vistas)}<small>vistas</small></span>
          </span>
        </button>`)
      : html(`<button class="lamina" type="button">
          ${medio(r, "lamina__img")}
          <span class="lamina__cab"><span>Lámina ${String(i).padStart(2, "0")}</span><span>${mmss(r.duracion)}</span></span>
          <span class="lamina__titulo">${r.titulo}, ${r.detalle.toLowerCase()}</span>
          <span class="lamina__vistas">${miles(r.vistas)}<small>vistas</small></span>
        </button>`);
    el.setAttribute("aria-label", `Ver «${r.titulo}», Xtra2 UPV, ${miles(r.vistas)} vistas`);
    el.addEventListener("click", () => abrirVisor(r));
    return el;
  }));

  /* tarifas: ejemplo de motion graphics */
  const ext = D.destacados.find((r) => r.extra);
  if (ext) {
    const el = html(`<button class="ejemplo__boton" type="button">
      ${medio(ext, "ejemplo__img")}
      <span class="ejemplo__texto">
        <span class="nota">Ejemplo de motion graphics</span>
        <span class="ejemplo__titulo">${ext.titulo}</span>
        <span class="ejemplo__datos">${miles(ext.vistas)} vistas en ${ext.nombre_cuenta}, animado por código</span>
        <span class="ejemplo__ver">Ver con sonido</span>
      </span>
    </button>`);
    el.setAttribute("aria-label", `Ver «${ext.titulo}», ejemplo de motion graphics, ${miles(ext.vistas)} vistas`);
    el.addEventListener("click", () => abrirVisor(ext));
    $("#ejemplo-motion").append(el);
  }

  /* podrías ser tú: subida real de Hermetik, de diciembre de 2024 a febrero de 2025 */
  (function subida(cont) {
    const rs = porCuenta.hermetikproject.filter((r) => r.fecha < "2025-03");
    const max = Math.max(...rs.map((r) => r.vistas));
    const W = 1000, Hh = 400, paso = W / rs.length;
    const y = (v) => Hh - (v / max) * Hh;
    const mediana = (a) => { const b = [...a].sort((p, q) => p - q); return b[Math.floor(b.length / 2)]; };
    let barras = "", puntos = [];
    rs.forEach((r, i) => {
      const h = Math.max(2, (r.vistas / max) * Hh);
      barras += `<rect x="${(i * paso + paso * 0.2).toFixed(1)}" y="${(Hh - h).toFixed(1)}" width="${(paso * 0.6).toFixed(1)}" height="${h.toFixed(1)}"${r.vistas === max ? ' class="mejor"' : ""}/>`;
      if (i >= 4) puntos.push(`${(i * paso + paso / 2).toFixed(1)},${y(mediana(rs.slice(i - 4, i + 1).map((x) => x.vistas))).toFixed(1)}`);
    });
    const ultMed = mediana(rs.slice(-5).map((x) => x.vistas));
    const pct = (i) => (((i + 0.5) / rs.length) * 100).toFixed(2) + "%";
    const imax = rs.findIndex((r) => r.vistas === max);
    cont.innerHTML = `
      <svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img"
        aria-label="Vistas de los ${rs.length} reels de Hermetik de diciembre de 2024 a febrero de 2025: los primeros rondan las 1.300 vistas y los de febrero pasan de 40.000.">
        ${barras}<polyline class="tendencia" points="${puntos.join(" ")}"/></svg>
      <span class="subida__etiqueta subida__etiqueta--ini" style="left:0;bottom:2%">${miles(rs[0].vistas)}</span>
      <span class="subida__etiqueta subida__etiqueta--max" style="left:${pct(imax)};top:-6px">${miles(max)}</span>
      <span class="subida__etiqueta subida__etiqueta--med" style="right:0;bottom:${((ultMed / max) * 100 + 9).toFixed(1)}%">mediana ${miles(ultMed)}</span>
      <div class="subida__eje nota"><span>dic. 2024</span><span>feb. 2025</span></div>`;
  })($("#subida"));

  /* reproducción: al pasar el ratón (escritorio) o al entrar en pantalla (móvil) */
  const miniaturas = $$(".contacto-foto, .lamina, .ejemplo__boton");
  if (!quieto) {
    if (conHover) {
      miniaturas.forEach((m) => {
        m.addEventListener("pointerenter", () => reproducir(m));
        m.addEventListener("pointerleave", () => parar(m));
        m.addEventListener("focus", () => reproducir(m));
        m.addEventListener("blur", () => parar(m));
      });
    } else if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? reproducir(e.target) : parar(e.target))), { threshold: 0.6 });
      miniaturas.forEach((m) => obs.observe(m));
    }
  }

  /* ---------- visor con sonido ---------- */
  function abrirVisor(r) {
    $$("video").forEach((v) => v !== vv && v.pause());
    visor.classList.toggle("visor--h", r.forma === "h");
    vv.poster = r.poster;
    vv.src = r.video;
    $("#visor-cuenta").textContent = D.cuentas[r.cuenta]?.nombre || r.nombre_cuenta;
    $("#visor-titulo").textContent = r.titulo;
    $("#visor-datos").textContent = `${miles(r.vistas)} vistas · ${fechaLarga(r.fecha)}`;
    $("#visor-enlace").href = urlReel(r);
    visor.showModal();
    lenis?.stop();
    vv.muted = false;
    vv.play().catch(() => {});
  }
  $("#visor-cerrar").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
  visor.addEventListener("close", () => {
    vv.pause(); vv.removeAttribute("src"); vv.load();
    lenis?.start();
    if (!quieto) vp.play().catch(() => {});
  });

  $$("[data-sonido]").forEach((b) => b.addEventListener("click", () => {
    const v = document.getElementById(b.dataset.sonido);
    v.muted = !v.muted;
    if (v.paused) v.play().catch(() => {});
    b.setAttribute("aria-pressed", String(!v.muted));
    b.textContent = v.muted ? "Activar sonido" : "Silenciar";
  }));

  /* ---------- resultados: código de barras de vistas (Hermetik, reel a reel) ---------- */
  const cuentas = Object.keys(D.cuentas);
  const rsB = porCuenta.hermetikproject;
  const totalB = rsB.reduce((s, r) => s + r.vistas, 0);
  const maximo = Math.max(...rsB.map((r) => r.vistas));
  const ANCHO = 1000, ALTO = 300;
  const paso = ANCHO / rsB.length;
  let rects = "";
  const posiciones = [];
  rsB.forEach((r, i) => {
    const x = i * paso, h = Math.max(1.5, (r.vistas / maximo) * ALTO);
    rects += `<rect x="${(x + paso * 0.18).toFixed(2)}" y="${(ALTO - h).toFixed(2)}" width="${(paso * 0.64).toFixed(2)}" height="${h.toFixed(2)}"${r.vistas === maximo ? ' class="mejor"' : ""}/>`;
    posiciones.push({ r, x: x + paso / 2, h });
  });
  // la caída de marzo de 2025: el drop ya estaba vendido
  const iDrop = rsB.findIndex((r) => r.fecha >= "2025-03");
  const drop = iDrop > 0 ? `<div class="barras__drop" style="left:${((iDrop / rsB.length) * 100).toFixed(2)}%">
      <span class="barras__drop-texto">Vendimos ya todo el drop</span>
      <span class="nota">${fechaCorta(rsB[iDrop].fecha)} — ${fechaCorta(rsB[rsB.length - 1].fecha)}</span></div>` : "";
  const barras = $("#barras");
  barras.innerHTML = `
    <div class="barras__plot">
      <svg viewBox="0 0 ${ANCHO} ${ALTO}" preserveAspectRatio="none" role="img"
        aria-label="Vistas de cada uno de los ${rsB.length} reels de Hermetik, de 0 a ${miles(maximo)}. A partir de marzo de 2025 bajan porque el drop ya estaba vendido.">${rects}
        <rect class="zona" x="0" y="0" width="${ANCHO}" height="${ALTO}"/></svg>
      ${drop}
    </div>
    <div class="barras__etiquetas nota"><span style="left:0">Hermetik · ${fechaCorta(rsB[0].fecha)}</span><span style="left:100%;transform:translateX(-100%)">${fechaCorta(rsB[rsB.length - 1].fecha)}</span></div>
    <div class="barras__pie"><span class="barras__total">${totalB.toLocaleString("es-ES").replace(/\./g, " ")}</span><span class="nota">vistas en los ${rsB.length} reels de Hermetik</span></div>
    <div class="globo"></div>`;
  const globo = $(".globo", barras), zona = $(".zona", barras), svgB = $("svg", barras);
  zona.addEventListener("pointermove", (e) => {
    const caja = svgB.getBoundingClientRect();
    const xv = ((e.clientX - caja.left) / caja.width) * ANCHO;
    const p = posiciones.reduce((a, b) => (Math.abs(b.x - xv) < Math.abs(a.x - xv) ? b : a));
    if (Math.abs(p.x - xv) > paso) { globo.style.display = "none"; return; }
    globo.innerHTML = `<b>${miles(p.r.vistas)}</b>${titulos[p.r.codigo] ? titulos[p.r.codigo] + "<br>" : ""}${D.cuentas[p.r.cuenta].nombre}, ${fechaLarga(p.r.fecha)}`;
    globo.style.display = "block";
    globo.style.left = Math.min(Math.max((p.x / ANCHO) * caja.width, 120), caja.width - 120) + "px";
    globo.style.top = (1 - p.h / ALTO) * caja.height + "px";
  });
  zona.addEventListener("pointerleave", () => (globo.style.display = "none"));

  // cifras globales (estimación de todo el trabajo) con «+»: redondas, se leen de un vistazo
  const millones = (n) => { const m = n / 1e6; return `+${String(m).replace(".", ",")} ${m === 1 ? "millón" : "millones"}`; };
  $("#cifras").innerHTML =
    `<div class="cifra--global"><dt>de vistas en todo mi trabajo</dt><dd>${millones(D.global.vistas)}</dd></div>` +
    `<div class="cifra--global"><dt>reels editados</dt><dd>+${D.global.reels}</dd></div>` +
    cuentas.map((c) => {
      const rs = porCuenta[c];
      const n = rs.length === 1 ? "1 tráiler" : `${rs.length} reels`;
      return `<div><dt>${D.cuentas[c].nombre} · ${n}</dt><dd>${miles(rs.reduce((s, r) => s + r.vistas, 0))}</dd></div>`;
    }).join("");


  /* ---------- timecode de la página ---------- */
  const tc = $("#tc");
  const pad = (n) => String(n).padStart(2, "0");
  function timecode(f) {
    const cuadros = Math.round(f * 60 * 30), s = Math.floor(cuadros / 30);
    tc.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(cuadros % 30)}`;
  }
  const progreso = () => { const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? Math.min(1, scrollY / max) : 0; };

  if (quieto || !window.gsap) {
    addEventListener("scroll", () => timecode(progreso()), { passive: true });
    return;
  }

  /* ---------- desplazamiento suave y movimiento ---------- */
  gsap.registerPlugin(ScrollTrigger, SplitText);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const destino = $(a.getAttribute("href"));
      if (!destino) return;
      e.preventDefault();
      lenis.scrollTo(destino);
    }));
  }
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => timecode(s.progress) });

  document.fonts.ready.then(() => {
    /* la portada entra como un plano: sol, título, bloque y reel */
    const poetico = new SplitText(".portada__poetico", { type: "words", mask: "words" });
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(".sol", { scale: 0.6, opacity: 0, duration: 2.2, ease: "power2.out" }, 0)
      .from(poetico.words, { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.15)
      .from(".portada__bloque span", { yPercent: 100, clipPath: "inset(0 0 100% 0)", duration: 1.3, stagger: 0.12 }, 0.35)
      .from(".portada__reel", { y: 60, opacity: 0, duration: 1.4 }, 0.55)
      .from(".portada__entrada, .portada__acciones, .portada__codigo, .portada .nota", { opacity: 0, duration: 1, stagger: 0.06 }, 0.9);

    const scrub = (trigger, start = "top top", end = "bottom top") => ({ trigger, start, end, scrub: true });
    gsap.to(".sol", { yPercent: 40, ease: "none", scrollTrigger: scrub(".portada") });
    gsap.to(".portada__bloque span:first-child", { xPercent: -6, ease: "none", scrollTrigger: scrub(".portada") });
    gsap.to(".portada__bloque span:last-child", { xPercent: 5, ease: "none", scrollTrigger: scrub(".portada") });
    gsap.fromTo(".cliente__lomo", { yPercent: 8 }, { yPercent: -8, ease: "none", scrollTrigger: scrub(".cliente--hermetik", "top bottom") });
    gsap.fromTo(".tarifas__titulo", { xPercent: 4 }, { xPercent: -4, ease: "none", scrollTrigger: scrub(".tarifas", "top bottom", "top top") });
    gsap.fromTo(".contacto__eco", { yPercent: -10 }, { yPercent: 12, ease: "none", scrollTrigger: scrub(".contacto", "top bottom", "bottom bottom") });
    gsap.fromTo(".metodo__trama", { backgroundPositionY: "20%" }, { backgroundPositionY: "80%", ease: "none", scrollTrigger: scrub(".metodo", "top bottom") });

    /* el círculo rojo se dibuja cuando aparece la hoja de contactos */
    $$(".circulo path").forEach((p) => {
      const l = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", scrollTrigger: { trigger: p.closest(".contacto-foto"), start: "top 70%" } });
    });

    /* podrías ser tú: barras y tendencia al aparecer */
    gsap.from("#subida rect", { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, ease: "power3.out", stagger: 0.03, scrollTrigger: { trigger: "#subida", start: "top 75%" } });
    $$("#subida .tendencia").forEach((p) => {
      const l = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.6, delay: 0.5, ease: "power2.inOut", scrollTrigger: { trigger: "#subida", start: "top 75%" } });
    });

    /* el código de resultados crece barra a barra */
    gsap.from("#barras rect:not(.zona)", { scaleY: 0, transformOrigin: "50% 100%", duration: 0.9, ease: "power3.out", stagger: 0.012, scrollTrigger: { trigger: "#barras", start: "top 75%" } });
  });
})();
