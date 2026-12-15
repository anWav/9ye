/* /api/licencias?instituto=ID — los códigos de licencia de un instituto
   GET  → los lotes (uno por cotización aprobada) con cuántos códigos quedan libres
   POST → { accion: "asignar", lote, usuarios: [id…] } da un código libre del lote a
          cada cuenta (las que ya tienen uno sin activar se saltan)
          { accion: "quitar", usuario } le quita el código que aún no activó
   Lo usan el equipo de Abyss y las cuentas del instituto que crean cuentas
   (instituto y administración), cada una solo para los roles que maneja. */
import { json, error, leerJson } from "./_lib.js";
import { exigir, rolesQuePuede } from "./_permisos.js";

async function institutoPedido(db, data, id) {
  return db.prepare("SELECT * FROM institutos WHERE id = ? AND tipo = 'instituto'")
    .bind(Number(id ?? data.usuario.instituto_id)).first();
}

export async function onRequestGet({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const inst = await institutoPedido(data.db, data, new URL(request.url).searchParams.get("instituto"));
  if (!inst || !rolesQuePuede(data.usuario, inst).length) return error("No puedes ver las licencias de este instituto.", 403);
  const { results } = await data.db.prepare(`
    SELECT k.cotizacion_id AS lote, k.tipo, k.meses, COUNT(*) AS total,
      SUM(k.usuario_id IS NULL) AS libres,
      SUM(k.usuario_id IS NOT NULL AND k.activado IS NULL) AS sin_activar,
      SUM(k.activado IS NOT NULL) AS activados,
      MIN(k.creado) AS creado
    FROM codigos k WHERE k.instituto_id = ?
    GROUP BY k.cotizacion_id ORDER BY k.cotizacion_id DESC`).bind(inst.id).all();
  return json({
    lotes: results.map((l) => ({
      lote: l.lote, tipo: l.tipo, meses: l.meses, total: l.total, libres: l.libres,
      sinActivar: l.sin_activar, activados: l.activados, creado: l.creado,
    })),
  });
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const db = data.db;
  const c = (await leerJson(request)) || {};
  const inst = await institutoPedido(db, data, c.instituto);
  const puede = inst ? rolesQuePuede(data.usuario, inst) : [];
  if (!puede.length) return error("No puedes manejar las licencias de este instituto.", 403);
  const ahora = new Date().toISOString();

  if (c.accion === "quitar") {
    const u = await db.prepare("SELECT id, rol FROM usuarios WHERE id = ? AND instituto_id = ?").bind(Number(c.usuario), inst.id).first();
    if (!u || !puede.includes(u.rol)) return error("No puedes cambiar esa cuenta.", 403);
    const r = await db.prepare("UPDATE codigos SET usuario_id = NULL, asignado = NULL WHERE usuario_id = ? AND activado IS NULL")
      .bind(u.id).run();
    if (!r.meta.changes) return error("Esa cuenta no tiene un código sin activar.");
    return json({ quitados: r.meta.changes });
  }

  if (c.accion !== "asignar") return error("No se entendió qué hacer.");
  const ids = [...new Set((Array.isArray(c.usuarios) ? c.usuarios : []).map(Number))].slice(0, 5000);
  if (!ids.length) return error("Elige a quién asignar los códigos.");
  // Las cuentas de este instituto que esta cuenta maneja y no tienen ya un código sin activar
  const { results: cuentas } = await db.prepare(`
    SELECT u.id, u.rol FROM usuarios u
    WHERE u.instituto_id = ? AND u.activo = 1
      AND NOT EXISTS (SELECT 1 FROM codigos k WHERE k.usuario_id = u.id AND k.activado IS NULL)
      AND u.id IN (SELECT value FROM json_each(?))`).bind(inst.id, JSON.stringify(ids)).all();
  const elegidas = cuentas.filter((u) => puede.includes(u.rol));
  if (!elegidas.length) return error("Esas cuentas ya tienen un código sin activar, o no puedes asignarles.");
  const { results: libres } = await db.prepare(`
    SELECT codigo FROM codigos WHERE instituto_id = ? AND cotizacion_id = ? AND usuario_id IS NULL
    ORDER BY rowid LIMIT ?`).bind(inst.id, Number(c.lote), elegidas.length).all();
  if (!libres.length) return error("Ya no quedan códigos libres en esa licencia.", 409);
  const cambios = libres.map((k, i) => db.prepare(
    "UPDATE codigos SET usuario_id = ?, asignado = ? WHERE codigo = ? AND usuario_id IS NULL").bind(elegidas[i].id, ahora, k.codigo));
  for (let i = 0; i < cambios.length; i += 500) await db.batch(cambios.slice(i, i + 500));
  return json({ asignados: libres.length, sinCodigo: elegidas.length - libres.length, saltadas: ids.length - elegidas.length });
}
