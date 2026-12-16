/* /api/cuentas?instituto=ID
   GET  → las cuentas de un instituto (sin ?instituto: el propio)
   POST → crear una cuenta { usuario, nombre, rol, contrasena, instituto? }
   Permisos en _permisos.js (rolesQuePuede). */
import { json, error, leerJson, publico, buscarUsuario, SQL_MEMBRESIA, anotarYa, NOMBRE_ROL } from "../_lib.js";
import { exigir, rolesQuePuede, puedeVerCuentas } from "../_permisos.js";
import { crearCuenta } from "./_crear.js";

async function institutoPedido(db, data, id) {
  const inst = id ?? data.usuario.instituto_id;
  return db.prepare("SELECT * FROM institutos WHERE id = ?").bind(Number(inst)).first();
}

export async function onRequestGet({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const inst = await institutoPedido(data.db, data, new URL(request.url).searchParams.get("instituto"));
  if (!puedeVerCuentas(data.usuario, inst)) return error("No puedes ver las cuentas de este instituto.", 403);
  const { results } = await data.db.prepare(`
    SELECT u.*, i.nombre AS instituto_nombre, i.dominio, i.tipo, ${SQL_MEMBRESIA}
    FROM usuarios u JOIN institutos i ON i.id = u.instituto_id
    WHERE u.instituto_id = ? ORDER BY u.rol, u.nombre`).bind(inst.id).all();
  return json({
    instituto: { id: inst.id, nombre: inst.nombre, dominio: inst.dominio, tipo: inst.tipo, activo: !!inst.activo },
    cuentas: results.map(publico),
  });
}

export async function onRequestPost({ request, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  const c = (await leerJson(request)) || {};
  const inst = await institutoPedido(data.db, data, c.instituto);
  if (!rolesQuePuede(data.usuario, inst).includes(c.rol)) return error("No puedes crear esa cuenta en este instituto.", 403);
  if (c.grupo) {
    const g = await data.db.prepare("SELECT id FROM grupos WHERE id = ? AND instituto_id = ?").bind(Number(c.grupo), inst.id).first();
    if (!g) return error("Ese grupo no es de este instituto.");
    c.grupoId = g.id;
  }
  const r = await crearCuenta(data.db, inst, c);
  if (r.error) return error(r.error, r.estado || 400);
  const cuenta = publico(await buscarUsuario(data.db, "id", r.id));
  await anotarYa(data.db, data.usuario, inst.id, "cuenta.crear", `${cuenta.nombre} (${cuenta.cuenta}), ${NOMBRE_ROL[cuenta.rol]}`);
  return json({ cuenta }, 201);
}
