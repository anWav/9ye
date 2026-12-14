/* Quién puede hacer qué
   - Equipo de Abyss (admin, desarrollador): estadísticas, novedades e institutos.
     Solo un admin crea o cambia cuentas de Abyss (@abyss.dev).
   - Instituto (su cuenta principal): crea y cambia las cuentas de SU instituto
     (maestros, alumnos y otras cuentas de instituto).
   - Maestro y alumno: solo su propia cuenta. */
import { error, esEquipo, ROLES } from "./_lib.js";

// Devuelve una respuesta de error si la cuenta no puede hacer esto, o null si puede.
// nivel: "sesion" (cualquiera con sesión), "equipo" (admin o desarrollador) o "admin"
export function exigir(data, nivel = "equipo") {
  const u = data.usuario;
  if (!u) return error("Inicia sesión para continuar.", 401);
  if (nivel === "equipo" && !esEquipo(u)) return error("Esto es solo para el equipo de Abyss.", 403);
  if (nivel === "admin" && u.rol !== "admin") return error("Solo un administrador de Abyss puede hacer esto.", 403);
  return null;
}

// ¿Puede esta cuenta administrar las cuentas del instituto `inst` (con ese rol)?
export function puedeAdministrar(u, inst, rol) {
  if (!u || !inst) return false;
  if (rol && !ROLES[inst.tipo]?.includes(rol)) return false;
  if (inst.tipo === "abyss") return u.rol === "admin";
  if (esEquipo(u)) return true;
  return u.rol === "instituto" && u.instituto_id === inst.id;
}
