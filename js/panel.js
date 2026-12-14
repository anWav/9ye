/* ==========================================================
   ABYSS — Panel de desarrolladores (panel.html)
   ----------------------------------------------------------
   1. Arranque y menú (cada rol ve lo suyo)
   2. Estadísticas            (equipo de Abyss)
   3. Novedades               (equipo de Abyss)
   4. Institutos              (equipo de Abyss)
   5. Cuentas de un instituto (admin: equipo de Abyss; instituto: el suyo)
   6. Mi cuenta               (todos)
   7. Utilidades (confirmar, avisos)
   Los datos vienen de /api (functions/api) con la sesión de js/cuenta.js.
   ========================================================== */

(() => {
  "use strict";

  const $ = (s, raiz = document) => raiz.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pedir = (...a) => AbyssCuenta.pedir(...a);
  const programa = (id) => PROGRAMAS.find((p) => p.id === id);

  const ICONOS = {
    estadisticas: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>`,
    novedades: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.9 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>`,
    institutos: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>`,
    cuentas: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.8.8 3 2.6 3.5 5.4"/></svg>`,
    "mi-cuenta": `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`,
  };
  // quien: equipo (admin y desarrollador), admin, instituto o todos
  const VISTAS = {
    estadisticas: { titulo: "Estadísticas", dibujar: vistaEstadisticas, quien: "equipo" },
    novedades: { titulo: "Novedades", dibujar: vistaNovedades, quien: "equipo" },
    institutos: { titulo: "Institutos", dibujar: vistaInstitutos, quien: "equipo", icono: "institutos" },
    cuentas: { titulo: "Equipo de Abyss", dibujar: (d) => vistaCuentas(d), quien: "admin" },
    "mi-instituto": { titulo: "Mi instituto", dibujar: (d) => vistaCuentas(d), quien: "instituto", icono: "institutos" },
    "mi-cuenta": { titulo: "Mi cuenta", dibujar: vistaMiCuenta, quien: "todos" },
  };
  const esEquipo = (u) => u.rol === "admin" || u.rol === "desarrollador";
  const puedeVer = (v) => v.quien === "todos" || (v.quien === "equipo" && esEquipo(usuario))
    || (v.quien === "admin" && usuario.rol === "admin") || (v.quien === "instituto" && usuario.rol === "instituto");
  const vistaInicial = () => (esEquipo(usuario) ? "estadisticas" : usuario.rol === "instituto" ? "mi-instituto" : "mi-cuenta");

  let usuario = null;


  /* 1. ARRANQUE Y MENÚ ===================================== */
  AbyssCuenta.alCambiar((estado) => {
    const antes = usuario?.id;
    usuario = estado.usuario && !estado.usuario.cambiarContrasena ? estado.usuario : null;
    if (!usuario) {
      $("#lateral-nav").innerHTML = "";
      $("#contenido").innerHTML = `
        <section class="panel-vacio">
          <p class="etiqueta">Panel</p>
          <h1>Panel de Abyss</h1>
          <p>Inicia sesión con tu cuenta para entrar.</p>
        </section>`;
      AbyssCuenta.abrir();
      return;
    }
    if (antes !== usuario.id) {
      dibujarMenu();
      mostrar();
    }
  });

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
    // #institutos/5 → las cuentas de ese instituto
    const [ruta, extra] = location.hash.replace(/^#/, "").split("/");
    let id = ruta || vistaInicial();
    if (!VISTAS[id] || !puedeVer(VISTAS[id])) id = vistaInicial();
    document.querySelectorAll("[data-ruta]").forEach((a) => a.classList.toggle("activo", a.dataset.ruta === id));
    $("#barra-ruta").innerHTML = `Panel <span>/</span> ${VISTAS[id].titulo}`;
    document.title = `${VISTAS[id].titulo} — Panel de Abyss`;
    $("#contenido").scrollTop = 0;
    $("#app").classList.remove("menu-abierto");
    if (id === "institutos" && extra) vistaCuentas($("#contenido"), Number(extra));
    else VISTAS[id].dibujar($("#contenido"));
  }

  window.addEventListener("hashchange", mostrar);
  $("#plegar").addEventListener("click", () => $("#app").classList.toggle("plegado"));
  $("#abrir-menu").addEventListener("click", () => $("#app").classList.toggle("menu-abierto"));

  const cabecera = (etiqueta, titulo, texto) => `
    <section class="panel-cabecera">
      <p class="etiqueta">${etiqueta}</p>
      <h1>${titulo}</h1>
      ${texto ? `<p>${texto}</p>` : ""}
    </section>`;

  const cargando = (donde) => (donde.innerHTML = `<p class="panel-cargando">Cargando…</p>`);


  /* 2. ESTADÍSTICAS ======================================== */
  let diasElegidos = 30;

  async function vistaEstadisticas(donde) {
    cargando(donde);
    let d;
    try {
      d = await pedir(`/estadisticas?dias=${diasElegidos}`);
    } catch (e) {
      donde.innerHTML = cabecera("Estadísticas", "Estadísticas") + `<p class="panel-error">${esc(e.message)}</p>`;
      return;
    }
    const suma = (lista, evento, prog) => lista
      .filter((f) => f.evento === evento && (prog === undefined || f.programa === prog))
      .reduce((s, f) => s + f.total, 0);

    const tarjetas = [
      ["Descargas de Abyss Suite", "descarga-suite"],
      ["Programas instalados", "instalar"],
      ["Abiertos en Abyss Suite", "abrir"],
      ["Abiertos en Abyss Web", "abrir-web"],
    ].map(([t, ev]) => `
      <article class="panel-cifra">
        <p class="etiqueta">${t}</p>
        <strong>${suma(d.periodo, ev).toLocaleString("es")}</strong>
        <span>${suma(d.totales, ev).toLocaleString("es")} en total</span>
      </article>`).join("");

    const filas = PROGRAMAS.map((p) => `
      <tr>
        <td><span class="emoji-programa" style="--acento:${p.acento}"><img src="${imagenesPrograma(p.id).emoji}" alt="">${p.nombre}</span></td>
        ${["instalar", "abrir", "abrir-web"].map((ev) => `
          <td>${suma(d.periodo, ev, p.id).toLocaleString("es")}<small>${suma(d.totales, ev, p.id).toLocaleString("es")}</small></td>`).join("")}
      </tr>`).join("");

    // Uso por día: una barra por día con todo lo que pasó
    const dias = [];
    for (let i = d.dias - 1; i >= 0; i--) dias.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));
    const porDia = Object.fromEntries(dias.map((dia) => [dia, 0]));
    d.porDia.forEach((f) => { if (f.dia in porDia) porDia[f.dia] += f.total; });
    const maximo = Math.max(1, ...Object.values(porDia));
    const barras = dias.map((dia) => {
      const n = porDia[dia];
      const fecha = new Date(`${dia}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "short" });
      return `<div class="panel-barra" style="--alto:${(n / maximo) * 100}%" title="${fecha}: ${n}"><span></span></div>`;
    }).join("");

    donde.innerHTML = `
      ${cabecera("Estadísticas", "Estadísticas", "Cuántas veces se descargó, instaló y abrió cada cosa. No se guarda quién fue.")}
      <div class="panel-periodo" role="group" aria-label="Periodo">
        ${[7, 30, 90, 365].map((n) => `<button type="button" data-dias="${n}" class="${n === diasElegidos ? "activo" : ""}">${n === 365 ? "1 año" : `${n} días`}</button>`).join("")}
      </div>
      <div class="panel-cifras">${tarjetas}</div>
      <section class="panel-bloque">
        <h2>Uso por día</h2>
        <div class="panel-barras">${barras}</div>
        <p class="panel-nota">${new Date(`${dias[0]}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "long" })} — hoy</p>
      </section>
      <section class="panel-bloque">
        <h2>Por programa</h2>
        <table class="panel-tabla">
          <thead><tr><th>Programa</th><th>Instalado</th><th>Abierto en la suite</th><th>Abierto en la web</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
        <p class="panel-nota">El número grande es del periodo elegido; el pequeño, desde siempre.</p>
      </section>`;

    donde.querySelectorAll("[data-dias]").forEach((b) => b.addEventListener("click", () => {
      diasElegidos = Number(b.dataset.dias);
      vistaEstadisticas(donde);
    }));
  }


  /* 3. NOVEDADES =========================================== */
  let editando = null; // la novedad que se está editando, o null para una nueva

  function versionDeHoy() {
    const h = new Date();
    return `${String(h.getFullYear()).slice(2)}.${h.getMonth() + 1}.1`;
  }

  async function vistaNovedades(donde) {
    cargando(donde);
    let lista;
    try {
      ({ novedades: lista } = await pedir("/novedades"));
    } catch (e) {
      donde.innerHTML = cabecera("Novedades", "Novedades") + `<p class="panel-error">${esc(e.message)}</p>`;
      return;
    }
    const n = editando || { nombre: "", categoria: "Programas", version: lista[0]?.version || versionDeHoy(), estado: "Nueva", descripcion: "", icono: "", acento: "#6f6bff" };
    const opcionesIcono = [["", "Sin ícono (su inicial)"], ["abyss", "Abyss"], ...PROGRAMAS.map((p) => [p.id, p.nombre])]
      .map(([v, t]) => `<option value="${v}" ${v === n.icono ? "selected" : ""}>${t}</option>`).join("");

    donde.innerHTML = `
      ${cabecera("Novedades", "Novedades", "Lo que escribas aquí aparece en la pestaña Novedades de la página. La más nueva va primero.")}
      <section class="panel-bloque panel-dos">
        <form class="panel-formulario" id="form-novedad">
          <h2>${editando ? "Editar novedad" : "Nueva novedad"}</h2>
          <label><span>Título</span><input name="nombre" maxlength="60" required value="${esc(n.nombre)}" placeholder="Por ejemplo: Pholfing"></label>
          <div class="panel-fila">
            <label><span>Categoría</span><input name="categoria" maxlength="40" required value="${esc(n.categoria)}" list="categorias"></label>
            <label><span>Versión</span><input name="version" maxlength="20" required value="${esc(n.version)}" pattern="v?\\d{2}\\.\\d{1,2}\\.\\d{1,3}" title="año.mes.número, por ejemplo 26.12.1"></label>
            <label><span>Etiqueta</span><input name="estado" maxlength="30" required value="${esc(n.estado)}" list="etiquetas"></label>
          </div>
          <label><span>Qué cambió</span><textarea name="descripcion" maxlength="600" rows="4" required>${esc(n.descripcion)}</textarea></label>
          <p class="panel-nota">Escribe <code>{pholfing}</code>, <code>{octoking}</code>… para poner un programa con su ícono, o <code>{todos}</code> para los 9.</p>
          <div class="panel-fila">
            <label><span>Ícono</span><select name="icono">${opcionesIcono}</select></label>
            <label class="panel-color"><span>Color</span><input name="acento" type="color" value="${esc(n.acento)}"></label>
          </div>
          <p class="panel-error" role="alert"></p>
          <div class="panel-botones">
            <button class="cuenta__boton" type="submit">${editando ? "Guardar cambios" : "Publicar"}</button>
            ${editando ? `<button class="cuenta__boton cuenta__boton--secundario" type="button" data-cancelar>Cancelar</button>` : ""}
          </div>
          <datalist id="categorias"><option>Programas</option><option>Escritorio</option><option>Navegador</option><option>Abyss Suite</option><option>Abyss</option></datalist>
          <datalist id="etiquetas"><option>Nueva</option><option>Mejora</option><option>Arreglo</option><option>Windows</option></datalist>
        </form>
        <div class="panel-vista">
          <p class="etiqueta">Así se verá</p>
          <div class="catalogo-fichas panel-vista__ficha" id="vista-previa"></div>
        </div>
      </section>
      <section class="panel-bloque">
        <h2>Publicadas <span class="panel-cuenta">${lista.length}</span></h2>
        <ul class="panel-lista">
          ${lista.map((x, i) => `
            <li data-id="${x.id}">
              <div>
                <strong>${esc(x.nombre)}</strong> <span class="panel-version">v${esc(x.version)}</span>
                <p>${esc(x.descripcion)}</p>
                <small>${esc(x.autor || "")} · ${new Date(x.editada || x.creada).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</small>
              </div>
              <div class="panel-acciones">
                <button type="button" data-mover="arriba" ${i === 0 ? "disabled" : ""} title="Subir">↑</button>
                <button type="button" data-mover="abajo" ${i === lista.length - 1 ? "disabled" : ""} title="Bajar">↓</button>
                <button type="button" data-editar>Editar</button>
                <button type="button" data-borrar>Borrar</button>
              </div>
            </li>`).join("")}
        </ul>
      </section>`;

    const form = $("#form-novedad", donde);
    const leer = () => Object.fromEntries(new FormData(form));
    const previa = () => ($("#vista-previa", donde).innerHTML = fichaCatalogo(novedadAElemento({ ...leer(), version: leer().version.replace(/^v/i, "") }), 0));
    form.addEventListener("input", previa);
    // Al elegir un programa como ícono, toma su color
    form.icono.addEventListener("change", () => {
      const p = programa(form.icono.value);
      if (p) form.acento.value = p.acento;
      previa();
    });
    previa();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mal = $(".panel-error", form);
      mal.textContent = "";
      try {
        if (editando) await pedir(`/novedades/${editando.id}`, { metodo: "PUT", cuerpo: leer() });
        else await pedir("/novedades", { cuerpo: leer() });
        avisoBreve(editando ? "Cambios guardados." : "Novedad publicada.");
        editando = null;
        vistaNovedades(donde);
      } catch (err) {
        mal.textContent = err.message;
      }
    });
    $("[data-cancelar]", donde)?.addEventListener("click", () => {
      editando = null;
      vistaNovedades(donde);
    });

    donde.querySelector(".panel-lista").addEventListener("click", async (e) => {
      const li = e.target.closest("[data-id]");
      if (!li) return;
      const id = Number(li.dataset.id);
      const x = lista.find((y) => y.id === id);
      try {
        if (e.target.closest("[data-mover]")) {
          await pedir(`/novedades/${id}`, { metodo: "PATCH", cuerpo: { mover: e.target.closest("[data-mover]").dataset.mover } });
          vistaNovedades(donde);
        } else if (e.target.closest("[data-editar]")) {
          editando = x;
          vistaNovedades(donde);
        } else if (e.target.closest("[data-borrar]")) {
          if (!(await confirmar(`¿Borrar “${x.nombre} v${x.version}”?`, "Se quitará de la pestaña Novedades. No se puede deshacer.", "Borrar"))) return;
          await pedir(`/novedades/${id}`, { metodo: "DELETE" });
          if (editando?.id === id) editando = null;
          avisoBreve("Novedad borrada.");
          vistaNovedades(donde);
        }
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 4. INSTITUTOS (EQUIPO DE ABYSS) ======================= */
  function contrasenaTemporal() {
    const letras = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const v = crypto.getRandomValues(new Uint32Array(14));
    return Array.from(v, (n) => letras[n % letras.length]).join("");
  }

  const fecha = (f) => (f ? new Date(f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "Nunca");

  // Campo "nombre" + "@dominio" fijo a la derecha
  const campoCuenta = (dominio, etiqueta = "Cuenta") => `
    <label><span>${etiqueta}</span>
      <span class="cuenta__con-sufijo">
        <input name="usuario" required maxlength="40" autocapitalize="none" spellcheck="false" pattern="[a-zA-Z0-9]([a-zA-Z0-9._\\-]{0,38}[a-zA-Z0-9])?" title="Letras sin acentos, números, punto, guion o guion bajo, sin espacios">
        <em class="panel-sufijo" data-sufijo>@${esc(dominio)}</em>
      </span>
    </label>`;

  async function vistaInstitutos(donde) {
    cargando(donde);
    let institutos;
    try {
      ({ institutos } = await pedir("/institutos"));
    } catch (e) {
      donde.innerHTML = cabecera("Institutos", "Institutos") + `<p class="panel-error">${esc(e.message)}</p>`;
      return;
    }
    donde.innerHTML = `
      ${cabecera("Institutos", "Institutos", "Cada instituto tiene su propio @ (por ejemplo @ejemplo.edu). Al crearlo se crea también su cuenta principal, que es la que crea las cuentas de sus maestros y alumnos con ese mismo @.")}
      <section class="panel-bloque">
        <form class="panel-formulario" id="form-instituto">
          <h2>Nuevo instituto</h2>
          <div class="panel-fila">
            <label><span>Nombre del instituto</span><input name="nombre" maxlength="100" required placeholder="Instituto Nacional Central"></label>
            <label><span>Su @</span>
              <span class="cuenta__con-sufijo"><em class="panel-sufijo panel-sufijo--antes">@</em><input name="dominio" required maxlength="80" autocapitalize="none" spellcheck="false" placeholder="ejemplo.edu"></span>
            </label>
          </div>
          <div class="panel-fila">
            ${campoCuenta("…", "Cuenta principal")}
            <label><span>Nombre de quien la usa (opcional)</span><input name="nombrePersona" maxlength="80" placeholder="Dirección"></label>
          </div>
          <div class="panel-fila">
            <label><span>Contraseña temporal</span><input name="contrasena" required minlength="10" value="${contrasenaTemporal()}"></label>
          </div>
          <p class="panel-error" role="alert"></p>
          <div class="panel-botones"><button class="cuenta__boton" type="submit">Crear instituto</button></div>
        </form>
      </section>
      <section class="panel-bloque">
        <h2>Institutos <span class="panel-cuenta">${institutos.length}</span></h2>
        ${institutos.length ? `
        <table class="panel-tabla">
          <thead><tr><th>Instituto</th><th>Cuentas</th><th>Estado</th><th>Creado</th><th></th></tr></thead>
          <tbody>
            ${institutos.map((i) => `
              <tr data-id="${i.id}" class="${i.activo ? "" : "inactiva"}">
                <td><a class="panel-enlace" href="#institutos/${i.id}"><strong>${esc(i.nombre)}</strong></a><small>@${esc(i.dominio)}</small></td>
                <td>${i.cuentas}<small>${i.maestros} ${i.maestros === 1 ? "maestro" : "maestros"} · ${i.alumnos} ${i.alumnos === 1 ? "alumno" : "alumnos"}</small></td>
                <td>${i.activo ? "Activo" : "Desactivado"}</td>
                <td>${fecha(i.creado)}<small>${esc(i.creadoPor || "")}</small></td>
                <td><div class="panel-acciones">
                  <a class="panel-boton" href="#institutos/${i.id}">Ver cuentas</a>
                  <button type="button" data-activo>${i.activo ? "Desactivar" : "Activar"}</button>
                </div></td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="panel-nota">Todavía no hay institutos.</p>`}
      </section>`;

    const form = $("#form-instituto", donde);
    // El @ de la cuenta principal sigue al @ del instituto
    form.dominio.addEventListener("input", () => {
      $("[data-sufijo]", form).textContent = `@${form.dominio.value.trim().toLowerCase().replace(/^@/, "") || "…"}`;
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const datos = Object.fromEntries(new FormData(form));
      const mal = $(".panel-error", form);
      mal.textContent = "";
      try {
        const r = await pedir("/institutos", { cuerpo: datos });
        await mostrarClave(`Instituto creado: ${datos.nombre}`, r.cuenta, datos.contrasena);
        location.hash = `#institutos/${r.instituto.id}`;
      } catch (err) {
        mal.textContent = err.message;
      }
    });

    donde.querySelector("tbody")?.addEventListener("click", async (e) => {
      if (!e.target.closest("[data-activo]")) return;
      const i = institutos.find((x) => x.id === Number(e.target.closest("[data-id]").dataset.id));
      try {
        if (i.activo && !(await confirmar(`¿Desactivar ${i.nombre}?`, `Nadie con @${esc(i.dominio)} podrá entrar hasta que lo vuelvas a activar.`, "Desactivar"))) return;
        await pedir(`/institutos/${i.id}`, { metodo: "PATCH", cuerpo: { activo: !i.activo } });
        vistaInstitutos(donde);
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 5. CUENTAS DE UN INSTITUTO ============================= */
  const ROLES = {
    abyss: [["desarrollador", "Desarrollador"], ["admin", "Administrador"]],
    instituto: [["alumno", "Alumno"], ["maestro", "Maestro"], ["instituto", "Instituto"]],
  };
  let filtroRol = "";

  // Sin institutoId: el instituto propio (el equipo de Abyss o el instituto que entró)
  async function vistaCuentas(donde, institutoId) {
    cargando(donde);
    let inst, cuentas;
    try {
      ({ instituto: inst, cuentas } = await pedir(`/cuentas${institutoId ? `?instituto=${institutoId}` : ""}`));
    } catch (e) {
      donde.innerHTML = cabecera("Cuentas", "Cuentas") + `<p class="panel-error">${esc(e.message)}</p>`;
      return;
    }
    const roles = ROLES[inst.tipo];
    const nombreRol = Object.fromEntries(roles);
    const deAbyss = inst.tipo === "abyss";
    const texto = deAbyss
      ? "Las cuentas del equipo de Abyss llevan @abyss.dev. Solo los administradores pueden crearlas."
      : `Todas las cuentas de este instituto llevan @${esc(inst.dominio)}. Cada persona entra con la contraseña temporal que le des y la cambia la primera vez.`;
    const volver = institutoId ? `<p class="panel-volver"><a href="#institutos">← Todos los institutos</a></p>` : "";
    const cuantos = (rol) => cuentas.filter((c) => c.rol === rol).length;

    donde.innerHTML = `
      ${volver}
      ${cabecera(deAbyss ? "Equipo" : `@${esc(inst.dominio)}`, esc(deAbyss ? "Equipo de Abyss" : inst.nombre), texto)}
      ${!deAbyss ? `<div class="panel-cifras panel-cifras--tres">
        ${[["maestro", "Maestros"], ["alumno", "Alumnos"], ["instituto", "Cuentas de instituto"]].map(([r, t]) => `
          <article class="panel-cifra"><p class="etiqueta">${t}</p><strong>${cuantos(r)}</strong></article>`).join("")}
      </div>` : ""}
      <section class="panel-bloque">
        <form class="panel-formulario" id="form-cuenta">
          <h2>Nueva cuenta</h2>
          <div class="panel-fila">
            <label><span>Nombre de la persona</span><input name="nombre" maxlength="80" required></label>
            ${campoCuenta(inst.dominio)}
            <label><span>Rol</span><select name="rol">${roles.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>
          </div>
          <div class="panel-fila">
            <label><span>Contraseña temporal</span><input name="contrasena" required minlength="10" value="${contrasenaTemporal()}"></label>
          </div>
          <p class="panel-nota">Dale la cuenta y la contraseña temporal a la persona: después la contraseña ya no se puede ver.</p>
          <p class="panel-error" role="alert"></p>
          <div class="panel-botones"><button class="cuenta__boton" type="submit">Crear cuenta</button></div>
        </form>
      </section>
      <section class="panel-bloque">
        <div class="panel-titulo-fila">
          <h2>Cuentas <span class="panel-cuenta">${cuentas.length}</span></h2>
          <div class="panel-filtros">
            <input type="search" id="buscar-cuenta" placeholder="Buscar por nombre o cuenta">
            <select id="filtro-rol"><option value="">Todos los roles</option>${roles.map(([v, t]) => `<option value="${v}" ${v === filtroRol ? "selected" : ""}>${t}</option>`).join("")}</select>
          </div>
        </div>
        <table class="panel-tabla">
          <thead><tr><th>Persona</th><th>Rol</th><th>Estado</th><th>Último acceso</th><th></th></tr></thead>
          <tbody>
            ${cuentas.map((c) => `
              <tr data-id="${c.id}" data-rol-fila="${c.rol}" data-busqueda="${esc(`${c.nombre} ${c.cuenta}`.toLowerCase())}" class="${c.activo ? "" : "inactiva"}">
                <td><strong>${esc(c.nombre)}</strong>${c.id === usuario.id ? ` <span class="panel-version">tú</span>` : ""}<small>${esc(c.cuenta)}</small></td>
                <td><select data-rol ${c.id === usuario.id ? "disabled" : ""}>
                  ${roles.map(([v, t]) => `<option value="${v}" ${v === c.rol ? "selected" : ""}>${t}</option>`).join("")}
                </select></td>
                <td>${c.activo ? (c.cambiarContrasena ? "Activa · contraseña temporal" : "Activa") : "Desactivada"}</td>
                <td>${fecha(c.ultimoAcceso)}</td>
                <td>${c.id === usuario.id ? "" : `<div class="panel-acciones">
                  <button type="button" data-activo>${c.activo ? "Desactivar" : "Activar"}</button>
                  <button type="button" data-restablecer>Nueva contraseña</button>
                </div>`}</td>
              </tr>`).join("")}
          </tbody>
        </table>
        <p class="panel-nota" id="sin-resultados" hidden>No hay cuentas con ese filtro.</p>
      </section>`;

    // Buscar y filtrar por rol (sin volver a pedir al servidor)
    const filtrar = () => {
      const q = $("#buscar-cuenta", donde).value.trim().toLowerCase();
      filtroRol = $("#filtro-rol", donde).value;
      let visibles = 0;
      donde.querySelectorAll("tbody tr").forEach((tr) => {
        const ver = (!filtroRol || tr.dataset.rolFila === filtroRol) && (!q || tr.dataset.busqueda.includes(q));
        tr.hidden = !ver;
        visibles += ver;
      });
      $("#sin-resultados", donde).hidden = visibles > 0;
    };
    $("#buscar-cuenta", donde).addEventListener("input", filtrar);
    $("#filtro-rol", donde).addEventListener("change", filtrar);
    filtrar();

    $("#form-cuenta", donde).addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const datos = Object.fromEntries(new FormData(form));
      const mal = $(".panel-error", form);
      mal.textContent = "";
      try {
        const { cuenta } = await pedir("/cuentas", { cuerpo: { ...datos, instituto: inst.id } });
        await mostrarClave(`Cuenta creada para ${datos.nombre}`, cuenta.cuenta, datos.contrasena);
        vistaCuentas(donde, institutoId);
      } catch (err) {
        mal.textContent = err.message;
      }
    });

    const tbody = donde.querySelector("tbody");
    tbody.addEventListener("change", async (e) => {
      if (!e.target.matches("[data-rol]")) return;
      const id = e.target.closest("[data-id]").dataset.id;
      try {
        await pedir(`/cuentas/${id}`, { metodo: "PATCH", cuerpo: { rol: e.target.value } });
        avisoBreve(`Ahora es ${nombreRol[e.target.value]}.`);
      } catch (err) {
        avisoBreve(err.message, true);
      }
      vistaCuentas(donde, institutoId);
    });

    tbody.addEventListener("click", async (e) => {
      const fila = e.target.closest("[data-id]");
      if (!fila) return;
      const c = cuentas.find((x) => x.id === Number(fila.dataset.id));
      try {
        if (e.target.closest("[data-activo]")) {
          if (c.activo && !(await confirmar(`¿Desactivar a ${c.nombre}?`, "No podrá entrar hasta que la vuelvas a activar. Se cierran sus sesiones abiertas.", "Desactivar"))) return;
          await pedir(`/cuentas/${c.id}`, { metodo: "PATCH", cuerpo: { activo: !c.activo } });
          vistaCuentas(donde, institutoId);
        } else if (e.target.closest("[data-restablecer]")) {
          if (!(await confirmar(`¿Nueva contraseña para ${c.nombre}?`, "Su contraseña actual dejará de funcionar y tendrá que entrar con una temporal.", "Cambiar"))) return;
          const clave = contrasenaTemporal();
          await pedir(`/cuentas/${c.id}`, { metodo: "PATCH", cuerpo: { contrasena: clave } });
          await mostrarClave(`Nueva contraseña para ${c.nombre}`, c.cuenta, clave);
          vistaCuentas(donde, institutoId);
        }
      } catch (err) {
        avisoBreve(err.message, true);
      }
    });
  }


  /* 6. MI CUENTA =========================================== */
  function vistaMiCuenta(donde) {
    donde.innerHTML = `
      ${cabecera(esc(usuario.instituto), esc(usuario.nombre), `${esc(usuario.cuenta)} · ${esc(usuario.nombreRol)}`)}
      <section class="panel-bloque">
        <form class="panel-formulario panel-formulario--angosto" id="form-clave">
          <h2>Cambiar contraseña</h2>
          <label><span>Contraseña actual</span><input name="actual" type="password" autocomplete="current-password" required></label>
          <label><span>Contraseña nueva (mínimo 10 caracteres)</span><input name="nueva" type="password" autocomplete="new-password" minlength="10" required></label>
          <label><span>Repite la contraseña nueva</span><input name="repetir" type="password" autocomplete="new-password" minlength="10" required></label>
          <p class="panel-error" role="alert"></p>
          <div class="panel-botones"><button class="cuenta__boton" type="submit">Guardar contraseña</button></div>
        </form>
      </section>`;
    $("#form-clave", donde).addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;
      const d = Object.fromEntries(new FormData(form));
      const mal = $(".panel-error", form);
      mal.textContent = "";
      if (d.nueva !== d.repetir) return (mal.textContent = "Las contraseñas no son iguales.");
      try {
        await pedir("/contrasena", { cuerpo: { actual: d.actual, nueva: d.nueva } });
        form.reset();
        avisoBreve("Contraseña cambiada.");
      } catch (err) {
        mal.textContent = err.message;
      }
    });
  }


  /* 7. UTILIDADES ========================================== */
  const aviso = $("#aviso");

  function confirmar(titulo, texto, aceptar = "Aceptar", soloAceptar = false) {
    $("#aviso-titulo").textContent = titulo;
    $("#aviso-texto").innerHTML = texto;
    const [cancelar, si] = aviso.querySelectorAll(".aviso__botones button");
    si.textContent = aceptar;
    cancelar.hidden = soloAceptar;
    aviso.hidden = false;
    si.focus();
    return new Promise((listo) => {
      aviso.onclick = (e) => {
        const a = e.target.closest("[data-accion]")?.dataset.accion;
        if (e.target !== aviso && !a) return;
        aviso.hidden = true;
        aviso.onclick = null;
        listo(a === "aceptar");
      };
    });
  }

  // Muestra la contraseña temporal una sola vez, con botón para copiarla
  function mostrarClave(titulo, cuenta, clave) {
    return confirmar(titulo, `
      Cuenta: <strong>${esc(cuenta)}</strong><br>
      Contraseña temporal: <code class="panel-clave">${esc(clave)}</code><br>
      <button type="button" class="panel-copiar" data-copiar="${esc(clave)}">Copiar contraseña</button><br>
      Dásela por un medio seguro. Al entrar, tendrá que elegir una propia.`, "Listo", true);
  }

  aviso.addEventListener("click", async (e) => {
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
