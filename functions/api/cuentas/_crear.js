import { limpiarTexto, usuarioValido, contrasenaValida, guardarContrasena } from "../_lib.js";

// Crea una cuenta nombre@dominio en un instituto. Devuelve { id } o { error, estado }.
// La contraseña es temporal: la persona la cambia al entrar por primera vez.
export async function crearCuenta(db, inst, datos) {
  const nombre = limpiarTexto(datos?.nombre, 80);
  const usuario = limpiarTexto(datos?.usuario, 40).toLowerCase();
  if (!nombre) return { error: "Escribe el nombre de la persona." };
  const malUsuario = usuarioValido(usuario);
  if (malUsuario) return { error: malUsuario };
  const mal = contrasenaValida(datos?.contrasena);
  if (mal) return { error: mal };
  const cuenta = `${usuario}@${inst.dominio}`;
  const ya = await db.prepare("SELECT id FROM usuarios WHERE cuenta = ?").bind(cuenta).first();
  if (ya) return { error: `Ya existe la cuenta ${cuenta}.`, estado: 409 };

  const k = await guardarContrasena(datos.contrasena);
  const r = await db.prepare(`INSERT INTO usuarios (cuenta, instituto_id, nombre, rol, hash, sal, iteraciones, cambiar_contrasena, creado)
                              VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`)
    .bind(cuenta, inst.id, nombre, datos.rol, k.hash, k.sal, k.iteraciones, new Date().toISOString()).run();
  return { id: r.meta.last_row_id };
}
