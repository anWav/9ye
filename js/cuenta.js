/* ==========================================================
   ABYSS — Cuenta (inicio de sesión del equipo de desarrollo)
   ----------------------------------------------------------
   Se usa en la página (index.html), en Abyss Web (web.html), en
   Abyss Suite (suite.html) y en el panel (panel.html).

   - Cualquier elemento con el atributo data-cuenta abre la ventana
     de la cuenta (ej. el botón "Cuenta" del encabezado).
   - Las cuentas no son correos: son nombre@dominio del instituto
     (el equipo de Abyss usa @abyss.dev; cada instituto, el suyo).
   - No hay registro: Abyss crea los institutos y su cuenta principal,
     y cada instituto crea las de sus maestros y alumnos (panel.html).
     La primera cuenta (administrador de Abyss) se crea una sola vez con
     la clave inicial que se pone en Cloudflare.
   - El servidor está en functions/api (Cloudflare Pages Functions).

   Uso desde otros scripts:
     AbyssCuenta.estado            → { listo, disponible, configurado, usuario }
     AbyssCuenta.alCambiar(fn)     → fn(estado) cada vez que cambia
     AbyssCuenta.abrir()           → muestra la ventana
     AbyssCuenta.evento(e, prog)   → cuenta algo para las estadísticas
   ========================================================== */

