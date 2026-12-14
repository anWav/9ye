/* /api/novedades/:id (desarrolladores)
   PUT    → editar
   PATCH  → mover { mover: "arriba" | "abajo" }
   DELETE → borrar */
import { json, error, leerJson } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { validarNovedad, publicaNovedad } from "./_validar.js";

async function buscar(db, id) {
  return db.prepare("SELECT * FROM novedades WHERE id = ?").bind(Number(id)).first();
}

export async function onRequestPut({ request, params, data }) {
  const no = exigir(data);
  if (no) return no;
  const f = await buscar(data.db, params.id);
  if (!f) return error("Esa novedad no existe.", 404);
  const { novedad: n, error: mal } = validarNovedad(await leerJson(request));
  if (mal) return error(mal);
  await data.db.prepare(`UPDATE novedades SET nombre = ?, categoria = ?, version = ?, estado = ?, descripcion = ?,
                         icono = ?, acento = ?, editada = ? WHERE id = ?`)
    .bind(n.nombre, n.categoria, n.version, n.estado, n.descripcion, n.icono, n.acento, new Date().toISOString(), f.id).run();
  return json({ novedad: publicaNovedad(await buscar(data.db, f.id)) });
}

export async function onRequestPatch({ request, params, data }) {
  const no = exigir(data);
  if (no) return no;
  const db = data.db;
  const f = await buscar(db, params.id);
  if (!f) return error("Esa novedad no existe.", 404);
  const { mover } = (await leerJson(request)) || {};
  // "arriba" = más reciente (orden mayor)
  const vecino = mover === "arriba"
    ? await db.prepare("SELECT * FROM novedades WHERE orden > ? ORDER BY orden ASC LIMIT 1").bind(f.orden).first()
    : await db.prepare("SELECT * FROM novedades WHERE orden < ? ORDER BY orden DESC LIMIT 1").bind(f.orden).first();
  if (vecino) {
    await db.batch([
      db.prepare("UPDATE novedades SET orden = ? WHERE id = ?").bind(vecino.orden, f.id),
      db.prepare("UPDATE novedades SET orden = ? WHERE id = ?").bind(f.orden, vecino.id),
    ]);
  }
  return json({ ok: true });
}

export async function onRequestDelete({ params, data }) {
  const no = exigir(data);
  if (no) return no;
  const r = await data.db.prepare("DELETE FROM novedades WHERE id = ?").bind(Number(params.id)).run();
  if (!r.meta.changes) return error("Esa novedad no existe.", 404);
  return json({ ok: true });
}
