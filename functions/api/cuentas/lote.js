/* /api/cuentas/lote — crear varias cuentas de maestros o alumnos de una vez
   POST { instituto, rol: "maestro" | "alumno", grupo?, personas: [{ nombre, usuario? }] }
   - Hasta 10 personas por petición (la página manda la lista en partes y muestra el avance):
     cada contraseña se cifra con PBKDF2, que tarda, y así ninguna petición se pasa de tiempo.
   - Si no viene el usuario, se arma con el nombre: "Ana María López" → ana.lopez
     (si ya existe: ana.lopez2, ana.lopez3…).
   - Cada cuenta recibe una contraseña al azar, que se devuelve UNA sola vez.
   Devuelve { creadas: [{ nombre, cuenta, contrasena }], errores: [{ nombre, error }] } */
import { json, error, leerJson, limpiarTexto, usuarioValido, anotarYa } from "../_lib.js";
import { exigir, rolesQuePuede } from "../_permisos.js";
import { crearCuenta } from "./_crear.js";
import { nombreGrupo } from "../grupos/_datos.js";

const POR_PETICION = 10;
const LETRAS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin 0/O, 1/l/I

function contrasenaAlAzar(largo = 12) {
  const v = crypto.getRandomValues(new Uint32Array(largo));
  return Array.from(v, (n) => LETRAS[n % LETRAS.length]).join("");
}

// "Ana María López García" → "ana.lopez"; "Luis" → "luis"
export function usuarioDesdeNombre(nombre) {
  const p = nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/ñ/g, "n").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  if (!p.length) return "";
  const apellido = p.length >= 4 ? p[2] : p[1];
  return (apellido ? `${p[0]}.${apellido}` : p[0]).slice(0, 40);
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const c = (await leerJson(request)) || {};
  const db = data.db;
  const inst = await db.prepare("SELECT * FROM institutos WHERE id = ?").bind(Number(c.instituto ?? data.usuario.instituto_id)).first();
  if (!["maestro", "alumno"].includes(c.rol)) return error("En lote solo se crean maestros o alumnos.");
  if (!rolesQuePuede(data.usuario, inst).includes(c.rol)) return error("No puedes crear esas cuentas en este instituto.", 403);
  const personas = Array.isArray(c.personas) ? c.personas : [];
  if (!personas.length) return error("La lista está vacía.");
  if (personas.length > POR_PETICION) return error(`Manda como máximo ${POR_PETICION} personas por vez.`);

  let grupo = null;
  if (c.grupo && c.rol === "alumno") {
    grupo = await db.prepare("SELECT * FROM grupos WHERE id = ? AND instituto_id = ?").bind(Number(c.grupo), inst.id).first();
    if (!grupo) return error("Ese grupo no es de este instituto.");
  }

  const creadas = [];
  const errores = [];
  for (const p of personas) {
    const nombre = limpiarTexto(p?.nombre, 80);
    if (!nombre) { errores.push({ nombre: "", error: "Falta el nombre." }); continue; }
    let base = limpiarTexto(p?.usuario, 40).toLowerCase() || usuarioDesdeNombre(nombre);
    if (usuarioValido(base)) { errores.push({ nombre, error: "No se pudo armar un usuario válido con ese nombre." }); continue; }
    // Si ya existe, se le agrega un número (solo cuando el usuario se armó solo)
    let usuario = base;
    for (let n = 2; await db.prepare("SELECT 1 FROM usuarios WHERE cuenta = ?").bind(`${usuario}@${inst.dominio}`).first(); n++) {
      if (p?.usuario) { usuario = null; break; }
      usuario = `${base.slice(0, 37)}${n}`;
    }
    if (!usuario) { errores.push({ nombre, error: `Ya existe ${base}@${inst.dominio}.` }); continue; }
    const contrasena = contrasenaAlAzar();
    const r = await crearCuenta(db, inst, { nombre, usuario, rol: c.rol, contrasena, grupoId: grupo?.id });
    if (r.error) errores.push({ nombre, error: r.error });
    else creadas.push({ nombre, cuenta: `${usuario}@${inst.dominio}`, contrasena });
  }
  if (creadas.length) {
    await anotarYa(db, data.usuario, inst.id, "cuenta.lote",
      `${creadas.length} ${c.rol === "alumno" ? (creadas.length === 1 ? "alumno" : "alumnos") : (creadas.length === 1 ? "maestro" : "maestros")}${grupo ? ` en ${nombreGrupo(grupo)}` : ""}: ${creadas.map((x) => x.cuenta).join(", ")}`);
  }
  return json({ creadas, errores });
}
