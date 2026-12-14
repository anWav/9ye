/* /api/novedades
   GET  → lista pública (la usa la pestaña Novedades de la página)
   POST → publicar una novedad nueva (desarrolladores); queda la primera */
import { json, error, leerJson } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { validarNovedad, publicaNovedad } from "./_validar.js";

export async function onRequestGet({ data }) {
  const { results } = await data.db.prepare("SELECT * FROM novedades ORDER BY orden DESC").all();
  return json({ novedades: results.map(publicaNovedad) }, 200, { "cache-control": "public, max-age=60" });
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data);
  if (no) return no;
  const { novedad: n, error: mal } = validarNovedad(await leerJson(request));
  if (mal) return error(mal);
  const db = data.db;
  const orden = ((await db.prepare("SELECT MAX(orden) AS m FROM novedades").first("m")) || 0) + 1;
  const r = await db.prepare(`INSERT INTO novedades (nombre, categoria, version, estado, descripcion, icono, acento, orden, autor, creada)
                              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(n.nombre, n.categoria, n.version, n.estado, n.descripcion, n.icono, n.acento, orden, data.usuario.nombre, new Date().toISOString()).run();
  const f = await db.prepare("SELECT * FROM novedades WHERE id = ?").bind(r.meta.last_row_id).first();
  return json({ novedad: publicaNovedad(f) }, 201);
}
