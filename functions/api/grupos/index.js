/* /api/grupos?instituto=ID
   GET  → los grupos del instituto, con cuántos alumnos tiene cada uno
   POST → crear un grupo { instituto, grado, carrera?, seccion?, ciclo } */
import { json, error, leerJson, anotar } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { grupoPublico, puedeGrupos, validarGrupo, nombreGrupo, SQL_GRUPOS } from "./_datos.js";

const institutoPedido = (db, data, id) =>
  db.prepare("SELECT * FROM institutos WHERE id = ?").bind(Number(id ?? data.usuario.instituto_id)).first();

export async function onRequestGet({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const inst = await institutoPedido(data.db, data, new URL(request.url).searchParams.get("instituto"));
  if (!puedeGrupos(data.usuario, inst)) return error("No puedes ver los grupos de este instituto.", 403);
  const { results } = await data.db.prepare(`${SQL_GRUPOS} WHERE g.instituto_id = ? ORDER BY g.ciclo DESC, g.grado, g.carrera, g.seccion`)
    .bind(inst.id).all();
  return json({ grupos: results.map(grupoPublico) });
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const c = (await leerJson(request)) || {};
  const db = data.db;
  const inst = await institutoPedido(db, data, c.instituto);
  if (!puedeGrupos(data.usuario, inst)) return error("No puedes crear grupos en este instituto.", 403);
  const { datos, error: mal } = validarGrupo(c);
  if (mal) return error(mal);
  const ya = await db.prepare("SELECT id FROM grupos WHERE instituto_id = ? AND grado = ? AND carrera = ? AND seccion = ? AND ciclo = ?")
    .bind(inst.id, datos.grado, datos.carrera, datos.seccion, datos.ciclo).first();
  if (ya) return error(`Ya existe el grupo ${nombreGrupo(datos)}.`, 409);
  const r = await db.prepare("INSERT INTO grupos (instituto_id, grado, carrera, seccion, ciclo, creado) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(inst.id, datos.grado, datos.carrera, datos.seccion, datos.ciclo, new Date().toISOString()).run();
  await anotar(db, data.usuario, inst.id, "grupo.crear", nombreGrupo(datos)).run();
  return json({ grupo: grupoPublico({ id: r.meta.last_row_id, ...datos }) }, 201);
}
