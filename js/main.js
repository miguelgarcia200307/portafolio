(() => {
  "use strict";
  const raiz = document.documentElement;
  const CLAVE = "idioma";
  const $ = (id) => document.getElementById(id);
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (clave) => window.I18N[raiz.lang][clave];
  const crear = (etiqueta, clase, texto) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };

  /* ---------- Idioma ---------- */
  const guardado = (() => { try { return localStorage.getItem(CLAVE); } catch { return null; } })();

  function aplicar(idioma) {
    raiz.lang = idioma;
    document.title = t("meta.titulo");
    document.querySelector('meta[name="description"]').content = t("meta.descripcion");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      const [atributo, clave] = el.dataset.i18nAttr.split(":");
      el.setAttribute(atributo, t(clave));
    });
    $("idioma").textContent = idioma === "es" ? "English" : "Español";
    $("idioma").lang = idioma === "es" ? "en" : "es";
    pintarCertificados();
    pintarEditor();
    document.dispatchEvent(new Event("idioma"));
  }

  $("idioma").addEventListener("click", () => {
    const nuevo = raiz.lang === "es" ? "en" : "es";
    try { localStorage.setItem(CLAVE, nuevo); } catch { /* sin almacenamiento: solo esta visita */ }
    aplicar(nuevo);
  });

  /* ---------- Capturas de las tiendas (js/proyectos.js) ---------- */
  const capturas = window.CAPTURAS || {};
  document.querySelectorAll("[data-captura]").forEach((portada) => {
    const nombre = portada.dataset.captura;
    if (!capturas[nombre]) return;
    const celular = nombre.endsWith("celular");
    const img = crear("img");
    img.alt = "";
    img.width = celular ? 390 : 1440;
    img.height = celular ? 844 : 900;
    if (!portada.closest(".escena")) img.loading = "lazy";
    img.addEventListener("error", () => img.remove());   // si falta el archivo, queda la portada
    img.src = `assets/img/proyectos/${nombre}.webp`;
    portada.append(img);

    const vitrina = portada.closest(".vitrina");          // con captura real, la imagen se describe
    if (vitrina) {
      vitrina.removeAttribute("aria-hidden");
      vitrina.setAttribute("role", "img");
      vitrina.dataset.i18nAttr = `aria-label:${nombre.split("-")[0]}.alt`;
    }
  });

  /* ---------- Certificados (js/certificados.js) ---------- */
  const certificados = window.CERTIFICADOS || [];
  if (certificados.length) document.querySelectorAll("[data-certificados]").forEach((el) => { el.hidden = false; });

  function pintarCertificados() {
    $("certificados-lista").replaceChildren(...certificados.map((certificado) => {
      const { nombre, entidad, fecha, mini, enlace } = certificado;
      const li = crear("li");
      const tarjeta = crear(enlace ? "a" : "div", "certificado");
      if (enlace) {
        tarjeta.href = enlace;
        tarjeta.setAttribute("aria-haspopup", "dialog");
        tarjeta.addEventListener("click", (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // quien pide otra pestaña, la obtiene
          e.preventDefault();
          window.abrirVisor(certificado, tarjeta.querySelector("img"));
        });
      }
      if (mini) {
        tarjeta.append(Object.assign(crear("img"), { alt: "", width: 640, height: 453, loading: "lazy", src: mini }));
      } else {
        const portada = crear("div", "certificado-portada");
        portada.setAttribute("aria-hidden", "true");
        portada.append(crear("span", "", nombre.split(":")[0]));
        tarjeta.append(portada);
      }
      tarjeta.append(
        crear("h3", "", nombre),
        crear("p", "", `${entidad}, ${fecha.slice(0, 4)}`),
        crear("p", enlace ? "certificado-ver" : "", t(enlace ? "cert.ver" : "cert.pendiente"))
      );
      li.append(tarjeta);
      return li;
    }));
  }

  /* ---------- Editor del inicio: se escribe solo una vez ---------- */
  const codigo = {
    es: [["clave", "const "], ["", "miguel = {\n  ciudad: "], ["texto", '"Valledupar"'], ["", ",\n  tiendasVendidas: "], ["valor", "2"],
      ["", ",\n  crea: ["], ["texto", '"tiendas"'], ["", ", "], ["texto", '"bots con IA"'], ["", "],\n  disponible: "], ["valor", "true"], ["", "\n};"]],
    en: [["clave", "const "], ["", "miguel = {\n  city: "], ["texto", '"Valledupar"'], ["", ",\n  storesSold: "], ["valor", "2"],
      ["", ",\n  builds: ["], ["texto", '"stores"'], ["", ", "], ["texto", '"AI bots"'], ["", "],\n  available: "], ["valor", "true"], ["", "\n};"]]
  };
  let escritura = 0;

  function pintarEditor(animar = false) {
    const mia = ++escritura;
    const trozos = codigo[raiz.lang].map(([clase, texto]) => [crear("span", clase && `e-${clase}`), texto]);
    $("editor").replaceChildren(...trozos.map(([span]) => span));
    if (!animar) { trozos.forEach(([span, texto]) => { span.textContent = texto; }); return; }

    const cursor = crear("span", "cursor");
    let i = 0, j = 0;
    (function escribir() {
      if (mia !== escritura) return;
      const [span, texto] = trozos[i];
      span.textContent = texto.slice(0, ++j);
      span.after(cursor);
      if (j >= texto.length) { i++; j = 0; }
      if (i < trozos.length) setTimeout(escribir, 26);
      else setTimeout(() => cursor.remove(), 1500);
    })();
  }

  /* ---------- Las pantallas siguen al cursor ---------- */
  const escena = document.querySelector(".escena");
  const giro = document.querySelector(".giro");
  if (!quieto && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    escena.addEventListener("pointermove", (e) => {
      const r = escena.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      giro.style.transform = `rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg)`;
    });
    escena.addEventListener("pointerleave", () => { giro.style.transform = ""; });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  const aparecen = document.querySelectorAll(".aparece");
  if (quieto) {
    aparecen.forEach((el) => el.classList.add("visible"));
  } else {
    const vigia = new IntersectionObserver((entradas) => {
      entradas.filter((x) => x.isIntersecting).forEach((x) => { x.target.classList.add("visible"); vigia.unobserve(x.target); });
    }, { rootMargin: "0px 0px -8% 0px" });
    aparecen.forEach((el) => vigia.observe(el));
  }

  /* ---------- Menú en pantallas pequeñas ---------- */
  const menu = $("menu");
  const boton = $("abrir-menu");
  const abrir = (si) => { boton.setAttribute("aria-expanded", si); menu.classList.toggle("abierto", si); };
  boton.addEventListener("click", () => abrir(boton.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { abrir(false); boton.focus(); }
  });

  /* ---------- Copiar correo ---------- */
  const copiar = $("copiar");
  copiar.addEventListener("click", async () => {
    let bien = true;
    try { await navigator.clipboard.writeText("devmiguelgarcia@gmail.com"); } catch { bien = false; }
    copiar.textContent = t(bien ? "contacto.copiado" : "contacto.noCopiado");
    setTimeout(() => { copiar.textContent = t("contacto.copiar"); }, 2500);
  });

  aplicar(guardado === "en" ? "en" : "es");
  if (!quieto) {
    escritura++;
    $("editor").replaceChildren();
    setTimeout(() => pintarEditor(true), 900);
  }
})();