(() => {
  "use strict";

  const API = "/api";
  const estado = { listo: false, disponible: false, configurado: true, usuario: null, aviso: "" };
  const oyentes = [];

  /* 1. SERVIDOR ============================================ */
  async function pedir(ruta, opciones = {}) {
    let r;
    try {
      r = await fetch(API + ruta, {
        credentials: "same-origin",
        headers: opciones.cuerpo ? { "content-type": "application/json" } : {},
        method: opciones.metodo || (opciones.cuerpo ? "POST" : "GET"),
        body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
      });
    } catch {
      throw new Error("No hay conexión con Abyss. Revisa tu internet.");
    }
    const tipo = r.headers.get("content-type") || "";
    if (!tipo.includes("application/json")) throw new Error("Las cuentas no están disponibles aquí.");
    const datos = await r.json();
    if (!r.ok) {
      const e = new Error(datos.error || "Algo salió mal. Inténtalo de nuevo.");
      e.estado = r.status;
      throw e;
    }
    return datos;
  }

  async function cargar() {
    try {
      const d = await pedir("/sesion");
      Object.assign(estado, { listo: true, disponible: true, configurado: d.configurado, usuario: d.usuario, aviso: "" });
    } catch (e) {
      Object.assign(estado, { listo: true, disponible: false, usuario: null, aviso: e.message });
    }
    avisar();
  }

  function avisar() {
    actualizarBotones();
    oyentes.forEach((fn) => fn(estado));
    if (!caja.hidden) dibujar();
  }

  // Estadísticas: no guarda quién fue, solo cuenta
  function evento(nombre, programa = "") {
    try {
      fetch(API + "/evento", {
        method: "POST",
        keepalive: true,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ evento: nombre, programa }),
      }).catch(() => {});
    } catch {
      /* sin conexión: no se cuenta */
    }
  }


  /* 2. VENTANA ============================================= */
  const fondo = document.createElement("div");
  fondo.className = "cuenta";
  fondo.hidden = true;
  fondo.innerHTML = `
    <div class="cuenta__caja" role="dialog" aria-modal="true" aria-labelledby="cuenta-titulo">
      <button class="cuenta__cerrar" type="button" data-cerrar aria-label="Cerrar">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      <div class="cuenta__cuerpo"></div>
    </div>`;
  document.body.appendChild(fondo);
  const caja = fondo;
  const cuerpo = fondo.querySelector(".cuenta__cuerpo");

  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DOMINIO_ABYSS = "abyss.dev";
  const enPanel = /\/panel(\.html)?$/.test(location.pathname);
  const enSuite = Boolean(window.ipc && window.ipc.postMessage);

  const campo = (nombre, etiqueta, tipo = "text", extra = "", sufijo = "") => `
    <label class="cuenta__campo">
      <span>${etiqueta}</span>
      ${sufijo
        ? `<span class="cuenta__con-sufijo"><input name="${nombre}" type="${tipo}" ${extra} required><em>${sufijo}</em></span>`
        : `<input name="${nombre}" type="${tipo}" ${extra} required>`}
    </label>`;

  // Lo que abre el botón del panel según el rol
  const textoPanel = (u) => (u.rol === "admin" || u.rol === "desarrollador") ? "Abrir el panel"
    : u.rol === "instituto" ? "Administrar mi instituto" : "Mi cuenta";

  function vista() {
    if (!estado.listo) return `<p class="cuenta__texto">Cargando…</p>`;
    if (!estado.disponible) {
      return `
        <p class="etiqueta">Cuenta</p>
        <h2 id="cuenta-titulo">Cuentas no disponibles</h2>
        <p class="cuenta__texto">${esc(estado.aviso)}</p>`;
    }
    const u = estado.usuario;
    if (u && u.cambiarContrasena) {
      return `
        <p class="etiqueta">Cuenta</p>
        <h2 id="cuenta-titulo">Elige tu contraseña</h2>
        <p class="cuenta__texto">Entraste con una contraseña temporal. Cámbiala por una tuya para seguir.</p>
        <form class="cuenta__formulario" data-form="contrasena">
          ${campo("actual", "Contraseña temporal", "password", 'autocomplete="current-password"')}
          ${campo("nueva", "Contraseña nueva (mínimo 10 caracteres)", "password", 'autocomplete="new-password" minlength="10"')}
          ${campo("repetir", "Repite la contraseña nueva", "password", 'autocomplete="new-password" minlength="10"')}
          <p class="cuenta__error" role="alert"></p>
          <button class="cuenta__boton" type="submit">Guardar contraseña</button>
        </form>`;
    }
    if (u) {
      return `
        <p class="etiqueta">${esc(u.instituto)}</p>
        <h2 id="cuenta-titulo">${esc(u.nombre)}</h2>
        <p class="cuenta__texto">${esc(u.cuenta)}</p>
        <p class="cuenta__rol">${esc(u.nombreRol)}</p>
        <div class="cuenta__acciones">
          ${enPanel ? "" : `<a class="cuenta__boton" href="panel.html">${textoPanel(u)}</a>`}
          <button class="cuenta__boton cuenta__boton--secundario" type="button" data-salir>Cerrar sesión</button>
        </div>`;
    }
    if (!estado.configurado) {
      return `
        <p class="etiqueta">Primera vez</p>
        <h2 id="cuenta-titulo">Crear la cuenta de administrador</h2>
        <p class="cuenta__texto">Esta es la primera cuenta de Abyss. Necesitas la clave inicial que pusiste en Cloudflare. Después, las demás cuentas se crean desde el panel.</p>
        <form class="cuenta__formulario" data-form="configurar">
          ${campo("clave", "Clave inicial", "password", 'autocomplete="off"')}
          ${campo("nombre", "Tu nombre", "text", 'autocomplete="name" maxlength="80"')}
          ${campo("usuario", "Tu cuenta", "text", 'autocomplete="off" maxlength="40" autocapitalize="none" spellcheck="false" placeholder="luis"', `@${DOMINIO_ABYSS}`)}
          ${campo("contrasena", "Contraseña (mínimo 10 caracteres)", "password", 'autocomplete="new-password" minlength="10"')}
          ${campo("repetir", "Repite la contraseña", "password", 'autocomplete="new-password" minlength="10"')}
          <p class="cuenta__error" role="alert"></p>
          <button class="cuenta__boton" type="submit">Crear cuenta</button>
        </form>`;
    }
    return `
      <p class="etiqueta">Cuenta</p>
      <h2 id="cuenta-titulo">Iniciar sesión</h2>
      <p class="cuenta__texto">Entra con la cuenta que te dio tu instituto o Abyss. No hay registro: si no tienes una, pídesela a tu instituto.</p>
      <form class="cuenta__formulario" data-form="entrar">
        ${campo("cuenta", "Cuenta", "text", 'autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="nombre@instituto.edu"')}
        ${campo("contrasena", "Contraseña", "password", 'autocomplete="current-password"')}
        <p class="cuenta__error" role="alert"></p>
        <button class="cuenta__boton" type="submit">Entrar</button>
      </form>`;
  }

  function dibujar() {
    cuerpo.innerHTML = vista();
    cuerpo.querySelector("input")?.focus();
  }

  function abrir() {
    fondo.hidden = false;
    document.documentElement.classList.add("cuenta-abierta");
    dibujar();
    if (!estado.listo || !estado.disponible) cargar();
  }

  function cerrar() {
    if (enPanel && !estado.usuario) return; // en el panel hay que entrar
    fondo.hidden = true;
    document.documentElement.classList.remove("cuenta-abierta");
  }

  fondo.addEventListener("click", (e) => {
    if (e.target === fondo || e.target.closest("[data-cerrar]")) cerrar();
    if (e.target.closest("[data-salir]")) salir();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !fondo.hidden) cerrar();
  });

  async function salir() {
    try {
      await pedir("/sesion", { metodo: "DELETE" });
    } catch {
      /* igual se olvida en esta página */
    }
    estado.usuario = null;
    avisar();
    if (enPanel) dibujar();
  }

  cuerpo.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const datos = Object.fromEntries(new FormData(form));
    const mal = form.querySelector(".cuenta__error");
    const boton = form.querySelector("button[type=submit]");
    mal.textContent = "";
    if ("repetir" in datos && datos.repetir !== (datos.nueva ?? datos.contrasena)) {
      mal.textContent = "Las contraseñas no son iguales.";
      return;
    }
    boton.disabled = true;
    try {
      if (form.dataset.form === "entrar") {
        const d = await pedir("/sesion", { cuerpo: { cuenta: datos.cuenta, contrasena: datos.contrasena } });
        estado.usuario = d.usuario;
      } else if (form.dataset.form === "configurar") {
        const d = await pedir("/configurar", { cuerpo: datos });
        estado.usuario = d.usuario;
        estado.configurado = true;
      } else if (form.dataset.form === "contrasena") {
        await pedir("/contrasena", { cuerpo: { actual: datos.actual, nueva: datos.nueva } });
        estado.usuario = { ...estado.usuario, cambiarContrasena: false };
      }
      avisar();
      dibujar();
      if (enPanel && estado.usuario && !estado.usuario.cambiarContrasena) cerrar();
    } catch (err) {
      mal.textContent = err.message;
      boton.disabled = false;
    }
  });


  /* 3. BOTONES "CUENTA" ==================================== */
  function actualizarBotones() {
    const u = estado.usuario;
    document.querySelectorAll("[data-cuenta]").forEach((b) => {
      const texto = b.querySelector("[data-cuenta-texto]") || b;
      texto.textContent = u ? u.nombre.split(" ")[0] : "Cuenta";
      b.classList.toggle("con-sesion", Boolean(u));
    });
  }

  // Descargas de Abyss Suite (para las estadísticas)
  document.addEventListener("click", (e) => {
    if (e.target.closest('a[href$="suite/Abyss.exe"]')) evento("descarga-suite");
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cuenta]");
    if (!b) return;
    e.preventDefault();
    abrir();
  });


  /* 4. INICIO ============================================== */
  window.AbyssCuenta = {
    estado,
    pedir,
    evento,
    abrir,
    cerrar,
    recargar: cargar,
    alCambiar(fn) {
      oyentes.push(fn);
      if (estado.listo) fn(estado);
    },
    enSuite,
  };
  cargar();
})();
