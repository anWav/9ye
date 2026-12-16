/* Lo que comparten las rutas de cotizaciones */
import { limpiarTexto } from "../_lib.js";

// El número que se ve en el PDF: COT-26-0007
export const numero = (c) => `COT-${String(c.creada).slice(2, 4)}-${String(c.id).padStart(4, "0")}`;

// Una cotización como la ve el panel (precio en quetzales, no en centavos)
export const cotizacionPublica = (c) => ({
  id: c.id, numero: numero(c), cliente: c.cliente, contacto: c.contacto,
  institutoId: c.instituto_id, instituto: c.instituto_nombre || null, dominio: c.dominio || null,
  tipo: c.tipo, precio: c.precio / 100, personas: c.personas, meses: c.meses,
  porPersona: (c.precio * c.meses) / 100, total: (c.precio * c.meses * c.personas) / 100,
  validez: c.validez, notas: c.notas, estado: c.estado,
  creada: c.creada, creadaPor: c.creada_por, aprobada: c.aprobada, aprobadaPor: c.aprobada_por,
  codigos: { total: c.c_total || 0, asignados: c.c_asignados || 0, activados: c.c_activados || 0, revocados: c.c_revocados || 0 },
});

export const SQL_COTIZACION = `
  SELECT q.*, i.nombre AS instituto_nombre, i.dominio,
    (SELECT COUNT(*) FROM codigos k WHERE k.cotizacion_id = q.id) AS c_total,
    (SELECT COUNT(*) FROM codigos k WHERE k.cotizacion_id = q.id AND k.usuario_id IS NOT NULL AND k.revocado IS NULL) AS c_asignados,
    (SELECT COUNT(*) FROM codigos k WHERE k.cotizacion_id = q.id AND k.activado IS NOT NULL AND k.revocado IS NULL) AS c_activados,
    (SELECT COUNT(*) FROM codigos k WHERE k.cotizacion_id = q.id AND k.revocado IS NOT NULL) AS c_revocados
  FROM cotizaciones q LEFT JOIN institutos i ON i.id = q.instituto_id`;

const entero = (v, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

// Revisa lo que llega del formulario. Devuelve { error } o { datos }
export function validarCotizacion(c) {
  const cliente = limpiarTexto(c.cliente, 120);
  const tipo = limpiarTexto(c.tipo, 60);
  const precio = Math.round(Number(c.precio) * 100);
  const personas = entero(c.personas, 1, 5000);
  const meses = entero(c.meses, 1, 36);
  const validez = entero(c.validez ?? 15, 1, 365);
  if (!cliente) return { error: "Escribe para quién es la cotización." };
  if (!tipo) return { error: "Escribe el tipo de licencia." };
  if (!Number.isFinite(precio) || precio <= 0 || precio > 100000000) return { error: "Escribe un precio válido (por persona al mes)." };
  if (!personas) return { error: "Las personas van de 1 a 5000." };
  if (!meses) return { error: "Los meses van de 1 a 36." };
  if (!validez) return { error: "La validez va de 1 a 365 días." };
  return {
    datos: {
      cliente, tipo, precio, personas, meses, validez,
      contacto: limpiarTexto(c.contacto, 160), notas: limpiarTexto(c.notas, 800),
      instituto: c.instituto ? Number(c.instituto) : null,
    },
  };
}

// Códigos ABY-XXXX-XXXX-XXXX (sin letras que se confunden: 0/O, 1/I)
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function nuevoCodigo() {
  const b = crypto.getRandomValues(new Uint8Array(12));
  const t = Array.from(b, (n) => LETRAS[n & 31]).join("");
  return `ABY-${t.slice(0, 4)}-${t.slice(4, 8)}-${t.slice(8)}`;
}
