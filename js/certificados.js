/* Certificados publicados. Para agregar uno:
   1. Copia en assets/certificados/ una imagen SIN tu número de cédula ni el código QR,
      y una miniatura de 640 px de ancho.
   2. Agrega una línea con el nombre tal como aparece en el certificado.
   "fecha" (año-mes-día) y "horas" salen del propio certificado; si no dice las horas, no las pongas.
   Sin "enlace", la tarjeta se muestra sin descarga. Sin "mini", se dibuja una portada con el nombre.

   La carpeta certificados/ guarda los originales: no se sube al hosting. */
window.CERTIFICADOS = [
  { nombre: "Inteligencia Artificial, nivel básico", entidad: "Talento Tech, MinTIC", fecha: "2026-08-04", horas: 159,
    mini: "assets/certificados/talento-tech-inteligencia-artificial-basico-mini.webp",
    enlace: "assets/certificados/talento-tech-inteligencia-artificial-basico.webp" },
  { nombre: "Análisis de Datos, nivel intermedio", entidad: "Talento Tech, MinTIC", fecha: "2026-08-04", horas: 159,
    mini: "assets/certificados/talento-tech-analisis-de-datos-intermedio-mini.webp",
    enlace: "assets/certificados/talento-tech-analisis-de-datos-intermedio.webp" },
  { nombre: "Programación, nivel básico", entidad: "Talento Tech, MinTIC", fecha: "2024-12-17", horas: 159,
    mini: "assets/certificados/talento-tech-programacion-basica-mini.webp",
    enlace: "assets/certificados/talento-tech-programacion-basica.webp" },

  { nombre: "Power BI Intermedio: Análisis y modelado de datos", entidad: "Santander Open Academy", fecha: "2026-10-20", horas: 8,
    mini: "assets/certificados/santander-power-bi-intermedio-mini.webp",
    enlace: "assets/certificados/santander-power-bi-intermedio.webp" },
  { nombre: "Power BI", entidad: "Santander Open Academy", fecha: "2026-10-20", horas: 8,
    mini: "assets/certificados/santander-power-bi-mini.webp",
    enlace: "assets/certificados/santander-power-bi.webp" },
  { nombre: "Introducción a Ciberseguridad", entidad: "Cisco Networking Academy, Universidad Popular del Cesar", fecha: "2026-05-14",
    mini: "assets/certificados/cisco-ciberseguridad-mini.webp",
    enlace: "assets/certificados/cisco-ciberseguridad.webp" },
  { nombre: "Básico de Derecho de Autor", entidad: "Dirección Nacional de Derecho de Autor", fecha: "2026-11-23", horas: 60,
    mini: "assets/certificados/dnda-derecho-de-autor-mini.webp",
    enlace: "assets/certificados/dnda-derecho-de-autor.webp" },
  { nombre: "Java Foundations", entidad: "Oracle Academy", fecha: "2024-11-18",
    mini: "assets/certificados/oracle-java-foundations-mini.webp",
    enlace: "assets/certificados/oracle-java-foundations.webp" },
  { nombre: "JavaScript desde cero", entidad: "EDteam", fecha: "2024-11-18", horas: 8,
    mini: "assets/certificados/edteam-javascript-mini.webp",
    enlace: "assets/certificados/edteam-javascript.webp" },
  { nombre: "Python desde cero 2023", entidad: "EDteam", fecha: "2024-11-18", horas: 6,
    mini: "assets/certificados/edteam-python-mini.webp",
    enlace: "assets/certificados/edteam-python.webp" },
  { nombre: "HTML desde cero", entidad: "EDteam", fecha: "2022-11-15", horas: 6,
    mini: "assets/certificados/edteam-html-mini.webp",
    enlace: "assets/certificados/edteam-html.webp" }
];
