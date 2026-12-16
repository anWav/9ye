/* /api/institutos/:id (equipo de Abyss)
   PATCH → { nombre?, activo? }. Al desactivarlo, nadie de ese instituto puede entrar. */
import { json, error, leerJson, limpiarTexto, anotar } from "../_lib.js";
import { exigir } from "../_permisos.js";

export async function onRequestPatch({ request, params, data }) {
  const no = exigir(data);
  if (no) return no;
  const db = data.db;
  const inst = await db.prepare("SELECT * FROM institutos WHERE id = ? AND tipo = 'instituto'").bind(Number(params.id)).first();
  if (!inst) return error("Ese instituto no existe.", 404);
  const c = (await leerJson(request)) || {};
  const cambios = [];
  if (c.nombre !== undefined) {
    const nombre = limpiarTexto(c.nombre, 100);
    if (!nombre) return error("Escribe el nombre del instituto.");
    cambios.push(db.prepare("UPDATE institutos SET nombre = ? WHERE id = ?").bind(nombre, inst.id));
    cambios.push(anotar(db, data.usuario, inst.id, "instituto.nombre", `${inst.nombre} → ${nombre}`));
  }
  if (c.activo !== undefined) {
    cambios.push(db.prepare("UPDATE institutos SET activo = ? WHERE id = ?").bind(c.activo ? 1 : 0, inst.id));
    cambios.push(anotar(db, data.usuario, inst.id, c.activo ? "instituto.activar" : "instituto.desactivar", inst.nombre));
    if (!c.activo) {
      cambios.push(db.prepare("DELETE FROM sesiones WHERE usuario_id IN (SELECT id FROM usuarios WHERE instituto_id = ?)").bind(inst.id));
    }
  }
  if (cambios.length) await db.batch(cambios);
  return json({ ok: true });
}
