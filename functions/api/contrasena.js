/* /api/contrasena — cambiar la contraseña propia { actual, nueva } (cualquier cuenta).
   Con límite de intentos; al cambiarla se cierran las sesiones en otros equipos. */
import { json, error, leerJson, contrasenaValida, revisarContrasena, guardarContrasena,
         bloqueado, anotarFallo, limpiarFallos, huellaConexion, textoEspera, cerrarOtrasSesiones } from "./_lib.js";
import { exigir } from "./_permisos.js";

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const c = await leerJson(request);
  const db = data.db;
  const u = await db.prepare("SELECT * FROM usuarios WHERE id = ?").bind(data.usuario.id).first();
  // Límite de intentos con la contraseña actual (por si alguien usa una sesión abierta ajena)
  const clave = `cambio:${u.id}`;
  const espera = await bloqueado(db, clave);
  if (espera) return error(textoEspera(espera), 429);
  if (!(await revisarContrasena(c?.actual ?? "", u))) {
    await anotarFallo(db, clave, await huellaConexion(request));
    return error("Tu contraseña actual no es correcta.", 403);
  }
  const mal = contrasenaValida(c?.nueva);
  if (mal) return error(mal);
  const k = await guardarContrasena(c.nueva);
  await db.prepare("UPDATE usuarios SET hash = ?, sal = ?, iteraciones = ?, cambiar_contrasena = 0 WHERE id = ?")
    .bind(k.hash, k.sal, k.iteraciones, u.id).run();
  await limpiarFallos(db, clave);
  // Las demás sesiones de esta cuenta (otros equipos) se cierran
  await cerrarOtrasSesiones(db, u.id, request);
  return json({ ok: true });
}
