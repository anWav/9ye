/* /api/cotizaciones/ID — solo el equipo de Abyss
   GET    → la cotización y sus códigos (a quién se asignó cada uno)
   POST   → { accion: "codigos", instituto } genera un código por persona para ese
            instituto y la cotización queda aprobada
   DELETE → borrar la cotización (y sus códigos, si ninguno se asignó todavía) */
import { json, error, leerJson } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { SQL_COTIZACION, cotizacionPublica, nuevoCodigo } from "./_datos.js";

async function buscar(db, id) {
  return db.prepare(`${SQL_COTIZACION} WHERE q.id = ?`).bind(Number(id)).first();
}

export async function onRequestGet({ params, data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const c = await buscar(data.db, params.id);
  if (!c) return error("Esa cotización no existe.", 404);
  const { results } = await data.db.prepare(`
    SELECT k.codigo, k.asignado, k.activado, k.vence, u.cuenta, u.nombre
    FROM codigos k LEFT JOIN usuarios u ON u.id = k.usuario_id
    WHERE k.cotizacion_id = ? ORDER BY k.rowid`).bind(c.id).all();
  return json({ cotizacion: cotizacionPublica(c), codigos: results });
}

export async function onRequestPost({ request, params, data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const db = data.db;
  const c = await buscar(db, params.id);
  if (!c) return error("Esa cotización no existe.", 404);
  const pedido = (await leerJson(request)) || {};
  if (pedido.accion !== "codigos") return error("No se entendió qué hacer.");
  if (c.estado === "aprobada") return error("Esta cotización ya tiene sus códigos.", 409);
  const inst = await db.prepare("SELECT * FROM institutos WHERE id = ? AND tipo = 'instituto'").bind(Number(pedido.instituto)).first();
  if (!inst) return error("Elige el instituto que recibe los códigos.");
  if (!inst.activo) return error("Ese instituto está desactivado.");

  const ahora = new Date().toISOString();
  const codigos = new Set();
  while (codigos.size < c.personas) codigos.add(nuevoCodigo());
  const insertar = [...codigos].map((k) => db.prepare(`
    INSERT INTO codigos (codigo, cotizacion_id, instituto_id, tipo, meses, creado) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(k, c.id, inst.id, c.tipo, c.meses, ahora));
  // De a 500 para no pasar el límite de D1 en un solo lote
  for (let i = 0; i < insertar.length; i += 500) await db.batch(insertar.slice(i, i + 500));
  await db.prepare("UPDATE cotizaciones SET estado = 'aprobada', instituto_id = ?, aprobada = ?, aprobada_por = ? WHERE id = ?")
    .bind(inst.id, ahora, data.usuario.nombre, c.id).run();
  return json({ cotizacion: cotizacionPublica(await buscar(db, c.id)) });
}

export async function onRequestDelete({ params, data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const c = await buscar(data.db, params.id);
  if (!c) return error("Esa cotización no existe.", 404);
  if (c.c_asignados > 0) return error("No se puede borrar: el instituto ya asignó códigos de esta cotización.", 409);
  await data.db.batch([
    data.db.prepare("DELETE FROM codigos WHERE cotizacion_id = ?").bind(c.id),
    data.db.prepare("DELETE FROM cotizaciones WHERE id = ?").bind(c.id),
  ]);
  return json({ ok: true });
}
