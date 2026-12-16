/* /api/pase — el pase para abrir un programa de Abyss Suite
   POST { programa } → { pase, vence }

   Solo con la sesión abierta. Abyss Suite lo pide al pulsar Abrir y abre el programa con
   el pase en la variable ABYSS_PASE. Cada programa revisa la firma con la llave pública
   (ver 9ye-st9/respaldo/abyss_pase.rs) y, si no hay pase válido, no se abre: así no se
   puede abrir un programa instalado sin cuenta, ni sin internet.

   El pase es base64url(texto).base64url(firma Ed25519) y el texto
   "abyss1|programa|cuenta|vence" (vence: segundos desde 1970).
   La llave privada va en Cloudflare como Secret: ABYSS_LLAVE_PASES (PKCS#8 en base64). */
import { json, error, leerJson, PROGRAMAS, conMembresia } from "./_lib.js";
import { exigir } from "./_permisos.js";

const DURA = 120; // segundos: solo sirve para abrir el programa en ese momento

const base64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

let llave = null;
async function llaveDeFirma(env) {
  if (!llave) {
    const der = Uint8Array.from(atob(env.ABYSS_LLAVE_PASES.trim()), (c) => c.charCodeAt(0));
    llave = await crypto.subtle.importKey("pkcs8", der, { name: "Ed25519" }, false, ["sign"]);
  }
  return llave;
}

export async function onRequestPost({ request, env, data }) {
  const no = exigir(data, "sesion");
  if (no) return no;
  if (data.usuario.cambiar_contrasena) return error("Primero elige tu contraseña.", 403);
  if (!conMembresia(data.usuario)) return error("Tu cuenta no tiene una membresía activa. Comunícate con administración.", 403);
  const c = await leerJson(request);
  if (!PROGRAMAS.includes(c?.programa)) return error("Ese programa no existe.");
  if (!env.ABYSS_LLAVE_PASES) return error("Falta la llave de los pases en Cloudflare (ABYSS_LLAVE_PASES).", 503);

  const vence = Math.floor(Date.now() / 1000) + DURA;
  const texto = new TextEncoder().encode(`abyss1|${c.programa}|${data.usuario.cuenta}|${vence}`);
  let firma;
  try {
    firma = await crypto.subtle.sign({ name: "Ed25519" }, await llaveDeFirma(env), texto);
  } catch {
    llave = null;
    return error("La llave de los pases (ABYSS_LLAVE_PASES) no es válida.", 500);
  }
  return json({ pase: `${base64url(texto)}.${base64url(firma)}`, vence });
}
