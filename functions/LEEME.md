# Servidor de Abyss (cuentas, panel y estadísticas)

Esta carpeta es la parte de **servidor** de la página. Cloudflare Pages la publica sola
junto con la página (no se ve desde el navegador). Todo lo que está en `api/` responde en
`https://abyss-cv5.pages.dev/api/...`.

| Archivo | Qué hace |
|---|---|
| `api/_esquema.js` | **Las tablas de la base de datos** (se crean solas la primera vez) |
| `api/_lib.js` | Contraseñas, sesiones, respuestas y utilidades |
| `api/_middleware.js` | Pasa por aquí cada petición: abre la base y reconoce la sesión |
| `api/_permisos.js` | Quién puede hacer qué (equipo de Abyss, instituto, maestro, alumno) |
| `api/sesion.js` | Iniciar y cerrar sesión |
| `api/configurar.js` | Crear la **primera** cuenta (administrador), una sola vez |
| `api/contrasena.js` | Cambiar la contraseña propia |
| `api/institutos/` | Crear y desactivar institutos (equipo de Abyss) |
| `api/cuentas/` | Crear y administrar cuentas de un instituto |
| `api/novedades/` | La pestaña Novedades: leer (todos) y publicar (desarrolladores) |
| `api/evento.js` | Contar descargas, instalaciones y aperturas |
| `api/pase.js` | El pase firmado para abrir un programa desde Abyss Suite |
| `api/estadisticas.js` | Ver esos números en el panel |

## Cuentas e institutos

Las cuentas **no son correos**: son `nombre@dominio`, y el dominio lo da Abyss.

- **Equipo de Abyss** → `@abyss.dev` (roles *Administrador* y *Desarrollador*).
- **Cada instituto** → su propio `@`, por ejemplo `@ejemplo.edu`.

| Quién | Qué puede hacer |
|---|---|
| Administrador (`@abyss.dev`) | Todo, y crear cuentas del equipo de Abyss |
| Desarrollador (`@abyss.dev`) | Estadísticas, Novedades, crear institutos y ver sus cuentas |
| Instituto (`direccion@ejemplo.edu`) | Crear y administrar las cuentas de administración, maestros y alumnos de **su** instituto |
| Administración | Crear y administrar las cuentas de maestros y alumnos de su instituto |
| Maestro / Alumno | Entrar a Abyss Web y Abyss Suite, y cambiar su contraseña |

No hay registro público. Al crear un instituto se crea también su cuenta principal (rol
*Instituto*); solo el equipo de Abyss puede crear cuentas de instituto.

- Las cuentas de **maestros y alumnos** entran con la contraseña que les pone su
  instituto (no es temporal; la pueden cambiar en *Mi cuenta*).
- Las demás cuentas (instituto, administración, equipo de Abyss) empiezan con una
  contraseña temporal que la persona cambia al entrar.
- **Abyss Web y Abyss Suite solo se usan con cuenta.** Antes de instalar o abrir un
  programa se revisa con el servidor que la sesión siga abierta (`AbyssCuenta.verificar()`
  en `js/cuenta.js`). Abyss Suite necesita internet para entrar.
- **Los programas instalados tampoco abren sin cuenta.** Al pulsar *Abrir*, Abyss Suite pide
  a `/api/pase` un pase firmado (dura 2 minutos) y abre el programa con él. Cada programa
  revisa la firma al arrancar (`respaldo/abyss_pase.rs` en 9ye-st9); si se abre el `.exe`
  directo, dice que se abre desde Abyss Suite y se cierra. Sin internet no hay pase.

## Configuración en Cloudflare (una sola vez)

1. **Storage & Databases → D1 → Create**: base de datos `abyss-db`.
2. **Workers & Pages → el proyecto → Settings → Bindings → Add → D1 database**:
   nombre de variable `DB`, base `abyss-db`.
3. **Settings → Variables and Secrets → Add → Secret**: `ABYSS_CLAVE_INICIAL` con una
   frase larga que solo sepa el administrador. Sirve para crear la primera cuenta desde el
   botón **Cuenta** de la página; después ya no se usa.
4. **Settings → Variables and Secrets → Add → Secret**: `ABYSS_LLAVE_PASES` con la llave
   privada de los pases (el texto del archivo `LLAVE-PASES-PRIVADA.txt`). No se sube a
   GitHub: si se pierde, hay que hacer una llave nueva y volver a compilar los programas.
5. Subir la página (`git push`).

No hace falta `wrangler.toml`: la configuración vive en Cloudflare.

## Probar en la computadora

Con Live Server las cuentas no funcionan (no hay servidor). Para probarlas:

```
npx wrangler pages dev . --d1 DB=abyss-db --binding ABYSS_CLAVE_INICIAL=una-clave-de-prueba
```

y abrir `http://localhost:8788`. Esa base de prueba se guarda en `.wrangler/` (no se sube).
