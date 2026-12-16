/* ==========================================================
   PESTAÑAS: TÉRMINOS DE USO Y AVISO DE PRIVACIDAD  (pie de página)
   - Mismo marco y título que las demás pestañas (js/plantilla-catalogo.js)
   - Rectángulo de vigencia, índice en recuadros y una fila por apartado
     (número y título a la izquierda, texto a la derecha)
   - Estilos: css/secciones/legal.css
   - Los enlaces con data-ir="id" bajan a ese apartado sin cambiar de pestaña;
     data-ir="privacidad/id" abre la otra pestaña y baja a ese apartado.
   ========================================================== */

const VIGENCIA_LEGAL = "15 de diciembre de 2026";

function registrarLegal(id, { titulo, intro, colores, resumen, otro, apartados }) {
  registrarSeccion(id, {
    titulo,
    cabecera: "titulo-centrado",
    intro,
    etiqueta: "Legal",
    marco: true,
    tituloWarp: TITULO_CATALOGO,
    tamanoTitulo: "clamp(30px, 7.4vw, 120px)", // nombres largos: más pequeños para que quepan
    tituloChico: true,

    dibujar() {
      // Rectángulo de arriba: la fecha de vigencia y el enlace al otro documento
      const rectangulo = plantillaDescarga({
        etiqueta: "Documento legal",
        titulo: `Vigente desde el ${VIGENCIA_LEGAL}`,
        texto: resumen,
        encabezado: "Ver también",
        opciones: [{ icono: "documento", texto: otro.titulo, enlace: otro.enlace }],
      }, colores);

      // Índice: un recuadro por apartado. El último ocupa lo que sobra de su fila
      // (--resto4 en computadora, --resto2 en celular) para que no queden huecos.
      const n = apartados.length;
      const indice = apartados.map((a, i) => {
        const ultimo = i === n - 1 ? ` style="--resto4:${4 - (i % 4)};--resto2:${2 - (i % 2)}"` : "";
        return `
        <a class="legal-indice__opcion" href="#" data-ir="${a.id}"${ultimo}>
          <span>${String(i + 1).padStart(2, "0")}</span>${a.titulo}
        </a>`;
      }).join("");

      // Cada apartado: número y título a la izquierda, texto a la derecha
      const filas = apartados.map((a, i) => `
        <section class="legal-apartado" id="legal-${a.id}" style="--acento:${colores[i % colores.length]}">
          <header class="legal-apartado__titulo">
            <span class="legal-apartado__numero">${String(i + 1).padStart(2, "0")}</span>
            <h3>${a.titulo}</h3>
          </header>
          <div class="legal-apartado__texto">${a.html}</div>
        </section>`).join("");

      return `${rectangulo}<nav class="legal-indice" aria-label="Contenido">${indice}</nav><div class="legal-apartados">${filas}</div>`;
    },

    alMostrar(raiz) {
      // Bajar a un apartado dentro del panel (sin tocar el #hash de la pestaña)
      raiz.querySelectorAll("[data-ir]").forEach((a) => a.addEventListener("click", (e) => {
        const [pestana, apartado] = a.dataset.ir.includes("/") ? a.dataset.ir.split("/") : [id, a.dataset.ir];
        if (pestana !== id) {
          sessionStorage.setItem("abyss-legal-ir", apartado); // lo lee la otra pestaña al abrirse
          return; // el href (#privacidad o #terminos) abre la otra pestaña
        }
        e.preventDefault();
        bajarA(raiz, apartado);
      }));
      let pendiente = null;
      try { pendiente = sessionStorage.getItem("abyss-legal-ir"); sessionStorage.removeItem("abyss-legal-ir"); } catch {}
      if (pendiente) setTimeout(() => bajarA(raiz, pendiente), 750); // después de que sube el panel
    },
  });
}

