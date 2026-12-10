// Fuentes compartidas de Abyss: las páginas de los programas (apps/<programa>/index.html)
// cargan este archivo, que descarga las fuentes de apps/fuentes/ (lista.txt) mientras se
// descarga el programa. El programa las recibe en window.ABYSS_FUENTES al iniciar.
window.ABYSS_FUENTES = (async () => {
  try {
    const base = new URL("../fuentes/", location.href);
    const r = await fetch(new URL("lista.txt", base));
    if (!r.ok) return [];
    const archivos = (await r.text()).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    const datos = await Promise.all(archivos.map((a) =>
      fetch(new URL(a, base)).then((x) => (x.ok ? x.arrayBuffer() : null)).catch(() => null)));
    // Nombres de archivo de las que llegaron, en el mismo orden (Mantling los muestra).
    window.ABYSS_FUENTES_NOMBRES = archivos.filter((_, i) => datos[i]).map((a) => a.split("/").pop());
    return datos.filter(Boolean).map((b) => new Uint8Array(b));
  } catch (e) {
    console.warn("Abyss: no se pudieron cargar las fuentes", e);
    return [];
  }
})();
