/* /api/estadisticas?dias=30 (desarrolladores) — totales y uso por día */
import { json } from "./_lib.js";
import { exigir } from "./_permisos.js";

export async function onRequestGet({ request, data }) {
  const no = exigir(data);
  if (no) return no;
  const dias = Math.min(Math.max(Number(new URL(request.url).searchParams.get("dias")) || 30, 1), 365);
  const desde = new Date(Date.now() - (dias - 1) * 86400000).toISOString().slice(0, 10);
  const db = data.db;
  const [totales, periodo, porDia] = await db.batch([
    db.prepare("SELECT evento, programa, SUM(cuenta) AS total FROM eventos GROUP BY evento, programa"),
    db.prepare("SELECT evento, programa, SUM(cuenta) AS total FROM eventos WHERE dia >= ? GROUP BY evento, programa").bind(desde),
    db.prepare("SELECT dia, evento, SUM(cuenta) AS total FROM eventos WHERE dia >= ? GROUP BY dia, evento ORDER BY dia").bind(desde),
  ]);
  return json({ dias, desde, totales: totales.results, periodo: periodo.results, porDia: porDia.results });
}
