/* /api/licencias?instituto=ID — las licencias (códigos) de un instituto
   GET              → los lotes (uno por cotización aprobada) con cuántos códigos
                      están disponibles y cuántos activados
   GET  &lote=ID    → además, los códigos de ese lote con su estado
   POST { accion: "activar", usuario, codigo } → el instituto escribe el código de
        activación en la cuenta de un maestro o alumno: la membresía empieza en ese
        momento (o se suma a la que ya tiene) y devuelve los datos del comprobante.
   Lo usan el equipo de Abyss y las cuentas del instituto que crean cuentas
   (instituto y administración), cada una solo para los roles que maneja. */
import { json, error, leerJson, sumarMeses } from "./_lib.js";
import { exigir, rolesQuePuede } from "./_permisos.js";
import { numero } from "./cotizaciones/_datos.js";

async function institutoPedido(db, data, id) {
  return db.prepare("SELECT * FROM institutos WHERE id = ? AND tipo = 'instituto'")
    .bind(Number(id ?? data.usuario.instituto_id)).first();
}

// Lo que va en el comprobante del alumno (el precio es el de la licencia por persona)
const SQL_CODIGO = `
  SELECT k.*, q.precio, q.creada AS q_creada, u.nombre, u.cuenta, i.nombre AS instituto, i.dominio
  FROM codigos k
  JOIN cotizaciones q ON q.id = k.cotizacion_id
  JOIN institutos i ON i.id = k.instituto_id
  LEFT JOIN usuarios u ON u.id = k.usuario_id`;

const codigoPublico = (k) => ({
  codigo: k.codigo, tipo: k.tipo, meses: k.meses,
  estado: k.activado ? "activado" : k.usuario_id ? "sin-activar" : "disponible",
  nombre: k.nombre || null, cuenta: k.cuenta || null,
  activado: k.activado, vence: k.vence,
  monto: (k.precio * k.meses) / 100,
  cotizacion: numero({ id: k.cotizacion_id, creada: k.q_creada }),
  instituto: k.instituto, dominio: k.dominio,
});

// ABY-XXXX-XXXX-XXXX, aunque lo escriban sin guiones o en minúsculas
function normalizar(texto) {
  const t = String(texto || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const s = t.length === 15 && t.startsWith("ABY") ? t.slice(3) : t;
  return s.length === 12 ? `ABY-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}` : null;
}

export async function onRequestGet({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const url = new URL(request.url);
  const inst = await institutoPedido(data.db, data, url.searchParams.get("instituto"));
  if (!inst || !rolesQuePuede(data.usuario, inst).length) return error("No puedes ver las licencias de este instituto.", 403);
  const { results } = await data.db.prepare(`
    SELECT k.cotizacion_id AS lote, k.tipo, k.meses, COUNT(*) AS total,
      SUM(k.usuario_id IS NULL) AS disponibles,
      SUM(k.activado IS NOT NULL) AS activados,
      MIN(k.creado) AS creado, q.precio, q.creada AS q_creada
    FROM codigos k JOIN cotizaciones q ON q.id = k.cotizacion_id
    WHERE k.instituto_id = ?
    GROUP BY k.cotizacion_id ORDER BY k.cotizacion_id DESC`).bind(inst.id).all();
  const respuesta = {
    instituto: { id: inst.id, nombre: inst.nombre, dominio: inst.dominio },
    lotes: results.map((l) => ({
      lote: l.lote, cotizacion: numero({ id: l.lote, creada: l.q_creada }), tipo: l.tipo, meses: l.meses,
      total: l.total, disponibles: l.disponibles, activados: l.activados, creado: l.creado,
      monto: (l.precio * l.meses) / 100,
    })),
  };
  const lote = url.searchParams.get("lote");
  if (lote) {
    const { results: codigos } = await data.db.prepare(`${SQL_CODIGO}
      WHERE k.instituto_id = ? AND k.cotizacion_id = ? ORDER BY k.activado IS NULL DESC, k.rowid`)
      .bind(inst.id, Number(lote)).all();
    respuesta.codigos = codigos.map(codigoPublico);
  }
  return json(respuesta);
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const db = data.db;
  const c = (await leerJson(request)) || {};
  if (c.accion !== "activar") return error("No se entendió qué hacer.");
  const inst = await institutoPedido(db, data, c.instituto);
  const puede = inst ? rolesQuePuede(data.usuario, inst) : [];
  if (!puede.length) return error("No puedes manejar las licencias de este instituto.", 403);

  const u = await db.prepare(`
    SELECT id, rol, activo, (SELECT MAX(vence) FROM codigos k WHERE k.usuario_id = usuarios.id AND k.activado IS NOT NULL) AS vence
    FROM usuarios WHERE id = ? AND instituto_id = ?`).bind(Number(c.usuario), inst.id).first();
  if (!u || !puede.includes(u.rol)) return error("No puedes cambiar esa cuenta.", 403);
  if (!u.activo) return error("Esa cuenta está desactivada.");

  const codigo = normalizar(c.codigo);
  if (!codigo) return error("Escribe el código completo: ABY-XXXX-XXXX-XXXX.");
  const k = await db.prepare("SELECT * FROM codigos WHERE codigo = ?").bind(codigo).first();
  if (!k || k.instituto_id !== inst.id) return error("Ese código no existe o no es de este instituto.", 404);
  if (k.usuario_id) return error(k.activado ? "Ese código ya se activó en otra cuenta." : "Ese código ya está asignado a otra cuenta.", 409);

  const ahora = new Date().toISOString();
  const desde = u.vence && u.vence > ahora ? u.vence : ahora; // si ya tiene, se suma
  const vence = sumarMeses(desde, k.meses);
  const r = await db.prepare(`
    UPDATE codigos SET usuario_id = ?, asignado = ?, activado = ?, vence = ? WHERE codigo = ? AND usuario_id IS NULL`)
    .bind(u.id, ahora, ahora, vence, codigo).run();
  if (!r.meta.changes) return error("Ese código ya se usó.", 409);
  const fila = await db.prepare(`${SQL_CODIGO} WHERE k.codigo = ?`).bind(codigo).first();
  return json({ comprobante: codigoPublico(fila) });
}
