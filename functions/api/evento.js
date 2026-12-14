/* /api/evento — cuenta algo que pasó, para las estadísticas (no guarda quién fue)
   POST { evento: "descarga-suite" | "instalar" | "abrir" | "abrir-web", programa? } */
import { json, error, leerJson, EVENTOS, PROGRAMAS } from "./_lib.js";

export async function onRequestPost({ request, data }) {
  const c = await leerJson(request);
  const evento = c?.evento;
  const programa = PROGRAMAS.includes(c?.programa) ? c.programa : "";
  if (!EVENTOS.includes(evento)) return error("Evento desconocido.");
  if (evento !== "descarga-suite" && !programa) return error("Falta el programa.");
  const dia = new Date().toISOString().slice(0, 10);
  await data.db.prepare(`INSERT INTO eventos (dia, evento, programa, cuenta) VALUES (?, ?, ?, 1)
                         ON CONFLICT (dia, evento, programa) DO UPDATE SET cuenta = cuenta + 1`)
    .bind(dia, evento, programa).run();
  return json({ ok: true });
}
