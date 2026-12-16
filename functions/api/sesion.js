/* /api/sesion
   GET    → ¿hay sesión? y ¿ya existe la primera cuenta?
   POST   → iniciar sesión { cuenta, contrasena }  (cuenta = nombre@dominio)
   DELETE → cerrar sesión */
import { json, error, leerJson, limpiarTexto, revisarContrasena, bloqueado, anotarFallo, limpiarFallos,
         huellaConexion, textoEspera,
         crearSesion, cookieSesion, cerrarSesion, publico, buscarUsuario } from "./_lib.js";

export async function onRequestGet({ data }) {
  const hay = await data.db.prepare("SELECT COUNT(*) AS n FROM usuarios").first("n");
  return json({ configurado: hay > 0, usuario: publico(data.usuario) });
}

export async function onRequestPost({ request, data }) {
  const c = await leerJson(request);
  const cuenta = limpiarTexto(c?.cuenta).toLowerCase();
  const contrasena = typeof c?.contrasena === "string" ? c.contrasena : "";
  if (!cuenta || !contrasena) return error("Escribe tu cuenta y tu contraseña.");
  if (!cuenta.includes("@")) return error("Tu cuenta lleva @ y el dominio de tu instituto, por ejemplo ana@ejemplo.edu.");

  const db = data.db;
  // Límite de intentos: por cuenta y por conexión (para quien prueba muchas cuentas)
  const conexion = await huellaConexion(request);
  const espera = await bloqueado(db, cuenta, conexion);
  if (espera) return error(textoEspera(espera), 429);
  const u = await buscarUsuario(db, "cuenta", cuenta);
  // El mismo mensaje si no existe la cuenta o si la contraseña está mal
  if (!u || !(await revisarContrasena(contrasena, u))) {
    await anotarFallo(db, cuenta, conexion);
    return error("La cuenta o la contraseña no son correctas.", 401);
  }
  if (!u.instituto_activo) return error("Las cuentas de este instituto están desactivadas. Habla con Abyss.", 403);
  if (u.egresado) return error("Esta cuenta es de un alumno egresado. Si la necesitas, pide a tu instituto que la reactive.", 403);
  if (!u.activo) return error("Esta cuenta está desactivada. Habla con quien la creó.", 403);

  await limpiarFallos(db, cuenta);
  const token = await crearSesion(db, u.id);
  return json({ usuario: publico(u) }, 200, { "set-cookie": cookieSesion(token, request) });
}

export async function onRequestDelete({ request, data }) {
  await cerrarSesion(data.db, request);
  return json({ ok: true }, 200, { "set-cookie": cookieSesion(null, request) });
}
