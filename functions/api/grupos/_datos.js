/* Grupos de un instituto: grado, carrera, sección y ciclo (año).
   Ej. { grado: "4to", carrera: "Diseño gráfico", seccion: "A", ciclo: 2027 } → 4to Diseño gráfico “A” 2027 */
import { limpiarTexto } from "../_lib.js";
import { rolesQuePuede } from "../_permisos.js";

export const nombreGrupo = (g) => [g.grado, g.carrera, g.seccion ? `“${g.seccion}”` : "", g.ciclo].filter(Boolean).join(" ");

export const grupoPublico = (g) => ({
  id: g.id, grado: g.grado, carrera: g.carrera, seccion: g.seccion, ciclo: g.ciclo,
  nombre: nombreGrupo(g), alumnos: g.alumnos ?? 0,
});

// Quien puede manejar alumnos de ese instituto puede manejar sus grupos
export const puedeGrupos = (u, inst) => rolesQuePuede(u, inst).includes("alumno");

// Revisa y limpia los datos de un grupo. Devuelve { datos } o { error }.
export function validarGrupo(c) {
  const datos = {
    grado: limpiarTexto(c?.grado, 30),
    carrera: limpiarTexto(c?.carrera, 60),
    seccion: limpiarTexto(c?.seccion, 10).replace(/["“”«»]/g, ""),
    ciclo: Number(c?.ciclo),
  };
  if (!datos.grado) return { error: "Escribe el grado, por ejemplo 4to." };
  if (!Number.isInteger(datos.ciclo) || datos.ciclo < 2000 || datos.ciclo > 2100) return { error: "Escribe el ciclo (el año), por ejemplo 2027." };
  return { datos };
}

export const SQL_GRUPOS = `
  SELECT g.*, (SELECT COUNT(*) FROM usuarios u WHERE u.grupo_id = g.id AND u.rol = 'alumno') AS alumnos
  FROM grupos g`;
