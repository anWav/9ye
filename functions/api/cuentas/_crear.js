import { limpiarTexto, usuarioValido, contrasenaValida, guardarContrasena, conContrasenaTemporal } from "../_lib.js";

// Crea una cuenta nombre@dominio en un instituto. Devuelve { id } o { error, estado }.
// Maestros y alumnos usan la contraseña que se les pone; las demás cuentas la cambian al entrar.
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
  const r = await db.prepare(`INSERT INTO usuarios (cuenta, instituto_id, nombre, rol, hash, sal, iteraciones, cambiar_contrasena, creado, grupo_id)
                              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(cuenta, inst.id, nombre, datos.rol, k.hash, k.sal, k.iteraciones, conContrasenaTemporal(datos.rol) ? 1 : 0, new Date().toISOString(),
      datos.rol === "alumno" && datos.grupoId ? datos.grupoId : null).run();
  return { id: r.meta.last_row_id };
}