function bajarA(raiz, apartado) {
  const destino = raiz.querySelector(`#legal-${apartado}`);
  const barra = raiz.querySelector(".panel__barra");
  if (destino) raiz.scrollTo({ top: destino.offsetTop - (barra?.offsetHeight || 0), behavior: "smooth" });
}


registrarLegal("terminos", {
  titulo: "Términos de uso",
  intro: `
    Estas son las reglas para usar Abyss Web, Abyss Suite y sus programas: cómo funcionan las
    cuentas y los paquetes de licencias, qué le toca a cada instituto y qué puedes esperar de
    nosotros. Las escribimos lo más claro posible; si algo no se entiende o te parece injusto,
    escríbenos antes de aceptarlas.`,
  colores: ["#713a9c", "#84cc16", "#3b2fdc", "#ef4444"],
  resumen: "Al iniciar sesión o usar cualquiera de las herramientas aceptas estos términos y el Aviso de privacidad.",
  otro: { titulo: "Aviso de privacidad", enlace: "#privacidad" },
  apartados: [
    { id: "que-es", titulo: "Qué es Abyss", html: `
<p>Abyss es un conjunto de herramientas creativas para diseñar, editar imágenes, ilustrar, trabajar con sonido y crear efectos. Se usa de tres formas:</p>
<ul>
<li><strong>Abyss Web</strong>: los programas abiertos directamente en el navegador.</li>
<li><strong>Abyss Suite</strong>: la aplicación para Windows que instala, actualiza y abre los programas en tu computadora.</li>
<li><strong>El panel</strong>: donde Abyss y cada instituto manejan cuentas, paquetes de licencias y comprobantes.</li>
</ul>
<p>En este documento, «Abyss», «nosotros» y «nuestro» se refieren al equipo que desarrolla y administra el servicio. «Tú» es la persona que usa una cuenta, y «el instituto» es el centro educativo u organización que compra licencias para su gente.</p>` },
    { id: "aceptacion", titulo: "Aceptación", html: `
<p>Al iniciar sesión o al usar cualquiera de las herramientas aceptas estos términos y el <a href="#privacidad">Aviso de privacidad</a>. Si no estás de acuerdo, no uses el servicio.</p>
<p>Si usas Abyss en nombre de un instituto, confirmas que tienes autoridad para aceptar estos términos en su nombre. En ese caso, el instituto queda obligado por ellos.</p>
<p>Si eres menor de edad, tu instituto y tu madre, padre o tutor deben estar de acuerdo con que uses Abyss. Lo explicamos mejor en la sección de <a href="#" data-ir="institutos">institutos</a>.</p>` },
    { id: "cuentas", titulo: "Cuentas", html: `
<p>En Abyss no hay registro abierto. Las cuentas las crea Abyss (para el equipo de desarrollo y para cada instituto) o el propio instituto (para su administración, sus maestros y sus alumnos). Cada cuenta lleva el dominio de su instituto, por ejemplo <code>ana@colegio.edu</code>. Ese nombre identifica la cuenta dentro de Abyss; no es una dirección de correo y no recibe mensajes.</p>
<h3>Tu contraseña</h3>
<ul>
<li>La cuenta es personal. No la compartas ni dejes que otra persona entre con ella.</li>
<li>Usa una contraseña de al menos 10 caracteres que no uses en otros sitios.</li>
<li>Si crees que alguien conoce tu contraseña, cámbiala desde <strong>Mi cuenta</strong> o pide a tu instituto que te ponga una nueva. Al cambiarla se cierran las sesiones abiertas en otros equipos.</li>
<li>Después de varios intentos fallidos el inicio de sesión se bloquea unos minutos. Es una medida de protección, no una sanción.</li>
</ul>
<p>Eres responsable de lo que se haga con tu cuenta mientras no nos avises, a nosotros o a tu instituto, que alguien más la está usando.</p>` },
    { id: "institutos", titulo: "Institutos", html: `
<p>El instituto es quien contrata Abyss y quien decide quién de su gente lo usa. Por eso, además de cumplir estos términos, el instituto se compromete a:</p>
<ul>
<li>Crear cuentas solo para personas que forman parte de él: su personal, sus maestros y sus alumnos.</li>
<li>Usar nombres reales y mantener al día las cuentas: marcar como egresados a quienes terminan, y desactivar o borrar las de quienes ya no estudian o trabajan ahí.</li>
<li>Contar con la autorización de la madre, padre o tutor antes de crear la cuenta de un alumno menor de edad, conforme a sus propias normas y a la ley.</li>
<li>Entregar las contraseñas a cada persona por un medio seguro.</li>
<li>Informar a su comunidad que usa Abyss y dónde puede leer estos términos y el aviso de privacidad.</li>
<li>Atender en primer lugar las dudas y solicitudes de sus maestros y alumnos sobre sus cuentas, y avisarnos cuando necesite nuestra ayuda.</li>
</ul>
<p>Las cuentas con rol de <strong>instituto</strong> y de <strong>administración</strong> pueden ver los nombres, las cuentas, el estado de la licencia y los comprobantes de pago de su gente. Esa información es solo para administrar el servicio dentro del instituto.</p>` },
    { id: "licencias", titulo: "Paquetes de licencias", html: `
<p>Para usar Abyss Web, Abyss Suite y los programas, cada cuenta necesita una <strong>licencia</strong> activa. Las cuentas del equipo de Abyss no la necesitan.</p>
<h3>Cómo funcionan</h3>
<ul>
<li>Abyss vende las licencias a los institutos en <strong>paquetes</strong>. Cada paquete tiene un tipo (por ejemplo, alumnos o maestros), un número de licencias y un periodo: un mes, cinco meses, el año escolar de diez meses o el que se acuerde.</li>
<li>Cada licencia es un código con el formato <code>ABY-XXXX-XXXX-XXXX</code>. Un código se usa una sola vez y solo en una cuenta del instituto que lo compró.</li>
<li>El instituto activa el código en la cuenta de la persona. La licencia empieza ese mismo día y dura los meses del paquete.</li>
<li>Si la cuenta ya tiene una licencia vigente, el código nuevo se suma al final: los meses empiezan a contar cuando termina la actual.</li>
<li>Cuando la licencia vence, la cuenta sigue existiendo y conserva sus comprobantes, pero ya no puede abrir los programas hasta que se active otro código.</li>
<li>Los códigos no se pueden vender, regalar ni pasar a otro instituto. Un código que se publica o se comparte fuera del instituto puede revocarse.</li>
</ul>
<p>Cuando un paquete se queda sin licencias, pasa al Historial del panel, donde siguen disponibles sus códigos y sus comprobantes.</p>` },
    { id: "pagos", titulo: "Precios y pagos", html: `
<p>Los precios se fijan en una <strong>cotización</strong> para cada instituto. Se expresan en quetzales (GTQ), por persona y por mes. La cotización indica la cantidad de licencias, el periodo, el total y la fecha hasta la que es válida; después de esa fecha el precio puede cambiar.</p>
<p>Cuando el instituto acepta la cotización y se acuerda el pago, Abyss la aprueba, genera los códigos y emite un <strong>comprobante de venta</strong>. Al activar cada código, el panel genera además un <strong>comprobante de pago</strong> por persona, con el valor de su licencia.</p>
<div class="legal-nota">Los comprobantes que genera el panel son constancias internas de Abyss: sirven para llevar el control de lo comprado y lo activado, pero <strong>no son facturas</strong>. La factura electrónica, cuando corresponda, se emite aparte.</div>
<p>Lo que el instituto cobre a sus alumnos por la licencia es un acuerdo entre ellos. Abyss no cobra directamente a los alumnos ni a sus familias y no interviene en esos pagos.</p>` },
    { id: "reembolsos", titulo: "Revocaciones y reembolsos", html: `
<h3>Revocación de códigos</h3>
<p>Abyss puede revocar uno o varios códigos, estén activados o no, cuando:</p>
<ul>
<li>se generaron por error (cantidad, periodo o instituto equivocado);</li>
<li>el pago acordado no se realizó o se revirtió;</li>
<li>el código se usó fuera del instituto o en contra de estos términos.</li>
</ul>
<p>Si se revoca un código ya activado, esa licencia deja de contar desde ese momento y se recalcula la fecha de vencimiento de la cuenta con las licencias que siguen vigentes. Avisaremos al instituto del motivo.</p>
<h3>Reembolsos</h3>
<p>Una vez aprobada la cotización y generados los códigos, el pago de un paquete no se reembolsa, salvo en estos casos:</p>
<ul>
<li>un error de Abyss, como un cobro duplicado o un paquete con menos licencias de las pagadas;</li>
<li>una falla del servicio atribuible a Abyss que impida usarlo durante un periodo prolongado. En ese caso compensaremos con tiempo adicional de licencia o con la devolución de la parte proporcional, a elección del instituto.</li>
</ul>
<p>Si crees que tienes derecho a un reembolso, escríbenos con el número de comprobante de venta (empieza con <code>CMP</code>). Nada de esto limita los derechos que te reconozca la ley de protección al consumidor.</p>` },
    { id: "uso", titulo: "Uso permitido", html: `
<p>Abyss es para crear. No está permitido:</p>
<ul>
<li>entrar con una cuenta ajena o intentar adivinar contraseñas o códigos;</li>
<li>saltarse la verificación de licencia, modificar los programas para abrirlos sin cuenta o repartir copias de ellos;</li>
<li>copiar, descompilar o desarmar el software de Abyss, salvo en la medida en que la ley lo permita expresamente;</li>
<li>sobrecargar el servicio, automatizar peticiones masivas o buscar fallas de seguridad para aprovecharlas (si encuentras una, cuéntanos y te lo agradeceremos);</li>
<li>crear o difundir con las herramientas contenido ilegal, que acose o humille a otra persona, o que explote a menores de edad;</li>
<li>usar el nombre o el logotipo de Abyss para hacer creer que un trabajo o un servicio es nuestro.</li>
</ul>` },
    { id: "propiedad", titulo: "Tu trabajo y el nuestro", html: `
<p><strong>Lo que creas es tuyo.</strong> Abyss no se queda con ningún derecho sobre las imágenes, ilustraciones, sonidos, diseños o efectos que hagas con las herramientas. Los programas trabajan en tu navegador o en tu computadora: tus archivos no se suben a nuestros servidores y no los vemos.</p>
<p>Por lo mismo, cuidar tus archivos y hacer copias de respaldo te corresponde a ti. Si borras los datos del navegador o desinstalas un programa, lo guardado ahí puede perderse.</p>
<p><strong>Lo que hacemos nosotros es nuestro.</strong> El software, los nombres de los programas, el logotipo, el diseño de la página y sus textos pertenecen a Abyss. Mientras tengas una licencia activa, te damos permiso para usar los programas para tus propios trabajos, personales, escolares o profesionales. Ese permiso es personal, no se puede transferir y termina cuando termina la licencia.</p>
<p>Algunas partes de Abyss usan software de código abierto y tipografías con licencias propias (por ejemplo, la licencia MIT o la SIL Open Font License). Esas partes siguen sus licencias.</p>` },
    { id: "programas", titulo: "Programas de escritorio", html: `
<p>Abyss Suite funciona en Windows. Al instalar un programa desde la suite, se descarga a tu computadora junto con lo necesario para verificar que tu cuenta tiene licencia.</p>
<ul>
<li>Cada vez que abres un programa, la suite le entrega un pase firmado digitalmente que confirma tu cuenta y tu licencia. Sin ese pase el programa no abre, aunque esté instalado.</li>
<li>Por eso hace falta conexión a internet para abrir los programas.</li>
<li>La suite instala las actualizaciones que publiquemos. Una versión vieja puede dejar de funcionar si tiene una falla de seguridad.</li>
</ul>` },
    { id: "servicio", titulo: "Disponibilidad y cambios del servicio", html: `
<p>Queremos que Abyss funcione siempre, pero puede haber interrupciones por mantenimiento, actualizaciones o fallas de los servicios en los que se apoya, como el alojamiento de la página. Avisaremos con anticipación los mantenimientos programados cuando sea posible.</p>
<p>Abyss va cambiando: podemos agregar, mejorar o retirar herramientas y funciones. Si retiramos un programa importante mientras un instituto tiene licencias vigentes, se lo informaremos y buscaremos una alternativa razonable o una compensación.</p>` },
    { id: "suspension", titulo: "Suspensión y cierre de cuentas", html: `
<p>Podemos suspender o desactivar una cuenta, o todas las cuentas de un instituto, si se incumplen estos términos, si hay un riesgo para la seguridad de otras personas o si la ley nos lo exige. Cuando sea posible, avisaremos antes y daremos oportunidad de corregir la situación.</p>
<p>El instituto puede desactivar las cuentas de su gente cuando quiera, y puede pedirnos cerrar su servicio o borrar cuentas por completo. Al borrar una cuenta se eliminan su nombre y sus datos de acceso; los registros de licencias y comprobantes se conservan el tiempo que explica el <a href="#privacidad" data-ir="privacidad/conservacion">Aviso de privacidad</a>.</p>` },
    { id: "responsabilidad", titulo: "Responsabilidad", html: `
<p>Ponemos cuidado en que las herramientas funcionen bien, pero se ofrecen tal como están y pueden tener errores. No garantizamos que sirvan para todos los usos ni que estén libres de fallas.</p>
<p>En la medida en que la ley lo permita, Abyss no responde por daños indirectos, como la pérdida de trabajos no respaldados, de ganancias o de oportunidades. Si se demuestra que Abyss es responsable de un daño, la responsabilidad total no superará lo que el instituto pagó por las licencias en los doce meses anteriores al hecho.</p>
<p>Esta sección no excluye la responsabilidad que la ley no permita excluir, como la que nace de dolo o culpa grave.</p>` },
    { id: "cambios", titulo: "Cambios a estos términos", html: `
<p>Si cambiamos estos términos, publicaremos la nueva versión en esta página con su fecha. Si el cambio es importante, lo anunciaremos en Novedades y en el panel por lo menos quince días antes de que entre en vigor. Seguir usando Abyss después de esa fecha significa aceptar la nueva versión.</p>` },
    { id: "ley", titulo: "Ley aplicable", html: `
<p>Estos términos se rigen por las leyes de la República de Guatemala. Si surge un desacuerdo, intentaremos primero resolverlo conversando. Si no es posible, se someterá a los tribunales competentes de Guatemala.</p>
<p>Si alguna parte de estos términos llegara a ser inválida, el resto sigue vigente.</p>` },
    { id: "contacto", titulo: "Contacto", html: `
<p>Para preguntas sobre estos términos, licencias, pagos o reembolsos, escríbenos a <a href="mailto:abyss.ocs@gmail.com">abyss.ocs@gmail.com</a>. Si eres alumno o maestro, también puedes acudir a la administración de tu instituto.</p>` },
  ],
});


