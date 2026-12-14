/* /api/configurar — crea la primera cuenta (administrador de Abyss), una sola vez.
   Necesita la clave secreta ABYSS_CLAVE_INICIAL del proyecto en Cloudflare.
   La cuenta queda como <usuario>@abyss.dev */
import { json, error, leerJson, limpiarTexto, usuarioValido, contrasenaValida, iguales,
         guardarContrasena, crearSesion, cookieSesion, publico, buscarUsuario, DOMINIO_ABYSS } from "./_lib.js";

export async function onRequestPost({ request, env, data }) {
  const db = data.db;
  const hay = await db.prepare("SELECT COUNT(*) AS n FROM usuarios").first("n");
  if (hay > 0) return error("La primera cuenta ya existe. Inicia sesión.", 409);
  if (!env.ABYSS_CLAVE_INICIAL) return error("Falta la clave inicial (ABYSS_CLAVE_INICIAL) en Cloudflare.", 503);

  const c = await leerJson(request);
  if (!iguales(c?.clave ?? "", env.ABYSS_CLAVE_INICIAL)) return error("La clave inicial no es correcta.", 403);
  const nombre = limpiarTexto(c?.nombre, 80);
  const usuario = limpiarTexto(c?.usuario, 40).toLowerCase();
  if (!nombre) return error("Escribe tu nombre.");
  const malUsuario = usuarioValido(usuario);
  if (malUsuario) return error(malUsuario);
  const mal = contrasenaValida(c?.contrasena);
  if (mal) return error(mal);

  const ahora = new Date().toISOString();
  // El "instituto" del equipo de Abyss
  await db.prepare(`INSERT OR IGNORE INTO institutos (nombre, dominio, tipo, creado, creado_por)
                    VALUES ('Abyss', ?, 'abyss', ?, 'Abyss')`).bind(DOMINIO_ABYSS, ahora).run();
  const abyss = await db.prepare("SELECT id FROM institutos WHERE dominio = ?").bind(DOMINIO_ABYSS).first("id");

  const k = await guardarContrasena(c.contrasena);
  const r = await db.prepare(`INSERT INTO usuarios (cuenta, instituto_id, nombre, rol, hash, sal, iteraciones, creado)
                              VALUES (?, ?, ?, 'admin', ?, ?, ?, ?)`)
    .bind(`${usuario}@${DOMINIO_ABYSS}`, abyss, nombre, k.hash, k.sal, k.iteraciones, ahora).run();
  const token = await crearSesion(db, r.meta.last_row_id);
  const u = await buscarUsuario(db, "id", r.meta.last_row_id);
  return json({ usuario: publico(u) }, 201, { "set-cookie": cookieSesion(token, request) });
}
