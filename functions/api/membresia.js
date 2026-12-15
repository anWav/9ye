/* /api/membresia
   POST → activar el código que el instituto le asignó a esta cuenta. La membresía
          dura los meses del código desde hoy (o desde que vence la actual, si
          todavía tiene una activa). */
import { json, error, publico, buscarUsuario } from "./_lib.js";
import { exigir } from "./_permisos.js";

function sumarMeses(fecha, meses) {
  const d = new Date(fecha);
  const dia = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + meses);
  if (d.getUTCDate() < dia) d.setUTCDate(0); // 31 de enero + 1 mes = 28/29 de febrero
  return d.toISOString();
}

export async function onRequestPost({ data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const db = data.db;
  const u = data.usuario;
  const codigo = await db.prepare(`
    SELECT codigo, meses FROM codigos WHERE usuario_id = ? AND activado IS NULL ORDER BY asignado LIMIT 1`).bind(u.id).first();
  if (!codigo) return error("Tu cuenta no tiene un código por activar. Pídeselo a tu instituto.", 404);
  const ahora = new Date().toISOString();
  const desde = u.m_vence && u.m_vence > ahora ? u.m_vence : ahora;
  const vence = sumarMeses(desde, codigo.meses);
  await db.prepare("UPDATE codigos SET activado = ?, vence = ? WHERE codigo = ? AND activado IS NULL")
    .bind(ahora, vence, codigo.codigo).run();
  return json({ usuario: publico(await buscarUsuario(db, "id", u.id)), vence });
}
