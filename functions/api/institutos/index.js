/* /api/institutos (equipo de Abyss)
   GET  → lista de institutos con cuántas cuentas tiene cada uno
   POST → crear un instituto y su cuenta principal
          { nombre, dominio, usuario, nombrePersona?, contrasena }
          La cuenta principal queda como <usuario>@<dominio>, con rol "instituto". */
import { json, error, leerJson, limpiarTexto, dominioValido, DOMINIO_ABYSS, anotarYa } from "../_lib.js";
import { exigir } from "../_permisos.js";
import { crearCuenta } from "../cuentas/_crear.js";

export async function onRequestGet({ data }) {
  const no = exigir(data);
  if (no) return no;
  const { results } = await data.db.prepare(`
    SELECT i.*,
      (SELECT COUNT(*) FROM usuarios u WHERE u.instituto_id = i.id) AS cuentas,
      (SELECT COUNT(*) FROM usuarios u WHERE u.instituto_id = i.id AND u.rol = 'maestro') AS maestros,
      (SELECT COUNT(*) FROM usuarios u WHERE u.instituto_id = i.id AND u.rol = 'alumno') AS alumnos
    FROM institutos i WHERE i.tipo = 'instituto' ORDER BY i.nombre`).all();
  return json({
    institutos: results.map((i) => ({
      id: i.id, nombre: i.nombre, dominio: i.dominio, activo: !!i.activo, creado: i.creado, creadoPor: i.creado_por,
      cuentas: i.cuentas, maestros: i.maestros, alumnos: i.alumnos,
    })),
  });
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data);
  if (no) return no;
  const c = (await leerJson(request)) || {};
  const nombre = limpiarTexto(c.nombre, 100);
  const dominio = limpiarTexto(c.dominio, 80).toLowerCase().replace(/^@/, "");
  if (!nombre) return error("Escribe el nombre del instituto.");
  const mal = dominioValido(dominio);
  if (mal) return error(mal);
  if (dominio === DOMINIO_ABYSS) return error("Ese @ es del equipo de Abyss.");
  const db = data.db;
  if (await db.prepare("SELECT id FROM institutos WHERE dominio = ?").bind(dominio).first()) {
    return error(`Ya hay un instituto con @${dominio}.`, 409);
  }

  const r = await db.prepare("INSERT INTO institutos (nombre, dominio, tipo, creado, creado_por) VALUES (?, ?, 'instituto', ?, ?)")
    .bind(nombre, dominio, new Date().toISOString(), data.usuario.nombre).run();
  const inst = { id: r.meta.last_row_id, dominio, tipo: "instituto" };
  const cuenta = await crearCuenta(db, inst, {
    usuario: c.usuario, nombre: limpiarTexto(c.nombrePersona, 80) || nombre, rol: "instituto", contrasena: c.contrasena,
  });
  if (cuenta.error) {
    // Sin cuenta principal el instituto no sirve: se deshace
    await db.prepare("DELETE FROM institutos WHERE id = ?").bind(inst.id).run();
    return error(cuenta.error, cuenta.estado || 400);
  }
  await anotarYa(db, data.usuario, inst.id, "instituto.crear", `${nombre} (@${dominio})`);
  return json({ instituto: { id: inst.id, nombre, dominio }, cuenta: `${limpiarTexto(c.usuario, 40).toLowerCase()}@${dominio}` }, 201);
}
