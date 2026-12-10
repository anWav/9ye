// Abyss: cargador de programas.
//
// Cloudflare Pages no acepta archivos de más de 25 MB, y el .wasm de cada programa pesa más.
// Por eso cada programa se publica comprimido (gzip) y partido en pedazos de 20 MB:
//   <programa>_bg.wasm.gz.000, .001, …   y   <programa>_bg.wasm.partes (cuántos pedazos hay).
// Este archivo intercepta las descargas de .wasm: si existe la lista de pedazos, los descarga
// a la vez, los junta, los descomprime y entrega el programa como si fuera el archivo original.
// Si no existe (por ejemplo en Live Server con el .wasm completo), deja pasar la descarga normal.
// Se carga en apps/<programa>/index.html y en los workers que inician su propio .wasm.
(() => {
  const g = globalThis;
  if (g.__abyssCargador) return;
  g.__abyssCargador = true;

  const original = g.fetch.bind(g);
  const armados = new Map();

  // Junta y descomprime los pedazos de `url`; null si el programa no está partido.
  async function armar(url) {
    const lista = await original(url + ".partes", { cache: "no-cache" });
    if (!lista.ok) return null;
    const texto = (await lista.text()).trim();
    // Cloudflare responde con la página de inicio cuando un archivo no existe.
    if (!/^\d+$/.test(texto)) return null;
    const total = parseInt(texto, 10);
    const pedazos = await Promise.all(
      Array.from({ length: total }, (_, i) =>
        original(`${url}.gz.${String(i).padStart(3, "0")}`).then((r) => {
          if (!r.ok) throw new Error(`no se pudo descargar el pedazo ${i} de ${url} (HTTP ${r.status})`);
          return r.arrayBuffer();
        }),
      ),
    );
    const flujo = new Blob(pedazos).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(flujo).arrayBuffer();
  }

  g.fetch = function (entrada, opciones) {
    const texto = typeof entrada === "string" ? entrada : entrada instanceof URL ? entrada.href : entrada && entrada.url;
    if (!texto) return original(entrada, opciones);
    const url = new URL(texto, g.location.href);
    if (!url.pathname.endsWith(".wasm")) return original(entrada, opciones);
    const clave = url.origin + url.pathname;
    return (async () => {
      if (!armados.has(clave)) {
        armados.set(clave, armar(clave).catch((e) => {
          console.warn("Abyss: no se pudo armar el programa, se intenta el archivo completo.", e);
          return null;
        }));
      }
      const datos = await armados.get(clave);
      if (!datos) return original(entrada, opciones);
      return new Response(datos.slice(0), { status: 200, headers: { "Content-Type": "application/wasm" } });
    })();
  };
})();
