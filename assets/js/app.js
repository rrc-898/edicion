/* rrc. edición de reels: escaparate, gráfica, visor y la página como línea de tiempo */
(() => {
  const D = window.DATOS;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const crear = (tag, attrs = {}, html = "") => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (html) el.innerHTML = html;
    return el;
  };

  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
    "septiembre", "octubre", "noviembre", "diciembre"];
  const fechaLarga = (iso) => { const [a, m, d] = iso.split("-").map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
  const fechaCorta = (iso) => { const [a, m] = iso.split("-").map(Number); return `${MESES[m - 1]} de ${a}`; };
  const miles = (n) => n >= 1e6 ? (n / 1e6).toFixed(2).replace(".", ",").replace(/0$/, "") + " M"
    : n >= 1000 ? (Math.round(n / 100) / 10).toString().replace(".", ",").replace(/,0$/, "") + " mil"
    : String(n);
  const urlReel = (r) => `https://www.instagram.com/reel/${r.codigo}/`;
  const urlCuenta = (c) => `https://www.instagram.com/${c}/`;

  const porCuenta = {};
  for (const r of D.todos) (porCuenta[r.cuenta] ||= []).push(r);
  for (const c in porCuenta) porCuenta[c].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const total = D.todos.reduce((s, r) => s + r.vistas, 0);
  const maximo = Math.max(...D.todos.map((r) => r.vistas));
  const titulos = Object.fromEntries(D.destacados.map((r) => [r.codigo, r.titulo]));

  document.querySelectorAll("[data-medido]").forEach((el) => (el.textContent = fechaLarga(D.medido)));
  const cifraTotal = $('[data-cifra="total"]');
  if (cifraTotal) cifraTotal.textContent = miles(total);

  /* ---------- escaparate por cliente ---------- */
  const clientes = $("#clientes");
  for (const [cuenta, info] of Object.entries(D.cuentas)) {
    const reels = porCuenta[cuenta] || [];
    const suma = reels.reduce((s, r) => s + r.vistas, 0);
    const mejor = Math.max(...reels.map((r) => r.vistas));
    const bloque = crear("article", { class: "cliente", "data-color": info.color, "aria-label": info.nombre });
    bloque.innerHTML = `
      <header class="cliente__cabecera">
        <h3 class="cliente__nombre">${info.nombre}</h3>
        <p class="cliente__tipo">${info.tipo}<a href="${urlCuenta(cuenta)}" target="_blank" rel="noopener">@${cuenta}</a></p>
        <p class="cliente__datos">
          <span><b>${reels.length}</b>reels</span>
          <span><b>${miles(suma)}</b>vistas</span>
          <span><b>${miles(mejor)}</b>el más visto</span>
        </p>
      </header>`;
    const piezas = D.destacados.filter((r) => r.cuenta === cuenta);
    for (const forma of ["v", "h"]) {
      const grupo = piezas.filter((r) => r.forma === forma);
      if (!grupo.length) continue;
      const mosaico = crear("div", { class: `mosaico mosaico--${forma}` });
      for (const r of grupo) mosaico.append(pieza(r));
      bloque.append(mosaico);
    }
    clientes.append(bloque);
  }

  function pieza(r) {
    const b = crear("button", { class: `pieza pieza--${r.forma}`, type: "button",
      "aria-label": `Ver «${r.titulo}», ${D.cuentas[r.cuenta].nombre}, ${miles(r.vistas)} vistas` });
    b.innerHTML = `
      <span class="pieza__medio">
        <img src="${r.poster}" alt="" loading="lazy" decoding="async">
        <video muted loop playsinline preload="none" data-src="${r.video}"></video>
        <span class="pieza__ver" aria-hidden="true">Ver con sonido</span>
      </span>
      <span class="pieza__info">
        <span class="pieza__titulo">${r.titulo}</span>
        <span class="pieza__fecha">${fechaCorta(r.fecha)}</span>
        <span class="pieza__vistas"><b>${miles(r.vistas)}</b>vistas</span>
      </span>`;
    b.addEventListener("click", () => abrirVisor(r));
    return b;
  }

  /* reproducir en silencio solo lo que está en pantalla */
  if (!quieto && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        const v = e.target.querySelector("video");
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          v.play().then(() => v.classList.add("activo")).catch(() => {});
        } else {
          v.pause();
        }
      }
    }, { threshold: 0.55 });
    document.querySelectorAll(".pieza").forEach((p) => obs.observe(p));
  }

  /* ---------- visor con sonido ---------- */
  const visor = $("#visor"), vv = $("#visor-video");
  function abrirVisor(r) {
    document.querySelectorAll(".pieza video").forEach((v) => v.pause());
    visor.classList.toggle("visor--h", r.forma === "h");
    vv.src = r.video;
    vv.poster = r.poster;
    $("#visor-cuenta").textContent = D.cuentas[r.cuenta].nombre;
    $("#visor-titulo").textContent = r.titulo;
    $("#visor-datos").textContent = `${miles(r.vistas)} vistas · ${fechaLarga(r.fecha)}`;
    $("#visor-enlace").href = urlReel(r);
    visor.showModal();
    vv.muted = false;
    vv.play().catch(() => {});
  }
  const cerrarVisor = () => visor.close();
  $("#visor-cerrar").addEventListener("click", cerrarVisor);
  visor.addEventListener("click", (e) => { if (e.target === visor) cerrarVisor(); });
  visor.addEventListener("close", () => {
    vv.pause(); vv.removeAttribute("src"); vv.load();
    document.querySelectorAll(".pieza video.activo").forEach((v) => {
      const r = v.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {});
    });
  });

  /* ---------- resultados ---------- */
  const cifras = $("#cifras");
  cifras.innerHTML = `<div class="cifras__total"><b>${miles(total)}</b>vistas en ${D.todos.length} reels</div>` +
    Object.entries(D.cuentas).map(([c, info]) => {
      const rs = porCuenta[c];
      const media = Math.round(rs.reduce((s, r) => s + r.vistas, 0) / rs.length);
      return `<div><b>${miles(media)}</b>de media por reel en ${info.nombre}</div>`;
    }).join("");

  const escala = Math.ceil(maximo / 50000) * 50000; // 150 mil
  const grafica = $("#grafica");
  const eje = crear("div", { class: "eje", "aria-hidden": "true" });
  const paneles = crear("div", { class: "paneles", role: "img",
    "aria-label": `Vistas de cada reel por cuenta, de 0 a ${miles(escala)}. Los datos están en la tabla de debajo.` });
  const guias = crear("div", { class: "paneles__guias" });
  for (let v = escala; v >= 0; v -= 50000) {
    const y = (1 - v / escala) * 100;
    eje.append(crear("span", { style: `bottom:${100 - y}%` }, v ? miles(v) : "0"));
    guias.append(crear("i", { style: `top:${y}%` }));
  }
  paneles.append(guias);
  const globo = crear("div", { class: "globo" });
  for (const [c, info] of Object.entries(D.cuentas)) {
    const rs = porCuenta[c];
    const panel = crear("div", { class: "panel", style: `flex:${rs.length}` });
    for (const r of rs) {
      const barra = crear("span", { class: `barra barra--${info.color}`, style: `height:${Math.max(0.6, (r.vistas / escala) * 100)}%` });
      barra.addEventListener("pointerenter", () => {
        const pr = paneles.getBoundingClientRect(), br = barra.getBoundingClientRect();
        globo.innerHTML = `<b>${miles(r.vistas)}</b> vistas<br>${titulos[r.codigo] ? titulos[r.codigo] + "<br>" : ""}${info.nombre}, ${fechaLarga(r.fecha)}`;
        globo.style.display = "block";
        const x = Math.min(Math.max(br.left + br.width / 2 - pr.left, 110), pr.width - 110);
        globo.style.left = x + eje.offsetWidth + "px";
        globo.style.top = br.top - pr.top + "px";
      });
      barra.addEventListener("pointerleave", () => (globo.style.display = "none"));
      if (titulos[r.codigo]) barra.classList.add("destacada");
      panel.append(barra);
    }
    panel.append(crear("p", { class: "panel__nombre" }, `${info.nombre} <span>${rs.length} reels</span>`));
    paneles.append(panel);
  }
  grafica.append(eje, paneles, crear("div", { class: "grafica__pie" }), globo);

  $("#tabla").innerHTML = `<table><thead><tr><th>Cuenta</th><th>Publicado</th><th>Vistas</th></tr></thead><tbody>${
    Object.keys(D.cuentas).flatMap((c) => porCuenta[c].map((r) =>
      `<tr><td>${D.cuentas[c].nombre}</td><td><a href="${urlReel(r)}" target="_blank" rel="noopener">${fechaLarga(r.fecha)}</a></td><td>${r.vistas.toLocaleString("es-ES")}</td></tr>`)).join("")
  }</tbody></table>`;

  /* ---------- reel de portada ---------- */
  const vp = $("#video-portada"), avance = $("#avance-portada"), tcp = $("#tc-portada");
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  vp.addEventListener("timeupdate", () => {
    if (!vp.duration) return;
    avance.style.width = (vp.currentTime / vp.duration) * 100 + "%";
    tcp.textContent = `${mmss(vp.currentTime)} / ${mmss(vp.duration)}`;
  });
  if (!quieto) vp.play().catch(() => {});
  document.querySelectorAll("[data-sonido]").forEach((b) => b.addEventListener("click", () => {
    const v = document.getElementById(b.dataset.sonido);
    v.muted = !v.muted;
    if (v.paused) v.play().catch(() => {});
    b.setAttribute("aria-pressed", String(!v.muted));
    b.textContent = v.muted ? "Activar sonido" : "Silenciar";
  }));

  /* ---------- titulares que llenan el ancho ---------- */
  function ajustar() {
    document.querySelectorAll("[data-ajustar]").forEach((el) => {
      el.style.fontSize = "";
      const cs = getComputedStyle(el);
      const libre = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const rango = document.createRange();
      rango.selectNodeContents(el);
      const ancho = rango.getBoundingClientRect().width;
      if (ancho > 0) el.style.fontSize = (parseFloat(cs.fontSize) * libre / ancho) * 0.995 + "px";
    });
    // el negro de la columna del reel acaba donde acaba la franja negra del titular
    const negra = $(".linea--negra"), reel = $(".portada__reel");
    if (negra && reel) reel.style.setProperty("--corte", Math.max(0, negra.getBoundingClientRect().bottom - reel.getBoundingClientRect().top) + "px");
  }
  ajustar();
  document.fonts.ready.then(ajustar);
  addEventListener("resize", ajustar);

  /* ---------- la página como línea de tiempo ---------- */
  const playhead = $("#playhead"), tc = $("#tc");
  const DURACION = 60, FPS = 30; // la página "dura" un minuto
  const pad = (n) => String(n).padStart(2, "0");
  let pendiente = false;
  function pintar() {
    pendiente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = max > 0 ? Math.min(1, scrollY / max) : 0;
    playhead.style.width = f * 100 + "%";
    const cuadros = Math.round(f * DURACION * FPS);
    const s = Math.floor(cuadros / FPS);
    tc.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(cuadros % FPS)}`;
  }
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener("resize", pintar);
  pintar();
})();
