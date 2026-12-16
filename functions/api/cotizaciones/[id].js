/* /api/cotizaciones/ID — solo el equipo de Abyss
   GET    → la cotización y sus códigos (a quién se asignó cada uno)
   POST   → { accion: "codigos", instituto } genera un código por persona para ese
            instituto y la cotización queda aprobada
            { accion: "revocar", codigos: [...] } o { accion: "revocar", todos: true }
            anula códigos (por si hubo un error): ya no se pueden activar y, si ya
            estaban activados, esa membresía deja de contar
   DELETE → borrar la cotización (y sus códigos, si ninguno se asignó todavía) */
import { json, error, leerJson, sumarMeses, anotarYa } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { SQL_COTIZACION, cotizacionPublica, nuevoCodigo, numero } from "./_datos.js";

async function buscar(db, id) {
  return db.prepare(`${SQL_COTIZACION} WHERE q.id = ?`).bind(Number(id)).first();
}

export async function onRequestGet({ params, data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const c = await buscar(data.db, params.id);
  if (!c) return error("Esa cotización no existe.", 404);
  const { results } = await data.db.prepare(`
    SELECT k.codigo, k.asignado, k.activado, k.vence, k.revocado, k.revocado_por, u.cuenta, u.nombre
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
  if (pedido.accion === "revocar") return revocar(db, c, pedido, data.usuario);
  if (pedido.accion !== "codigos") return error("No se entendió qué hacer.");
  if (c.estado === "aprobada") return error("Esta cotización ya tiene sus códigos.", 409);
  const inst = await db.prepare("SELECT * FROM institutos WHERE id = ? AND tipo = 'instituto'").bind(Number(pedido.instituto)).first();
  if (!inst) return error("Elige el instituto que recibe los códigos.");
  if (!inst.activo) return error("Ese instituto está desactivado.");

  const ahora = new Date().toISOString();
  // Primero se aparta la cotización: si llegan dos clics a la vez, solo uno genera códigos
  const apartada = await db.prepare("UPDATE cotizaciones SET estado = 'aprobada', instituto_id = ?, aprobada = ?, aprobada_por = ? WHERE id = ? AND estado != 'aprobada'")
    .bind(inst.id, ahora, data.usuario.nombre, c.id).run();
  if (!apartada.meta.changes) return error("Esta cotización ya tiene sus códigos.", 409);
  const codigos = new Set();
  while (codigos.size < c.personas) codigos.add(nuevoCodigo());
  const insertar = [...codigos].map((k) => db.prepare(`
    INSERT INTO codigos (codigo, cotizacion_id, instituto_id, tipo, meses, creado) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(k, c.id, inst.id, c.tipo, c.meses, ahora));
  // De a 500 para no pasar el límite de D1 en un solo lote
  try {
    for (let i = 0; i < insertar.length; i += 500) await db.batch(insertar.slice(i, i + 500));
  } catch (e) {
    // Si algo falla, la cotización vuelve a quedar sin códigos para intentarlo otra vez
    await db.batch([
      db.prepare("DELETE FROM codigos WHERE cotizacion_id = ?").bind(c.id),
      db.prepare("UPDATE cotizaciones SET estado = 'cotizada', aprobada = NULL, aprobada_por = NULL WHERE id = ?").bind(c.id),
    ]);
    throw e;
  }
  await anotarYa(db, data.usuario, inst.id, "cotizacion.aprobar", `${numero(c)}: ${c.personas} códigos de ${c.tipo} para ${inst.nombre}`);
  return json({ cotizacion: cotizacionPublica(await buscar(db, c.id)) });
}

// Anula códigos de la cotización: todos, o los que vengan en la lista
async function revocar(db, c, pedido, quien) {
  if (c.estado !== "aprobada") return error("Esta cotización todavía no tiene códigos.");
  const lista = Array.isArray(pedido.codigos) ? pedido.codigos.map(String).slice(0, 5000) : [];
  if (!pedido.todos && !lista.length) return error("Elige qué códigos revocar.");
  const ahora = new Date().toISOString();
  // Las cuentas que tenían alguno de esos códigos activado: después se les recalcula la fecha
  const { results: afectadas } = await db.prepare(`
    SELECT DISTINCT usuario_id AS id FROM codigos
    WHERE cotizacion_id = ? AND revocado IS NULL AND activado IS NOT NULL
      AND (? OR codigo IN (SELECT value FROM json_each(?)))`).bind(c.id, pedido.todos ? 1 : 0, JSON.stringify(lista)).all();
  const r = pedido.todos
    ? await db.prepare("UPDATE codigos SET revocado = ?, revocado_por = ? WHERE cotizacion_id = ? AND revocado IS NULL")
      .bind(ahora, quien.nombre, c.id).run()
    : await db.prepare(`UPDATE codigos SET revocado = ?, revocado_por = ?
        WHERE cotizacion_id = ? AND revocado IS NULL AND codigo IN (SELECT value FROM json_each(?))`)
      .bind(ahora, quien.nombre, c.id, JSON.stringify(lista)).run();
  if (!r.meta.changes) return error("Esos códigos ya estaban revocados.");
  for (const u of afectadas) await recalcular(db, u.id);
  await anotarYa(db, quien, c.instituto_id, "codigo.revocar",
    `${numero(c)}: ${pedido.todos ? `todos (${r.meta.changes})` : lista.join(", ")}${pedido.motivo ? `. Motivo: ${String(pedido.motivo).slice(0, 200)}` : ""}`);
  return json({ revocados: r.meta.changes, cotizacion: cotizacionPublica(await buscar(db, c.id)) });
}

// Vuelve a sacar hasta cuándo vale cada código que le queda a la cuenta, en el orden en que
// se activaron: si uno se renovó encima de un código revocado, ya no se suma a ese.
async function recalcular(db, usuarioId) {
  const { results } = await db.prepare(`
    SELECT codigo, meses, activado FROM codigos
    WHERE usuario_id = ? AND activado IS NOT NULL AND revocado IS NULL ORDER BY activado`).bind(usuarioId).all();
  let hasta = null;
  const cambios = results.map((k) => {
    const desde = hasta && hasta > k.activado ? hasta : k.activado;
    hasta = sumarMeses(desde, k.meses);
    return db.prepare("UPDATE codigos SET vence = ? WHERE codigo = ?").bind(hasta, k.codigo);
  });
  if (cambios.length) await db.batch(cambios);
}

export async function onRequestDelete({ params, data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const c = await buscar(data.db, params.id);
  if (!c) return error("Esa cotización no existe.", 404);
  // Aunque después se hayan revocado, esos comprobantes son del historial del instituto
  const usados = await data.db.prepare("SELECT COUNT(*) AS n FROM codigos WHERE cotizacion_id = ? AND (usuario_id IS NOT NULL OR activado IS NOT NULL)").bind(c.id).first("n");
  if (usados > 0) return error("No se puede borrar: el instituto ya activó códigos de esta cotización.", 409);
  await data.db.batch([
    data.db.prepare("DELETE FROM codigos WHERE cotizacion_id = ?").bind(c.id),
    data.db.prepare("DELETE FROM cotizaciones WHERE id = ?").bind(c.id),
  ]);
  await anotarYa(data.db, data.usuario, c.instituto_id || null, "cotizacion.borrar", `${numero(c)} de ${c.cliente}`);
  return json({ ok: true });
}
