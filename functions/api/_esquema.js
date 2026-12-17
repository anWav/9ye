/* ==========================================================
   ABYSS — tablas de la base de datos (D1: abyss-db)
   ----------------------------------------------------------
   No hay que crearlas a mano: el servidor las crea solo la primera
   vez que alguien usa /api (CREATE TABLE IF NOT EXISTS).

   institutos → Abyss (@abyss.dev) y cada institución con su @ propio
   usuarios   → las cuentas: nombre@dominio del instituto (no hay registro
                público; no son correos reales)
   sesiones   → sesiones abiertas (solo la huella de la cookie)
   fallos     → intentos fallidos (inicio de sesión, contraseña actual, códigos) para
                bloquear por un rato; de la conexión solo se guarda una huella
   novedades  → las tarjetas de la pestaña Novedades
   eventos    → estadísticas: cuántas veces pasó algo cada día
                (no guarda quién fue)
   cotizaciones → las cotizaciones de licencias que hace el equipo de Abyss
   codigos    → los códigos de licencia (uno por persona) de una cotización
                aprobada: el instituto los asigna y cada persona activa el suyo
   grupos     → grados y secciones de cada instituto, ej. 4to Diseño gráfico “A” 2027
   registro   → quién hizo qué y cuándo (cuentas, licencias, cotizaciones…)

   Si agregas una columna nueva, usa ALTER TABLE aquí abajo para que
   también se agregue en la base que ya existe.
   ========================================================== */

export const TABLAS = [
  `CREATE TABLE IF NOT EXISTS institutos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    dominio TEXT NOT NULL UNIQUE COLLATE NOCASE, -- lo que va después de la @, ej. ejemplo.edu
    tipo TEXT NOT NULL DEFAULT 'instituto',      -- 'abyss' (el equipo) o 'instituto'
    activo INTEGER NOT NULL DEFAULT 1,
    creado TEXT NOT NULL,
    creado_por TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cuenta TEXT NOT NULL UNIQUE COLLATE NOCASE,  -- nombre@dominio, ej. luis@abyss.dev
    instituto_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    rol TEXT NOT NULL,                           -- Abyss: 'admin' o 'desarrollador'
                                                 -- instituto: 'instituto', 'administracion', 'maestro' o 'alumno'
    hash TEXT NOT NULL,                          -- contraseña cifrada (PBKDF2)
    sal TEXT NOT NULL,
    iteraciones INTEGER NOT NULL,
    activo INTEGER NOT NULL DEFAULT 1,
    cambiar_contrasena INTEGER NOT NULL DEFAULT 0, -- 1 = tiene contraseña temporal
    creado TEXT NOT NULL,
    ultimo_acceso TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS sesiones (
    huella TEXT PRIMARY KEY,                     -- SHA-256 de la cookie
    usuario_id INTEGER NOT NULL,
    creada TEXT NOT NULL,
    expira TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS fallos (
    cuenta TEXT NOT NULL COLLATE NOCASE,
    momento TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS novedades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL,
    version TEXT NOT NULL,                       -- año.mes.número, ej. 26.12.1
    estado TEXT NOT NULL,                        -- etiqueta: Nueva, Mejora…
    descripcion TEXT NOT NULL,                   -- {pholfing}, {todos}… ponen íconos
    icono TEXT NOT NULL DEFAULT '',              -- '', 'abyss' o el id de un programa
    acento TEXT NOT NULL DEFAULT '#6f6bff',
    orden INTEGER NOT NULL,                      -- la más alta va primero
    autor TEXT,
    creada TEXT NOT NULL,
    editada TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS eventos (
    dia TEXT NOT NULL,                           -- AAAA-MM-DD
    evento TEXT NOT NULL,                        -- descarga-suite, instalar, abrir, abrir-web
    programa TEXT NOT NULL DEFAULT '',
    cuenta INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dia, evento, programa)
  )`,
  `CREATE TABLE IF NOT EXISTS cotizaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,                       -- a quién va (el instituto o un nombre)
    contacto TEXT NOT NULL DEFAULT '',           -- persona, teléfono o correo de contacto
    instituto_id INTEGER,                        -- el instituto, si ya existe en Abyss
    tipo TEXT NOT NULL,                          -- tipo de licencia: Alumnos, Maestros…
    precio INTEGER NOT NULL,                     -- por persona al mes, en centavos de quetzal
    personas INTEGER NOT NULL,
    meses INTEGER NOT NULL,                      -- 1, 5, 10 (año escolar) o personalizado
    validez INTEGER NOT NULL DEFAULT 15,         -- días que vale la cotización
    notas TEXT NOT NULL DEFAULT '',
    estado TEXT NOT NULL DEFAULT 'cotizada',     -- 'cotizada' o 'aprobada' (ya tiene códigos)
    creada TEXT NOT NULL,
    creada_por TEXT,
    aprobada TEXT,
    aprobada_por TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS codigos (
    codigo TEXT PRIMARY KEY,                     -- ABY-XXXX-XXXX-XXXX
    cotizacion_id INTEGER NOT NULL,
    instituto_id INTEGER NOT NULL,
    tipo TEXT NOT NULL,
    meses INTEGER NOT NULL,
    creado TEXT NOT NULL,
    usuario_id INTEGER,                          -- a quién se lo asignó el instituto
    asignado TEXT,
    activado TEXT,                               -- cuando la persona lo activó
    vence TEXT,                                  -- activado + meses
    revocado TEXT,                               -- si el equipo de Abyss lo anuló (ya no cuenta)
    revocado_por TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS codigos_usuario ON codigos (usuario_id)`,
  `CREATE INDEX IF NOT EXISTS codigos_instituto ON codigos (instituto_id)`,
  `CREATE TABLE IF NOT EXISTS grupos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    instituto_id INTEGER NOT NULL,
    grado TEXT NOT NULL,                         -- ej. 4to
    carrera TEXT NOT NULL DEFAULT '',            -- ej. Diseño gráfico (puede ir vacío)
    seccion TEXT NOT NULL DEFAULT '',            -- ej. A
    ciclo INTEGER NOT NULL,                      -- el año, ej. 2027
    creado TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS grupos_instituto ON grupos (instituto_id)`,
  `CREATE TABLE IF NOT EXISTS registro (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    momento TEXT NOT NULL,
    instituto_id INTEGER,                        -- de qué instituto es (NULL = de Abyss)
    usuario_id INTEGER,                          -- quién lo hizo
    quien TEXT NOT NULL,                         -- su nombre y cuenta en ese momento
    accion TEXT NOT NULL,                        -- ej. cuenta.crear, licencia.activar
    detalle TEXT NOT NULL DEFAULT ''             -- en palabras, ej. "Ana López (ana@colegio.edu)"
  )`,
  `CREATE INDEX IF NOT EXISTS registro_instituto ON registro (instituto_id, momento)`,
];

