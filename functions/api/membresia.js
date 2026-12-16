/* /api/membresia
   GET  → los comprobantes de esta cuenta (sus códigos activados)
   POST → activar el código que el instituto le asignó a esta cuenta. La membresía
          dura los meses del código desde hoy (o desde que vence la actual, si
          todavía tiene una activa). */
import { json, error, publico, buscarUsuario, sumarMeses } from "./_lib.js";
import { exigir } from "./_permisos.js";
import { SQL_CODIGO, codigoPublico } from "./_licencias.js";

export async function onRequestGet({ data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const { results } = await data.db.prepare(`${SQL_CODIGO}
    WHERE k.usuario_id = ? AND k.activado IS NOT NULL AND k.revocado IS NULL ORDER BY k.activado DESC`).bind(data.usuario.id).all();
  return json({ comprobantes: results.map(codigoPublico) });
}

export async function onRequestPost({ data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const db = data.db;
  const u = data.usuario;
  const codigo = await db.prepare(`
    SELECT codigo, meses FROM codigos WHERE usuario_id = ? AND activado IS NULL AND revocado IS NULL ORDER BY asignado LIMIT 1`).bind(u.id).first();
  if (!codigo) return error("Tu cuenta no tiene un código por activar. Pídeselo a tu instituto.", 404);
  const ahora = new Date().toISOString();
  const desde = u.m_vence && u.m_vence > ahora ? u.m_vence : ahora;
  const vence = sumarMeses(desde, codigo.meses);
  await db.prepare("UPDATE codigos SET activado = ?, vence = ? WHERE codigo = ? AND activado IS NULL")
    .bind(ahora, vence, codigo.codigo).run();
  return json({ usuario: publico(await buscarUsuario(db, "id", u.id)), vence });
}
