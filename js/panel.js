/* ==========================================================
   ABYSS — Panel (panel.html)
   ----------------------------------------------------------
   Mismo diseño que Abyss Suite: cabecera grande, franjas con
   un botón, grupos con su título y tarjetas divididas por líneas.
   Los formularios se abren en ventanas (css/cuenta.css).
   1. Arranque y menú (cada rol ve lo suyo)
   2. Piezas (cabecera, franja, grupo, tarjeta)
   3. Estadísticas            (equipo de Abyss)
   4. Novedades               (equipo de Abyss)
   5. Cotizaciones            (equipo de Abyss: licencias, PDF y códigos)
   6. Institutos              (equipo de Abyss)
   7. Cuentas de un instituto (admin: equipo de Abyss; instituto y administración: el suyo)
      con el estado de cada membresía y Activar código (el instituto escribe el código)
   7b. Licencias              (instituto y administración: sus códigos y su estado)
   7c. Historial              (instituto: licencias terminadas, compras y pagos;
                               maestro o alumno: sus comprobantes)
   8. Mi cuenta               (todos)
   9. Ventanas (formulario, confirmar, contraseña) y avisos
   Los datos vienen de /api (functions/api) con la sesión de js/cuenta.js.
   ========================================================== */

(() => {
  "use strict";

  const $ = (s, raiz = document) => raiz.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pedir = (...a) => AbyssCuenta.pedir(...a);
  const programa = (id) => PROGRAMAS.find((p) => p.id === id);
  const numero = (n) => Number(n || 0).toLocaleString("es");
  const plural = (n, uno, varios) => `${numero(n)} ${n === 1 ? uno : varios}`;
  const fecha = (f) => (f ? new Date(f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "nunca");

  const ICONO_FLECHA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const ICONO_MAS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
  const ICONOS = {
    estadisticas: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>`,
    novedades: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.9 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>`,
    cotizaciones: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>`,
    historial: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4"/><path d="M12 7.5V12l3 2"/></svg>`,
    licencias: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/></svg>`,
    institutos: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>`,
    cuentas: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.8.8 3 2.6 3.5 5.4"/></svg>`,
    "mi-cuenta": `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`,
  };

  // quien: equipo (admin y desarrollador), admin, instituto (instituto y administración),
  // miembro (todas las cuentas de un instituto) o todos
  const VISTAS = {
    estadisticas: { titulo: "Estadísticas", dibujar: vistaEstadisticas, quien: "equipo" },
    novedades: { titulo: "Novedades", dibujar: vistaNovedades, quien: "equipo" },
    cotizaciones: { titulo: "Cotizaciones", dibujar: vistaCotizaciones, quien: "equipo" },
    institutos: { titulo: "Institutos", dibujar: vistaInstitutos, quien: "equipo" },
    cuentas: { titulo: "Equipo de Abyss", dibujar: (d) => vistaCuentas(d), quien: "admin" },
    "mi-instituto": { titulo: "Mi instituto", dibujar: (d) => vistaCuentas(d), quien: "instituto", icono: "institutos" },
    licencias: { titulo: "Licencias", dibujar: (d) => vistaLicencias(d), quien: "instituto" },
    historial: { titulo: "Historial", dibujar: (d) => vistaHistorial(d), quien: "miembro" },
    "mi-cuenta": { titulo: "Mi cuenta", dibujar: vistaMiCuenta, quien: "todos" },
  };
  const esEquipo = (u) => u.rol === "admin" || u.rol === "desarrollador";
  const esDelInstituto = (u) => u.rol === "instituto" || u.rol === "administracion";
  const puedeVer = (v) => v.quien === "todos" || (v.quien === "equipo" && esEquipo(usuario))
    || (v.quien === "admin" && usuario.rol === "admin") || (v.quien === "instituto" && esDelInstituto(usuario))
    || (v.quien === "miembro" && !esEquipo(usuario));
  const vistaInicial = () => (esEquipo(usuario) ? "estadisticas" : esDelInstituto(usuario) ? "mi-instituto" : "mi-cuenta");

  let usuario = null;


  /* 1. ARRANQUE Y MENÚ ===================================== */
  // Se espera a que termine de cargar este archivo: la sesión puede avisar antes
  // de que existan las piezas del panel (y quedaba en blanco)
  AbyssCuenta.alCambiar((estado) => queueMicrotask(() => {
    const antes = usuario?.id;
    usuario = estado.usuario && !estado.usuario.cambiarContrasena ? estado.usuario : null;
    if (!usuario) {
      $("#lateral-nav").innerHTML = "";
      $("#barra-ruta").textContent = "Panel";
      $("#contenido").innerHTML = `
        ${cabecera("Abyss", "Panel", "El espacio de trabajo del equipo de Abyss y de cada instituto.")}
        ${franja("Entra con la cuenta que te dio <strong>Abyss</strong> o tu instituto.", "Iniciar sesión", "data-entrar")}`;
      $("[data-entrar]").addEventListener("click", () => AbyssCuenta.abrir());
      AbyssCuenta.abrir();
      return;
    }
    if (antes !== usuario.id) {
      dibujarMenu();
      mostrar();
    }
  }));

  function dibujarMenu() {
    const enlaces = Object.entries(VISTAS)
      .filter(([, v]) => puedeVer(v))
      .map(([id, v]) => `
        <a class="lateral__enlace" href="#${id}" data-ruta="${id}">
          ${ICONOS[v.icono || id]}
          <span class="lateral__texto">${v.titulo}</span>
        </a>`).join("");
    $("#lateral-nav").innerHTML = `<section class="lateral__grupo"><h2 class="lateral__titulo">${esc(usuario.instituto)}</h2>${enlaces}</section>`;
  }

  function mostrar() {
    if (!usuario) return;
    // #institutos/5 → las cuentas de ese instituto; #licencias/5 → sus licencias (equipo de Abyss)
    const [ruta, extra] = location.hash.replace(/^#/, "").split("/");
    let id = ruta || vistaInicial();
    const delEquipo = esEquipo(usuario) && extra && (id === "licencias" || id === "historial");
    if (!VISTAS[id] || (!puedeVer(VISTAS[id]) && !delEquipo)) id = vistaInicial();
    document.querySelectorAll("[data-ruta]").forEach((a) => a.classList.toggle("activo", a.dataset.ruta === id));
    $("#barra-ruta").innerHTML = `Panel <span>/</span> ${VISTAS[id].titulo}`;
    document.title = `${VISTAS[id].titulo} — Panel de Abyss`;
    $("#contenido").scrollTop = 0;
    $("#app").classList.remove("menu-abierto");
    if (id === "institutos" && extra) vistaCuentas($("#contenido"), Number(extra));
    else if (delEquipo) (id === "licencias" ? vistaLicencias : vistaHistorial)($("#contenido"), Number(extra));
    else VISTAS[id].dibujar($("#contenido"));
  }

  window.addEventListener("hashchange", mostrar);
  $("#plegar").addEventListener("click", () => $("#app").classList.toggle("plegado"));
  $("#abrir-menu").addEventListener("click", () => $("#app").classList.toggle("menu-abierto"));


  /* 2. PIEZAS (las mismas de Abyss Suite) ================== */
  // Cabecera: como "¿Qué vas a crear hoy?"
  const cabecera = (etiqueta, titulo, texto) => `
    <section class="bienvenida">
      <p class="etiqueta">${etiqueta}</p>
      <h1>${titulo}</h1>
      ${texto ? `<p>${texto}</p>` : ""}
    </section>`;

  // Franja con texto y un botón blanco: como "Descargar Abyss Suite"
  const franja = (texto, boton, atributo, icono = ICONO_FLECHA, clase = "") => `
    <div class="panel-franja ${clase}">
      <p>${texto}</p>
      ${boton ? `<button class="boton-abrir" type="button" ${atributo}>${boton} ${icono}</button>` : ""}
    </div>`;

  // Grupo: título con su número (como "Programas 9") y lo que va dentro
  const grupo = (titulo, cuenta, dentro, extra = "") => `
    <section class="panel-grupo">
      <h2 class="panel-grupo__titulo">
        <span>${titulo}</span>${cuenta === null ? "" : `<span class="panel-grupo__numero">${numero(cuenta)}</span>`}
        ${extra}
      </h2>
      ${dentro}
    </section>`;

  // Tarjeta: como las de los programas en el inicio de la suite
  const tarjeta = ({ acento = "#8a8a8a", arriba = ["", ""], imagen, inicial, titulo, subtitulo, texto, acciones = "", clase = "", datos = "" }) => `
    <article class="herramienta panel-tarjeta ${clase}" style="--acento:${acento}" ${datos}>
      <header class="herramienta__arriba"><span>${arriba[0]}</span><span>${arriba[1]}</span></header>
      <div class="herramienta__titulo">
        ${imagen ? `<img src="${imagen}" alt="">` : `<span class="panel-inicial" aria-hidden="true">${esc((inicial || "?").slice(0, 1).toUpperCase())}</span>`}
        <div><h3>${titulo}</h3>${subtitulo ? `<p>${subtitulo}</p>` : ""}</div>
      </div>
      ${texto ? `<p class="herramienta__descripcion">${texto}</p>` : ""}
      ${acciones ? `<footer class="herramienta__abrir panel-tarjeta__acciones">${acciones}</footer>` : ""}
    </article>`;

  const vacio = (texto) => `<p class="panel-vacio">${texto}</p>`;
  const cargando = (donde) => (donde.innerHTML = `<p class="panel-vacio">Cargando…</p>`);
  const fallo = (donde, titulo, e) => (donde.innerHTML = cabecera("Panel", titulo) + vacio(esc(e.message)));


  /* 3. ESTADÍSTICAS ======================================== */
  let diasElegidos = 30;

  async function vistaEstadisticas(donde) {
    cargando(donde);
    let d;
    try {
      d = await pedir(`/estadisticas?dias=${diasElegidos}`);
    } catch (e) {
      return fallo(donde, "Estadísticas", e);
    }
    const suma = (lista, evento, prog) => lista
      .filter((f) => f.evento === evento && (prog === undefined || f.programa === prog))
      .reduce((s, f) => s + f.total, 0);
    const periodo = diasElegidos === 365 ? "Último año" : `Últimos ${diasElegidos} días`;

    const cifras = [
      ["Descargas", "Abyss Suite", "descarga-suite", "#6f6bff", "Veces que se bajó Abyss.exe"],
      ["Instalados", "Abyss Suite", "instalar", "#b4e02a", "Programas instalados con la suite"],
      ["Abiertos", "Abyss Suite", "abrir", "#ff5a5a", "Programas abiertos desde la suite"],
      ["Abiertos", "Abyss Web", "abrir-web", "#02f2c3", "Programas abiertos en el navegador"],
    ].map(([t, donde, ev, color, texto]) => `
      <article class="herramienta panel-cifra" style="--acento:${color}">
        <header class="herramienta__arriba"><span>${donde}</span><span>${periodo}</span></header>
        <strong class="panel-cifra__numero">${numero(suma(d.periodo, ev))}</strong>
        <div><h3 class="panel-cifra__titulo">${t}</h3><p class="herramienta__descripcion">${texto}</p></div>
        <footer class="herramienta__abrir"><span>Desde siempre</span><span>${numero(suma(d.totales, ev))}</span></footer>
      </article>`).join("");

    // Uso por día: una barra por día con todo lo que pasó
    const dias = [];
    for (let i = d.dias - 1; i >= 0; i--) dias.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));
    const porDia = Object.fromEntries(dias.map((dia) => [dia, 0]));
    d.porDia.forEach((f) => { if (f.dia in porDia) porDia[f.dia] += f.total; });
    const maximo = Math.max(1, ...Object.values(porDia));
    const barras = dias.map((dia) => {
      const n = porDia[dia];
      const f = new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "short" });
      return `<div class="panel-barra" style="--alto:${(n / maximo) * 100}%" title="${f}: ${n}"><span></span></div>`;
    }).join("");
    const desde = new Date(`${dias[0]}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "long" });

    const programas = PROGRAMAS.map((p) => tarjeta({
      acento: p.acento,
      arriba: [p.categoria, periodo],
      imagen: imagenesPrograma(p.id).logo,
      titulo: p.nombre,
      subtitulo: p.tipo,
      texto: `
        <span class="panel-numeros">
          <span><b>${numero(suma(d.periodo, "instalar", p.id))}</b> instalado</span>
          <span><b>${numero(suma(d.periodo, "abrir", p.id))}</b> en la suite</span>
          <span><b>${numero(suma(d.periodo, "abrir-web", p.id))}</b> en la web</span>
        </span>`,
      acciones: `<span>Desde siempre</span><span>${numero(suma(d.totales, "instalar", p.id) + suma(d.totales, "abrir", p.id) + suma(d.totales, "abrir-web", p.id))}</span>`,
    })).join("");

    donde.innerHTML = `
      ${cabecera("Estadísticas", "¿Cómo va Abyss?", "Cuántas veces se descargó, instaló y abrió cada cosa. No se guarda quién fue.")}
      <div class="panel-periodo" role="group" aria-label="Periodo">
        ${[7, 30, 90, 365].map((n) => `<button type="button" data-dias="${n}" class="${n === diasElegidos ? "activo" : ""}">${n === 365 ? "1 año" : `${n} días`}</button>`).join("")}
      </div>
      <div class="herramientas panel-cuatro">${cifras}</div>
      ${grupo("Uso por día", null, `
        <div class="panel-grafica">
          <div class="panel-barras">${barras}</div>
          <p class="panel-grafica__pie"><span>${desde}</span><span>Hoy</span></p>
        </div>`)}
      ${grupo("Por programa", PROGRAMAS.length, `<div class="herramientas">${programas}</div>`)}`;

    donde.querySelectorAll("[data-dias]").forEach((b) => b.addEventListener("click", () => {
      diasElegidos = Number(b.dataset.dias);
      vistaEstadisticas(donde);
    }));
  }


  /* 4. NOVEDADES =========================================== */
  function versionDeHoy() {
    const h = new Date();
    return `${String(h.getFullYear()).slice(2)}.${h.getMonth() + 1}.1`;
  }

  // El texto con {pholfing} o {todos} se muestra con el nombre de los programas
  const textoNovedad = (t) => esc(t)
    .replace(/\{todos\}/g, "<strong>los 9 programas</strong>")
    .replace(/\{([a-z]+)\}/g, (m, id) => (programa(id) ? `<strong>${programa(id).nombre}</strong>` : m));

  const imagenNovedad = (n) => (programa(n.icono) ? imagenesPrograma(n.icono).logo : "");

  async function vistaNovedades(donde) {
    cargando(donde);
    let lista;
    try {
      ({ novedades: lista } = await pedir("/novedades"));
    } catch (e) {
      return fallo(donde, "Novedades", e);
    }

    const tarjetas = lista.map((n, i) => tarjeta({
      acento: n.acento,
      arriba: [esc(n.categoria), `v${esc(n.version)}`],
      imagen: imagenNovedad(n),
      inicial: n.icono === "abyss" ? "A" : n.nombre,
      titulo: esc(n.nombre),
      subtitulo: esc(n.estado),
      texto: textoNovedad(n.descripcion),
      datos: `data-id="${n.id}"`,
      acciones: `
        <span class="panel-botones">
          <button type="button" data-mover="arriba" ${i === 0 ? "disabled" : ""} title="Subir">↑</button>
          <button type="button" data-mover="abajo" ${i === lista.length - 1 ? "disabled" : ""} title="Bajar">↓</button>
        </span>
        <span class="panel-botones">
          <button type="button" data-editar>Editar</button>
          <button type="button" data-borrar>Borrar</button>
        </span>`,
    })).join("");

    donde.innerHTML = `
      ${cabecera("Novedades", "¿Qué hay de nuevo?", "Lo que publiques aquí aparece en la pestaña Novedades de la página. La primera es la más nueva.")}
      ${franja("Publica una versión nueva o un cambio <strong>sin tocar código</strong>.", "Nueva novedad", "data-nueva", ICONO_MAS)}
      ${grupo("Publicadas", lista.length, lista.length ? `<div class="herramientas">${tarjetas}</div>` : vacio("Todavía no hay novedades."))}`;

    const formularioNovedad = (n) => {
      const iconos = [["", "Sin ícono (su inicial)"], ["abyss", "Abyss"], ...PROGRAMAS.map((p) => [p.id, p.nombre])]
        .map(([v, t]) => `<option value="${v}" ${v === n.icono ? "selected" : ""}>${t}</option>`).join("");
      formularioEmergente({
        etiqueta: "Novedades",
        titulo: n.id ? "Editar novedad" : "Nueva novedad",
        ancho: true,
        campos: `
          ${campo("nombre", "Título", `maxlength="60" value="${esc(n.nombre)}" placeholder="Por ejemplo: Pholfing"`)}
          <div class="ventana__fila">
            ${campo("categoria", "Categoría", `maxlength="40" value="${esc(n.categoria)}" list="lista-categorias"`)}
            ${campo("version", "Versión", `maxlength="20" value="${esc(n.version)}" pattern="v?\\d{2}\\.\\d{1,2}\\.\\d{1,3}" title="año.mes.número, por ejemplo 26.12.1"`)}
            ${campo("estado", "Etiqueta", `maxlength="30" value="${esc(n.estado)}" list="lista-etiquetas"`)}
          </div>
          <label class="ventana__campo"><span>Qué cambió</span><textarea name="descripcion" maxlength="600" rows="4" required>${esc(n.descripcion)}</textarea></label>
          <p class="ventana__nota">Escribe <code>{pholfing}</code>, <code>{octoking}</code>… para nombrar un programa con su ícono, o <code>{todos}</code> para los 9.</p>
          <div class="ventana__fila">
            <label class="ventana__campo"><span>Ícono</span><select name="icono">${iconos}</select></label>
            <label class="ventana__campo"><span>Color</span><input name="acento" type="color" value="${esc(n.acento)}"></label>
          </div>
          <datalist id="lista-categorias"><option>Programas</option><option>Escritorio</option><option>Navegador</option><option>Abyss Suite</option><option>Abyss</option></datalist>
          <datalist id="lista-etiquetas"><option>Nueva</option><option>Mejora</option><option>Arreglo</option><option>Windows</option></datalist>`,
        boton: n.id ? "Guardar cambios" : "Publicar",
        alAbrir(form) {
          // Al elegir un programa como ícono, toma su color
          form.icono.addEventListener("change", () => {
            const p = programa(form.icono.value);
            if (p) form.acento.value = p.acento;
          });
        },
        async alEnviar(datos) {
          if (n.id) await pedir(`/novedades/${n.id}`, { metodo: "PUT", cuerpo: datos });
          else await pedir("/novedades", { cuerpo: datos });
          avisoBreve(n.id ? "Cambios guardados." : "Novedad publicada.");
          vistaNovedades(donde);
        },
      });
    };

    $("[data-nueva]", donde).addEventListener("click", () => formularioNovedad({
      nombre: "", categoria: "Programas", version: lista[0]?.version || versionDeHoy(), estado: "Nueva", descripcion: "", icono: "", acento: "#6f6bff",
    }));

    donde.querySelector(".herramientas")?.addEventListener("click", async (e) => {
      const el = e.target.closest("[data-id]");
      const boton = e.target.closest("button");
      if (!el || !boton) return;
      const n = lista.find((x) => x.id === Number(el.dataset.id));
      try {
        if (boton.dataset.mover) {
          await pedir(`/novedades/${n.id}`, { metodo: "PATCH", cuerpo: { mover: boton.dataset.mover } });
          vistaNovedades(donde);
        } else if ("editar" in boton.dataset) {
          formularioNovedad(n);
        } else if ("borrar" in boton.dataset) {
          if (!(await confirmar("Novedades", `¿Borrar ${esc(n.nombre)} v${esc(n.version)}?`, "Se quitará de la pestaña Novedades. No se puede deshacer.", "Borrar"))) return;
          await pedir(`/novedades/${n.id}`, { metodo: "DELETE" });
          avisoBreve("Novedad borrada.");
          vistaNovedades(donde);
        }
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 5. COTIZACIONES (EQUIPO DE ABYSS) ===================== */
  // Precio por persona al mes, en quetzales. Al aprobar se genera un código por persona.
  const dinero = (n) => `Q ${Number(n).toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const periodo = (m) => (m === 10 ? "Año escolar (10 meses)" : m === 1 ? "1 mes" : `${m} meses`);
  const PERIODOS = [["1", "1 mes"], ["5", "5 meses"], ["10", "Año escolar (10 meses)"], ["otro", "Personalizado"]];
  let filtroCotizacion = "";

  // El PDF se arma en js/cotizacion-pdf.js (se carga la primera vez que se pide)
  async function descargarPdf(fn, ...datos) {
    avisoBreve("Preparando el PDF…");
    try {
      await fn(...datos);
      avisoBreve("PDF descargado.");
    } catch (err) {
      avisoBreve(err.message || "No se pudo hacer el PDF.", true);
    }
  }

  // Una línea de la lista de códigos: número, código, quién lo tiene, estado y botones
  const estadoCodigo = (k) => (k.revocado ? `Revocado · ${fecha(k.revocado)}`
    : k.activado ? `Activado · vence ${fecha(k.vence)}` : k.cuenta ? "Sin activar" : "Disponible");
  const filaCodigo = (k, i, { recibo = false } = {}) => `
    <li class="${k.revocado ? "panel-codigo--anulado" : ""}"><span>${String(i + 1).padStart(3, "0")}</span><code>${esc(k.codigo)}</code>
      <em>${k.cuenta ? `${esc(k.nombre)} · ${esc(k.cuenta)}` : ""}</em>
      <b class="${!k.revocado && !k.activado && !k.cuenta ? "panel-codigo--libre" : k.revocado ? "panel-codigo--revocado" : ""}">${estadoCodigo(k)}</b>
      <span class="panel-codigo__botones">
        ${recibo && k.activado && !k.revocado ? `<button type="button" data-recibo="${esc(k.codigo)}">Comprobante</button>` : ""}
        ${esEquipo(usuario) && !k.revocado ? `<button type="button" data-revocar="${esc(k.codigo)}">Revocar</button>` : ""}
      </span></li>`;

  // El equipo de Abyss anula códigos por si hubo un error (uno, o todos los de una cotización)
  async function revocarCodigos(cotizacion, { codigo, todos, cuantos }, alTerminar) {
    const que = todos ? `los ${plural(cuantos, "código", "códigos")} de ${esc(cotizacion)}` : `el código ${esc(codigo)}`;
    if (!(await confirmar(cotizacion, `¿Revocar ${todos ? "toda la licencia" : "este código"}?`,
      `Se anula ${que}: ya no se ${todos ? "podrán" : "podrá"} activar y, si ya estaba activado, esa membresía deja de contar desde ahora. No se puede deshacer.`, "Revocar"))) return;
    try {
      const id = Number(String(cotizacion).split("-").pop());
      const r = await pedir(`/cotizaciones/${id}`, { cuerpo: { accion: "revocar", ...(todos ? { todos: true } : { codigos: [codigo] }) } });
      avisoBreve(`${plural(r.revocados, "código revocado", "códigos revocados")}.`);
    } catch (err) {
      avisoBreve(err.message, true);
    }
    alTerminar?.();
  }

  async function vistaCotizaciones(donde) {
    cargando(donde);
    let cotizaciones, institutos;
    try {
      [{ cotizaciones }, { institutos }] = await Promise.all([pedir("/cotizaciones"), pedir("/institutos")]);
    } catch (e) {
      return fallo(donde, "Cotizaciones", e);
    }
    const aprobadas = cotizaciones.filter((c) => c.estado === "aprobada");
    const suma = (lista, k) => lista.reduce((s, c) => s + (k(c) || 0), 0);

    const tarjetas = cotizaciones.map((c) => {
      const aprobada = c.estado === "aprobada";
      return tarjeta({
        acento: aprobada ? "#b4e02a" : "#6f6bff",
        arriba: [c.numero, aprobada ? "Con códigos" : "Cotizada"],
        inicial: c.cliente,
        titulo: esc(c.cliente),
        subtitulo: `${esc(c.tipo)} · ${periodo(c.meses)}`,
        texto: `<span class="panel-numeros">
            <span><b>${numero(c.personas)}</b> ${c.personas === 1 ? "persona" : "personas"}</span>
            <span><b>${dinero(c.precio)}</b> al mes c/u</span>
            <span>Total <b>${dinero(c.total)}</b></span>
          </span>
          ${aprobada
            ? `Códigos para ${esc(c.instituto || c.cliente)}: ${numero(c.codigos.activados)} de ${numero(c.codigos.total)} activados${c.codigos.revocados ? `, ${numero(c.codigos.revocados)} revocados` : ""}.`
            : `Creada el ${fecha(c.creada)}${c.creadaPor ? ` por ${esc(c.creadaPor)}` : ""}. Vale ${plural(c.validez, "día", "días")}.`}`,
        datos: `data-id="${c.id}" data-estado="${c.estado}" data-busqueda="${esc(`${c.numero} ${c.cliente} ${c.tipo} ${c.instituto || ""}`.toLowerCase())}"`,
        acciones: `
          <span class="panel-botones">
            <button type="button" data-pdf>Cotización</button>
            ${aprobada
              ? `<button type="button" data-comprobante>Comprobante</button><button type="button" data-ver-codigos>Códigos</button>`
              : `<button type="button" data-codigos>Aprobar y generar</button>`}
          </span>
          ${aprobada && c.codigos.asignados ? "" : `<button type="button" data-borrar>Borrar</button>`}`,
      });
    }).join("");

    const filtros = `
      <span class="panel-filtros">
        <input type="search" id="buscar-cotizacion" placeholder="Buscar…" aria-label="Buscar por cliente, número o licencia">
        ${[["", "Todas"], ["cotizada", "Cotizadas"], ["aprobada", "Con códigos"]]
          .map(([v, t]) => `<button type="button" data-filtro="${v}" class="${v === filtroCotizacion ? "activo" : ""}">${t}</button>`).join("")}
      </span>`;

    donde.innerHTML = `
      ${cabecera("Cotizaciones", "Cotizaciones", "Cotiza licencias para un instituto y descárgalas en PDF. El precio es por persona al mes, en quetzales. Cuando el instituto acepta, genera los códigos: uno por persona.")}
      <div class="panel-resumen">
        ${[["#6f6bff", cotizaciones.length - aprobadas.length, "Cotizadas"],
          ["#b4e02a", aprobadas.length, "Con códigos"],
          ["#ff9a00", dinero(suma(aprobadas, (c) => c.total)), "Vendido"],
          ["#ff5a5a", numero(suma(aprobadas, (c) => c.codigos.activados)), "Activados"]]
          .map(([color, n, t]) => `<p style="--acento:${color}"><strong>${typeof n === "number" ? numero(n) : n}</strong><span>${t}</span></p>`).join("")}
      </div>
      ${franja("Arma una cotización de licencias y <strong>descárgala en PDF</strong>.", "Nueva cotización", "data-nueva", ICONO_MAS)}
      ${grupo("Historial", cotizaciones.length, cotizaciones.length
        ? `<div class="herramientas">${tarjetas}</div>${vacio("No hay cotizaciones con ese filtro.").replace("<p ", '<p id="sin-resultados" hidden ')}`
        : vacio("Todavía no hay cotizaciones. Haz la primera con “Nueva cotización”."), cotizaciones.length ? filtros : "")}`;

    // Buscar y filtrar
    const filtrar = () => {
      const q = $("#buscar-cotizacion", donde)?.value.trim().toLowerCase() || "";
      let visibles = 0;
      donde.querySelectorAll("[data-estado]").forEach((el) => {
        const ver = (!filtroCotizacion || el.dataset.estado === filtroCotizacion) && (!q || el.dataset.busqueda.includes(q));
        el.hidden = !ver;
        visibles += ver;
      });
      const sin = $("#sin-resultados", donde);
      if (sin) sin.hidden = visibles > 0;
      donde.querySelectorAll("[data-filtro]").forEach((b) => b.classList.toggle("activo", b.dataset.filtro === filtroCotizacion));
    };
    $("#buscar-cotizacion", donde)?.addEventListener("input", filtrar);
    donde.querySelectorAll("[data-filtro]").forEach((b) => b.addEventListener("click", () => {
      filtroCotizacion = b.dataset.filtro;
      filtrar();
    }));
    filtrar();

    const opcionesInstituto = (elegido) => `<option value="">${elegido === undefined ? "Todavía no está en Abyss" : "Elige el instituto"}</option>`
      + institutos.filter((i) => i.activo).map((i) => `<option value="${i.id}" ${i.id === elegido ? "selected" : ""}>${esc(i.nombre)} (@${esc(i.dominio)})</option>`).join("");

    // Nueva cotización
    $("[data-nueva]", donde).addEventListener("click", () => {
      formularioEmergente({
        etiqueta: "Cotizaciones",
        titulo: "Nueva cotización",
        texto: "El total es precio × personas × meses. Puedes descargarla en PDF cuando la guardes.",
        ancho: true,
        campos: `
          <div class="ventana__fila">
            <label class="ventana__campo"><span>Instituto</span><select name="instituto">${opcionesInstituto()}</select></label>
            ${campo("cliente", "Para (nombre en la cotización)", 'maxlength="120" placeholder="Colegio San José"')}
          </div>
          <label class="ventana__campo"><span>Contacto (opcional)</span><input name="contacto" maxlength="160" placeholder="Nombre, teléfono o correo"></label>
          <div class="ventana__fila">
            ${campo("tipo", "Tipo de licencia", 'maxlength="60" list="tipos-licencia" value="Alumnos"')}
            ${campo("personas", "Personas", 'min="1" max="5000" step="1" value="30" inputmode="numeric"', "number")}
          </div>
          <div class="ventana__fila">
            <label class="ventana__campo"><span>Periodo</span><select name="periodo">${PERIODOS.map(([v, t]) => `<option value="${v}" ${v === "10" ? "selected" : ""}>${t}</option>`).join("")}</select></label>
            <label class="ventana__campo" data-meses hidden><span>Meses</span><input name="meses" type="number" min="1" max="36" step="1" value="3"></label>
            ${campo("precio", "Precio por persona al mes (Q)", 'min="0.01" step="0.01" value="25" inputmode="decimal"', "number")}
          </div>
          <div class="ventana__fila">
            ${campo("validez", "Vale por (días)", 'min="1" max="365" step="1" value="15"', "number")}
            <div class="ventana__dato"><span>Total</span><strong data-total>—</strong></div>
          </div>
          <label class="ventana__campo"><span>Notas (opcional, salen en el PDF)</span><textarea name="notas" maxlength="800" rows="3" placeholder="Forma de pago, fecha de inicio, descuentos…"></textarea></label>
          <datalist id="tipos-licencia"><option>Alumnos</option><option>Maestros</option><option>Alumnos y maestros</option><option>Institucional</option></datalist>`,
        boton: "Guardar cotización",
        alAbrir(form) {
          const mesesDe = () => (form.periodo.value === "otro" ? Number(form.meses.value) : Number(form.periodo.value));
          const calcular = () => {
            $("[data-meses]", form).hidden = form.periodo.value !== "otro";
            const m = mesesDe(), p = Number(form.personas.value), q = Number(form.precio.value);
            $("[data-total]", form).textContent = m > 0 && p > 0 && q > 0
              ? `${dinero(q * m * p)} (${dinero(q * m)} por persona)` : "—";
          };
          form.addEventListener("input", calcular);
          form.instituto.addEventListener("change", () => {
            const i = institutos.find((x) => x.id === Number(form.instituto.value));
            if (i) form.cliente.value = i.nombre;
          });
          calcular();
        },
        async alEnviar(d) {
          const meses = d.periodo === "otro" ? Number(d.meses) : Number(d.periodo);
          const { cotizacion } = await pedir("/cotizaciones", { cuerpo: { ...d, meses, instituto: d.instituto || null } });
          vistaCotizaciones(donde);
          if (await confirmar(cotizacion.numero, "Cotización guardada", `${esc(cotizacion.cliente)} · ${esc(cotizacion.tipo)} · ${periodo(cotizacion.meses)} · total <strong>${dinero(cotizacion.total)}</strong>.`, `Descargar PDF ${ICONO_FLECHA}`)) {
            descargarPdf(AbyssPDF.cotizacion, cotizacion);
          }
        },
      });
    });

    // Lista de códigos de una cotización aprobada
    async function verCodigos(c) {
      const r = await pedir(`/cotizaciones/${c.id}`);
      const codigos = r.codigos;
      c = r.cotizacion;
      const filas = codigos.map((k, i) => filaCodigo(k, i)).join("");
      const vivos = codigos.filter((k) => !k.revocado).length;
      const espera = confirmar(`${c.numero} · ${AbyssPDF.numeroComprobante(c)}`, `Códigos de ${esc(c.instituto || c.cliente)}`,
        `${numero(codigos.length)} códigos de ${esc(c.tipo)} · ${periodo(c.meses).toLowerCase()}${c.codigos.revocados ? `, ${plural(c.codigos.revocados, "revocado", "revocados")}` : ""}. El instituto los activa en las cuentas desde su panel.`,
        "Listo", true, `
        <ul class="panel-codigos panel-codigos--instituto">${filas}</ul>
        <div class="ventana__botones">
          <button type="button" data-comprobante-pdf>Comprobante</button>
          <button type="button" data-codigos-pdf>Códigos (PDF)</button>
          <button type="button" data-codigos-csv>Códigos (CSV)</button>
          ${vivos ? `<button type="button" data-revocar-todos>Revocar todos</button>` : ""}
        </div>`);
      caja.classList.add("ventana__caja--ancha");
      const otraVez = () => { vistaCotizaciones(donde); verCodigos(c); };
      caja.querySelector(".panel-codigos").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-revocar]");
        if (b) revocarCodigos(c.numero, { codigo: b.dataset.revocar }, otraVez);
      });
      $("[data-revocar-todos]", caja)?.addEventListener("click", () => revocarCodigos(c.numero, { todos: true, cuantos: vivos }, otraVez));
      $("[data-comprobante-pdf]", caja).addEventListener("click", () => descargarPdf(AbyssPDF.comprobante, c));
      $("[data-codigos-pdf]", caja).addEventListener("click", () => descargarPdf(AbyssPDF.codigos, c, codigos));
      $("[data-codigos-csv]", caja).addEventListener("click", () => descargarCsv(`Codigos ${c.numero}`, codigos, c));
      return espera;
    }

    donde.querySelector(".herramientas")?.addEventListener("click", async (e) => {
      const el = e.target.closest("[data-id]");
      const boton = e.target.closest("button");
      if (!el || !boton) return;
      const c = cotizaciones.find((x) => x.id === Number(el.dataset.id));
      try {
        if ("pdf" in boton.dataset) {
          descargarPdf(AbyssPDF.cotizacion, c);
        } else if ("comprobante" in boton.dataset) {
          descargarPdf(AbyssPDF.comprobante, c);
        } else if ("verCodigos" in boton.dataset) {
          await verCodigos(c);
        } else if ("codigos" in boton.dataset) {
          if (!institutos.some((i) => i.activo)) {
            return avisoBreve("Primero crea el instituto en Institutos: los códigos van a sus cuentas.", true);
          }
          formularioEmergente({
            etiqueta: c.numero,
            titulo: "Aprobar y generar",
            texto: `Se aprueba la cotización por <strong>${dinero(c.total)}</strong>, se hace el <strong>comprobante de venta</strong> y se generan <strong>${plural(c.personas, "código", "códigos")}</strong> de ${esc(c.tipo)} (${periodo(c.meses).toLowerCase()}), uno por persona. El instituto activa cada código en la cuenta de un maestro o alumno.`,
            campos: `<label class="ventana__campo"><span>Instituto que los recibe</span><select name="instituto" required>${opcionesInstituto(c.institutoId)}</select></label>`,
            boton: "Aprobar y generar",
            async alEnviar(d) {
              if (!d.instituto) throw new Error("Elige el instituto que recibe los códigos.");
              const { cotizacion } = await pedir(`/cotizaciones/${c.id}`, { cuerpo: { accion: "codigos", instituto: Number(d.instituto) } });
              avisoBreve(`Cotización aprobada: ${plural(cotizacion.codigos.total, "código generado", "códigos generados")}.`);
              vistaCotizaciones(donde);
              await verCodigos(cotizacion);
            },
          });
        } else if ("borrar" in boton.dataset) {
          const aviso = c.estado === "aprobada"
            ? `También se borran sus ${plural(c.codigos.total, "código", "códigos")} (ninguno se ha usado todavía). No se puede deshacer.`
            : "Se quita del historial. No se puede deshacer.";
          if (!(await confirmar(c.numero, `¿Borrar la cotización de ${esc(c.cliente)}?`, aviso, "Borrar"))) return;
          await pedir(`/cotizaciones/${c.id}`, { metodo: "DELETE" });
          avisoBreve("Cotización borrada.");
          vistaCotizaciones(donde);
        }
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 6. INSTITUTOS (EQUIPO DE ABYSS) ======================= */
  function contrasenaTemporal() {
    const letras = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const v = crypto.getRandomValues(new Uint32Array(14));
    return Array.from(v, (n) => letras[n % letras.length]).join("");
  }

  // Un campo de las ventanas (estilos en css/cuenta.css)
  const campo = (nombre, etiqueta, extra = "", tipo = "text") => `
    <label class="ventana__campo"><span>${etiqueta}</span><input name="${nombre}" type="${tipo}" ${extra} required></label>`;

  // Campo "nombre" + "@dominio" fijo a la derecha
  const campoCuenta = (dominio, etiqueta = "Cuenta") => `
    <label class="ventana__campo"><span>${etiqueta}</span>
      <span class="ventana__sufijo">
        <input name="usuario" required maxlength="40" autocapitalize="none" spellcheck="false" placeholder="nombre"
          pattern="[a-zA-Z0-9]([a-zA-Z0-9._\\-]{0,38}[a-zA-Z0-9])?" title="Letras sin acentos, números, punto, guion o guion bajo, sin espacios">
        <em data-sufijo>@${esc(dominio)}</em>
      </span>
    </label>`;

  // Un color para cada instituto, siempre el mismo
  const COLORES = ["#6f6bff", "#ff5a5a", "#b4e02a", "#31a8ff", "#ff9a00", "#02f2c3", "#ff307c", "#d1a6ff"];
  const colorDe = (texto) => COLORES[[...String(texto)].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORES.length];

  async function vistaInstitutos(donde) {
    cargando(donde);
    let institutos;
    try {
      ({ institutos } = await pedir("/institutos"));
    } catch (e) {
      return fallo(donde, "Institutos", e);
    }

    const tarjetas = institutos.map((i) => tarjeta({
      acento: colorDe(i.dominio),
      arriba: [`@${esc(i.dominio)}`, i.activo ? "Activo" : "Desactivado"],
      inicial: i.nombre,
      titulo: esc(i.nombre),
      subtitulo: plural(i.cuentas, "cuenta", "cuentas"),
      texto: `${plural(i.maestros, "maestro", "maestros")} y ${plural(i.alumnos, "alumno", "alumnos")}. Creado el ${fecha(i.creado)}${i.creadoPor ? ` por ${esc(i.creadoPor)}` : ""}.`,
      clase: i.activo ? "" : "panel-tarjeta--apagada",
      datos: `data-id="${i.id}"`,
      acciones: `
        <a href="#institutos/${i.id}">Ver cuentas ↗</a>
        <button type="button" data-activo>${i.activo ? "Desactivar" : "Activar"}</button>`,
    })).join("");

    donde.innerHTML = `
      ${cabecera("Institutos", "Institutos", "Cada instituto tiene su propio @, por ejemplo @ejemplo.edu. Al crearlo se crea también su cuenta principal, que es la que crea las cuentas de sus maestros y alumnos.")}
      ${franja("Agrega un instituto con <strong>su @ y su cuenta principal</strong>.", "Nuevo instituto", "data-nuevo", ICONO_MAS)}
      ${grupo("Institutos", institutos.length, institutos.length ? `<div class="herramientas">${tarjetas}</div>` : vacio("Todavía no hay institutos. Crea el primero con “Nuevo instituto”."))}`;

    $("[data-nuevo]", donde).addEventListener("click", () => {
      formularioEmergente({
        etiqueta: "Institutos",
        titulo: "Nuevo instituto",
        texto: "Se crea el instituto con su @ y su cuenta principal. Esa cuenta es la que crea a los maestros y alumnos.",
        ancho: true,
        campos: `
          <div class="ventana__fila">
            ${campo("nombre", "Nombre del instituto", 'maxlength="100" placeholder="Instituto Nacional Central"')}
            <label class="ventana__campo"><span>Su @</span>
              <span class="ventana__sufijo"><em>@</em><input name="dominio" required maxlength="80" autocapitalize="none" spellcheck="false" placeholder="ejemplo.edu"></span>
            </label>
          </div>
          <div class="ventana__fila">
            ${campoCuenta("…", "Cuenta principal")}
            <label class="ventana__campo"><span>Quién la usa (opcional)</span><input name="nombrePersona" maxlength="80" placeholder="Dirección"></label>
          </div>
          ${campo("contrasena", "Contraseña temporal", `minlength="10" value="${contrasenaTemporal()}"`)}`,
        boton: "Crear instituto",
        alAbrir(form) {
          // El @ de la cuenta principal sigue al @ del instituto
          const seguir = () => {
            $("[data-sufijo]", form).textContent = `@${form.dominio.value.trim().toLowerCase().replace(/^@/, "") || "…"}`;
          };
          form.dominio.addEventListener("input", seguir);
          seguir();
        },
        async alEnviar(datos) {
          const r = await pedir("/institutos", { cuerpo: datos });
          await mostrarClave(`${esc(datos.nombre)} ya está listo`, r.cuenta, datos.contrasena);
          location.hash = `#institutos/${r.instituto.id}`;
        },
      });
    });

    donde.querySelector(".herramientas")?.addEventListener("click", async (e) => {
      if (!e.target.closest("[data-activo]")) return;
      const i = institutos.find((x) => x.id === Number(e.target.closest("[data-id]").dataset.id));
      try {
        if (i.activo && !(await confirmar("Institutos", `¿Desactivar ${esc(i.nombre)}?`, `Nadie con @${esc(i.dominio)} podrá entrar hasta que lo vuelvas a activar.`, "Desactivar"))) return;
        await pedir(`/institutos/${i.id}`, { metodo: "PATCH", cuerpo: { activo: !i.activo } });
        vistaInstitutos(donde);
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 7. CUENTAS DE UN INSTITUTO ============================= */
  const ROLES = {
    abyss: [["desarrollador", "Desarrollador"], ["admin", "Administrador"]],
    instituto: [["alumno", "Alumno"], ["maestro", "Maestro"], ["administracion", "Administración"], ["instituto", "Instituto"]],
  };
  const COLOR_ROL = { alumno: "#b4e02a", maestro: "#31a8ff", administracion: "#d1a6ff", instituto: "#ff9a00", desarrollador: "#6f6bff", admin: "#ff5a5a" };

  // Los mismos permisos que el servidor (functions/api/_permisos.js)
  function rolesQuePuede(inst) {
    if (inst.tipo === "abyss") return usuario.rol === "admin" ? ["desarrollador", "admin"] : [];
    if (esEquipo(usuario)) return ROLES.instituto.map(([v]) => v);
    if (usuario.rol === "instituto") return ["alumno", "maestro", "administracion"];
    if (usuario.rol === "administracion") return ["alumno", "maestro"];
    return [];
  }

  // Maestros y alumnos entran con la contraseña que se les pone; las demás cuentas la cambian al entrar
  const conTemporal = (rol) => rol !== "maestro" && rol !== "alumno";
  let filtroRol = "";

  // Membresía de una cuenta (la calcula el servidor: functions/api/_lib.js)
  const MEMBRESIA = {
    activa: ["Membresía activa", "#b4e02a"],
    "sin-activar": ["Sin activar", "#ff9a00"],
    vencida: ["Vencida", "#ff5a5a"],
    "sin-membresia": ["Sin membresía", "#8a8a8a"],
  };
  function textoMembresia(m = {}) {
    if (m.estado === "activa") return `Membresía activa hasta el ${fecha(m.vence)}${m.pendiente ? " (y otra sin activar)" : ""}.`;
    if (m.estado === "sin-activar") return `Tiene un código de ${plural(m.pendiente.meses, "mes", "meses")} sin activar.`;
    if (m.estado === "vencida") return `Su membresía venció el ${fecha(m.vencio)}.`;
    if (m.estado === "sin-membresia") return "No tiene membresía.";
    return "";
  }

  // Sin institutoId: el instituto propio (el equipo de Abyss o el instituto que entró)
  async function vistaCuentas(donde, institutoId) {
    cargando(donde);
    let inst, cuentas;
    try {
      ({ instituto: inst, cuentas } = await pedir(`/cuentas${institutoId ? `?instituto=${institutoId}` : ""}`));
    } catch (e) {
      return fallo(donde, "Cuentas", e);
    }
    const roles = ROLES[inst.tipo];
    const nombreRol = Object.fromEntries(roles);
    const puede = rolesQuePuede(inst);
    const opciones = roles.filter(([v]) => puede.includes(v));
    if (!nombreRol[filtroRol]) filtroRol = "";
    const deAbyss = inst.tipo === "abyss";
    const cuantos = (rol) => cuentas.filter((c) => c.rol === rol).length;

    const tarjetas = cuentas.map((c) => {
      const soyYo = c.id === usuario.id;
      const m = c.membresia || {};
      const [textoEstado, colorEstado] = MEMBRESIA[m.estado] || ["", ""];
      const estadoCuenta = c.activo ? (c.cambiarContrasena ? "Contraseña temporal" : "Cuenta activa") : "Cuenta desactivada";
      return tarjeta({
        acento: COLOR_ROL[c.rol],
        arriba: [nombreRol[c.rol], deAbyss ? estadoCuenta : `<span class="panel-estado" style="--estado:${colorEstado}">${textoEstado}</span>`],
        inicial: c.nombre,
        titulo: `${esc(c.nombre)}${soyYo ? ` <span class="panel-tu">Tú</span>` : ""}`,
        subtitulo: esc(c.cuenta),
        texto: deAbyss ? `${estadoCuenta}. Último acceso: ${fecha(c.ultimoAcceso)}.`
          : `${textoMembresia(m)} ${estadoCuenta}. Último acceso: ${fecha(c.ultimoAcceso)}.`,
        clase: c.activo ? "" : "panel-tarjeta--apagada",
        datos: `data-id="${c.id}" data-rol-tarjeta="${c.rol}" data-busqueda="${esc(`${c.nombre} ${c.cuenta}`.toLowerCase())}"`,
        acciones: soyYo
          ? `<a href="#mi-cuenta">Mi cuenta ↗</a>`
          : puede.includes(c.rol)
            ? `<span class="panel-botones">
                <button type="button" data-rol>Rol</button>
                <button type="button" data-restablecer>Contraseña</button>
              </span>
              <button type="button" data-activo>${c.activo ? "Desactivar" : "Activar"}</button>`
            : `<span>${c.rol === "instituto" ? "La cambia Abyss" : "La cambia el instituto"}</span>`,
      });
    }).join("");

    const resumen = deAbyss ? "" : `
      <div class="panel-resumen">
        ${[["maestro", "Maestros"], ["alumno", "Alumnos"], ["administracion", "Administración"]]
          .map(([r, t]) => `<p style="--acento:${COLOR_ROL[r]}"><strong>${numero(cuantos(r))}</strong><span>${t}</span></p>`).join("")}
        <p style="--acento:#b4e02a"><strong>${numero(cuentas.filter((c) => c.membresia?.estado === "activa").length)}</strong><span>Con membresía</span></p>
      </div>`;

    const filtros = `
      <span class="panel-filtros">
        <input type="search" id="buscar-cuenta" placeholder="Buscar…" aria-label="Buscar por nombre o cuenta">
        ${[["", "Todas"], ...roles].map(([v, t]) => `<button type="button" data-filtro="${v}" class="${v === filtroRol ? "activo" : ""}">${t}</button>`).join("")}
      </span>`;

    const textoFranja = deAbyss ? "Agrega a alguien al <strong>equipo de Abyss</strong>."
      : puede.includes("administracion") ? "Crea cuentas de <strong>administración, maestros y alumnos</strong>."
      : "Crea cuentas de <strong>maestros y alumnos</strong>.";

    donde.innerHTML = `
      ${institutoId ? `<a class="panel-volver" href="#institutos">← Todos los institutos</a>` : ""}
      ${cabecera(deAbyss ? "Equipo" : `@${esc(inst.dominio)}`, esc(deAbyss ? "Equipo de Abyss" : inst.nombre),
        deAbyss
          ? "Las cuentas del equipo de Abyss llevan @abyss.dev. Solo los administradores pueden crearlas."
          : `Todas las cuentas de este instituto llevan @${esc(inst.dominio)}. Los maestros y alumnos entran con la contraseña que les pongas.`)}
      ${resumen}
      ${opciones.length ? franja(textoFranja, "Nueva cuenta", "data-nueva", ICONO_MAS, "panel-franja--degradado") : ""}
      ${institutoId && !deAbyss ? `<div class="panel-franja"><p>Sus códigos y las membresías de sus cuentas.</p><a class="boton-abrir" href="#licencias/${inst.id}">Ver licencias ${ICONO_FLECHA}</a></div>` : ""}
      ${grupo("Cuentas", cuentas.length, `<div class="herramientas" id="cuentas-lista">${tarjetas}</div>${vacio("No hay cuentas con ese filtro.").replace("<p ", '<p id="sin-resultados" hidden ')}`, filtros)}`;

    // Buscar y filtrar por rol (sin volver a pedir al servidor)
    const filtrar = () => {
      const q = $("#buscar-cuenta", donde).value.trim().toLowerCase();
      let visibles = 0;
      donde.querySelectorAll("[data-rol-tarjeta]").forEach((el) => {
        const ver = (!filtroRol || el.dataset.rolTarjeta === filtroRol) && (!q || el.dataset.busqueda.includes(q));
        el.hidden = !ver;
        visibles += ver;
      });
      $("#sin-resultados", donde).hidden = visibles > 0;
      donde.querySelectorAll("[data-filtro]").forEach((b) => b.classList.toggle("activo", b.dataset.filtro === filtroRol));
    };
    $("#buscar-cuenta", donde).addEventListener("input", filtrar);
    donde.querySelectorAll("[data-filtro]").forEach((b) => b.addEventListener("click", () => {
      filtroRol = b.dataset.filtro;
      filtrar();
    }));
    filtrar();

    // El campo de contraseña cambia según el rol: maestros y alumnos usan la que se escribe
    const campoClave = (rol) => conTemporal(rol)
      ? campo("contrasena", "Contraseña temporal (la cambiará al entrar)", `minlength="10" value="${contrasenaTemporal()}"`)
      : campo("contrasena", "Contraseña", 'minlength="10" autocomplete="new-password" placeholder="Mínimo 10 caracteres"');

    $("[data-nueva]", donde)?.addEventListener("click", () => {
      const inicial = opciones.some(([v]) => v === filtroRol) ? filtroRol : opciones[0][0];
      formularioEmergente({
        etiqueta: deAbyss ? "Equipo de Abyss" : esc(inst.nombre),
        titulo: "Nueva cuenta",
        texto: "Dale la cuenta y la contraseña a la persona. Después, la contraseña ya no se puede ver.",
        ancho: true,
        campos: `
          <div class="ventana__fila">
            ${campo("nombre", "Nombre de la persona", 'maxlength="80"')}
            <label class="ventana__campo"><span>Rol</span><select name="rol">${opciones.map(([v, t]) => `<option value="${v}" ${v === inicial ? "selected" : ""}>${t}</option>`).join("")}</select></label>
          </div>
          ${campoCuenta(inst.dominio)}
          <div data-clave>${campoClave(inicial)}</div>`,
        boton: "Crear cuenta",
        alAbrir(form) {
          form.rol.addEventListener("change", () => {
            $("[data-clave]", form).innerHTML = campoClave(form.rol.value);
          });
        },
        async alEnviar(datos) {
          const { cuenta } = await pedir("/cuentas", { cuerpo: { ...datos, instituto: inst.id } });
          await mostrarClave(`Cuenta de ${esc(datos.nombre)}`, cuenta.cuenta, datos.contrasena, conTemporal(datos.rol));
          vistaCuentas(donde, institutoId);
        },
      });
    });

    donde.querySelector("#cuentas-lista").addEventListener("click", async (e) => {
      const el = e.target.closest("[data-id]");
      const boton = e.target.closest("button");
      if (!el || !boton) return;
      const c = cuentas.find((x) => x.id === Number(el.dataset.id));
      try {
        if ("rol" in boton.dataset) {
          formularioEmergente({
            etiqueta: esc(c.cuenta),
            titulo: `Rol de ${esc(c.nombre)}`,
            campos: `<label class="ventana__campo"><span>Rol</span><select name="rol">${opciones.map(([v, t]) => `<option value="${v}" ${v === c.rol ? "selected" : ""}>${t}</option>`).join("")}</select></label>`,
            boton: "Guardar",
            async alEnviar(datos) {
              await pedir(`/cuentas/${c.id}`, { metodo: "PATCH", cuerpo: { rol: datos.rol } });
              avisoBreve(`Ahora es ${nombreRol[datos.rol]}.`);
              vistaCuentas(donde, institutoId);
            },
          });
        } else if ("activo" in boton.dataset) {
          if (c.activo && !(await confirmar(esc(c.cuenta), `¿Desactivar a ${esc(c.nombre)}?`, "No podrá entrar hasta que la vuelvas a activar. Se cierran sus sesiones abiertas.", "Desactivar"))) return;
          await pedir(`/cuentas/${c.id}`, { metodo: "PATCH", cuerpo: { activo: !c.activo } });
          vistaCuentas(donde, institutoId);
        } else if ("restablecer" in boton.dataset && !conTemporal(c.rol)) {
          // Maestros y alumnos: se escribe la contraseña nueva
          formularioEmergente({
            etiqueta: esc(c.cuenta),
            titulo: `Contraseña de ${esc(c.nombre)}`,
            texto: "Su contraseña de antes dejará de funcionar y se cerrarán sus sesiones abiertas.",
            campos: `
              ${campo("contrasena", "Contraseña nueva", 'minlength="10" autocomplete="new-password" placeholder="Mínimo 10 caracteres"')}
              ${campo("repetir", "Repítela", 'minlength="10" autocomplete="new-password"')}`,
            boton: "Guardar contraseña",
            async alEnviar(datos) {
              if (datos.contrasena !== datos.repetir) throw new Error("Las contraseñas no son iguales.");
              await pedir(`/cuentas/${c.id}`, { metodo: "PATCH", cuerpo: { contrasena: datos.contrasena } });
              avisoBreve("Contraseña cambiada.");
            },
          });
        } else if ("restablecer" in boton.dataset) {
          if (!(await confirmar(esc(c.cuenta), `¿Nueva contraseña para ${esc(c.nombre)}?`, "Su contraseña actual dejará de funcionar y tendrá que entrar con una temporal.", "Cambiar"))) return;
          const clave = contrasenaTemporal();
          await pedir(`/cuentas/${c.id}`, { metodo: "PATCH", cuerpo: { contrasena: clave } });
          await mostrarClave(`Nueva contraseña de ${esc(c.nombre)}`, c.cuenta, clave, true);
          vistaCuentas(donde, institutoId);
        }
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 7b. LICENCIAS DEL INSTITUTO ============================ */
  // Los códigos que compró el instituto y su estado. Se activan en Mi instituto (Activar código).
  // El instituto escribe el código de activación: la membresía empieza ahí mismo
  function activarCodigo(c, inst, alTerminar) {
    const m = c.membresia || {};
    formularioEmergente({
      etiqueta: esc(c.cuenta),
      titulo: m.estado === "activa" ? `Renovar a ${esc(c.nombre)}` : `Activar código de ${esc(c.nombre)}`,
      texto: m.estado === "activa"
        ? `Tiene membresía hasta el ${fecha(m.vence)}: los meses del código nuevo se suman desde esa fecha.`
        : "Escribe el código de licencia que le toca. La membresía empieza hoy y dura los meses de su licencia. Cada código se usa una sola vez.",
      campos: campo("codigo", "Código de activación", 'maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABY-XXXX-XXXX-XXXX"'),
      boton: m.estado === "activa" ? "Renovar" : "Activar",
      alAbrir(form) {
        // Mayúsculas y guiones solos mientras escribe (con o sin el ABY del principio)
        form.codigo.addEventListener("input", () => {
          let t = form.codigo.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
          if (!t || "ABY".startsWith(t)) return void (form.codigo.value = t);
          // El ABY del principio se quita, salvo si pegaron solo las 12 letras del código
          const soloLetras = t.length === 12 && !form.codigo.value.includes("-");
          if (t.startsWith("ABY") && !soloLetras) t = t.slice(3);
          t = t.slice(0, 12);
          form.codigo.value = `ABY-${t.match(/.{1,4}/g).join("-")}`;
        });
      },
      async alEnviar(d) {
        const { comprobante } = await pedir("/licencias", { cuerpo: { accion: "activar", instituto: inst.id, usuario: c.id, codigo: d.codigo } });
        alTerminar();
        if (await confirmar(esc(comprobante.codigo), `Membresía activa para ${esc(c.nombre)}`,
          `${esc(comprobante.tipo)} · ${periodo(comprobante.meses).toLowerCase()}, hasta el <strong>${fecha(comprobante.vence)}</strong>. Dale su comprobante de pago por <strong>${dinero(comprobante.monto)}</strong>.`,
          `Descargar comprobante ${ICONO_FLECHA}`)) {
          descargarPdf(AbyssPDF.recibo, comprobante);
        }
      },
    });
  }

  // Una cuenta en Licencias: su membresía y el botón para activar (o renovar) un código
  function tarjetaMembresia(c, nombreRol, conComprobante) {
    const m = c.membresia || {};
    const [textoEstado, colorEstado] = MEMBRESIA[m.estado] || ["", ""];
    return tarjeta({
      acento: COLOR_ROL[c.rol],
      arriba: [nombreRol[c.rol], `<span class="panel-estado" style="--estado:${colorEstado}">${textoEstado}</span>`],
      inicial: c.nombre,
      titulo: esc(c.nombre),
      subtitulo: esc(c.cuenta),
      texto: c.activo ? textoMembresia(m) : `${textoMembresia(m)} La cuenta está desactivada.`,
      clase: c.activo ? "" : "panel-tarjeta--apagada",
      datos: `data-id="${c.id}" data-membresia="${m.estado || ""}" data-busqueda="${esc(`${c.nombre} ${c.cuenta}`.toLowerCase())}"`,
      acciones: `<span class="panel-botones">
          ${c.activo ? `<button type="button" data-activar-codigo>${m.estado === "activa" ? "Renovar" : "Activar código"}</button>` : "<span>Desactivada</span>"}
          ${conComprobante ? `<button type="button" data-comprobante>Comprobante</button>` : ""}
        </span>`,
    });
  }

  let filtroMembresia = "";

  async function vistaLicencias(donde, institutoId) {
    cargando(donde);
    let inst, lotes, cuentas, instCuentas, comprobantes = [];
    try {
      [{ instituto: inst, lotes }, { cuentas, instituto: instCuentas }] = await Promise.all([
        pedir(`/licencias?instituto=${institutoId || usuario.institutoId}`),
        pedir(`/cuentas?instituto=${institutoId || usuario.institutoId}`),
      ]);
      ({ comprobantes } = await pedir(`/licencias?instituto=${inst.id}&comprobantes=1`));
    } catch (e) {
      return fallo(donde, "Licencias", e);
    }
    const puede = rolesQuePuede({ ...instCuentas, tipo: "instituto" });
    const nombreRol = Object.fromEntries(ROLES.instituto);
    // Las cuentas a las que esta cuenta puede activarles un código (no la propia)
    const personas = cuentas.filter((c) => c.id !== usuario.id && puede.includes(c.rol));
    // El último comprobante de cada cuenta (el de su código activado más reciente)
    const ultimo = new Map();
    comprobantes.forEach((k) => { if (!ultimo.has(k.usuario)) ultimo.set(k.usuario, k); });
    // Las que ya se terminaron hace más de unos días se ven en Historial
    const activas = lotes.filter((l) => !enHistorial(l));
    const suma = (k) => activas.reduce((t, l) => t + l[k], 0);
    donde.innerHTML = `
      ${institutoId ? `<a class="panel-volver" href="#institutos/${inst.id}">← ${esc(inst.nombre)}</a>` : ""}
      ${cabecera(`@${esc(inst.dominio)}`, "Licencias", `Los códigos de licencia de ${esc(inst.nombre)} y la membresía de cada cuenta. Para usar un código, pulsa <strong>Activar código</strong> en la tarjeta de la persona: la membresía empieza ese día y se descarga su comprobante de pago. Las licencias terminadas y los comprobantes están en <a class="panel-enlace" href="#historial${institutoId ? `/${inst.id}` : ""}">Historial</a>.`)}
      <div class="panel-resumen">
        ${[["#6f6bff", suma("disponibles"), "Disponibles"], ["#b4e02a", suma("activados"), "Activados"],
          ["#ff9a00", suma("total"), "Códigos"], ["#d1a6ff", activas.length, activas.length === 1 ? "Licencia" : "Licencias"]]
          .map(([color, n, t]) => `<p style="--acento:${color}"><strong>${numero(n)}</strong><span>${t}</span></p>`).join("")}
      </div>
      ${grupo("Licencias", activas.length, activas.length ? gridLotes(activas, "licencias-lista")
        : vacio(lotes.length ? "No hay licencias con códigos disponibles. Las que ya se terminaron están en Historial." : "Todavía no hay licencias. Abyss genera los códigos cuando se aprueba una cotización."))}
      ${grupo("Cuentas", personas.length, personas.length
        ? `<div class="herramientas" id="membresias-lista">${personas.map((c) => tarjetaMembresia(c, nombreRol, ultimo.has(c.id))).join("")}</div>${vacio("No hay cuentas con ese filtro.").replace("<p ", '<p id="sin-resultados" hidden ')}`
        : vacio("Todavía no hay cuentas de maestros o alumnos. Créalas en Mi instituto."), personas.length ? `
        <span class="panel-filtros">
          <input type="search" id="buscar-membresia" placeholder="Buscar…" aria-label="Buscar por nombre o cuenta">
          ${[["", "Todas"], ["sin", "Sin membresía"], ["activa", "Activa"], ["vencida", "Vencida"]]
            .map(([v, t]) => `<button type="button" data-filtro="${v}" class="${v === filtroMembresia ? "activo" : ""}">${t}</button>`).join("")}
        </span>` : "")}`;

    // Buscar y filtrar las cuentas por su membresía
    const filtrar = () => {
      const q = $("#buscar-membresia", donde)?.value.trim().toLowerCase() || "";
      let visibles = 0;
      donde.querySelectorAll("#membresias-lista [data-id]").forEach((el) => {
        const e = el.dataset.membresia;
        const estadoOk = !filtroMembresia || (filtroMembresia === "sin" ? e === "sin-membresia" || e === "sin-activar" : e === filtroMembresia);
        const ver = estadoOk && (!q || el.dataset.busqueda.includes(q));
        el.hidden = !ver;
        visibles += ver;
      });
      const sin = $("#sin-resultados", donde);
      if (sin) sin.hidden = visibles > 0;
      donde.querySelectorAll("[data-filtro]").forEach((b) => b.classList.toggle("activo", b.dataset.filtro === filtroMembresia));
    };
    $("#buscar-membresia", donde)?.addEventListener("input", filtrar);
    donde.querySelectorAll("[data-filtro]").forEach((b) => b.addEventListener("click", () => {
      filtroMembresia = b.dataset.filtro;
      filtrar();
    }));
    filtrar();

    donde.querySelector("#membresias-lista")?.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const c = personas.find((x) => x.id === Number(b.closest("[data-id]").dataset.id));
      if ("comprobante" in b.dataset) descargarPdf(AbyssPDF.recibo, ultimo.get(c.id));
      else if ("activarCodigo" in b.dataset) activarCodigo(c, inst, () => vistaLicencias(donde, institutoId));
    });

    donde.querySelector("#licencias-lista")?.addEventListener("click", (e) => {
      if (!e.target.closest("[data-ver]")) return;
      const l = lotes.find((x) => x.lote === Number(e.target.closest("[data-lote]").dataset.lote));
      verCodigosLote(l, inst, () => vistaLicencias(donde, institutoId));
    });
  }

  // Una licencia sin códigos se queda estos días en Licencias (con aviso) y luego pasa al Historial
  const DIAS_HISTORIAL = 7;
  const pasaAlHistorial = (l) => (l.agotada ? new Date(new Date(l.agotada).getTime() + DIAS_HISTORIAL * 86400000) : null);
  const enHistorial = (l) => Boolean(l.agotada) && pasaAlHistorial(l) <= new Date();

  // Cada licencia: datos a la izquierda; periodo y "Ver códigos" a la derecha
  function tarjetaLote(l) {
    const dias = l.agotada ? Math.max(0, Math.ceil((pasaAlHistorial(l) - Date.now()) / 86400000)) : 0;
    const aviso = !l.agotada ? ""
      : enHistorial(l) ? `<p class="panel-lote__aviso">Se terminó el ${fecha(l.agotada)}.</p>`
      : `<p class="panel-lote__aviso panel-lote__aviso--pronto"><strong>Ya no hay códigos disponibles.</strong> Esta licencia pasa al Historial el ${fecha(pasaAlHistorial(l))} (${dias <= 1 ? "mañana" : `en ${dias} días`}).</p>`;
    return `
      <article class="herramienta panel-lote" style="--acento:${l.disponibles ? "#6f6bff" : "#8a8a8a"}" data-lote="${l.lote}">
        <div class="panel-lote__datos">
          <span class="panel-lote__etiqueta">${l.cotizacion}</span>
          <div class="herramienta__titulo">
            <span class="panel-inicial" aria-hidden="true">${esc(l.tipo.slice(0, 1).toUpperCase())}</span>
            <div><h3>${esc(l.tipo)}</h3><p>${plural(l.total, "código", "códigos")} · ${dinero(l.monto)} c/u</p></div>
          </div>
          <p class="herramienta__descripcion"><span class="panel-numeros">
            <span><b>${numero(l.disponibles)}</b> ${l.disponibles === 1 ? "disponible" : "disponibles"}</span>
            <span><b>${numero(l.activados)}</b> ${l.activados === 1 ? "activado" : "activados"}</span>
            ${l.revocados ? `<span><b>${numero(l.revocados)}</b> ${l.revocados === 1 ? "revocado" : "revocados"}</span>` : ""}
          </span>Desde el ${fecha(l.creado)}.</p>
          ${aviso}
        </div>
        <div class="panel-lote__lado">
          <span class="panel-lote__etiqueta">${periodo(l.meses)}</span>
          <button class="boton-abrir" type="button" data-ver>Ver códigos ${ICONO_FLECHA}</button>
        </div>
      </article>`;
  }

  const gridLotes = (lista, id) => `<div class="herramientas ${lista.length < 3 ? "panel-llenar" : ""}" style="--columnas:${Math.min(lista.length, 3)}" id="${id}">${lista.map(tarjetaLote).join("")}</div>`;

  // La lista de códigos de una licencia, con su estado (y Revocar para el equipo de Abyss)
  async function verCodigosLote(l, inst, alTerminar) {
    try {
      const { codigos } = await pedir(`/licencias?instituto=${inst.id}&lote=${l.lote}`);
      const filas = codigos.map((k, i) => filaCodigo(k, i, { recibo: true })).join("");
      const espera = confirmar(l.cotizacion, `${esc(l.tipo)} · ${periodo(l.meses)}`,
        `${plural(l.disponibles, "código disponible", "códigos disponibles")} y ${plural(l.activados, "activado", "activados")}. Cada código se usa una sola vez.`,
        "Listo", true, `
        <ul class="panel-codigos panel-codigos--instituto">${filas}</ul>
        <div class="ventana__botones">
          <button type="button" data-codigos-pdf>Códigos (PDF)</button>
          <button type="button" data-codigos-csv>Códigos (CSV)</button>
        </div>`);
      caja.classList.add("ventana__caja--ancha");
      caja.querySelector(".panel-codigos").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-recibo]");
        if (b) descargarPdf(AbyssPDF.recibo, codigos.find((k) => k.codigo === b.dataset.recibo));
        const rev = ev.target.closest("[data-revocar]");
        if (rev) revocarCodigos(l.cotizacion, { codigo: rev.dataset.revocar }, alTerminar);
      });
      const datosPdf = { numero: l.cotizacion, instituto: inst.nombre, dominio: inst.dominio, tipo: l.tipo, meses: l.meses };
      $("[data-codigos-pdf]", caja).addEventListener("click", () => descargarPdf(AbyssPDF.codigos, datosPdf, codigos));
      $("[data-codigos-csv]", caja).addEventListener("click", () => descargarCsv(`Codigos ${l.cotizacion}`, codigos, l));
      await espera;
    } catch (err) {
      avisoBreve(err.message, true);
    }
  }

  const numeroRecibo = (k) => `REC-${k.codigo.replace(/^ABY-/, "")}`;


  /* 7c. HISTORIAL ========================================== */
  // Instituto: licencias terminadas, compras (comprobantes de venta) y pagos de alumnos.
  // Maestro o alumno: sus comprobantes de pago.
  async function vistaHistorial(donde, institutoId) {
    if (!institutoId && !esDelInstituto(usuario)) return historialPropio(donde);
    cargando(donde);
    let inst, lotes, comprobantes;
    try {
      ({ instituto: inst, lotes, comprobantes } = await pedir(`/licencias?instituto=${institutoId || usuario.institutoId}&comprobantes=1`));
    } catch (e) {
      return fallo(donde, "Historial", e);
    }
    const terminadas = lotes.filter(enHistorial);
    const compras = lotes.filter((l) => l.venta);
    const sumar = (lista, k) => lista.reduce((s, x) => s + (k(x) || 0), 0);

    const filasCompras = compras.map((l, i) => `
      <li data-compra="${i}">
        <span class="panel-fila__numero">${AbyssPDF.numeroComprobante(l.venta)}</span>
        <span class="panel-fila__principal"><strong>${esc(l.tipo)} · ${periodo(l.meses)}</strong><small>${plural(l.total, "código", "códigos")} · ${dinero(l.monto)} c/u · ${l.cotizacion}</small></span>
        <span class="panel-fila__fecha">${fecha(l.venta.aprobada || l.creado)}</span>
        <span class="panel-fila__monto">${dinero(l.venta.total)}</span>
        <span class="panel-fila__botones"><button type="button" data-comprobante-venta>Comprobante</button><button type="button" data-cotizacion>Cotización</button></span>
      </li>`).join("");

    const filasPagos = comprobantes.map((k, i) => `
      <li data-pago="${i}" data-busqueda="${esc(`${k.nombre} ${k.cuenta} ${k.codigo} ${k.tipo}`.toLowerCase())}">
        <span class="panel-fila__numero">${numeroRecibo(k)}</span>
        <span class="panel-fila__principal"><strong>${esc(k.nombre)}</strong><small>${esc(k.cuenta)} · ${esc(k.tipo)} · ${periodo(k.meses).toLowerCase()}</small></span>
        <span class="panel-fila__fecha">${fecha(k.activado)}</span>
        <span class="panel-fila__monto">${dinero(k.monto)}</span>
        <span class="panel-fila__botones"><button type="button" data-recibo>Comprobante</button></span>
      </li>`).join("");

    donde.innerHTML = `
      ${institutoId ? `<a class="panel-volver" href="#licencias/${inst.id}">← Licencias de ${esc(inst.nombre)}</a>` : ""}
      ${cabecera(`@${esc(inst.dominio)}`, "Historial", `Las licencias que ya se terminaron, las compras de licencias de ${esc(inst.nombre)} con su comprobante de venta y los comprobantes de pago de cada persona.`)}
      <div class="panel-resumen">
        ${[["#6f6bff", numero(compras.length), compras.length === 1 ? "Compra" : "Compras"],
          ["#ff9a00", dinero(sumar(compras, (l) => l.venta.total)), "Comprado"],
          ["#b4e02a", numero(comprobantes.length), comprobantes.length === 1 ? "Pago" : "Pagos"],
          ["#d1a6ff", dinero(sumar(comprobantes, (k) => k.monto)), "Pagado por alumnos"]]
          .map(([color, n, t]) => `<p style="--acento:${color}"><strong>${n}</strong><span>${t}</span></p>`).join("")}
      </div>
      ${grupo("Licencias terminadas", terminadas.length, terminadas.length ? gridLotes(terminadas, "terminadas-lista")
        : vacio(`Aquí llegan las licencias ${DIAS_HISTORIAL} días después de que se usa su último código.`))}
      ${grupo("Compras", compras.length, compras.length ? `<ul class="panel-filas" id="compras-lista">${filasCompras}</ul>` : vacio("Todavía no hay compras de licencias."))}
      ${grupo("Pagos de alumnos", comprobantes.length, comprobantes.length
        ? `<ul class="panel-filas" id="pagos-lista">${filasPagos}</ul>${vacio("No hay pagos con esa búsqueda.").replace("<p ", '<p id="sin-resultados" hidden ')}`
        : vacio("Todavía no hay pagos: salen aquí al activar un código en una cuenta."),
        comprobantes.length ? `<span class="panel-filtros"><input type="search" id="buscar-pago" placeholder="Buscar…" aria-label="Buscar por nombre, cuenta o código"></span>` : "")}`;

    $("#buscar-pago", donde)?.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      let visibles = 0;
      donde.querySelectorAll("#pagos-lista li").forEach((li) => {
        li.hidden = Boolean(q) && !li.dataset.busqueda.includes(q);
        visibles += !li.hidden;
      });
      $("#sin-resultados", donde).hidden = visibles > 0;
    });
    $("#compras-lista", donde)?.addEventListener("click", (e) => {
      const li = e.target.closest("[data-compra]");
      const l = li && compras[Number(li.dataset.compra)];
      if (!l) return;
      if (e.target.closest("[data-comprobante-venta]")) descargarPdf(AbyssPDF.comprobante, l.venta);
      if (e.target.closest("[data-cotizacion]")) descargarPdf(AbyssPDF.cotizacion, l.venta);
    });
    $("#pagos-lista", donde)?.addEventListener("click", (e) => {
      const li = e.target.closest("[data-pago]");
      if (li && e.target.closest("[data-recibo]")) descargarPdf(AbyssPDF.recibo, comprobantes[Number(li.dataset.pago)]);
    });
    $("#terminadas-lista", donde)?.addEventListener("click", (e) => {
      if (!e.target.closest("[data-ver]")) return;
      const l = terminadas.find((x) => x.lote === Number(e.target.closest("[data-lote]").dataset.lote));
      verCodigosLote(l, inst, () => vistaHistorial(donde, institutoId));
    });
  }

  // El historial de un maestro o alumno: sus comprobantes de pago
  async function historialPropio(donde) {
    cargando(donde);
    let comprobantes;
    try {
      ({ comprobantes } = await pedir("/membresia"));
    } catch (e) {
      return fallo(donde, "Historial", e);
    }
    const m = usuario.membresia || {};
    const [textoEstado, colorEstado] = MEMBRESIA[m.estado] || ["", "#8a8a8a"];
    donde.innerHTML = `
      ${cabecera(esc(usuario.instituto), "Historial", "Los comprobantes de pago de cada licencia que has tenido. Descárgalos cuando los necesites.")}
      <div class="panel-resumen">
        <p style="--acento:#b4e02a"><strong>${numero(comprobantes.length)}</strong><span>${comprobantes.length === 1 ? "Comprobante" : "Comprobantes"}</span></p>
        <p style="--acento:#ff9a00"><strong>${dinero(comprobantes.reduce((s, k) => s + k.monto, 0))}</strong><span>Pagado</span></p>
        <p style="--acento:${colorEstado}"><strong>${m.estado === "activa" ? fecha(m.vence) : "—"}</strong><span>${m.estado === "activa" ? "Vence" : textoEstado}</span></p>
        <p style="--acento:#6f6bff"><strong>${numero(new Set(comprobantes.map((k) => k.cotizacion)).size)}</strong><span>${new Set(comprobantes.map((k) => k.cotizacion)).size === 1 ? "Licencia" : "Licencias"}</span></p>
      </div>
      ${grupo("Comprobantes", comprobantes.length, comprobantes.length ? `
        <div class="herramientas ${comprobantes.length < 3 ? "panel-llenar" : ""}" style="--columnas:${Math.min(comprobantes.length, 3)}" id="mis-comprobantes">
          ${comprobantes.map((k, i) => tarjeta({
            acento: new Date(k.vence) > new Date() ? "#b4e02a" : "#8a8a8a",
            arriba: [numeroRecibo(k), new Date(k.vence) > new Date() ? "Vigente" : "Terminada"],
            inicial: k.tipo,
            titulo: esc(k.tipo),
            subtitulo: `${dinero(k.monto)} · ${periodo(k.meses).toLowerCase()}`,
            texto: `Del ${fecha(k.activado)} al ${fecha(k.vence)}. Código ${esc(k.codigo)}.`,
            datos: `data-comprobante="${i}"`,
            acciones: `<button type="button">Descargar comprobante ↗</button>`,
          })).join("")}
        </div>` : vacio("Todavía no tienes comprobantes. Salen aquí cuando administración activa tu licencia."))}`;
    $("#mis-comprobantes", donde)?.addEventListener("click", (e) => {
      const el = e.target.closest("[data-comprobante]");
      if (el && e.target.closest("button")) descargarPdf(AbyssPDF.recibo, comprobantes[Number(el.dataset.comprobante)]);
    });
  }


  // Los códigos en una hoja de cálculo (CSV que abre Excel)
  function descargarCsv(nombre, codigos, l) {
    const estado = (k) => (k.activado ? "Activado" : k.cuenta ? "Sin activar" : "Disponible");
    const csv = ["codigo,licencia,meses,estado,cuenta,nombre,activado,vence",
      ...codigos.map((k) => [k.codigo, l.tipo, l.meses, estado(k), k.cuenta || "", k.nombre || "", k.activado || "", k.vence || ""]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${nombre}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }


  /* 8. MI CUENTA =========================================== */
  function vistaMiCuenta(donde) {
    const m = usuario.membresia || {};
    const [textoEstado, colorEstado] = MEMBRESIA[m.estado] || ["Equipo de Abyss", "#6f6bff"];
    donde.innerHTML = `
      ${cabecera(esc(usuario.instituto), "Mi cuenta", "Tus datos, tu membresía y tu contraseña.")}
      ${m.pendiente ? franja(`Tu instituto te dio un código de <strong>${plural(m.pendiente.meses, "mes", "meses")}</strong>. ${m.estado === "activa" ? "Se suma a tu membresía actual." : "Empieza a contar desde que lo actives."}`, "Activar membresía", "data-activar-membresia") : ""}
      ${franja("Usa una contraseña de <strong>10 caracteres o más</strong> que no uses en otro lado.", "Cambiar contraseña", "data-clave")}
      ${grupo("Cuenta", null, `<div class="herramientas panel-llenar" style="--columnas:1">${tarjeta({
        acento: COLOR_ROL[usuario.rol],
        arriba: [esc(usuario.nombreRol), `<span class="panel-estado" style="--estado:${colorEstado}">${textoEstado}</span>`],
        inicial: usuario.nombre,
        titulo: esc(usuario.nombre),
        subtitulo: esc(usuario.cuenta),
        texto: m.estado === "equipo"
          ? `Eres parte del equipo de Abyss: no necesitas membresía.`
          : `Eres parte de ${esc(usuario.instituto)}. ${textoMembresia(m)}${["sin-membresia", "vencida"].includes(m.estado) ? " Para usar Abyss Web y Abyss Suite, comunícate con administración." : ""}`,
      })}</div>`)}
      ${m.estado !== "equipo" ? `<div class="panel-franja"><p>Tus <strong>comprobantes de pago</strong> de cada licencia están en Historial.</p><a class="boton-abrir" href="#historial">Ver historial ${ICONO_FLECHA}</a></div>` : ""}`;

    $("[data-activar-membresia]", donde)?.addEventListener("click", async (e) => {
      const boton = e.currentTarget;
      boton.disabled = true;
      try {
        const { vence } = await pedir("/membresia", { metodo: "POST", cuerpo: {} });
        await AbyssCuenta.recargar();
        avisoBreve(`Membresía activa hasta el ${fecha(vence)}.`);
        vistaMiCuenta(donde);
      } catch (err) {
        avisoBreve(err.message, true);
        boton.disabled = false;
      }
    });

    $("[data-clave]", donde).addEventListener("click", () => {
      formularioEmergente({
        etiqueta: "Mi cuenta",
        titulo: "Cambiar contraseña",
        campos: `
          ${campo("actual", "Contraseña actual", 'autocomplete="current-password"', "password")}
          ${campo("nueva", "Contraseña nueva (mínimo 10 caracteres)", 'autocomplete="new-password" minlength="10"', "password")}
          ${campo("repetir", "Repite la contraseña nueva", 'autocomplete="new-password" minlength="10"', "password")}`,
        boton: "Guardar contraseña",
        async alEnviar(d) {
          if (d.nueva !== d.repetir) throw new Error("Las contraseñas no son iguales.");
          await pedir("/contrasena", { cuerpo: { actual: d.actual, nueva: d.nueva } });
          avisoBreve("Contraseña cambiada.");
        },
      });
    });
  }


  /* 9. VENTANAS Y AVISOS =================================== */
  // Una sola ventana para formularios, confirmaciones y contraseñas (css/cuenta.css)
  const ventana = document.createElement("div");
  ventana.className = "ventana";
  ventana.hidden = true;
  ventana.innerHTML = `<div class="ventana__caja" role="dialog" aria-modal="true"></div>`;
  document.body.appendChild(ventana);
  const caja = ventana.firstElementChild;
  let alCerrar = null;

  const BOTON_CERRAR = `<button class="ventana__cerrar" type="button" data-cerrar aria-label="Cerrar">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;

  const cabezaVentana = (etiqueta, titulo, texto) => `
    ${BOTON_CERRAR}
    <p class="ventana__etiqueta">${etiqueta}</p>
    <h2 class="ventana__titulo">${titulo}</h2>
    ${texto ? `<p class="ventana__texto">${texto}</p>` : ""}`;

  function abrirVentana(html, ancho) {
    caja.classList.toggle("ventana__caja--ancha", Boolean(ancho));
    caja.innerHTML = html;
    window.AbyssDesplegable?.mejorar(caja); // listas con el estilo de la página
    ventana.hidden = false;
    document.documentElement.classList.add("ventana-abierta");
  }

  function cerrarVentana(valor = false) {
    ventana.hidden = true;
    caja.innerHTML = "";
    document.documentElement.classList.remove("ventana-abierta");
    const fn = alCerrar;
    alCerrar = null;
    fn?.(valor);
  }

  ventana.addEventListener("click", (e) => {
    if (e.target === ventana || e.target.closest("[data-cerrar]")) cerrarVentana(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !ventana.hidden) cerrarVentana(false);
  });

  // Formulario en una ventana. Si alEnviar falla, el error sale en la misma ventana.
  function formularioEmergente({ etiqueta, titulo, texto, campos, boton, ancho, alAbrir, alEnviar }) {
    abrirVentana(`
      <form>
        ${cabezaVentana(etiqueta, titulo, texto)}
        <div class="ventana__campos">${campos}</div>
        <p class="ventana__error" role="alert"></p>
        <div class="ventana__botones">
          <button type="button" data-cerrar>Cancelar</button>
          <button type="submit" class="ventana__principal">${boton} ${ICONO_FLECHA}</button>
        </div>
      </form>`, ancho);
    const form = $("form", caja);
    alAbrir?.(form);
    form.querySelector("input:not([type=hidden]), textarea")?.focus();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mal = $(".ventana__error", form);
      const enviar = form.querySelector("button[type=submit]");
      mal.textContent = "";
      enviar.disabled = true;
      try {
        const datos = Object.fromEntries(new FormData(form));
        await alEnviar(datos);
        if (caja.contains(form)) cerrarVentana(true);
      } catch (err) {
        mal.textContent = err.message;
        enviar.disabled = false;
      }
    });
  }

  // Pregunta antes de hacer algo. Devuelve true si se acepta.
  function confirmar(etiqueta, titulo, texto, aceptar = "Aceptar", soloAceptar = false, dentro = "") {
    abrirVentana(`
      ${cabezaVentana(etiqueta, titulo, texto)}
      ${dentro}
      <div class="ventana__botones">
        ${soloAceptar ? "" : `<button type="button" data-cerrar>Cancelar</button>`}
        <button type="button" class="ventana__principal" data-aceptar>${aceptar}</button>
      </div>`);
    $("[data-aceptar]", caja).focus();
    return new Promise((listo) => {
      alCerrar = listo;
      $("[data-aceptar]", caja).addEventListener("click", () => cerrarVentana(true));
    });
  }

  // Muestra la contraseña una sola vez, con botón para copiarla
  function mostrarClave(titulo, cuenta, clave, temporal = true) {
    return confirmar("Guárdala ahora", titulo,
      temporal
        ? "Dale estos datos a la persona por un medio seguro. Al entrar tendrá que elegir una contraseña propia."
        : "Dale estos datos a la persona por un medio seguro. Entra con esta contraseña y puede cambiarla en Mi cuenta.",
      "Listo", true, `
      <div class="ventana__campos">
        <div class="ventana__dato"><span>Cuenta</span><strong>${esc(cuenta)}</strong></div>
        <div class="ventana__dato"><span>${temporal ? "Contraseña temporal" : "Contraseña"}</span><code>${esc(clave)}</code></div>
      </div>
      <div class="ventana__botones"><button type="button" data-copiar="${esc(clave)}">Copiar contraseña</button></div>`);
  }

  ventana.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copiar]");
    if (!b) return;
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(b.dataset.copiar);
      b.textContent = "Copiada";
    } catch {
      b.textContent = "Selecciónala y cópiala";
    }
  }, true);

  let relojAviso = 0;
  function avisoBreve(texto, esError = false) {
    let el = $(".panel-toast");
    if (!el) {
      el = document.createElement("p");
      el.className = "panel-toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = texto;
    el.classList.toggle("panel-toast--error", esError);
    el.classList.add("visible");
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => el.classList.remove("visible"), 3500);
  }
})();
