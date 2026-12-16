/* /api/cotizaciones — solo el equipo de Abyss
   GET  → el historial de cotizaciones (la más nueva primero)
   POST → nueva cotización { cliente, contacto, instituto?, tipo, precio, personas, meses, validez, notas }
          precio: por persona al mes, en quetzales */
import { json, error, leerJson, anotarYa } from "../_lib.js";
import { numero } from "./_datos.js";
import { exigir } from "../_permisos.js";
import { SQL_COTIZACION, cotizacionPublica, validarCotizacion } from "./_datos.js";

export async function onRequestGet({ data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const { results } = await data.db.prepare(`${SQL_COTIZACION} ORDER BY q.id DESC`).all();
  return json({ cotizaciones: results.map(cotizacionPublica) });
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "equipo");
  if (no) return no;
  const v = validarCotizacion((await leerJson(request)) || {});
  if (v.error) return error(v.error);
  const d = v.datos;
  if (d.instituto) {
    const inst = await data.db.prepare("SELECT id FROM institutos WHERE id = ? AND tipo = 'instituto'").bind(d.instituto).first();
    if (!inst) return error("Ese instituto no existe.");
  }
  const r = await data.db.prepare(`
    INSERT INTO cotizaciones (cliente, contacto, instituto_id, tipo, precio, personas, meses, validez, notas, creada, creada_por)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(d.cliente, d.contacto, d.instituto, d.tipo, d.precio, d.personas, d.meses, d.validez, d.notas,
      new Date().toISOString(), data.usuario.nombre).run();
  const c = await data.db.prepare(`${SQL_COTIZACION} WHERE q.id = ?`).bind(r.meta.last_row_id).first();
  await anotarYa(data.db, data.usuario, d.instituto || null, "cotizacion.crear",
    `${numero(c)} para ${d.cliente}: ${d.personas} × ${d.tipo}, ${d.meses} ${d.meses === 1 ? "mes" : "meses"}`);
  return json({ cotizacion: cotizacionPublica(c) }, 201);
}
