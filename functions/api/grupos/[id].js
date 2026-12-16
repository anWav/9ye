/* /api/grupos/:id
   PATCH  → cambiar { grado?, carrera?, seccion?, ciclo? }
   POST   → { accion: "egresar" } marca como egresados a todos los alumnos del grupo
   DELETE → borrar el grupo (sus alumnos quedan sin grupo; las cuentas no se borran) */
import { json, error, leerJson, anotar } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { grupoPublico, puedeGrupos, validarGrupo, nombreGrupo, SQL_GRUPOS } from "./_datos.js";

async function grupoPedido(data, id) {
  const g = await data.db.prepare(`${SQL_GRUPOS} WHERE g.id = ?`).bind(Number(id)).first();
  if (!g) return { no: error("Ese grupo no existe.", 404) };
  const inst = await data.db.prepare("SELECT * FROM institutos WHERE id = ?").bind(g.instituto_id).first();
  if (!puedeGrupos(data.usuario, inst)) return { no: error("No puedes cambiar los grupos de este instituto.", 403) };
  return { g, inst };
}

export async function onRequestPatch({ request, params, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const { g, no: sin } = await grupoPedido(data, params.id);
  if (sin) return sin;
  const c = (await leerJson(request)) || {};
  const { datos, error: mal } = validarGrupo({ ...g, ...c });
  if (mal) return error(mal);
  const ya = await data.db.prepare("SELECT id FROM grupos WHERE instituto_id = ? AND grado = ? AND carrera = ? AND seccion = ? AND ciclo = ? AND id != ?")
    .bind(g.instituto_id, datos.grado, datos.carrera, datos.seccion, datos.ciclo, g.id).first();
  if (ya) return error(`Ya existe el grupo ${nombreGrupo(datos)}.`, 409);
  await data.db.batch([
    data.db.prepare("UPDATE grupos SET grado = ?, carrera = ?, seccion = ?, ciclo = ? WHERE id = ?")
      .bind(datos.grado, datos.carrera, datos.seccion, datos.ciclo, g.id),
    anotar(data.db, data.usuario, g.instituto_id, "grupo.editar", `${nombreGrupo(g)} → ${nombreGrupo(datos)}`),
  ]);
  return json({ grupo: grupoPublico({ ...g, ...datos }) });
}

export async function onRequestPost({ request, params, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const { g, no: sin } = await grupoPedido(data, params.id);
  if (sin) return sin;
  const c = (await leerJson(request)) || {};
  if (c.accion !== "egresar") return error("No se entendió qué hacer.");
  const db = data.db;
  const ahora = new Date().toISOString();
  const quienes = "SELECT id FROM usuarios WHERE grupo_id = ? AND rol = 'alumno' AND egresado IS NULL";
  const n = await db.prepare(`SELECT COUNT(*) AS n FROM (${quienes})`).bind(g.id).first("n");
  if (!n) return error("Este grupo no tiene alumnos por egresar.", 409);
  await db.batch([
    db.prepare(`DELETE FROM sesiones WHERE usuario_id IN (${quienes})`).bind(g.id),
    db.prepare("UPDATE usuarios SET egresado = ?, activo = 0 WHERE grupo_id = ? AND rol = 'alumno' AND egresado IS NULL").bind(ahora, g.id),
    anotar(db, data.usuario, g.instituto_id, "grupo.egresar", `${nombreGrupo(g)}: ${n} ${n === 1 ? "alumno" : "alumnos"}`),
  ]);
  return json({ egresados: n });
}

export async function onRequestDelete({ params, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const { g, no: sin } = await grupoPedido(data, params.id);
  if (sin) return sin;
  await data.db.batch([
    data.db.prepare("UPDATE usuarios SET grupo_id = NULL WHERE grupo_id = ?").bind(g.id),
    data.db.prepare("DELETE FROM grupos WHERE id = ?").bind(g.id),
    anotar(data.db, data.usuario, g.instituto_id, "grupo.borrar", `${nombreGrupo(g)} (${g.alumnos} ${g.alumnos === 1 ? "alumno quedó" : "alumnos quedaron"} sin grupo)`),
  ]);
  return json({ ok: true });
}
