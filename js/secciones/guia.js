/* ==========================================================
   PESTAÑA: GUÍA  (menú Información)
   Qué hace cada programa, cómo empezar y sus herramientas.
   - Nombre, logo, color y categoría de cada programa: js/catalogo-programas.js
   - Estilos: css/secciones/guia.css
   - Arriba van "Antes de empezar" y un índice con los 9 programas; cada
     recuadro baja a su programa (data-ir) sin cambiar de pestaña.
   Para agregar o corregir un programa, edita su entrada en GUIA_PROGRAMAS.
   ========================================================== */

const GUIA_PROGRAMAS = {
  pholfing: {
    sirve: `Para retocar fotos y armar imágenes por capas: quitar manchas o personas de una foto,
      cambiar el color o la luz, recortar, juntar varias fotos en una composición, hacer portadas,
      afiches o miniaturas para redes.`,
    pasos: [
      "Abre una foto con <strong>Archivo → Abrir</strong>, o crea un documento en blanco con <strong>Archivo → Nuevo</strong> eligiendo el tamaño.",
      "Trabaja siempre en capas: cada foto, texto o forma que agregas va en su propia capa, en el panel <strong>Capas</strong> de la derecha.",
      "Para cambiar luz o color usa una <strong>capa de ajuste</strong> (curvas, niveles, tono/saturación): así puedes corregirla después sin dañar la foto.",
      "Usa una <strong>máscara</strong> para esconder partes de una capa en lugar de borrarlas.",
      "Guarda tu proyecto en PSD para seguir editándolo, y exporta en PNG o JPG cuando esté listo.",
    ],
    herramientas: [
      ["Selección y lazo", "Marcan la parte de la imagen que quieres cambiar, mover o copiar."],
      ["Varita mágica", "Selecciona de un clic las zonas del mismo color, como un cielo o un fondo liso."],
      ["Recortar", "Corta la imagen y endereza fotos torcidas."],
      ["Pincel y borrador", "Pintan y borran con el tamaño, dureza y opacidad que elijas; reconocen la presión del lápiz."],
      ["Tampón de clonar y pincel corrector", "Copian una parte de la foto sobre otra para borrar manchas, granos o detalles."],
      ["Degradado", "Rellena con una transición suave entre dos o más colores."],
      ["Pluma y formas", "Dibujan trazos y figuras exactas que puedes convertir en selección o en máscara."],
      ["Texto", "Escribe títulos y párrafos, y les puedes poner sombra, trazo o resplandor con los estilos de capa."],
    ],
    consejos: [
      "Antes de retocar, duplica la capa de la foto: si algo sale mal, la original sigue intacta.",
      "Los modos de fusión de cada capa (multiplicar, trama, luz suave…) cambian cómo se mezcla con las de abajo: pruébalos.",
      "Si repites los mismos pasos en muchas fotos, grábalos como una <strong>acción</strong>.",
    ],
  },

  octoking: {
    sirve: `Para dibujar con vectores: logotipos, íconos, ilustraciones, carteles y cualquier diseño
      que tenga que verse nítido en una tarjeta o en una valla, porque los trazos crecen sin
      pixelarse.`,
    pasos: [
      "Crea un documento y elige el tamaño de la <strong>mesa de trabajo</strong> (puedes tener varias en el mismo archivo).",
      "Dibuja con las formas básicas (rectángulo, elipse, polígono) o con la <strong>pluma</strong> para curvas libres.",
      "Cambia el <strong>relleno</strong> y el <strong>trazo</strong> de cada forma desde los paneles de color y muestras.",
      "Combina formas con el <strong>Buscatrazos</strong> para unir, restar o recortar unas con otras.",
      "Exporta a SVG para la web, a PDF para imprimir o a PNG para redes.",
    ],
    herramientas: [
      ["Selección y selección directa", "La primera mueve objetos completos; la directa edita cada punto (ancla) de una forma."],
      ["Pluma y curvatura", "Dibujan curvas exactas con anclas y manejadores; la curvatura es más fácil para empezar."],
      ["Buscatrazos", "Une, resta, interseca o divide formas para crear figuras nuevas."],
      ["Creador de formas", "Arrastra sobre formas que se tocan para juntarlas en una sola."],
      ["Degradados y malla", "Rellenos de color que cambian suavemente, en línea, en círculo o con puntos de malla."],
      ["Texto", "Texto con estilos, texto que sigue un trazado y texto que fluye entre marcos."],
      ["Repetición radial", "Repite un objeto alrededor de un centro, ideal para flores, ruedas o patrones."],
      ["3D y perspectiva", "Gira formas en 3D y dibuja sobre una cuadrícula de perspectiva."],
    ],
    consejos: [
      "Para un logotipo, empieza en blanco y negro: si funciona sin color, funcionará en todos lados.",
      "Agrupa las partes de un dibujo para moverlas juntas y ordénalas en capas.",
      "Antes de mandar a imprimir, convierte el texto en contornos para que no cambie la fuente.",
    ],
  },

  tortuing: {
    sirve: `Para diseñar documentos de varias páginas: revistas, periódicos escolares, libros,
      folletos, menús, catálogos y presentaciones impresas, con el texto y las imágenes ordenados
      en columnas.`,
    pasos: [
      "Crea un documento eligiendo el tamaño de página, los márgenes y el número de columnas.",
      "Arma la <strong>página maestra</strong> con lo que se repite en todas (número de página, encabezado, logo).",
      "Dibuja marcos de texto y de imagen, y coloca dentro tus textos y fotos.",
      "Si el texto no cabe, <strong>enlaza</strong> el marco con otro para que la historia siga en la siguiente columna o página.",
      "Exporta a PDF para imprenta o para compartir.",
    ],
    herramientas: [
      ["Páginas y pliegos", "Agrega, mueve y ordena páginas; mira las dos páginas que van juntas al abrir el libro."],
      ["Páginas maestras", "Plantillas que se aplican a varias páginas: cambias una y cambian todas."],
      ["Marcos de texto", "Cajas donde va el texto; se pueden enlazar entre sí y ajustarse alrededor de imágenes."],
      ["Marcos de imagen", "Recortan y encuadran fotos dentro de la página."],
      ["Estilos de párrafo y carácter", "Guardan tipo de letra, tamaño y espaciado para aplicarlos en todo el documento."],
      ["Tablas", "Tablas con encabezados y celdas combinadas, para horarios, precios o datos."],
      ["Cuadrícula base", "Alinea los renglones de todas las columnas a la misma altura."],
    ],
    consejos: [
      "Define los estilos de párrafo al inicio (título, subtítulo, texto): cambiar todo el documento después toma segundos.",
      "Deja márgenes generosos y un poco de espacio en blanco: una página llena se lee peor.",
      "Para imprenta, exporta en PDF/X-4 y pregunta a la imprenta si quiere sangrado.",
    ],
  },

  whalsing: {
    sirve: `Para grabar, editar y mezclar audio: canciones, podcasts, locuciones, efectos de sonido
      o la música de un video, con pistas de audio y de MIDI.`,
    pasos: [
      "Crea una sesión nueva y agrega pistas: de <strong>audio</strong> para grabar voz o instrumentos, de <strong>MIDI</strong> para escribir notas.",
      "Graba con el micrófono o importa archivos de audio arrastrándolos a una pista.",
      "Corta, mueve y acomoda los clips en la línea de tiempo; agrega fundidos al inicio y al final.",
      "En el <strong>mezclador</strong>, nivela el volumen de cada pista, colócalas a la izquierda o derecha y agrega efectos.",
      "Exporta la mezcla final en WAV para guardarla o en MP3 para compartirla.",
    ],
    herramientas: [
      ["Pistas de audio y MIDI", "Todas las que necesites, con grabación, solo y silencio por pista."],
      ["Edición de clips", "Cortar, recortar, fundidos y una rejilla que ajusta todo al tiempo de la canción."],
      ["Piano roll", "Escribe y corrige notas MIDI, su duración y su fuerza (velocidad)."],
      ["Instrumentos virtuales", "Suenan las notas MIDI; incluye un sampler para usar tus propios sonidos."],
      ["Mezclador", "Faders, paneo, buses y envíos, con medidores de nivel en cada canal."],
      ["Efectos", "Ecualizador, compresor, reverberación y retardo para dar forma al sonido."],
      ["Automatización", "Dibuja cómo cambia el volumen o un efecto a lo largo de la canción."],
    ],
    consejos: [
      "Graba con el nivel lejos del rojo: un audio saturado ya no se puede arreglar.",
      "Usa audífonos al grabar con micrófono para que la música no se cuele en la voz.",
      "Pon marcadores en las partes de la canción (intro, coro…) para moverte rápido.",
    ],
  },

  crabting: {
    sirve: `Para editar video: proyectos escolares, cortometrajes, videos para redes, entrevistas o
      tutoriales, juntando clips, música, textos y transiciones.`,
    pasos: [
      "Crea un proyecto e <strong>importa</strong> tus videos, fotos y audios.",
      "Arrastra los clips a la <strong>línea de tiempo</strong> en el orden de tu historia.",
      "Corta lo que sobra con la <strong>cuchilla</strong> y quita los espacios vacíos.",
      "Agrega transiciones entre clips, títulos y música; ajusta el volumen de cada pista.",
      "Exporta en MP4 (H.264), el formato que funciona en todos lados.",
    ],
    herramientas: [
      ["Línea de tiempo", "Varias pistas de video y audio para encimar clips, textos y música."],
      ["Cuchilla", "Corta un clip en dos para quitar o mover una parte."],
      ["Recorte de rizo", "Acorta un clip y los demás se recorren solos, sin dejar huecos."],
      ["Transiciones", "Disolvencias, barridos y más para pasar de un clip a otro."],
      ["Corrección de color", "Ajusta luz, contraste y color para que todas las tomas se vean parecidas."],
      ["Títulos", "Textos y formas con contorno y sombra, directo sobre el video."],
      ["Subtítulos", "Escríbelos en la línea de tiempo y expórtalos aparte o grabados en el video."],
      ["Velocidad", "Cámara lenta, cámara rápida y cambios de velocidad dentro de un clip."],
    ],
    consejos: [
      "Ordena primero la historia con cortes simples; los efectos y el color van al final.",
      "Usa transiciones con moderación: un corte directo casi siempre se ve mejor.",
      "Revisa el medidor de sonoridad para que la voz y la música no se tapen.",
    ],
  },

  cloweffect: {
    sirve: `Para animar y hacer efectos visuales: textos que se mueven, intros y cierres de video,
      gráficos animados, escenas con luces y cámaras en 3D y efectos para tus clips.`,
    pasos: [
      "Crea una <strong>composición</strong> con el tamaño y la duración de tu animación.",
      "Agrega capas de texto, formas, imágenes o video.",
      "Elige una propiedad (posición, escala, rotación u opacidad) y pon un <strong>fotograma clave</strong> al inicio.",
      "Mueve el tiempo, cambia la propiedad y se crea otro fotograma clave: el programa anima lo de en medio.",
      "Suaviza el movimiento con el editor de gráficas y exporta en MP4 o GIF.",
    ],
    herramientas: [
      ["Composiciones y capas", "Capas de texto, forma, sólido, imagen y video que se pueden anidar en precomposiciones."],
      ["Fotogramas clave", "Marcan cómo está una propiedad en un momento; el movimiento sale entre uno y otro."],
      ["Editor de gráficas", "Controla la velocidad del movimiento para que acelere y frene con naturalidad."],
      ["Máscaras y mates", "Muestran solo una parte de una capa o usan otra capa como recorte."],
      ["Efectos", "Desenfoques, resplandor, color y distorsiones que también se pueden animar."],
      ["Animadores de texto", "Animan letra por letra o palabra por palabra, con preajustes como máquina de escribir."],
      ["3D, luces y cámaras", "Formas y modelos en 3D con sombras, y una cámara que se mueve por la escena."],
      ["Seguimiento de movimiento", "Sigue un punto de un video para pegarle un texto o un gráfico."],
    ],
    consejos: [
      "Pocas cosas moviéndose bien se ven mejor que muchas a la vez.",
      "Usa suavizado en los fotogramas clave: los movimientos de golpe se ven mecánicos.",
      "Precompón los grupos de capas que van juntos para no perderte en la composición.",
    ],
  },

  mantling: {
    sirve: `Para dibujo técnico en 2D: planos de casas y locales, piezas mecánicas, instalaciones
      eléctricas, diagramas y cualquier dibujo que necesite medidas exactas.`,
    pasos: [
      "Crea un dibujo nuevo y decide la unidad (metros, centímetros o milímetros).",
      "Dibuja con líneas, círculos y polilíneas escribiendo las medidas en la <strong>línea de comandos</strong>.",
      "Activa las <strong>referencias a objetos</strong> para enganchar puntos exactos: extremos, centros, intersecciones.",
      "Ordena el dibujo en <strong>capas</strong> (muros, puertas, cotas, textos) con su color y tipo de línea.",
      "Pon <strong>cotas</strong> y textos, arma la presentación para imprimir y exporta a PDF o DWG.",
    ],
    herramientas: [
      ["Línea de comandos", "Escribe el comando y las medidas; el programa te va diciendo qué dato sigue."],
      ["Referencias a objetos", "Enganchan el cursor a puntos exactos del dibujo para que nada quede chueco."],
      ["Orto y rastreo polar", "Fijan las líneas en horizontal, vertical o en ángulos que tú elijas."],
      ["Desfase, recorte y alargue", "Hacen paralelas a una distancia, cortan lo que sobra y alargan hasta otra línea."],
      ["Empalme y chaflán", "Redondean o cortan en diagonal las esquinas."],
      ["Capas", "Agrupan partes del dibujo para mostrarlas, esconderlas o bloquearlas."],
      ["Bloques", "Guardan piezas repetidas (puertas, muebles, símbolos) para insertarlas las veces que quieras."],
      ["Cotas y sombreados", "Medidas lineales, de radio y de ángulo, y rellenos con trama para cortes y materiales."],
    ],
    consejos: [
      "Dibuja siempre a tamaño real (escala 1:1); la escala se elige solo al imprimir.",
      "Pon cada cosa en su capa desde el principio: después es mucho más difícil ordenar.",
      "Usa referencias a objetos siempre: un plano con líneas que casi se tocan da problemas al acotar.",
    ],
  },

  sealroom: {
    sirve: `Para organizar y revelar fotos: elegir las mejores de una sesión, corregir luz y color en
      muchas fotos a la vez y exportarlas listas para imprimir o publicar, sin tocar los originales.`,
    pasos: [
      "<strong>Importa</strong> tus fotos (RAW de cámara, JPEG o del celular) a la biblioteca.",
      "Revísalas y márcalas con estrellas o banderas para quedarte con las mejores.",
      "En <strong>Revelar</strong>, ajusta exposición, contraste, luces, sombras, blancos y negros.",
      "Corrige el balance de blancos y el color; termina con enfoque y reducción de ruido.",
      "Copia los ajustes a fotos parecidas y <strong>exporta</strong> en JPEG con el tamaño que necesites.",
    ],
    herramientas: [
      ["Biblioteca", "Álbumes, estrellas, banderas, etiquetas de color, filtros y búsqueda para encontrar cualquier foto."],
      ["Revelado RAW", "Saca toda la información de los archivos RAW de la cámara."],
      ["Luz", "Exposición, contraste, luces, sombras, blancos y negros."],
      ["Color", "Balance de blancos, intensidad, saturación, curvas, mezclador de color y blanco y negro."],
      ["Detalle", "Enfoque y reducción de ruido para fotos más limpias."],
      ["Óptica", "Corrige la distorsión y las esquinas oscuras que deja cada lente."],
      ["Máscaras", "Aplican un ajuste solo en una parte, como el cielo o la cara."],
      ["Ajustes preestablecidos", "Guardan un estilo para aplicarlo a otras fotos de un clic."],
    ],
    consejos: [
      "Si tu cámara puede, toma las fotos en RAW: aguantan mucho más ajuste que un JPEG.",
      "Ajusta primero la luz y el balance de blancos; el color fino va después.",
      "Edita una foto de la sesión y copia sus ajustes a las demás: ahorras mucho tiempo.",
    ],
  },

  jellyon: {
    sirve: `Para animación 2D: personajes animados, cortos, explicaciones animadas, stickers y GIF,
      dibujando con vectores y animando cuadro a cuadro o con interpolaciones.`,
    pasos: [
      "Crea un documento con el tamaño y los cuadros por segundo de tu animación.",
      "Dibuja tu personaje o escena con pincel, lápiz o formas; separa cada parte en su capa.",
      "Convierte lo que vas a reutilizar en <strong>símbolo</strong> (por ejemplo, una mano o un ojo).",
      "Anima con <strong>interpolación de movimiento</strong> (el programa mueve el objeto entre dos fotogramas clave) o cuadro a cuadro con el <strong>papel cebolla</strong>.",
      "Agrega sonido si quieres y exporta en GIF, MP4 o para la web.",
    ],
    herramientas: [
      ["Pincel, lápiz y pluma", "Dibujan con vectores que se ven nítidos a cualquier tamaño."],
      ["Línea de tiempo", "Capas, carpetas, fotogramas clave y escenas para ordenar la animación."],
      ["Interpolación de movimiento", "Mueve, escala o gira un objeto entre dos fotogramas clave."],
      ["Interpolación de forma", "Transforma una figura en otra poco a poco."],
      ["Papel cebolla", "Muestra los cuadros de antes y de después para dibujar el siguiente con fluidez."],
      ["Símbolos y biblioteca", "Reutilizan dibujos en toda la animación; cambias uno y cambian todas sus copias."],
      ["Huesos", "Arman el esqueleto de un personaje para doblar brazos y piernas."],
      ["Cámara", "Acerca, aleja y recorre la escena como una cámara de cine."],
    ],
    consejos: [
      "Empieza por una animación corta, como una pelota que rebota: enseña casi todo lo básico.",
      "Para un movimiento natural, deja más cuadros cerca del inicio y del final (suavizado).",
      "Ponle nombre a cada capa: en una animación larga ahorra muchísimo tiempo.",
    ],
  },
};

