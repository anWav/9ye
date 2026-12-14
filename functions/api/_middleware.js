/* Todas las peticiones a /api pasan por aquí: prepara la base de datos,
   reconoce la sesión y rechaza cambios que vengan de otras páginas. */
import { prepararBase, usuarioActual, mismaOrigen, error, SinBase } from "./_lib.js";

export async function onRequest(context) {
  const { request, env, data } = context;
  if (request.method !== "GET" && request.method !== "HEAD" && !mismaOrigen(request)) {
    return error("Petición no permitida.", 403);
  }
  try {
    data.db = await prepararBase(env);
    data.usuario = await usuarioActual(data.db, request);
    return await context.next();
  } catch (e) {
    if (e instanceof SinBase) return error("La base de datos de cuentas todavía no está conectada.", 503);
    console.error(e);
    return error("Algo salió mal en el servidor. Inténtalo de nuevo.", 500);
  }
}
