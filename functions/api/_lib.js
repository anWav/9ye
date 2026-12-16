/* ==========================================================
   ABYSS — utilidades del servidor de cuentas (Cloudflare Pages Functions)
   ----------------------------------------------------------
   - Base de datos: D1 (abyss-db), conectada al proyecto con el nombre DB.
     Las tablas están en _esquema.js y se crean solas la primera vez.
   - Primera cuenta (administrador): se crea una sola vez con la clave
     secreta ABYSS_CLAVE_INICIAL (variable del proyecto en Cloudflare).
   - Sesiones: cookie "abyss_sesion" (HttpOnly, Secure). En la base solo
     se guarda la huella (SHA-256) de la cookie, nunca la cookie.
   - Contraseñas: PBKDF2-SHA256 con sal propia por cuenta.
   ========================================================== */

import { TABLAS, COLUMNAS_NUEVAS, sembrarNovedades } from "./_esquema.js";

const COOKIE = "abyss_sesion";
const DIAS_SESION = 30;
const ITERACIONES = 100000; // lo más alto que permite Cloudflare
const MAX_FALLOS = 5;       // intentos fallidos por cuenta…
const MAX_FALLOS_IP = 20;   // …o desde una misma conexión (aunque cambie la cuenta)…
const MINUTOS_BLOQUEO = 15; // …en estos minutos

// Abyss (el equipo de desarrollo) usa este dominio: luis@abyss.dev
export const DOMINIO_ABYSS = "abyss.dev";

// Roles según el tipo de instituto
export const ROLES = {
  abyss: ["admin", "desarrollador"],
  instituto: ["instituto", "administracion", "maestro", "alumno"],
};
// Maestros y alumnos entran con la contraseña que les pone su instituto (no es temporal).
// Las demás cuentas reciben una temporal y la cambian la primera vez que entran.
export const conContrasenaTemporal = (rol) => rol !== "maestro" && rol !== "alumno";
export const NOMBRE_ROL = {
  admin: "Administrador", desarrollador: "Desarrollador",
  instituto: "Instituto", administracion: "Administración", maestro: "Maestro", alumno: "Alumno",
};
export const esEquipo = (u) => u && (u.rol === "admin" || u.rol === "desarrollador");
export const PROGRAMAS = ["pholfing", "octoking", "tortuing", "whalsing", "crabting", "cloweffect", "mantling", "sealroom", "jellyon"];
export const EVENTOS = ["descarga-suite", "instalar", "abrir", "abrir-web"];

/* ---------- Respuestas ---------- */

export function json(datos, estado = 200, cabeceras = {}) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cabeceras },
  });
}

export const error = (mensaje, estado = 400) => json({ error: mensaje }, estado);

/* ---------- Base de datos ---------- */

let preparada = false;