// Columnas que se agregaron después: se agregan solas en la base que ya existe
export const COLUMNAS_NUEVAS = [["fallos","ip","TEXT"],
  ["usuarios","grupo_id","INTEGER"], ["usuarios","egresado","TEXT"],
  ["codigos","titular_nombre","TEXT"], ["codigos","titular_cuenta","TEXT"],
  ["codigos", "revocado", "TEXT"],
  ["codigos", "revocado_por", "TEXT"],
];

// Las novedades que ya estaban en la página, para que no empiece vacía
export async function sembrarNovedades(db) {
  const hay = await db.prepare("SELECT COUNT(*) AS n FROM novedades").first("n");
  if (hay > 0) return;
  const ahora = new Date().toISOString();
  const lista = [
    ["Abyss Suite", "Escritorio", "26.12.4", "Mejora", "Los programas se abren con tu cuenta de Abyss: al abrir uno, la suite pide un pase y, si tu licencia está activa, el programa arranca.", "abyss", "#6f6bff"],
    ["Programas para Windows", "Programas", "26.12.2", "9 programas", "Los 9 programas para Windows se actualizan para abrirse solo desde Abyss Suite, con tu cuenta y una licencia activa.", "", "#31a8ff"],
    ["Abyss Suite", "Escritorio", "26.12.3", "Mejora", "Al abrir un programa, Abyss Suite se oculta y el programa se abre maximizado, aunque recuerde otro tamaño. Cuando lo cierras, la suite vuelve a aparecer.", "abyss", "#6f6bff"],
    ["Abyss Suite", "Escritorio", "26.12.1", "Nueva", "Hecha de nuevo con la misma interfaz de Abyss Web. Instala, abre, actualiza y desinstala los programas, se actualiza sola y, si se corta el internet, la descarga sigue donde se quedó.", "abyss", "#6f6bff"],
    ["Inicio de la suite", "Abyss Suite", "26.12.1", "Mejora", "Los programas instalados van arriba, a color, y se abren con un toque; los demás van abajo en blanco y negro. Nuevo botón Recargar (F5).", "", "#68FF30"],
    ["Los 9 en Windows", "Programas", "26.12.1", "9 programas", "{todos} ya se instalan en Windows desde Abyss Suite, además de abrirse en el navegador.", "", "#31a8ff"],
    ["Abyss Web", "Navegador", "26.12.1", "9 programas", "Los 9 programas se abren en el navegador sin instalar nada, todos con las mismas fuentes.", "", "#02f2c3"],
    ["La página", "Abyss", "26.12.1", "Mejora", "Nuevas pestañas de Contacto y Novedades, capturas de cada programa y versiones por fecha.", "", "#FF307C"],
  ];
  await db.batch(lista.map((n, i) =>
    db.prepare(`INSERT INTO novedades (nombre, categoria, version, estado, descripcion, icono, acento, orden, autor, creada)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Abyss', ?)`).bind(...n, lista.length - i, ahora)));
}
