/* /api/registro — quién hizo qué y cuándo
   GET ?instituto=ID&antes=ID&q=texto
   - Instituto y administración: solo el registro de su propio instituto.
   - Equipo de Abyss: el de todos (sin ?instituto), el de un instituto o el de Abyss (?instituto=abyss).
   Devuelve de 100 en 100, del más nuevo al más viejo; "antes" pide los siguientes. */
import { json, error } from "./_lib.js";
import { exigir } from "./_permisos.js";

const POR_PAGINA = 100;

export async function onRequestGet({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const u = data.usuario;
  const equipo = u.rol === "admin" || u.rol === "desarrollador";
  const p = new URL(request.url).searchParams;
  let instituto = p.get("instituto");
  if (!equipo) {
    if (u.rol !== "instituto" && u.rol !== "administracion") return error("No puedes ver el registro.", 403);
    instituto = String(u.instituto_id); // solo el suyo
  }
  const db = data.db;
  const condiciones = [];
  const valores = [];
  if (instituto === "abyss") {
    condiciones.push("(r.instituto_id IS NULL OR r.instituto_id IN (SELECT id FROM institutos WHERE tipo = 'abyss'))");
  } else if (instituto) {
    condiciones.push("r.instituto_id = ?");
    valores.push(Number(instituto));
  }
  if (p.get("antes")) { condiciones.push("r.id < ?"); valores.push(Number(p.get("antes"))); }
  const q = (p.get("q") || "").trim().slice(0, 80);
  if (q) {
    condiciones.push("(r.quien LIKE ? OR r.detalle LIKE ? OR r.accion LIKE ?)");
    valores.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  const { results } = await db.prepare(`
    SELECT r.*, i.nombre AS instituto FROM registro r LEFT JOIN institutos i ON i.id = r.instituto_id
    ${condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : ""}
    ORDER BY r.id DESC LIMIT ${POR_PAGINA + 1}`).bind(...valores).all();
  const hayMas = results.length > POR_PAGINA;
  return json({
    registro: results.slice(0, POR_PAGINA).map((r) => ({
      id: r.id, momento: r.momento, institutoId: r.instituto_id, instituto: r.instituto || "Abyss",
      quien: r.quien, accion: r.accion, detalle: r.detalle,
    })),
    hayMas,
  });
}