// La base de datos, con sus tablas listas (ver _esquema.js)
export async function prepararBase(env) {
  if (!env.DB) throw new SinBase();
  if (preparada) return env.DB;
  await env.DB.batch(TABLAS.map((sql) => env.DB.prepare(sql)));
  for (const [tabla, columna, tipo] of COLUMNAS_NUEVAS) {
    const { results } = await env.DB.prepare(`PRAGMA table_info(${tabla})`).all();
    if (!results.some((c) => c.name === columna)) await env.DB.prepare(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${tipo}`).run();
  }
  await sembrarNovedades(env.DB);
  // Maestros y alumnos ya no usan contraseña temporal (cuentas creadas antes de ese cambio)
  await env.DB.prepare("UPDATE usuarios SET cambiar_contrasena = 0 WHERE cambiar_contrasena = 1 AND rol IN ('maestro', 'alumno')").run();
  preparada = true;
  return env.DB;
}

export class SinBase extends Error {}

/* ---------- Contraseñas ---------- */

const texto = new TextEncoder();

function aBase64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function aleatorio(n = 32) {
  return aBase64(crypto.getRandomValues(new Uint8Array(n)));
}

async function derivar(contrasena, sal, iteraciones) {
  const clave = await crypto.subtle.importKey("raw", texto.encode(contrasena), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: texto.encode(sal), iterations: iteraciones }, clave, 256);
  return aBase64(bits);
}

export async function guardarContrasena(contrasena) {
  const sal = aleatorio(16);
  return { hash: await derivar(contrasena, sal, ITERACIONES), sal, iteraciones: ITERACIONES };
}

export async function revisarContrasena(contrasena, usuario) {
  const hash = await derivar(contrasena, usuario.sal, usuario.iteraciones);
  return iguales(hash, usuario.hash);
}

// Compara sin revelar por el tiempo cuántas letras coinciden
export function iguales(a, b) {
  const x = texto.encode(String(a)), y = texto.encode(String(b));
  let dif = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) dif |= (x[i] || 0) ^ (y[i] || 0);
  return dif === 0;
}

export function contrasenaValida(c) {
  if (typeof c !== "string" || c.length < 10) return "La contraseña debe tener al menos 10 caracteres.";
  if (c.length > 200) return "La contraseña es demasiado larga.";
  return null;
}

async function huella(valor) {
  return aBase64(await crypto.subtle.digest("SHA-256", texto.encode(valor)));
}

/* ---------- Intentos fallidos ---------- */

// Huella de la conexión (no se guarda la dirección IP, solo un resumen que no se puede revertir)
export async function huellaConexion(request) {
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
  return (await huella(`conexion:${ip}`)).slice(0, 24);
}

// ¿Cuántos minutos le faltan a esta clave (o a esta conexión) para poder intentar otra vez? 0 = puede.
// clave: la cuenta (inicio de sesión), "cambio:ID" (contraseña actual) o "codigo:ID" (activar código)
export async function bloqueado(db, clave, conexion = null, max = MAX_FALLOS) {
  const desde = new Date(Date.now() - MINUTOS_BLOQUEO * 60000).toISOString();
  const revisar = async (campo, valor, tope) => {
    const fila = await db.prepare(`SELECT momento FROM fallos WHERE ${campo} = ? AND momento > ? ORDER BY momento DESC LIMIT 1 OFFSET ?`)
      .bind(valor, desde, tope - 1).first();
    // Se desbloquea cuando ese intento (el que completó el tope) sale de la ventana
    return fila ? Math.max(1, Math.ceil((new Date(fila.momento).getTime() + MINUTOS_BLOQUEO * 60000 - Date.now()) / 60000)) : 0;
  };
  const porClave = await revisar("cuenta", clave, max);
  const porConexion = conexion ? await revisar("ip", conexion, MAX_FALLOS_IP) : 0;
  return Math.max(porClave, porConexion);
}

export const textoEspera = (minutos) =>
  `Demasiados intentos. Espera ${minutos === 1 ? "1 minuto" : `${minutos} minutos`} e inténtalo de nuevo.`;

export async function anotarFallo(db, clave, conexion = null) {
  const viejo = new Date(Date.now() - 24 * 3600000).toISOString();
  await db.batch([
    db.prepare("INSERT INTO fallos (cuenta, momento, ip) VALUES (?, ?, ?)").bind(clave, new Date().toISOString(), conexion),
    db.prepare("DELETE FROM fallos WHERE momento < ?").bind(viejo),
  ]);
}

// Al acertar se borran los fallos de esa clave (no los de la conexión)
export async function limpiarFallos(db, clave) {
  await db.prepare("DELETE FROM fallos WHERE cuenta = ?").bind(clave).run();
}

/* ---------- Sesiones ---------- */

function leerCookie(request, nombre) {
  const c = request.headers.get("cookie") || "";
  for (const parte of c.split(";")) {
    const [k, ...v] = parte.trim().split("=");
    if (k === nombre) return v.join("=");
  }
  return null;
}

export function cookieSesion(token, request) {
  const segura = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const vida = token ? DIAS_SESION * 86400 : 0;
  return `${COOKIE}=${token || ""}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${vida}${segura}`;
}

export async function crearSesion(db, usuarioId) {
  const token = aleatorio(32);
  const ahora = new Date();
  const expira = new Date(ahora.getTime() + DIAS_SESION * 86400000);
  await db.batch([
    db.prepare("INSERT INTO sesiones (huella, usuario_id, creada, expira) VALUES (?, ?, ?, ?)")
      .bind(await huella(token), usuarioId, ahora.toISOString(), expira.toISOString()),
    db.prepare("UPDATE usuarios SET ultimo_acceso = ? WHERE id = ?").bind(ahora.toISOString(), usuarioId),
    db.prepare("DELETE FROM sesiones WHERE expira < ?").bind(ahora.toISOString()),
  ]);
  return token;
}

// La cuenta de quien hace la petición, o null
export async function usuarioActual(db, request) {
  const token = leerCookie(request, COOKIE);
  if (!token) return null;
  const fila = await db.prepare(`
    SELECT u.*, i.nombre AS instituto_nombre, i.dominio, i.tipo, i.activo AS instituto_activo, ${SQL_MEMBRESIA}
    FROM sesiones s
    JOIN usuarios u ON u.id = s.usuario_id
    JOIN institutos i ON i.id = u.instituto_id
    WHERE s.huella = ? AND s.expira > ?`).bind(await huella(token), new Date().toISOString()).first();
  if (!fila || !fila.activo || !fila.instituto_activo) return null;
  return fila;
}

// Cierra todas las sesiones de la cuenta menos la de esta petición (al cambiar la contraseña)
export async function cerrarOtrasSesiones(db, usuarioId, request) {
  const token = leerCookie(request, COOKIE);
  await db.prepare("DELETE FROM sesiones WHERE usuario_id = ? AND huella != ?").bind(usuarioId, token ? await huella(token) : "").run();
}

export async function cerrarSesion(db, request) {
  const token = leerCookie(request, COOKIE);
  if (token) await db.prepare("DELETE FROM sesiones WHERE huella = ?").bind(await huella(token)).run();
}

/* ---------- Membresías ---------- */

// Columnas que se agregan a cada cuenta (u) para saber su membresía (tabla codigos)
export const SQL_MEMBRESIA = `
  (SELECT MAX(vence) FROM codigos c WHERE c.usuario_id = u.id AND c.activado IS NOT NULL AND c.revocado IS NULL) AS m_vence,
  (SELECT COUNT(*) FROM codigos c WHERE c.usuario_id = u.id AND c.activado IS NULL AND c.revocado IS NULL) AS m_pendientes,
  (SELECT c.meses FROM codigos c WHERE c.usuario_id = u.id AND c.activado IS NULL AND c.revocado IS NULL ORDER BY c.asignado LIMIT 1) AS m_meses`;

// estado: 'equipo' (Abyss no la necesita), 'activa', 'sin-activar', 'vencida' o 'sin-membresia'
export function membresia(u) {
  if (u.tipo === "abyss") return { estado: "equipo" };
  const ahora = new Date().toISOString();
  const pendiente = u.m_pendientes > 0 ? { meses: u.m_meses } : null;
  if (u.m_vence && u.m_vence > ahora) return { estado: "activa", vence: u.m_vence, pendiente };
  if (pendiente) return { estado: "sin-activar", pendiente, vencio: u.m_vence || null };
  if (u.m_vence) return { estado: "vencida", vencio: u.m_vence };
  return { estado: "sin-membresia" };
}

// La fecha más N meses (31 de enero + 1 mes = 28/29 de febrero)
export function sumarMeses(fecha, meses) {
  const d = new Date(fecha);
  const dia = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + meses);
  if (d.getUTCDate() < dia) d.setUTCDate(0);
  return d.toISOString();
}

// ¿Puede usar Abyss Web y los programas? (equipo de Abyss o membresía activa)
export const conMembresia = (u) => ["equipo", "activa"].includes(membresia(u).estado);

// Lo que se puede mostrar de una cuenta (nunca la contraseña)
export const publico = (u) => u && ({
  id: u.id, cuenta: u.cuenta, nombre: u.nombre, rol: u.rol, nombreRol: NOMBRE_ROL[u.rol] || u.rol,
  institutoId: u.instituto_id, instituto: u.instituto_nombre, dominio: u.dominio, tipo: u.tipo,
  activo: !!u.activo, cambiarContrasena: !!u.cambiar_contrasena,
  creado: u.creado, ultimoAcceso: u.ultimo_acceso,
  grupoId: u.grupo_id || null, egresado: u.egresado || null,
  membresia: membresia(u),
});

// Una cuenta con los datos de su instituto
export async function buscarUsuario(db, donde, valor) {
  return db.prepare(`
    SELECT u.*, i.nombre AS instituto_nombre, i.dominio, i.tipo, i.activo AS instituto_activo, ${SQL_MEMBRESIA}
    FROM usuarios u JOIN institutos i ON i.id = u.instituto_id
    WHERE u.${donde === "cuenta" ? "cuenta" : "id"} = ?`).bind(valor).first();
}

/* ---------- Registro ---------- */

// Anota quién hizo qué. institutoId: el instituto al que le pasó (null = algo de Abyss).
// Nunca hace fallar la acción: si no se puede anotar, solo queda en el log del servidor.
export function anotar(db, quien, institutoId, accion, detalle = "") {
  return db.prepare("INSERT INTO registro (momento, instituto_id, usuario_id, quien, accion, detalle) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(new Date().toISOString(), institutoId ?? null, quien?.id ?? null,
      quien ? `${quien.nombre} (${quien.cuenta})` : "Sistema", accion, String(detalle).slice(0, 500));
}

export async function anotarYa(db, ...datos) {
  try { await anotar(db, ...datos).run(); } catch (e) { console.error("registro", e); }
}

/* ---------- Peticiones ---------- */

// Las peticiones que cambian algo solo se aceptan desde la misma página
export function mismaOrigen(request) {
  const origen = request.headers.get("origin");
  if (!origen) return true; // navegadores viejos o la misma página sin Origin
  return origen === new URL(request.url).origin;
}

export async function leerJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export const limpiarTexto = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Lo que va antes de la @: letras, números, punto, guion y guion bajo
export function usuarioValido(u) {
  if (!/^[a-z0-9]([a-z0-9._-]{0,38}[a-z0-9])?$/.test(u)) {
    return "El nombre de la cuenta (antes de la @) solo puede llevar letras sin acentos, números, punto, guion o guion bajo, sin espacios.";
  }
  return null;
}

// Lo que va después de la @: ej. ejemplo.edu o colegio-central.edu.gt
export function dominioValido(d) {
  if (!/^[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,20}[a-z0-9])?){1,3}$/.test(d)) {
    return "El @ del instituto va con letras sin acentos, números y puntos, por ejemplo ejemplo.edu.";
  }
  return null;
}
