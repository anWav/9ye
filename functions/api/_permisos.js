/* Quién puede hacer qué
   - Equipo de Abyss (admin, desarrollador): estadísticas, novedades e institutos.
     Solo un admin crea o cambia cuentas de Abyss (@abyss.dev).
   - Instituto (su cuenta principal): crea y cambia las cuentas de administración,
     maestros y alumnos de SU instituto. No puede crear otras cuentas de instituto.
   - Administración: crea y cambia las cuentas de maestros y alumnos de su instituto.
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

// Los roles que esta cuenta puede crear o cambiar en el instituto `inst`
export function rolesQuePuede(u, inst) {
  if (!u || !inst) return [];
  if (inst.tipo === "abyss") return u.rol === "admin" ? ROLES.abyss : [];
  if (esEquipo(u)) return ROLES.instituto;
  if (u.instituto_id !== inst.id) return [];
  if (u.rol === "instituto") return ["administracion", "maestro", "alumno"];
  if (u.rol === "administracion") return ["maestro", "alumno"];
  return [];
}

// ¿Puede ver las cuentas de ese instituto? (quien puede cambiar alguna)
export const puedeVerCuentas = (u, inst) => rolesQuePuede(u, inst).length > 0;
