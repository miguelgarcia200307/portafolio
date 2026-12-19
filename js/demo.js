/* Demostración de DomiBot: un mensaje se convierte en comanda.
   El código que se ve en pantalla es leerPedido.toString(): el mismo que se ejecuta. */
(() => {
  "use strict";

  const MESA = /(?:mesa|table) (\d{1,3})/i;
  const N = "(?:(\\d+|una?|an?|dos|two|tres|three|cuatro|four|cinco|five|seis|six)\\s+)?";
  const numeros = {
    un: 1, una: 1, a: 1, an: 1, dos: 2, two: 2, tres: 3, three: 3,
    cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6
  };
  const patron = (plato) => new RegExp("(?<![\\p{L}\\d])" + N + plato, "iu");

  const carta = [
    { nombre: { es: "Bandeja paisa", en: "Bandeja paisa" }, patron: patron("bandejas?(?: paisas?)?") },
    { nombre: { es: "Ajiaco", en: "Ajiaco" }, patron: patron("ajiacos?") },
    { nombre: { es: "Pizza", en: "Pizza" }, patron: patron("pizzas?") },
    { nombre: { es: "Limonada", en: "Lemonade" }, patron: patron("(?:limonadas?|lemonades?)") },
    { nombre: { es: "Jugo de maracuyá", en: "Passion fruit juice" }, patron: patron("(?:jugos? de maracuy[aá]|passion ?fruit juices?)") }
  ];

  const ejemplos = {
    es: [
      "Hola, para la mesa 4: 2 bandejas paisas, una limonada y un jugo de maracuyá",
      "Buenas, tres ajiacos y 3 limonadas para llevar",
      "Una pizza y dos limonadas, mesa 12 por favor"
    ],
    en: [
      "Hi, for table 4: 2 bandejas paisas, a lemonade and a passion fruit juice",
      "Hello, three ajiacos and 3 lemonades to go",
      "One pizza and two lemonades, table 12 please"
    ]
  };
  numeros.one = 1;

  function aNumero(texto = "1") {
    return numeros[texto.toLowerCase()] ?? Number(texto);
  }

  function leerPedido(mensaje) {
    const mesa = mensaje.match(MESA)?.[1];
    const platos = [];

    for (const { nombre, patron } of carta) {
      const dato = mensaje.match(patron);
      if (!dato) continue;

      const cantidad = aNumero(dato[1]);
      if (cantidad) platos.push({ cantidad, nombre });
    }

    return { mesa, platos };
  }

  /* ---------- Interfaz ---------- */

  const $ = (id) => document.getElementById(id);
  const formulario = $("demo-form");
  if (!formulario) return;

  const campo = $("demo-mensaje");
  const codigo = $("demo-codigo");
  const filas = $("comanda-filas");
  const destino = $("comanda-destino");
  const pie = $("comanda-pie");
  const anuncio = $("demo-anuncio");
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");

  const idioma = () => (document.documentElement.lang === "en" ? "en" : "es");
  const t = (clave) => window.I18N[idioma()][clave];

  let turno = 0;          // cancela la ejecución anterior si llega otra
  let ejemplo = 0;
  let ultimo = null;      // último pedido leído
  let editado = false;

  /* Pinta el código con colores de sintaxis */
  const fuente = leerPedido.toString().split(/\r?\n/);
  const sangria = Math.min(...fuente.slice(1).filter((l) => l.trim()).map((l) => l.search(/\S/)));
  const TOKENS = /\b(function|const|for|of|if|continue|return)\b|([A-Za-z]\w*)(?=\()|(\d+)|([A-Za-z]\w*)|([^\w]+)/g;

  const lineas = fuente.map((texto, i) => {
    const limpio = i ? texto.slice(sangria) : texto;
    const linea = document.createElement("span");
    linea.className = "linea";
    for (const m of limpio.matchAll(TOKENS)) {
      const clase = m[1] ? "t-clave" : m[2] ? "t-funcion" : m[3] ? "t-numero" : "";
      const trozo = document.createElement("span");
      if (clase) trozo.className = clase;
      trozo.textContent = m[0];
      linea.append(trozo);
    }
    const valor = document.createElement("span");
    valor.className = "valor";
    valor.setAttribute("aria-hidden", "true");
    linea.append(valor, "\n");
    codigo.append(linea);
    return { linea, valor, texto: limpio };
  });
  const L = (trozo) => lineas.find((l) => l.texto.includes(trozo));
  const pasos = {
    mesa: L("const mesa"), ciclo: L("for ("), dato: L("const dato"),
    salto: L("continue"), cantidad: L("const cantidad"), push: L("platos.push"), fin: L("return {")
  };

  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const marcar = (paso) => lineas.forEach((l) => l.linea.classList.toggle("activa", l === paso));
  const limpiarValores = () => lineas.forEach((l) => { l.valor.textContent = ""; });

  function agregarFila({ cantidad, nombre }) {
    const li = document.createElement("li");
    const n = document.createElement("b");
    const p = document.createElement("span");
    n.textContent = cantidad;
    p.textContent = nombre[idioma()];
    li.append(n, p);
    filas.append(li);
  }

  const textoDestino = (pedido) => (pedido.mesa ? `${t("ticket.mesa")} ${pedido.mesa}` : t("ticket.sinMesa"));

  function cerrarComanda(pedido) {
    const hay = pedido.platos.length > 0;
    destino.textContent = textoDestino(pedido);
    pie.textContent = hay ? t("ticket.lista") : t("ticket.vacia");
    anuncio.textContent = hay
      ? `${t("ticket.titulo")}. ${textoDestino(pedido)}: ${pedido.platos.map((p) => `${p.cantidad} ${p.nombre[idioma()]}`).join(", ")}.`
      : t("ticket.vacia");
  }

  function mostrarFinal(pedido) {
    filas.replaceChildren();
    pedido.platos.forEach(agregarFila);
    cerrarComanda(pedido);
  }

  async function ejecutar(mensaje) {
    const mio = ++turno;
    const pedido = leerPedido(mensaje);
    ultimo = pedido;
    limpiarValores();
    anuncio.textContent = "";

    if (sinMovimiento.matches) {
      marcar(null);
      pasos.mesa.valor.textContent = pedido.mesa ?? "undefined";
      mostrarFinal(pedido);
      return;
    }

    /* Repite en cámara lenta lo que leerPedido acaba de hacer */
    filas.replaceChildren();
    pie.textContent = t("ticket.leyendo");
    destino.textContent = "\u00a0";
    const paso = async (cual, valor, ms) => {
      if (mio !== turno) return false;
      marcar(cual);
      if (valor !== undefined) cual.valor.textContent = valor;
      await esperar(ms);
      return mio === turno;
    };

    if (!(await paso(pasos.mesa, pedido.mesa ?? "undefined", 420))) return;
    destino.textContent = textoDestino(pedido);

    for (const plato of carta) {
      const dato = mensaje.match(plato.patron);
      pasos.cantidad.valor.textContent = "";
      if (!(await paso(pasos.ciclo, plato.nombre[idioma()], dato ? 180 : 80))) return;
      if (!(await paso(pasos.dato, dato ? `"${dato[0].slice(0, 20)}"` : "null", dato ? 260 : 80))) return;
      if (!dato) {
        if (!(await paso(pasos.salto, undefined, 70))) return;
        continue;
      }
      const cantidad = aNumero(dato[1]);
      if (!(await paso(pasos.cantidad, cantidad, 200))) return;
      if (cantidad) agregarFila({ cantidad, nombre: plato.nombre });
      if (!(await paso(pasos.push, undefined, 260))) return;
    }

    if (!(await paso(pasos.fin, undefined, 300))) return;
    marcar(null);
    cerrarComanda(pedido);
  }

  const ponerEjemplo = () => { campo.value = ejemplos[idioma()][ejemplo]; editado = false; };

  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    ejecutar(campo.value);
  });
  campo.addEventListener("input", () => { editado = true; });
  campo.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      formulario.requestSubmit();
    }
  });
  $("demo-ejemplo").addEventListener("click", () => {
    ejemplo = (ejemplo + 1) % ejemplos.es.length;
    ponerEjemplo();
    ejecutar(campo.value);
  });

  document.addEventListener("idioma", () => {
    if (!editado) ponerEjemplo();
    if (!ultimo) return;
    turno++;
    marcar(null);
    limpiarValores();
    ultimo = leerPedido(campo.value);
    mostrarFinal(ultimo);
  });

  /* Primera ejecución: una sola vez, cuando la demostración está a la vista */
  ponerEjemplo();
  const vista = new IntersectionObserver((entradas) => {
    if (!entradas.some((x) => x.isIntersecting)) return;
    vista.disconnect();
    setTimeout(() => { if (!ultimo) ejecutar(campo.value); }, sinMovimiento.matches ? 0 : 600);
  }, { threshold: 0.35 });
  vista.observe(codigo);
})();
