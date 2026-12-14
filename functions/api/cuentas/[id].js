/* /api/cuentas/:id
   PATCH → cambiar { nombre?, rol?, activo?, contrasena? }
   Permisos en _permisos.js (rolesQuePuede): hay que poder manejar el rol que la
   cuenta tiene y, si se cambia, también el rol nuevo. */
import { json, error, leerJson, limpiarTexto, contrasenaValida, guardarContrasena, conContrasenaTemporal, publico, buscarUsuario } from "../_lib.js";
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
  if (!puede.includes(u.rol) || (c.rol && !puede.includes(c.rol))) {
    return error("No puedes cambiar esta cuenta.", 403);
  }
  const yo = id === data.usuario.id;
  if (yo && (c.activo === false || c.rol)) return error("No puedes desactivar tu propia cuenta ni cambiar tu rol.", 409);

  // Siempre queda al menos un administrador en Abyss y una cuenta principal en cada instituto
  const principal = u.tipo === "abyss" ? "admin" : "instituto";
  if (u.rol === principal && ((c.rol && c.rol !== principal) || c.activo === false)) {
    if ((await activas(db, u.instituto_id, principal)) <= 1) {
      return error(u.tipo === "abyss" ? "Tiene que quedar al menos un administrador activo." : "El instituto tiene que conservar al menos una cuenta de instituto activa.", 409);
    }
  }

  const cambios = [];
  if (c.nombre !== undefined) {
    const nombre = limpiarTexto(c.nombre, 80);
    if (!nombre) return error("Escribe el nombre.");
    cambios.push(db.prepare("UPDATE usuarios SET nombre = ? WHERE id = ?").bind(nombre, id));
  }
  if (c.rol !== undefined) cambios.push(db.prepare("UPDATE usuarios SET rol = ? WHERE id = ?").bind(c.rol, id));
  if (c.activo !== undefined) {
    cambios.push(db.prepare("UPDATE usuarios SET activo = ? WHERE id = ?").bind(c.activo ? 1 : 0, id));
    if (!c.activo) cambios.push(db.prepare("DELETE FROM sesiones WHERE usuario_id = ?").bind(id));
  }
  if (c.contrasena !== undefined) {
    const mal = contrasenaValida(c.contrasena);
    if (mal) return error(mal);
    const k = await guardarContrasena(c.contrasena);
    const temporal = conContrasenaTemporal(c.rol || u.rol) ? 1 : 0;
    cambios.push(db.prepare("UPDATE usuarios SET hash = ?, sal = ?, iteraciones = ?, cambiar_contrasena = ? WHERE id = ?")
      .bind(k.hash, k.sal, k.iteraciones, temporal, id));
    if (!yo) cambios.push(db.prepare("DELETE FROM sesiones WHERE usuario_id = ?").bind(id));
  }
  if (cambios.length) await db.batch(cambios);
  return json({ cuenta: publico(await buscarUsuario(db, "id", id)) });
}
