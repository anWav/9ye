// Cualquier otra dirección dentro de /api
import { error } from "./_lib.js";
export const onRequest = () => error("Esa dirección no existe.", 404);
