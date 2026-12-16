/* Lo que comparten /api/licencias y /api/membresia: los datos de un código de
   licencia y de su comprobante de pago (el precio es el de la licencia por persona). */
import { numero } from "./cotizaciones/_datos.js";

export const SQL_CODIGO = `
  SELECT k.*, q.precio, q.creada AS q_creada,
    COALESCE(u.nombre, k.titular_nombre) AS nombre, COALESCE(u.cuenta, k.titular_cuenta) AS cuenta,
    i.nombre AS instituto, i.dominio
  FROM codigos k
  JOIN cotizaciones q ON q.id = k.cotizacion_id
  JOIN institutos i ON i.id = k.instituto_id
  LEFT JOIN usuarios u ON u.id = k.usuario_id`;

export const codigoPublico = (k) => ({
  codigo: k.codigo, tipo: k.tipo, meses: k.meses, usuario: k.usuario_id || null,
  estado: k.revocado ? "revocado" : k.activado ? "activado" : k.usuario_id ? "sin-activar" : "disponible",
  revocado: k.revocado || null,
  nombre: k.nombre || null, cuenta: k.cuenta || null,
  activado: k.activado, vence: k.vence,
  monto: (k.precio * k.meses) / 100,
  cotizacion: numero({ id: k.cotizacion_id, creada: k.q_creada }),
  instituto: k.instituto, dominio: k.dominio,
});