registrarLegal("privacidad", {
  titulo: "Aviso de privacidad",
  intro: `
    Qué datos guarda Abyss, para qué los usamos, quién puede verlos, cuánto tiempo se conservan
    y cómo puedes pedir que se corrijan o se borren. Guardamos solo lo necesario para que las
    cuentas y las licencias funcionen.`,
  colores: ["#3b2fdc", "#84cc16", "#713a9c", "#ef4444"],
  resumen: "No vemos tus trabajos, no mostramos publicidad y no vendemos datos a nadie.",
  otro: { titulo: "Términos de uso", enlace: "#terminos" },
  apartados: [
    { id: "responsable", titulo: "Quién es responsable", html: `
<p>El responsable de los datos que se guardan en Abyss es el equipo de Abyss, que desarrolla y administra el servicio. Puedes escribirnos a <a href="mailto:abyss.ocs@gmail.com">abyss.ocs@gmail.com</a>.</p>
<p>Cada instituto es responsable de los datos que él mismo ingresa sobre su gente (por ejemplo, el nombre de un alumno al crear su cuenta) y de contar con la autorización necesaria para hacerlo.</p>
<p>Guatemala todavía no tiene una ley general de protección de datos personales. Aun así, tratamos tus datos con las reglas de este aviso, que siguen los principios usados internacionalmente: pedir solo lo necesario, usarlo para lo que dijimos, protegerlo y permitirte revisarlo.</p>` },
    { id: "datos", titulo: "Datos que guardamos", html: `
<table class="legal-tabla">
<thead><tr><th>Qué</th><th>Detalle</th></tr></thead>
<tbody>
<tr><td>Tu cuenta</td><td>Nombre, cuenta (por ejemplo <code>ana@colegio.edu</code>), rol, instituto, grupo (por ejemplo 4to Diseño gráfico “A” 2027), si está activa o egresada, fecha en que se creó y fecha de tu último inicio de sesión.</td></tr>
<tr><td>Tu contraseña</td><td>No guardamos la contraseña. Guardamos un resumen cifrado del que no se puede sacar la contraseña original.</td></tr>
<tr><td>Tu licencia</td><td>El código de licencia activado en tu cuenta, el tipo, los meses, la fecha de activación, la de vencimiento y su valor. Con eso se genera tu comprobante de pago.</td></tr>
<tr><td>Datos del instituto</td><td>Nombre, dominio y las cotizaciones y compras de paquetes de licencias: cantidades, precios, fechas y quién las aprobó.</td></tr>
<tr><td>Sesiones</td><td>Un identificador de cada sesión abierta, guardado como resumen cifrado, con su fecha de inicio y de vencimiento.</td></tr>
<tr><td>Registro de acciones</td><td>Lo que hacen las cuentas de administración: crear o borrar cuentas, poner contraseñas nuevas, cambiar grupos, activar licencias. Se anota quién lo hizo, cuándo y sobre qué cuenta. No se anota lo que haces dentro de los programas.</td></tr>
<tr><td>Intentos fallidos</td><td>Cuando alguien escribe mal una contraseña o un código: la cuenta, la hora y una huella de la conexión. No guardamos la dirección IP, solo un resumen que no permite recuperarla.</td></tr>
<tr><td>Estadísticas de uso</td><td>Cuántas veces al día se descarga la suite, se instala o se abre cada programa. Son conteos generales: no dicen quién lo hizo.</td></tr>
<tr><td>Tus mensajes</td><td>Si nos escribes por correo, guardamos el mensaje y tu dirección para poder responderte.</td></tr>
</tbody>
</table>` },
    { id: "no-guardamos", titulo: "Lo que no guardamos", html: `
<ul>
<li><strong>Tus trabajos.</strong> Los programas funcionan en tu navegador o en tu computadora. Las imágenes, diseños, sonidos y proyectos que haces no se suben a Abyss.</li>
<li><strong>Datos de contacto personales.</strong> No pedimos tu teléfono, tu dirección, tu fecha de nacimiento ni tu número de DPI.</li>
<li><strong>Datos bancarios o de tarjetas.</strong> Abyss no procesa pagos con tarjeta dentro de la página.</li>
<li><strong>Publicidad.</strong> No mostramos anuncios, no usamos herramientas de rastreo publicitario y no vendemos ni alquilamos datos a nadie.</li>
</ul>
<p>Algunos programas guardan preferencias o trabajos sin terminar en el almacenamiento de tu navegador o en carpetas de tu computadora. Esa información se queda en tu equipo y puedes borrarla cuando quieras.</p>` },
    { id: "para-que", titulo: "Para qué los usamos", html: `
<ul>
<li>Crear tu cuenta, dejarte entrar y mantener tu sesión abierta.</li>
<li>Verificar que tienes una licencia activa antes de abrir Abyss Web o un programa de Abyss Suite.</li>
<li>Que tu instituto pueda activar licencias, ver su estado y descargar comprobantes.</li>
<li>Llevar el registro de cotizaciones, ventas y licencias activadas.</li>
<li>Proteger las cuentas: bloquear intentos repetidos de adivinar contraseñas o códigos y detectar usos indebidos.</li>
<li>Saber qué programas se usan más para decidir qué mejorar.</li>
<li>Responder tus mensajes y avisarte de cambios importantes.</li>
</ul>
<p>No usamos tus datos para nada distinto sin avisarte antes. Lo hacemos para cumplir con lo acordado con tu instituto, para mantener el servicio seguro y, cuando la ley lo exige, para cumplir con ella.</p>` },
    { id: "quien", titulo: "Quién puede verlos", html: `
<ul>
<li><strong>Tú</strong> ves tus datos, tu licencia y tus comprobantes en <strong>Mi cuenta</strong> y en <strong>Historial</strong>.</li>
<li><strong>Tu instituto</strong>, en sus cuentas de instituto y de administración, ve los nombres, las cuentas, el rol, el grupo, el estado de la licencia, los comprobantes de pago de su gente y el registro de lo que se hizo en el instituto. No ve las contraseñas.</li>
<li><strong>El equipo de Abyss</strong> puede ver los datos de todos los institutos para dar soporte, aprobar compras y corregir errores. Solo las personas del equipo tienen ese acceso.</li>
<li><strong>Las autoridades</strong>, únicamente si una orden judicial o una ley nos obliga a entregar información. En ese caso entregaremos solo lo que se pida.</li>
</ul>
<p>Ninguna cuenta de un instituto puede ver las cuentas de otro instituto.</p>` },
    { id: "proveedores", titulo: "Proveedores", html: `
<p>Para funcionar, Abyss se apoya en estos servicios. Cada uno trata los datos según su propia política de privacidad:</p>
<ul>
<li><strong>Cloudflare</strong>: aloja la página, el servidor y la base de datos donde se guardan las cuentas y licencias. Como cualquier servidor web, recibe la dirección IP y los datos técnicos de cada visita.</li>
<li><strong>GitHub</strong>: guarda los instaladores de los programas. Cuando la suite descarga un programa, GitHub recibe la dirección IP de tu computadora.</li>
<li><strong>Google Fonts</strong>: algunas páginas cargan las tipografías desde Google, que recibe la dirección IP del navegador al descargarlas.</li>
<li><strong>Gmail</strong>: lo usamos para recibir y responder los correos que nos envías.</li>
</ul>
<p>Estos servicios tienen servidores en varios países, así que los datos pueden almacenarse o pasar fuera de Guatemala. Elegimos proveedores reconocidos que aplican medidas de seguridad estrictas.</p>` },
    { id: "cookies", titulo: "Cookies", html: `
<p>Abyss usa <strong>una sola cookie</strong>, llamada <code>abyss_sesion</code>, para recordar que iniciaste sesión. Dura hasta 30 días o hasta que cierres sesión. Está marcada para que ningún script de la página pueda leerla y para viajar solo por conexiones seguras.</p>
<p>No usamos cookies de publicidad ni de análisis de terceros. Si bloqueas las cookies, no podrás iniciar sesión.</p>` },
    { id: "conservacion", titulo: "Cuánto tiempo los guardamos", html: `
<table class="legal-tabla">
<thead><tr><th>Dato</th><th>Se conserva</th></tr></thead>
<tbody>
<tr><td>Cuenta</td><td>Mientras exista. Una cuenta desactivada o egresada se conserva hasta que el instituto la borre o la persona pida borrarla. Antes de borrarla, el instituto descarga una constancia con su historial.</td></tr>
<tr><td>Registro de acciones</td><td>Mientras el instituto use Abyss, para poder aclarar quién hizo un cambio.</td></tr>
<tr><td>Sesiones</td><td>Hasta 30 días, o hasta que cierres sesión o cambies tu contraseña.</td></tr>
<tr><td>Intentos fallidos</td><td>24 horas.</td></tr>
<tr><td>Licencias, cotizaciones y comprobantes</td><td>El tiempo que exigen las leyes fiscales y mercantiles para respaldar las ventas, aunque la cuenta se borre. Pasado ese plazo se eliminan o se separan de los nombres.</td></tr>
<tr><td>Estadísticas de uso</td><td>Sin límite, porque no identifican a nadie.</td></tr>
<tr><td>Correos</td><td>Mientras haga falta para atender tu consulta y darle seguimiento.</td></tr>
</tbody>
</table>` },
    { id: "seguridad", titulo: "Seguridad", html: `
<p>Estas son algunas de las medidas que usamos:</p>
<ul>
<li>Toda la comunicación con Abyss viaja cifrada (HTTPS).</li>
<li>Las contraseñas se guardan con PBKDF2-SHA256 y una sal distinta para cada cuenta.</li>
<li>Después de varios intentos fallidos, el inicio de sesión, el cambio de contraseña y la activación de códigos se bloquean por unos minutos, tanto para la cuenta como para la conexión.</li>
<li>Al cambiar tu contraseña se cierran las sesiones abiertas en otros equipos.</li>
<li>Los programas de escritorio solo abren con un pase firmado digitalmente que la suite pide en el momento.</li>
<li>Cada rol ve únicamente lo que necesita.</li>
</ul>
<p>Ningún sistema es completamente invulnerable. Si ocurriera un incidente que afecte tus datos, lo investigaremos, tomaremos medidas para contenerlo y avisaremos a los institutos y a las personas afectadas en cuanto lo sepamos con certeza.</p>` },
    { id: "menores", titulo: "Menores de edad", html: `
<p>Muchos alumnos que usan Abyss son menores de edad. Sus cuentas las crea su instituto, que debe contar con la autorización de la madre, el padre o el tutor. De un alumno solo guardamos lo de la tabla de arriba: su nombre, su cuenta, su rol y su licencia.</p>
<p>La madre, el padre o el tutor puede pedir, a través del instituto o escribiéndonos directamente, ver los datos del alumno, corregirlos o borrar la cuenta.</p>` },
    { id: "derechos", titulo: "Tus derechos", html: `
<p>Puedes pedirnos en cualquier momento:</p>
<ul>
<li><strong>Ver</strong> qué datos tenemos de ti.</li>
<li><strong>Corregir</strong> los que estén mal, por ejemplo tu nombre.</li>
<li><strong>Borrar</strong> tu cuenta. Los comprobantes de ventas se conservan como se explica arriba.</li>
<li><strong>Oponerte</strong> a un uso de tus datos que no sea necesario para el servicio.</li>
</ul>
<p>Lo más rápido es hacerlo a través de la administración de tu instituto. También puedes escribirnos a <a href="mailto:abyss.ocs@gmail.com">abyss.ocs@gmail.com</a> desde una dirección que podamos asociar contigo o con tu instituto, para confirmar que eres tú. Respondemos en un plazo máximo de 15 días hábiles.</p>` },
    { id: "cambios", titulo: "Cambios a este aviso", html: `
<p>Si cambiamos la forma en que tratamos los datos, actualizaremos este aviso y su fecha. Si el cambio es importante, por ejemplo un nuevo proveedor o un nuevo tipo de dato, lo anunciaremos en Novedades y en el panel antes de aplicarlo.</p>` },
    { id: "contacto", titulo: "Contacto", html: `
<p>Para cualquier pregunta sobre tus datos, escríbenos a <a href="mailto:abyss.ocs@gmail.com">abyss.ocs@gmail.com</a>. Las reglas de uso del servicio están en los <a href="#terminos">Términos de uso</a>.</p>` },
  ],
});