// Antes de empezar: lo que sirve para todos los programas
const GUIA_INICIO = [
  ["Dónde se abren", `En el navegador con <strong>Abyss Web</strong> (no se instala nada) o en Windows con
    <strong>Abyss Suite</strong>, que instala y actualiza los programas. Son los mismos programas en los dos lugares.`],
  ["Qué necesitas", `Una cuenta de tu instituto con <strong>licencia activa</strong> y conexión a internet para
    abrirlos. Si no tienes cuenta o tu licencia venció, habla con la administración de tu instituto.`],
  ["Dónde queda tu trabajo", `Tus archivos se guardan en tu computadora, no en Abyss. Guarda seguido y
    haz copia de lo importante en una memoria USB o en tu nube.`],
  ["Si algo falla", `Cierra y vuelve a abrir el programa, revisa que tengas internet y, si sigue, escríbenos
    a <a href="mailto:${CONTENIDO.contacto.email}">${CONTENIDO.contacto.email}</a> contando qué programa usabas y qué pasó.`],
];

registrarSeccion("guia", {
  titulo: "Guía",
  cabecera: "titulo-centrado",
  intro: `
    Qué hace cada programa de Abyss, cómo empezar a usarlo y para qué sirven sus herramientas
    principales. Elige un programa para ir directo a su parte.`,
  etiqueta: `${PROGRAMAS.length} programas`,
  marco: true,
  tituloWarp: TITULO_CATALOGO,

  dibujar() {
    const inicio = GUIA_INICIO.map(([t, texto], i) => `
      <article class="guia-inicio__dato">
        <span class="guia-numero">${String(i + 1).padStart(2, "0")}</span>
        <h3>${t}</h3>
        <p>${texto}</p>
      </article>`).join("");

    const indice = PROGRAMAS.map((p) => `
      <a class="guia-indice__programa" href="#" data-ir="${p.id}" style="--acento:${p.acento}">
        <img src="${imagenesPrograma(p.id).logo}" alt="" loading="lazy">
        <span><strong>${p.nombre}</strong><small>${p.categoria}</small></span>
      </a>`).join("");

    const programas = PROGRAMAS.filter((p) => GUIA_PROGRAMAS[p.id]).map((p) => {
      const g = GUIA_PROGRAMAS[p.id];
      const fila = (titulo, contenido) => `
        <div class="guia-fila">
          <h4>${titulo}</h4>
          <div>${contenido}</div>
        </div>`;
      return `
        <section class="guia-programa" id="guia-${p.id}" style="--acento:${p.acento}">
          <header class="guia-programa__cabeza">
            <img src="${imagenesPrograma(p.id).logo}" alt="Logo de ${p.nombre}" loading="lazy">
            <div>
              <span class="guia-numero">${p.categoria} · ${p.animal}</span>
              <h3>${p.nombre}</h3>
            </div>
            <span class="guia-programa__botones">
              <a class="guia-boton" href="#programas/${p.id}">Ver programa</a>
              <a class="guia-boton guia-boton--blanco" href="${p.app ? `web.html#${p.id}` : "#abyss-web"}">Abrir en Abyss Web</a>
            </span>
          </header>
          ${fila("Para qué sirve", `<p>${g.sirve}</p>`)}
          ${fila("Cómo empezar", `<ol>${g.pasos.map((x) => `<li>${x}</li>`).join("")}</ol>`)}
          ${fila("Herramientas", `<dl class="guia-herramientas">${g.herramientas.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join("")}</dl>`)}
          ${fila("Consejos", `<ul>${g.consejos.map((x) => `<li>${x}</li>`).join("")}</ul>`)}
        </section>`;
    }).join("");

    return `
      <section class="guia-inicio">
        <h2 class="guia-titulo">Antes de empezar</h2>
        <div class="guia-inicio__datos">${inicio}</div>
      </section>
      <nav class="guia-indice" aria-label="Programas">${indice}</nav>
      ${programas}`;
  },

  // Los recuadros del índice bajan a su programa dentro del panel (sin tocar el #hash)
  alMostrar(raiz) {
    raiz.querySelectorAll(".guia-indice [data-ir]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const destino = raiz.querySelector(`#guia-${a.dataset.ir}`);
      const barra = raiz.querySelector(".panel__barra");
      if (destino) raiz.scrollTo({ top: destino.offsetTop - (barra?.offsetHeight || 0), behavior: "smooth" });
    }));
  },
});
