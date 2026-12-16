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
| `api/cotizaciones/` | Cotizaciones de licencias (equipo de Abyss): historial, generar y ver códigos |
| `api/licencias.js` | Los códigos de un instituto, su estado y Activar código en una cuenta |
| `api/membresia.js` | Activar el código que el instituto le asignó a una cuenta |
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
- **Licencias y membresías.** El equipo de Abyss hace una cotización en el panel
  (*Cotizaciones*: tipo, precio por persona al mes en quetzales, meses —1, 5, año escolar
  de 10 o personalizado— y personas) y la descarga en PDF. Con **Aprobar y generar** sale el
  comprobante de venta y los códigos (uno por persona, `ABY-XXXX-XXXX-XXXX`). El instituto ve
  sus códigos y su estado en *Licencias*, y en *Mi instituto* pulsa **Activar código** en la
  tarjeta de un maestro o alumno y escribe su código: la membresía empieza ese día (o se suma
  a la que tiene) y se descarga el comprobante de pago del alumno (con el precio de la
  licencia). Estados de cada cuenta: *Sin membresía*, *Activa* (hasta una fecha) o *Vencida*.
  **Sin membresía activa no se abren Abyss Web ni los programas** (el servidor no da el pase);
  el equipo de Abyss no la necesita.
- **Historial.** Cuando una licencia ya no tiene códigos, su tarjeta lo avisa en *Licencias* y
  7 días después pasa a *Historial* (junto con las compras —comprobante de venta y cotización—
  y los comprobantes de pago de cada persona). Si el instituto compra otra licencia, la nueva
  aparece en *Licencias*. Maestros y alumnos ven sus propios comprobantes en su *Historial*.
- **Revocar.** Si hubo un error, el equipo de Abyss revoca un código o toda una licencia
  (*Cotizaciones → Códigos*, o *Licencias* de un instituto). Un código revocado ya no se puede
  activar y, si ya estaba activado, esa membresía deja de contar: a esa cuenta se le recalcula
  hasta cuándo vale con los códigos que le quedan. No se puede deshacer.
- **Renovar.** Si la membresía sigue activa, los meses del código nuevo se suman al final; si ya
  venció, empiezan a contar desde el día en que se activa.
- **Los programas instalados tampoco abren sin cuenta.** Al pulsar *Abrir*, Abyss Suite pide
  a `/api/pase` un pase firmado (dura 2 minutos) y abre el programa con él. Cada programa
  revisa la firma al arrancar (`respaldo/abyss_pase.rs` en 9ye-st9); si se abre el `.exe`
  directo, dice que se abre desde Abyss Suite y se cierra. Sin internet no hay pase.

## Grupos, egresados y registro

- **Grupos** (`/api/grupos`): grado, carrera, sección y ciclo (año) → "4to Diseño gráfico “A” 2027".
  Solo los alumnos van en un grupo. Borrar un grupo deja a sus alumnos sin grupo.
  *Egresar grupo* marca a todos sus alumnos como egresados.
- **Egresado** (`usuarios.egresado`): no puede entrar, pero su cuenta, licencias y comprobantes
  se conservan. Se reactiva desde *Opciones*.
- **Borrar cuenta** (`DELETE /api/cuentas/:id`): la página descarga antes la constancia (PDF).
  Los códigos guardan el nombre y la cuenta (`titular_nombre`, `titular_cuenta`), así sus
  comprobantes siguen en el Historial.
- **Crear en lote** (`POST /api/cuentas/lote`): 10 personas por petición; usuario automático
  (Ana María López → ana.lopez) y contraseña al azar. La página manda la lista en partes.
- **Registro** (`/api/registro`, tabla `registro`): quién hizo qué. El instituto y administración
  ven el de su instituto; el equipo de Abyss ve el de todos. Se anota con `anotar()` de `_lib.js`.

## Seguridad

- **Límite de intentos** (tabla `fallos`, se borra a las 24 h):
  - inicio de sesión: 5 fallos por cuenta o 20 desde una misma conexión en 15 minutos;
  - contraseña actual en *Mi cuenta*: 5 fallos en 15 minutos;
  - activar código: 10 códigos equivocados por cuenta en 15 minutos.
  El mensaje dice cuántos minutos faltan. De la conexión solo se guarda una huella (SHA-256), no la IP.
- **Al cambiar la contraseña** se cierran las sesiones de esa cuenta en otros equipos
  (si la cambia el instituto o Abyss, se cierran todas).
- **Encabezados** en `/_headers`: nosniff, sin marcos de otros sitios, HSTS, sin cámara ni micrófono.
- **Legal**: pestañas `#terminos` y `#privacidad` (`js/secciones/legal.js`, `css/secciones/legal.css`). Si cambias lo que
  se guarda en la base de datos, actualiza también el Aviso de privacidad.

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
