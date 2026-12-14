import { limpiarTexto, PROGRAMAS } from "../_lib.js";

// Revisa y limpia una novedad que llega del panel. Devuelve { novedad } o { error }.
export function validarNovedad(c) {
  const n = {
    nombre: limpiarTexto(c?.nombre, 60),
    categoria: limpiarTexto(c?.categoria, 40),
    version: limpiarTexto(c?.version, 20).replace(/^v/i, ""),
    estado: limpiarTexto(c?.estado, 30),
    descripcion: limpiarTexto(c?.descripcion, 600),
    icono: limpiarTexto(c?.icono, 20),
    acento: limpiarTexto(c?.acento, 9),
  };
  if (!n.nombre) return { error: "Escribe el título de la novedad." };
  if (!n.categoria) return { error: "Escribe la categoría (por ejemplo Programas o Escritorio)." };
  if (!/^\d{2}\.\d{1,2}\.\d{1,3}$/.test(n.version)) return { error: "La versión va por fecha: año.mes.número, por ejemplo 26.12.1." };
  if (!n.estado) return { error: "Escribe la etiqueta (por ejemplo Nueva o Mejora)." };
  if (!n.descripcion) return { error: "Escribe qué cambió." };
  if (n.icono && n.icono !== "abyss" && !PROGRAMAS.includes(n.icono)) return { error: "Ese ícono no existe." };
  if (!/^#[0-9a-f]{6}$/i.test(n.acento)) n.acento = "#6f6bff";
  return { novedad: n };
}

export const publicaNovedad = (f) => ({
  id: f.id, nombre: f.nombre, categoria: f.categoria, version: f.version, estado: f.estado,
  descripcion: f.descripcion, icono: f.icono, acento: f.acento, autor: f.autor, creada: f.creada, editada: f.editada,
});
