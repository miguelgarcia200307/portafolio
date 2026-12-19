/* Visor de certificados: muestra la imagen en grande sobre el portafolio, sin cambiar de página.
   Acercar: botones, rueda, pellizco, clic en la imagen o teclas + y -. Mover: arrastrar o flechas. Ajustar: tecla 0. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const visor = $("visor");
  const marco = $("visor-marco");
  const img = $("visor-img");
  const MAXIMO = 5;
  const PASO = 1.4;

  let razon = 1;                     // ancho / alto de la imagen
  let base = { ancho: 0, alto: 0 };  // tamaño ajustado al marco (100 %)
  let escala = 1, x = 0, y = 0;

  const t = (clave) => window.I18N[document.documentElement.lang][clave];
  const limitar = (valor, tope) => Math.min(tope, Math.max(-tope, valor));

  function pintar(suave = false) {
    x = limitar(x, Math.max(0, (base.ancho * escala - marco.clientWidth) / 2));
    y = limitar(y, Math.max(0, (base.alto * escala - marco.clientHeight) / 2));
    img.classList.toggle("suave", suave);
    img.style.transform = `translate(${x}px, ${y}px) scale(${escala})`;
    marco.classList.toggle("ampliado", escala > 1);
    $("visor-nivel").textContent = `${Math.round(escala * 100)} %`;
  }

  function ajustar() {
    const estilo = getComputedStyle(marco);
    const ancho = marco.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
    const alto = marco.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
    if (ancho <= 0 || alto <= 0) return;
    base.ancho = Math.min(ancho, alto * razon);
    base.alto = base.ancho / razon;
    img.style.width = `${base.ancho}px`;
    img.style.height = `${base.alto}px`;
    pintar();
  }

  /* Punto de la pantalla medido desde el centro del marco */
  function desdeCentro(clientX, clientY) {
    const r = marco.getBoundingClientRect();
    return [clientX - r.left - r.width / 2, clientY - r.top - r.height / 2];
  }

  /* El punto (px, py) queda quieto mientras cambia la escala */
  function acercar(nueva, px = 0, py = 0, suave = false) {
    nueva = Math.min(MAXIMO, Math.max(1, nueva));
    x = px - (px - x) * (nueva / escala);
    y = py - (py - y) * (nueva / escala);
    escala = nueva;
    pintar(suave);
  }

  /* ---------- Abrir ---------- */
  window.abrirVisor = ({ nombre, entidad, fecha, horas, mini, enlace }, miniatura) => {
    $("visor-nombre").textContent = nombre;
    $("visor-entidad").textContent = entidad;
    $("visor-fecha").textContent = new Intl.DateTimeFormat(document.documentElement.lang === "es" ? "es-CO" : "en-US",
      { dateStyle: "long", timeZone: "UTC" }).format(new Date(fecha));
    $("visor-duracion").hidden = !horas;
    $("visor-horas").textContent = `${horas} ${t("cert.horas")}`;
    $("visor-descargar").href = enlace;

    img.alt = `${t("cert.alt")} ${nombre}, ${entidad}`;
    img.style.backgroundImage = mini ? `url("${mini}")` : "";   // se ve mientras carga la grande
    img.removeAttribute("src");                                 // que no se vea el certificado anterior
    img.src = enlace;
    razon = miniatura?.naturalWidth ? miniatura.naturalWidth / miniatura.naturalHeight : 640 / 453;
    escala = 1; x = 0; y = 0;
    visor.showModal();
    ajustar();
  };
  img.addEventListener("load", () => { razon = img.naturalWidth / img.naturalHeight; ajustar(); });
  new ResizeObserver(ajustar).observe(marco);

  /* ---------- Cerrar: botón, Escape (nativo) o clic fuera ---------- */
  $("visor-cerrar").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
  visor.addEventListener("close", () => { dedos.clear(); marco.classList.remove("moviendo"); });

  /* ---------- Zoom ---------- */
  $("visor-mas").addEventListener("click", () => acercar(escala * PASO, 0, 0, true));
  $("visor-menos").addEventListener("click", () => acercar(escala / PASO, 0, 0, true));

  marco.addEventListener("wheel", (e) => {
    e.preventDefault();
    const pixeles = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    acercar(escala * Math.exp(-pixeles * (e.ctrlKey ? 0.01 : 0.0018)), ...desdeCentro(e.clientX, e.clientY));
  }, { passive: false });

  visor.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const flecha = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
    if (e.key === "+" || e.key === "=") acercar(escala * PASO, 0, 0, true);
    else if (e.key === "-") acercar(escala / PASO, 0, 0, true);
    else if (e.key === "0") acercar(1, 0, 0, true);
    else if (flecha && escala > 1) { x += flecha[0]; y += flecha[1]; pintar(true); }
    else return;
    e.preventDefault();
  });

  /* ---------- Arrastrar con uno, pellizcar con dos ---------- */
  const dedos = new Map();
  let arrastro = false;
  let inicio = [0, 0];

  const medir = () => {
    const [a, b] = [...dedos.values()];
    return { distancia: Math.hypot(a[0] - b[0], a[1] - b[1]), centro: desdeCentro((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) };
  };

  marco.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    if (!dedos.size) { arrastro = false; inicio = [e.clientX, e.clientY]; }
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    marco.setPointerCapture(e.pointerId);
  });

  marco.addEventListener("pointermove", (e) => {
    const antes = dedos.get(e.pointerId);
    if (!antes) return;
    if (dedos.size === 2) {
      const previo = medir();
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      const ahora = medir();
      arrastro = true;
      x += ahora.centro[0] - previo.centro[0];
      y += ahora.centro[1] - previo.centro[1];
      acercar(escala * (ahora.distancia / (previo.distancia || 1)), ...ahora.centro);
      return;
    }
    if (!arrastro && Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) < 5) return;
    arrastro = true;
    marco.classList.add("moviendo");
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    x += e.clientX - antes[0];
    y += e.clientY - antes[1];
    pintar();
  });

  const soltar = (e) => { dedos.delete(e.pointerId); if (!dedos.size) marco.classList.remove("moviendo"); };
  marco.addEventListener("pointerup", soltar);
  marco.addEventListener("pointercancel", soltar);

  /* Un clic acerca a ese punto; otro vuelve al tamaño ajustado. El segundo clic de un doble clic no cuenta. */
  marco.addEventListener("click", (e) => {
    if (arrastro || e.detail > 1) return;
    acercar(escala > 1 ? 1 : 2.5, ...desdeCentro(e.clientX, e.clientY), true);
  });
})();
