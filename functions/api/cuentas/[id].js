/* /api/cuentas/:id
   PATCH  → cambiar { nombre?, rol?, activo?, contrasena?, grupo? (id o null), egresado? (true/false) }
   DELETE → borrar la cuenta. Sus licencias y comprobantes se quedan (con su nombre y cuenta
            guardados en el código) para el historial del instituto.
   Permisos en _permisos.js (rolesQuePuede): hay que poder manejar el rol que la
   cuenta tiene y, si se cambia, también el rol nuevo. */
import { json, error, leerJson, limpiarTexto, contrasenaValida, guardarContrasena, conContrasenaTemporal, publico, buscarUsuario, anotar, NOMBRE_ROL } from "../_lib.js";
import { nombreGrupo } from "../grupos/_datos.js";
import { exigir, rolesQuePuede } from "../_permisos.js";

// Cuántas cuentas activas con ese rol quedan en el instituto
const activas = (db, inst, rol) => db.prepare("SELECT COUNT(*) AS n FROM usuarios WHERE instituto_id = ? AND rol = ? AND activo = 1")
  .bind(inst, rol).first("n");

export async function onRequestPatch({ request, params, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const db = data.db;
  const id = Number(params.id);
  const u = await buscarUsuario(db, "id", id);
  if (!u) return error("Esa cuenta no existe.", 404);
  const inst = { id: u.instituto_id, tipo: u.tipo };
  const c = (await leerJson(request)) || {};
  const puede = rolesQuePuede(data.usuario, inst);
  if (!puede.includes(u.rol) || (c.rol !== undefined && !puede.includes(c.rol))) {
    return error("No puedes cambiar esta cuenta.", 403);
  }
  const yo = id === data.usuario.id;
  if (yo && (c.activo === false || c.rol || c.egresado)) return error("No puedes desactivar tu propia cuenta ni cambiar tu rol.", 409);

  // Siempre queda al menos un administrador en Abyss y una cuenta principal en cada instituto
  const principal = u.tipo === "abyss" ? "admin" : "instituto";
  if (u.rol === principal && ((c.rol && c.rol !== principal) || c.activo === false)) {
    if ((await activas(db, u.instituto_id, principal)) <= 1) {
      return error(u.tipo === "abyss" ? "Tiene que quedar al menos un administrador activo." : "El instituto tiene que conservar al menos una cuenta de instituto activa.", 409);
    }
  }

  const cambios = [];
  const quien = `${u.nombre} (${u.cuenta})`;
  const nota = (accion, detalle = quien) => cambios.push(anotar(db, data.usuario, u.instituto_id, accion, detalle));
  if (c.nombre !== undefined) {
    const nombre = limpiarTexto(c.nombre, 80);
    if (!nombre) return error("Escribe el nombre.");
    cambios.push(db.prepare("UPDATE usuarios SET nombre = ? WHERE id = ?").bind(nombre, id));
    nota("cuenta.nombre", `${quien} → ${nombre}`);
  }
  if (c.rol !== undefined) {
    cambios.push(db.prepare("UPDATE usuarios SET rol = ? WHERE id = ?").bind(c.rol, id));
    nota("cuenta.rol", `${quien}: ${NOMBRE_ROL[u.rol]} → ${NOMBRE_ROL[c.rol]}`);
    // Grupo y egresado son solo de alumnos
    if (c.rol !== "alumno") cambios.push(db.prepare("UPDATE usuarios SET grupo_id = NULL, egresado = NULL WHERE id = ?").bind(id));
  }
  if (c.grupo !== undefined) {
    let g = null;
    if (c.grupo !== null) {
      g = await db.prepare("SELECT * FROM grupos WHERE id = ? AND instituto_id = ?").bind(Number(c.grupo), u.instituto_id).first();
      if (!g) return error("Ese grupo no es de este instituto.");
      if ((c.rol || u.rol) !== "alumno") return error("Solo los alumnos van en un grupo.");
    }
    cambios.push(db.prepare("UPDATE usuarios SET grupo_id = ? WHERE id = ?").bind(g?.id ?? null, id));
    nota("cuenta.grupo", `${quien} → ${g ? nombreGrupo(g) : "sin grupo"}`);
  }
  if (c.egresado !== undefined) {
    if (c.egresado && u.rol !== "alumno") return error("Solo los alumnos se marcan como egresados.");
    cambios.push(db.prepare("UPDATE usuarios SET egresado = ?, activo = ? WHERE id = ?").bind(c.egresado ? new Date().toISOString() : null, c.egresado ? 0 : 1, id));
    if (c.egresado) cambios.push(db.prepare("DELETE FROM sesiones WHERE usuario_id = ?").bind(id));
    nota(c.egresado ? "cuenta.egresar" : "cuenta.reactivar");
  }
  if (c.activo !== undefined) {
    cambios.push(db.prepare("UPDATE usuarios SET activo = ?, egresado = NULL WHERE id = ?").bind(c.activo ? 1 : 0, id));
    if (!c.activo) cambios.push(db.prepare("DELETE FROM sesiones WHERE usuario_id = ?").bind(id));
    nota(c.activo ? "cuenta.activar" : "cuenta.desactivar");
  }
  if (c.contrasena !== undefined) {
    const mal = contrasenaValida(c.contrasena);
    if (mal) return error(mal);
    const k = await guardarContrasena(c.contrasena);
    const temporal = conContrasenaTemporal(c.rol || u.rol) ? 1 : 0;
    cambios.push(db.prepare("UPDATE usuarios SET hash = ?, sal = ?, iteraciones = ?, cambiar_contrasena = ? WHERE id = ?")
      .bind(k.hash, k.sal, k.iteraciones, temporal, id));
    if (!yo) cambios.push(db.prepare("DELETE FROM sesiones WHERE usuario_id = ?").bind(id));
    nota("cuenta.contrasena");
  }
  if (cambios.length) await db.batch(cambios);
  return json({ cuenta: publico(await buscarUsuario(db, "id", id)) });
}

export async function onRequestDelete({ params, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const db = data.db;
  const id = Number(params.id);
  const u = await buscarUsuario(db, "id", id);
  if (!u) return error("Esa cuenta no existe.", 404);
  if (id === data.usuario.id) return error("No puedes borrar tu propia cuenta.", 409);
  if (!rolesQuePuede(data.usuario, { id: u.instituto_id, tipo: u.tipo }).includes(u.rol)) return error("No puedes borrar esta cuenta.", 403);
  const principal = u.tipo === "abyss" ? "admin" : "instituto";
  if (u.rol === principal && (await activas(db, u.instituto_id, principal)) <= 1) {
    return error("Esta es la última cuenta principal: no se puede borrar.", 409);
  }
  await db.batch([
    // Los comprobantes se quedan con el nombre y la cuenta de la persona
    db.prepare("UPDATE codigos SET titular_nombre = ?, titular_cuenta = ? WHERE usuario_id = ?").bind(u.nombre, u.cuenta, id),
    db.prepare("DELETE FROM sesiones WHERE usuario_id = ?").bind(id),
    db.prepare("DELETE FROM fallos WHERE cuenta = ?").bind(u.cuenta),
    db.prepare("DELETE FROM usuarios WHERE id = ?").bind(id),
    anotar(db, data.usuario, u.instituto_id, "cuenta.borrar", `${u.nombre} (${u.cuenta}), ${NOMBRE_ROL[u.rol]}`),
  ]);
  return json({ ok: true });
}
