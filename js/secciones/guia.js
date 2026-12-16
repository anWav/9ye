/* ==========================================================
   PESTAÑA: GUÍA  (menú Información)
   Qué hace cada programa, cómo empezar y sus herramientas.
   - Nombre, logo, color y categoría de cada programa: js/catalogo-programas.js
   - Estilos: css/secciones/guia.css
   - Arriba van "Antes de empezar" y un índice con los 9 programas; cada
     recuadro baja a su programa (data-ir) sin cambiar de pestaña.
   - Cada programa: para qué sirve, cómo empezar, herramientas (por grupos),
     menús y funciones, paneles, archivos (de su página) y consejos.
   - Los nombres de herramientas y funciones se revisaron contra los textos
     de cada programa: si un programa cambia, actualiza aquí su entrada.
   Para agregar o corregir un programa, edita su entrada en GUIA_PROGRAMAS.
   ========================================================== */

const GUIA_PROGRAMAS = {
  /* ------------------------------------------------------------------ PHOLFING */
  pholfing: {
    sirve: `Pholfing es el editor de imágenes de Abyss. Sirve para retocar fotos (quitar manchas,
      granos, personas u objetos), corregir la luz y el color, recortar y enderezar, y para armar
      composiciones por capas: portadas, afiches, miniaturas para redes, montajes y fotomontajes.
      Todo se trabaja en capas, así cada cosa se puede cambiar después sin dañar lo demás.`,
    pasos: [
      "Abre una foto con <strong>Archivo → Abrir</strong>, o crea un documento con <strong>Archivo → Nuevo</strong> eligiendo tamaño, resolución y modo de color.",
      "Mira el panel <strong>Capas</strong> a la derecha: la foto es la capa de fondo y todo lo que agregues irá en capas encima.",
      "Elige una herramienta en la barra de la izquierda; arriba aparecen sus opciones (tamaño, dureza, opacidad, modo).",
      "Para cambiar luz o color usa una <strong>capa de ajuste</strong> (Curvas, Niveles, Equilibrio de color…): se puede corregir o borrar cuando quieras.",
      "Esconde partes de una capa con una <strong>máscara</strong> en lugar de borrarlas; pintando en negro se oculta y en blanco se vuelve a ver.",
      "Guarda en PSD para seguir editando con todas tus capas y exporta en PNG o JPG con <strong>Exportar como</strong>.",
    ],
    grupos: [
      { titulo: "Mover y seleccionar", herramientas: [
        ["Mover", "Mueve capas, selecciones y guías; también alinea y distribuye varias capas."],
        ["Marco rectangular y elíptico", "Seleccionan un rectángulo o una elipse; con Mayús salen cuadradas o circulares."],
        ["Marco de fila y de columna única", "Seleccionan una línea de un píxel de alto o de ancho."],
        ["Lazo", "Selección a mano alzada, dibujando el contorno."],
        ["Lazo poligonal", "Selección con tramos rectos, clic a clic."],
        ["Lazo magnético", "Sigue sola los bordes con contraste mientras arrastras."],
        ["Selección de objetos", "Encierra un objeto y lo selecciona con su contorno exacto."],
        ["Selección rápida", "Pinta sobre una zona y la selección crece hasta sus bordes."],
        ["Varita mágica", "Selecciona de un clic los píxeles de color parecido; la tolerancia dice cuánto."],
        ["Selección de sujeto y de cielo", "Desde el menú Selección: eligen a la persona principal o el cielo de la foto."],
      ] },
      { titulo: "Recortar y medir", herramientas: [
        ["Recortar", "Corta y endereza la imagen; puedes elegir una proporción fija."],
        ["Recortar con perspectiva", "Recorta corrigiendo la perspectiva, por ejemplo una hoja o un cuadro fotografiado de lado."],
        ["Sector y selección de sector", "Dividen la imagen en partes para exportarlas por separado."],
        ["Cuentagotas", "Toma un color de la imagen para usarlo como color frontal."],
        ["Regla", "Mide distancias y ángulos; también sirve para enderezar una capa."],
        ["Nota", "Deja comentarios pegados en el documento."],
        ["Recuento", "Numera elementos con un clic, por ejemplo personas o piezas en una foto."],
      ] },
      { titulo: "Retocar", herramientas: [
        ["Pincel corrector puntual", "Quita manchas y granos con un clic: rellena con lo que hay alrededor."],
        ["Pincel corrector", "Copia textura de una zona que tú eliges y la mezcla con la luz del lugar donde pintas."],
        ["Parche", "Encierra un defecto y arrástralo a una zona limpia para taparlo."],
        ["Mover con detección de contenido", "Mueve un objeto a otro lugar y rellena solo el hueco que dejó."],
        ["Ojos rojos", "Corrige los ojos rojos del flash con un clic."],
        ["Quitar", "Pinta sobre algo que no quieres (un cable, una persona) y desaparece."],
        ["Tampón de clonar", "Copia una zona exacta sobre otra, píxel por píxel."],
        ["Tampón de motivo", "Pinta con un motivo (patrón) repetido."],
        ["Desenfocar, enfocar y dedo", "Suavizan, dan nitidez o arrastran el color como un dedo sobre pintura fresca."],
        ["Subexponer y sobreexponer", "Aclaran u oscurecen zonas al pintar, como en el cuarto oscuro."],
        ["Esponja", "Quita o aumenta la saturación del color donde pintas."],
      ] },
      { titulo: "Pintar", herramientas: [
        ["Pincel", "Pinta con el pincel elegido; reconoce la presión e inclinación del lápiz óptico."],
        ["Lápiz", "Pinta con borde duro, sin suavizado: ideal para pixel art."],
        ["Sustitución de color", "Cambia un color por otro manteniendo la textura."],
        ["Pincel mezclador", "Mezcla colores como pintura real sobre el lienzo."],
        ["Pincel de historia y pincel histórico artístico", "Pintan con un estado anterior de la imagen, el segundo con trazos artísticos."],
        ["Borrador, borrador de fondos y borrador mágico", "Borran a mano, borran el fondo detrás de un objeto o borran de un clic los píxeles de un mismo color."],
        ["Degradado", "Rellena con una transición de colores: lineal, radial, angular, reflejado o de diamante."],
        ["Bote de pintura", "Rellena de un clic una zona de color parecido."],
      ] },
      { titulo: "Dibujar y escribir", herramientas: [
        ["Pluma, pluma de curvatura y pluma de forma libre", "Dibujan trazados exactos con puntos y curvas; sirven para recortar objetos con precisión."],
        ["Añadir, eliminar y convertir punto", "Editan los puntos de ancla de un trazado."],
        ["Selección de trazado y selección directa", "Mueven un trazado completo o un punto concreto."],
        ["Texto horizontal y vertical", "Escriben títulos y párrafos editables."],
        ["Máscara de texto", "Crean una selección con la forma de las letras."],
        ["Rectángulo, elipse, triángulo, polígono y línea", "Formas vectoriales con relleno y trazo que no pierden calidad."],
        ["Forma personalizada", "Inserta figuras listas: flechas, marcos, símbolos y más."],
      ] },
      { titulo: "Ver", herramientas: [
        ["Mano", "Mueve la vista cuando la imagen es más grande que la pantalla."],
        ["Rotar vista", "Gira el lienzo para pintar más cómodo, sin girar la imagen."],
        ["Zoom", "Acerca y aleja; doble clic para verla al 100 %."],
      ] },
    ],
    funciones: [
      { titulo: "Ajustes (menú Imagen y capas de ajuste)", items: [
        ["Niveles y curvas", "Corrigen la luz con precisión: sombras, medios tonos e iluminaciones."],
        ["Exposición e intensidad", "Suben o bajan la exposición y avivan los colores apagados sin saturar la piel."],
        ["Equilibrio de color", "Quita tonos raros (amarillo, azul) en sombras, medios tonos o luces."],
        ["Blanco y negro y filtro de fotografía", "Convierten a blanco y negro controlando cada color, o simulan filtros de cámara."],
        ["Mezclador de canales y consulta de colores", "Mezclan los canales de color o aplican una tabla de color (LUT) como en el cine."],
        ["Corrección selectiva y reemplazar color", "Cambian un color concreto sin tocar los demás."],
        ["Mapa de degradado, invertir, posterizar y umbral", "Efectos de color: duotono, negativo, menos tonos o blanco y negro puro."],
        ["Igualar color, ecualizar, desaturar y tonificación HDR", "Igualan el color de dos fotos, reparten los tonos, quitan el color o dan aspecto HDR."],
      ] },
      { titulo: "Filtros", items: [
        ["Galería de filtros", "Efectos artísticos y de textura con vista previa."],
        ["Desenfoques", "Gaussiano, de lente, de movimiento, de superficie y más."],
        ["Enfoque", "Máscara de enfoque y paso alto para dar nitidez."],
        ["Distorsionar", "Ondas, remolino, coordenadas polares, desplazamiento y más."],
        ["Estilizar y pixelizar", "Extruir, mosaico y otros efectos gráficos."],
        ["Interpretar", "Nubes, nubes de diferencia, destello y efectos de iluminación."],
        ["Ruido", "Añadir ruido, reducir ruido y mediana."],
        ["Licuar", "Empuja, infla o encoge partes de la imagen como si fuera líquida."],
        ["Corrección de lente y punto de fuga", "Corrigen la distorsión de la cámara o editan respetando la perspectiva."],
        ["Camera Raw", "Revela y ajusta una foto como en un programa de fotografía."],
      ] },
      { titulo: "Edición y capas", items: [
        ["Transformación libre y deformar", "Escala, gira, inclina, da perspectiva o deforma con una malla."],
        ["Deformación de posición libre", "Coloca alfileres sobre una capa y dóblala desde ahí."],
        ["Relleno y escala según el contenido", "Rellenan un hueco con lo que hay alrededor o estiran la imagen sin deformar a las personas."],
        ["Alinear y fusionar capas automáticamente", "Juntan fotos de una misma escena, por ejemplo para un panorama."],
        ["Capas, grupos y máscaras de recorte", "Organizan el trabajo; una máscara de recorte hace que una capa solo se vea dentro de la de abajo."],
        ["Objetos inteligentes", "Guardan la capa original para escalarla o aplicarle filtros sin perder calidad."],
        ["Estilos de capa", "Sombra, resplandor, bisel, trazo y superposiciones, también sobre texto."],
        ["Perfeccionar borde", "Afina una selección difícil, como pelo o pelaje."],
        ["Tamaño de imagen y de lienzo", "Cambian la resolución o agregan espacio alrededor."],
        ["Acoplar y combinar visibles", "Juntan capas en una sola cuando ya no las necesitas separadas."],
      ] },
      { titulo: "Para ahorrar tiempo", items: [
        ["Acciones y lote", "Graban pasos y los repiten en muchas fotos a la vez."],
        ["Historial", "Vuelve a cualquier paso anterior de tu edición."],
        ["Reglas, guías y cuadrícula", "Ayudan a alinear y centrar."],
        ["Línea de tiempo", "Crea animaciones cuadro a cuadro o GIF animados."],
      ] },
    ],
    paneles: [
      ["Capas", "Todas las capas del documento, con su opacidad, modo de fusión y máscaras."],
      ["Propiedades", "Opciones de lo que tengas seleccionado, por ejemplo una capa de ajuste."],
      ["Canales y trazados", "Los canales de color y los trazados guardados."],
      ["Pinceles y muestras", "Tus pinceles y colores guardados."],
      ["Carácter y párrafo", "Fuente, tamaño, interlineado y alineación del texto."],
      ["Histograma, información y navegador", "Muestran la distribución de tonos, el color bajo el cursor y una vista de toda la imagen."],
    ],
    consejos: [
      "Antes de retocar, duplica la capa de la foto: si algo sale mal, la original sigue intacta.",
      "Prefiere capas de ajuste y máscaras a pintar directo sobre la foto: todo queda editable.",
      "Prueba los modos de fusión de cada capa (multiplicar, trama, luz suave…): cambian cómo se mezcla con las de abajo.",
      "Si vas a imprimir, trabaja a 300 píxeles por pulgada; para redes basta con 72.",
      "Guarda seguido en PSD. El PNG y el JPG son para entregar, no para seguir editando.",
    ],
  },

  /* ------------------------------------------------------------------ OCTOKING */
  octoking: {
    sirve: `Octoking es el editor vectorial de Abyss. Sirve para dibujar logotipos, íconos,
      ilustraciones, tipografía, infografías, carteles, empaques y patrones. Los vectores son
      fórmulas, no píxeles: el mismo dibujo se ve nítido en una tarjeta de presentación o en una
      valla, y cada forma se puede editar después.`,
    pasos: [
      "Crea un documento eligiendo el tamaño de la <strong>mesa de trabajo</strong>; en un mismo archivo puedes tener varias (por ejemplo, el logo en varias versiones).",
      "Dibuja con las formas básicas (rectángulo, elipse, polígono, estrella) o con la <strong>pluma</strong> para curvas libres.",
      "Elige el <strong>relleno</strong> (el color de adentro) y el <strong>trazo</strong> (el contorno) de cada forma.",
      "Combina formas con el <strong>Buscatrazos</strong> o con el <strong>Creador de formas</strong> para crear figuras nuevas.",
      "Ordena tu dibujo en <strong>capas</strong> y agrupa las piezas que van juntas.",
      "Exporta: SVG para la web, PDF para imprimir, PNG para redes, o usa <strong>Exportar para pantallas</strong> para varios tamaños a la vez.",
    ],
    grupos: [
      { titulo: "Seleccionar", herramientas: [
        ["Selección", "Elige, mueve, escala y gira objetos completos."],
        ["Selección directa", "Edita puntos y segmentos sueltos de una forma."],
        ["Selección de grupos", "Elige un objeto dentro de un grupo sin desagruparlo."],
        ["Varita mágica y lazo", "Seleccionan objetos de color parecido o encerrados a mano."],
        ["Mesa de trabajo", "Crea, mueve y cambia el tamaño de las mesas de trabajo."],
      ] },
      { titulo: "Dibujar trazados", herramientas: [
        ["Pluma", "Dibuja con puntos de ancla y manejadores Bézier: la forma más precisa de hacer curvas."],
        ["Curvatura", "Dibuja curvas suaves con solo hacer clic; más fácil para empezar que la pluma."],
        ["Punto de ancla", "Convierte esquinas en curvas y al revés."],
        ["Lápiz y suavizar", "Trazos a mano alzada; suavizar quita los temblores."],
        ["Borrador de trazados, unir, tijeras y cuchilla", "Borran parte de un trazado, unen extremos, cortan en un punto o cortan formas como con un cúter."],
        ["Shaper", "Garabatea una figura y se convierte en un rectángulo, círculo o línea perfectos."],
      ] },
      { titulo: "Formas y cuadrículas", herramientas: [
        ["Rectángulo, rectángulo redondeado, elipse, polígono y estrella", "Las formas básicas, con esquinas que se redondean arrastrando."],
        ["Segmento de línea, arco y espiral", "Líneas rectas, arcos y espirales exactas."],
        ["Cuadrícula rectangular y polar", "Rejillas de líneas o círculos concéntricos, para tablas o dianas."],
        ["Destello", "Simula el destello de luz de una lente."],
      ] },
      { titulo: "Pintar", herramientas: [
        ["Pincel", "Trazos con pinceles caligráficos, de arte, de motivo o de dispersión."],
        ["Pincel de manchas", "Pinta formas rellenas que se juntan solas al tocarse."],
        ["Bote de pintura interactiva", "Colorea zonas cerradas entre líneas, como un libro para colorear."],
        ["Malla", "Agrega puntos de color dentro de una forma para degradados realistas."],
        ["Degradado", "Ajusta la dirección y los colores de un degradado lineal, radial o de forma libre."],
        ["Cuentagotas", "Copia el color, trazo o estilo de un objeto a otro."],
        ["Fusión", "Crea pasos intermedios entre dos formas o colores."],
      ] },
      { titulo: "Transformar y deformar", herramientas: [
        ["Rotar, reflejar, escalar e inclinar", "Transformaciones exactas con punto de origen y valores numéricos."],
        ["Transformación libre y deformación de títere", "Distorsiona con las esquinas o con alfileres."],
        ["Anchura", "Hace un trazo más grueso o más delgado en partes, como un trazo de pincel real."],
        ["Deformar, molinete, fruncir, engordar, festonear, cristalizar y arrugar", "Deforman los bordes arrastrando, para efectos orgánicos."],
        ["Remodelar", "Estira una parte de un trazado sin mover el resto."],
      ] },
      { titulo: "Combinar y construir", herramientas: [
        ["Creador de formas", "Arrastra sobre formas que se tocan para unirlas, o con Alt para quitar partes."],
        ["Cuadrícula de perspectiva", "Dibuja y coloca objetos sobre planos en perspectiva."],
        ["Pulverizador de símbolos", "Rocía copias de un símbolo para hacer pasto, estrellas o confeti."],
        ["Gráficos", "Gráficos de columnas, barras, líneas, áreas, circulares, de dispersión y de radar."],
        ["Sector", "Corta la mesa de trabajo en partes para exportarlas por separado."],
        ["Medición y cota", "Miden distancias y dejan cotas con su medida en el dibujo."],
      ] },
      { titulo: "Texto y vista", herramientas: [
        ["Texto, texto de área y texto en trazado", "Texto suelto, texto dentro de una forma o texto que sigue una curva."],
        ["Retocar texto", "Mueve, gira y escala letras sueltas sin convertirlas en contornos."],
        ["Mano y zoom", "Mueven y acercan la vista."],
      ] },
    ],
    funciones: [
      { titulo: "Formas y trazados (menú Objeto)", items: [
        ["Buscatrazos", "Unir, menos frente, intersecar, excluir, dividir, recortar y combinar formas."],
        ["Desplazar trazado y contornear trazo", "Crean un contorno a una distancia o convierten el trazo en forma."],
        ["Trazado compuesto y máscara de recorte", "Hacen agujeros en una forma o muestran un dibujo solo dentro de otro."],
        ["Distorsión de envolvente", "Deforma un objeto con una malla o con la forma de otro."],
        ["Repetir", "Repeticiones radiales, en cuadrícula o en espejo que se actualizan solas."],
        ["Calco de imagen", "Convierte una foto o un dibujo escaneado en vectores."],
        ["Volver a colorear ilustración", "Cambia todos los colores de un diseño a la vez probando combinaciones."],
        ["Edición global", "Cambia de una vez todos los objetos iguales del documento."],
      ] },
      { titulo: "3D y efectos", items: [
        ["Extruir, girar e inflar", "Convierten formas planas en objetos 3D con luz y sombra."],
        ["Bisel y luz de entorno", "Dan volumen y realismo al 3D."],
        ["Efectos", "Sombra, resplandor, desenfoque, deformaciones y estilos que siguen siendo editables."],
      ] },
      { titulo: "Texto", items: [
        ["Crear contornos", "Convierte las letras en formas: el diseño ya no depende de la fuente."],
        ["OpenType y glifos", "Ligaduras, versalitas, alternativas y todos los caracteres de la fuente."],
        ["Retype", "Ayuda a reconocer y cambiar la fuente de un texto."],
      ] },
      { titulo: "Exportar", items: [
        ["Exportar para pantallas", "Exporta mesas de trabajo o recursos en varios tamaños y formatos de una vez."],
        ["Exportar recursos", "Guarda íconos o piezas sueltas como archivos separados."],
        ["Vista previa de separaciones y acoplador", "Revisan el archivo antes de mandarlo a una imprenta."],
      ] },
    ],
    paneles: [
      ["Capas", "Orden de los objetos; puedes bloquear u ocultar capas."],
      ["Apariencia", "Todos los rellenos, trazos y efectos de un objeto, en orden."],
      ["Muestras, degradado y guía de color", "Colores guardados, degradados y combinaciones sugeridas."],
      ["Trazo y transparencia", "Grosor, extremos, discontinuas, opacidad y modos de fusión."],
      ["Alinear y Buscatrazos", "Ordenan y combinan formas."],
      ["Pinceles, símbolos y estilos gráficos", "Recursos que reutilizas en todo el documento."],
      ["Carácter, párrafo, OpenType y glifos", "Todo lo del texto."],
      ["Acciones, vínculos, variables e información del documento", "Automatizan pasos, revisan imágenes vinculadas y datos del archivo."],
    ],
    consejos: [
      "Para un logotipo, empieza en blanco y negro: si funciona sin color, funcionará en todos lados.",
      "Usa pocos puntos de ancla: una curva con menos puntos es más suave y más fácil de editar.",
      "Agrupa las piezas que van juntas y ponle nombre a las capas.",
      "Antes de mandar a imprimir, crea contornos del texto para que no cambie la fuente.",
      "Guarda los colores de tu marca como muestras globales: si cambias una, cambia en todo el diseño.",
    ],
  },

  /* ------------------------------------------------------------------ TORTUING */
  tortuing: {
    sirve: `Tortuing es el programa de maquetación de Abyss. Sirve para diseñar documentos de varias
      páginas donde el texto y las imágenes tienen que estar ordenados: revistas, periódicos
      escolares, libros, folletos, menús, catálogos, anuarios, carteles, diplomas y presentaciones
      impresas, listos para mandar a imprenta o para leer en pantalla.`,
    pasos: [
      "Crea un documento eligiendo tamaño de página, número de páginas, márgenes y columnas; marca <strong>páginas opuestas</strong> si es un libro o revista.",
      "Arma la <strong>página principal</strong> (página maestra) con lo que se repite: número de página, encabezado, logo.",
      "Dibuja marcos de texto y de imagen. Usa <strong>Colocar</strong> para traer tus textos y fotos.",
      "Si el texto no cabe, <strong>enlaza</strong> su marco con otro para que la historia siga en otra columna o página.",
      "Define <strong>estilos de párrafo y de carácter</strong> (título, subtítulo, texto) y aplícalos en todo el documento.",
      "Revisa con <strong>Comprobación preliminar</strong> y exporta a PDF; si va a imprenta, usa <strong>Empaquetar</strong> para juntar fuentes e imágenes.",
    ],
    grupos: [
      { titulo: "Seleccionar y páginas", herramientas: [
        ["Selección", "Elige y mueve marcos completos."],
        ["Selección directa", "Mueve la imagen dentro de su marco o edita los puntos de un marco."],
        ["Página", "Cambia el tamaño de una página concreta del documento."],
        ["Hueco", "Ajusta el espacio entre objetos y los mueve todos juntos."],
        ["Recopilador de contenido", "Copia elementos para colocarlos en otras páginas manteniéndolos vinculados."],
      ] },
      { titulo: "Texto y dibujo", herramientas: [
        ["Texto y texto en trazado", "Crea marcos de texto o hace que el texto siga una línea o un círculo."],
        ["Línea, pluma y lápiz", "Dibujan líneas, filetes y formas libres."],
        ["Marcos rectangular, elíptico y de polígono", "Marcos vacíos donde después colocas imágenes."],
        ["Rectángulo, elipse y polígono", "Formas con relleno y trazo para fondos y adornos."],
        ["Tijeras", "Cortan un trazado o un marco en un punto."],
      ] },
      { titulo: "Transformar y color", herramientas: [
        ["Transformación libre, rotar, escalar e inclinar", "Cambian tamaño, ángulo e inclinación de los objetos."],
        ["Muestra de degradado y desvanecimiento de degradado", "Aplican degradados de color o de transparencia."],
        ["Cuentagotas", "Copia el formato de un texto o el color de un objeto a otro."],
      ] },
      { titulo: "Revisar y ver", herramientas: [
        ["Nota", "Deja comentarios dentro del texto para quien revisa."],
        ["Medición", "Mide distancias y ángulos en la página."],
        ["Mano y zoom", "Mueven y acercan la vista."],
      ] },
    ],
    funciones: [
      { titulo: "Páginas y documento", items: [
        ["Páginas principales", "Plantillas que se aplican a muchas páginas: cambias una y cambian todas."],
        ["Numeración y secciones", "Números de página automáticos y secciones que empiezan con otra numeración."],
        ["Maquetación líquida", "Adapta el diseño cuando cambias el tamaño de la página."],
        ["Cuadrícula base", "Alinea los renglones de todas las columnas a la misma altura."],
        ["Libro", "Junta varios documentos (capítulos) en una publicación con numeración seguida."],
      ] },
      { titulo: "Texto", items: [
        ["Estilos de párrafo, de carácter y de objeto", "Cambia todo el documento desde un solo lugar."],
        ["Ceñir texto", "El texto rodea las imágenes o las formas."],
        ["Abarcar columnas y capitulares", "Un título que ocupa varias columnas y la letra grande al inicio de un párrafo."],
        ["Viñetas y numeración", "Listas automáticas con el estilo que elijas."],
        ["Tabulaciones y objetos anclados", "Alinean columnas de datos y fijan imágenes a un punto del texto."],
        ["Editor de artículos", "Muestra el texto solo, sin diseño, para corregir más cómodo."],
        ["Buscar/Cambiar con GREP y ortografía", "Busca y reemplaza patrones de texto y revisa la ortografía."],
        ["Separación por sílabas", "Corta palabras al final del renglón con reglas del idioma."],
        ["Notas al pie, índice, tabla de contenido y referencias cruzadas", "Lo que necesita un libro o un trabajo largo, generado automáticamente."],
        ["Texto condicional y variables", "Versiones de un mismo documento y datos que se actualizan solos."],
      ] },
      { titulo: "Tablas, imágenes y datos", items: [
        ["Tablas y estilos de tabla", "Tablas con encabezados, celdas combinadas y estilos reutilizables."],
        ["Colocar y vínculos", "Trae imágenes y textos y avisa si un archivo cambió o falta."],
        ["Pies de foto", "Crea leyendas a partir de los datos de la imagen."],
        ["Combinación de datos", "Llena una plantilla con los datos de una lista: diplomas, credenciales o tarjetas."],
        ["Código QR", "Genera códigos QR editables dentro del documento."],
      ] },
      { titulo: "Interactivo y salida", items: [
        ["Hipervínculos, marcadores, botones y animación", "Para PDF interactivos y publicaciones digitales."],
        ["Comprobación preliminar", "Avisa de imágenes de baja calidad, fuentes faltantes o texto que no cabe."],
        ["Empaquetar", "Junta el documento con sus fuentes e imágenes para mandarlo a imprenta."],
        ["Exportar", "PDF para imprenta (PDF/X-4) o archivo (PDF/A), EPUB, PowerPoint, PNG e IDML."],
      ] },
    ],
    paneles: [
      ["Páginas", "Todas las páginas y las páginas principales; se agregan, mueven y aplican desde aquí."],
      ["Capas", "Separan, por ejemplo, el texto de las imágenes para trabajar más cómodo."],
      ["Muestras y efectos", "Colores del documento, sombras y transparencias."],
      ["Estilos de párrafo, carácter, objeto y tabla", "Todos tus estilos, listos para aplicar."],
      ["Alinear y Buscatrazos", "Ordenan objetos y combinan formas."],
      ["Vínculos y glifos", "Estado de las imágenes colocadas y todos los caracteres de la fuente."],
      ["Biblioteca", "Guarda piezas que usas seguido, como logos o cuadros de texto."],
    ],
    consejos: [
      "Define los estilos de párrafo al inicio: cambiar el tipo de letra de todo un libro toma un clic.",
      "Deja márgenes generosos y espacio en blanco: una página llena se lee peor.",
      "Usa imágenes a 300 ppp para imprimir; la comprobación preliminar te avisa si una no alcanza.",
      "Para imprenta exporta en PDF/X-4 y pregunta si quieren sangrado (normalmente 3 mm).",
      "Para diplomas o credenciales de todo un grupo, usa la combinación de datos con una lista de Excel.",
    ],
  },

  /* ------------------------------------------------------------------ WHALSING */
  whalsing: {
    sirve: `Whalsing es la estación de audio de Abyss. Sirve para grabar voz e instrumentos, editar
      y limpiar audio, escribir música con MIDI e instrumentos virtuales, y mezclar todo en una
      canción, un podcast, una locución, la música de un video o efectos de sonido.`,
    pasos: [
      "Crea una sesión eligiendo la frecuencia de muestreo (48 kHz es lo normal para video, 44.1 kHz para música).",
      "Agrega pistas: de <strong>audio</strong> para grabar o importar sonido, de <strong>instrumento</strong> o MIDI para escribir notas.",
      "Graba con el micrófono (activa la grabación en la pista y pulsa grabar) o arrastra tus archivos de audio a la línea de tiempo.",
      "Edita en la <strong>ventana de edición</strong>: corta, mueve, haz fundidos y ajusta todo a la rejilla del tempo.",
      "Mezcla en la <strong>ventana de mezcla</strong>: volumen, paneo, efectos en cada canal y envíos a un bus de reverberación.",
      "Exporta con <strong>Bounce</strong> la mezcla final en WAV para guardarla o en MP3 para compartirla.",
    ],
    grupos: [
      { titulo: "Herramientas de edición", herramientas: [
        ["Herramienta inteligente", "Junta selector, recorte y fundidos: cambia sola según dónde pongas el cursor en el clip."],
        ["Recortar", "Acorta o alarga el inicio y el final de un clip."],
        ["Selector", "Selecciona un rango de tiempo en una o varias pistas."],
        ["Mano", "Mueve clips de lugar."],
        ["Lápiz", "Dibuja automatización, notas MIDI o repara la forma de onda."],
        ["Lupa", "Acerca la vista a una parte de la sesión."],
      ] },
      { titulo: "Modos de edición", herramientas: [
        ["Libre", "Los clips se mueven a cualquier lugar."],
        ["Rejilla", "Los clips se ajustan a los compases y tiempos."],
        ["Shuffle (reorganizar)", "Al mover o quitar un clip, los demás se recorren para no dejar huecos."],
        ["Desplazar (Slip) y Ubicar (Spot)", "Mueven el audio dentro del clip o lo colocan en un tiempo exacto escrito."],
      ] },
      { titulo: "Grabar", herramientas: [
        ["Grabación en bucle", "Graba varias tomas seguidas sobre la misma parte para elegir la mejor."],
        ["Playlists", "Cada toma queda guardada en la pista; puedes armar la toma final con los mejores pedazos."],
        ["Clic y tempo", "Metrónomo, mapa de tempo y compás para grabar a tiempo."],
        ["Generador de señal", "Crea tonos de prueba para calibrar."],
      ] },
    ],
    funciones: [
      { titulo: "Edición de audio", items: [
        ["Fundidos y fundidos cruzados", "Entradas y salidas suaves, y transiciones entre dos clips."],
        ["Ganancia de clip", "Sube o baja el volumen de un clip antes de la mezcla."],
        ["Eliminar silencios", "Corta solas las partes en silencio de una grabación."],
        ["Beat Detective", "Detecta los golpes del ritmo para cuadrar una batería al tempo."],
        ["Compresión/expansión de tiempo y transponer", "Cambian la duración o el tono sin afectar lo otro."],
        ["Normalizar, invertir y otros procesos AudioSuite", "Procesos que se aplican directo al archivo del clip."],
        ["Room Tone", "Rellena los huecos con el sonido ambiente del lugar para que no se noten los cortes."],
      ] },
      { titulo: "MIDI e instrumentos", items: [
        ["Editor MIDI", "Escribe y corrige notas, su duración y su fuerza (velocidad)."],
        ["Cuantizar", "Acomoda las notas a la rejilla para que suenen a tiempo."],
        ["Sampler, sintetizador y batería", "Instrumentos virtuales incluidos para sonar tus notas MIDI."],
      ] },
      { titulo: "Mezcla y efectos", items: [
        ["Canales", "Fader de volumen, paneo, solo, silencio y medidores en cada pista."],
        ["Buses, envíos y VCA", "Agrupan pistas, mandan señal a un efecto compartido o controlan varios volúmenes con uno."],
        ["Compresor, limitador y puerta", "Controlan la dinámica: igualan el volumen y quitan ruido entre frases."],
        ["Reverb, retardo, chorus y flanger", "Dan espacio y efectos al sonido."],
        ["Automatización", "Graba o dibuja cómo cambian volumen, paneo y efectos (modos escribir, touch y latch)."],
        ["Congelar y pistas de carpeta", "Ahorran procesador y ordenan sesiones grandes."],
      ] },
      { titulo: "Organizar y exportar", items: [
        ["Marcadores y ubicaciones de memoria", "Guardan puntos de la canción (intro, coro…) para saltar a ellos."],
        ["Grupos", "Editan o mezclan varias pistas a la vez."],
        ["Pista de vídeo", "Muestra un video para hacerle la música o el sonido."],
        ["Bounce con dither y medición LUFS", "Exporta la mezcla con el volumen adecuado para cada plataforma."],
      ] },
    ],
    paneles: [
      ["Ventana de edición", "Las pistas en la línea de tiempo: aquí se graba y se edita."],
      ["Ventana de mezcla", "Un canal por pista, como una consola de sonido."],
      ["Clips y MIDI", "Lista de clips de la sesión y editor de notas."],
      ["Transporte", "Reproducir, detener, grabar, bucle y contador de tiempo."],
      ["Historial de deshacer", "Todos tus pasos para volver a cualquiera."],
    ],
    consejos: [
      "Graba con el nivel lejos del rojo: un audio saturado ya no se puede arreglar.",
      "Usa audífonos al grabar con micrófono para que la música no se cuele en la voz.",
      "Pon la reverb en un bus y mándale señal desde varias pistas: suena más unido y usa menos procesador.",
      "Pon marcadores en las partes de la canción para moverte rápido.",
      "Para podcast o video, revisa la sonoridad en LUFS antes de exportar.",
    ],
  },

  /* ------------------------------------------------------------------ CRABTING */
  crabting: {
    sirve: `Crabting es el editor de video de Abyss. Sirve para armar proyectos escolares,
      cortometrajes, documentales, entrevistas, tutoriales y videos para redes: ordenar y cortar
      clips, agregar música, títulos, transiciones y efectos, corregir el color y el audio, y
      exportar en el formato que necesites.`,
    pasos: [
      "Crea un proyecto e <strong>importa</strong> tus videos, fotos y audios; ordénalos en <strong>bins</strong> (carpetas) dentro del panel Proyecto.",
      "Crea una <strong>secuencia</strong>: lo más fácil es arrastrar tu primer clip y la secuencia toma su tamaño y velocidad.",
      "Arrastra los clips a la línea de tiempo en el orden de tu historia y corta lo que sobra con la <strong>cuchilla</strong>.",
      "Afina los cortes con las ediciones de rizo y de rodillo, sin dejar huecos.",
      "Agrega transiciones, títulos y música; corrige el color con Lumetri y nivela el audio.",
      "Exporta en MP4 (H.264): funciona en celulares, redes y computadoras.",
    ],
    grupos: [
      { titulo: "Herramientas de la línea de tiempo", herramientas: [
        ["Selección", "Elige, mueve y recorta clips."],
        ["Seleccionar pista hacia delante y hacia atrás", "Eligen todos los clips desde un punto, para abrir espacio en la historia."],
        ["Edición de rizo", "Acorta o alarga un clip y los demás se recorren solos."],
        ["Edición de rodillo", "Mueve el punto de corte entre dos clips sin cambiar la duración total."],
        ["Ajuste de velocidad", "Cambia la velocidad del clip estirándolo o encogiéndolo."],
        ["Remezcla", "Ajusta la duración de una canción para que termine justo donde la necesitas."],
        ["Cuchilla", "Corta un clip en dos en el punto donde haces clic."],
        ["Desplazar contenido y deslizar", "Cambian qué parte del clip se ve sin moverlo, o mueven el clip entre sus vecinos."],
        ["Pluma", "Agrega fotogramas clave de volumen u opacidad directo en la línea de tiempo."],
        ["Mano y zoom", "Mueven y acercan la línea de tiempo."],
      ] },
      { titulo: "En el monitor", herramientas: [
        ["Texto y texto vertical", "Escriben títulos directo sobre el video."],
        ["Rectángulo y elipse", "Formas para fondos de títulos y barras."],
      ] },
    ],
    funciones: [
      { titulo: "Editar", items: [
        ["Secuencias y anidar", "Agrupa varios clips en uno para tratarlos como una sola pieza."],
        ["Marcadores", "Señalan puntos importantes: el inicio de una canción, una frase clave."],
        ["Multicámara", "Edita grabaciones de varias cámaras cambiando de ángulo en vivo."],
        ["Velocidad/duración y reasignación de tiempo", "Cámara lenta, rápida o cambios de velocidad dentro de un mismo clip."],
        ["Reencuadre automático", "Adapta un video horizontal a vertical o cuadrado siguiendo la acción."],
        ["Proxy", "Copias livianas para editar fluido aunque el video original sea pesado."],
      ] },
      { titulo: "Efectos y color", items: [
        ["Controles de efectos y fotogramas clave", "Animan escala, posición, rotación y opacidad, y ajustan cada efecto."],
        ["Transiciones", "Disolvencias, barridos y más para pasar de un clip a otro."],
        ["Lumetri", "Corrección de color completa: básica, creativa, curvas RGB y tablas de color (LUT)."],
        ["Forma de onda y vectorscopio", "Miden la luz y el color para no pasarte."],
        ["Ultra Key", "Quita el fondo verde o azul (pantalla de croma)."],
        ["Estabilizador de deformación", "Quita el temblor de un video grabado a mano."],
        ["Recorte, escala y modo de fusión", "Encuadran, agrandan o mezclan un clip con el de abajo."],
      ] },
      { titulo: "Títulos y subtítulos", items: [
        ["Gráficos esenciales", "Títulos, cintillas y gráficos con plantillas editables."],
        ["Transcripción y subtítulos", "Convierte la voz en texto y crea subtítulos que se pueden editar y exportar."],
      ] },
      { titulo: "Audio", items: [
        ["Sonido esencial", "Arreglos rápidos según el tipo: diálogo, música o efectos."],
        ["Ducking", "Baja sola la música cuando alguien habla."],
        ["Reducción de ruido", "Limpia zumbidos y ruido de fondo."],
        ["Mezcladores de clips y de pistas", "Nivelan el volumen de cada clip y de cada pista."],
        ["Medidor de sonoridad", "Revisa que el volumen cumpla con lo que piden redes y televisión."],
      ] },
    ],
    paneles: [
      ["Proyecto", "Todos tus archivos importados, ordenados en bins."],
      ["Monitores", "Uno para revisar el clip original y otro para ver tu secuencia."],
      ["Línea de tiempo", "Las pistas de video arriba y las de audio abajo."],
      ["Controles de efectos", "Las propiedades y efectos del clip seleccionado."],
      ["Lumetri, Gráficos esenciales y Sonido esencial", "Color, títulos y audio, cada uno en su panel."],
    ],
    consejos: [
      "Ordena primero la historia con cortes simples; el color, los efectos y la música van al final.",
      "Usa transiciones con moderación: un corte directo casi siempre se ve mejor.",
      "Si el video va lento al editar, crea proxys.",
      "Nombra tus bins (Entrevistas, Tomas de apoyo, Música): en un proyecto largo ahorra mucho tiempo.",
      "Revisa el medidor de sonoridad para que la voz se escuche por encima de la música.",
    ],
  },

  /* ------------------------------------------------------------------ CLOWEFFECT */
  cloweffect: {
    sirve: `Cloweffect es el programa de animación y efectos visuales de Abyss. Sirve para animar
      textos, logos e ilustraciones, crear intros, cierres y cintillas para video, gráficos
      animados (motion graphics), escenas en 3D con luces y cámaras, quitar fondos y agregar
      efectos a tus clips.`,
    pasos: [
      "Crea una <strong>composición</strong> con el tamaño, los fotogramas por segundo y la duración de tu animación.",
      "Agrega capas: texto, formas, sólidos, imágenes o video arrastrados desde el panel Proyecto.",
      "Abre las propiedades de una capa (posición, escala, rotación, opacidad) y pulsa el cronómetro para poner el primer <strong>fotograma clave</strong>.",
      "Mueve el indicador de tiempo y cambia el valor: se crea otro fotograma clave y el programa anima lo de en medio.",
      "Suaviza el movimiento con <strong>Easy Ease</strong> (suavizado) y ajústalo en el <strong>Editor de gráficos</strong>.",
      "Agrega la composición a la <strong>cola de procesamiento</strong> y expórtala en MP4, GIF o Lottie.",
    ],
    grupos: [
      { titulo: "Moverse en la escena", herramientas: [
        ["Selección", "Elige y mueve capas en el visor."],
        ["Mano y zoom", "Mueven y acercan la vista."],
        ["Órbita y cámara", "Giran y mueven la vista o la cámara en escenas 3D."],
        ["Comportamiento de anclaje", "Mueve el punto desde donde la capa gira y escala."],
        ["Rotación", "Gira capas en el visor."],
      ] },
      { titulo: "Dibujar y escribir", herramientas: [
        ["Rectángulo, elipse y estrella", "Crean capas de forma o máscaras."],
        ["Pluma", "Dibuja trazados para formas, máscaras o recorridos de movimiento."],
        ["Texto horizontal y vertical", "Capas de texto editables y animables."],
      ] },
      { titulo: "Pintar y recortar", herramientas: [
        ["Pincel, tampón de clonar y borrador", "Pintan y retocan cuadro por cuadro sobre una capa."],
        ["Pincel de rotoscopia y perfeccionar borde", "Separan a una persona u objeto del fondo a lo largo del video."],
        ["Títere", "Coloca alfileres sobre una imagen para animarla doblándola, como una marioneta."],
      ] },
    ],
    funciones: [
      { titulo: "Capas y composición", items: [
        ["Sólidos, capas de forma y objeto nulo", "Fondos de color, formas vectoriales y un controlador invisible para mover varias capas."],
        ["Capa de ajuste", "Aplica un efecto a todas las capas de abajo."],
        ["Cámaras y luces", "Para escenas 3D con profundidad, sombras y movimiento de cámara."],
        ["Precomponer", "Junta varias capas en una composición dentro de otra."],
        ["Máscaras y mate de seguimiento", "Muestran solo una parte de una capa o usan otra capa como recorte."],
      ] },
      { titulo: "Animación", items: [
        ["Fotogramas clave y asistente de fotogramas clave", "Marcan cómo está una propiedad en un momento; el asistente aplica suavizados."],
        ["Editor de gráficos", "Controla la velocidad del movimiento: arranques y frenadas naturales."],
        ["Expresiones", "Pequeñas fórmulas que animan solas, por ejemplo un temblor constante."],
        ["Animadores de texto y selector de rango", "Animan letra por letra o palabra por palabra."],
        ["Ajustes preestablecidos de animación", "Animaciones listas como máquina de escribir."],
        ["Wiggler, boceto de movimiento y suavizador", "Generan movimiento aleatorio, graban un recorrido con el mouse o lo suavizan."],
        ["Reasignación y estiramiento de tiempo", "Aceleran, frenan o congelan una capa."],
      ] },
      { titulo: "Formas animadas", items: [
        ["Repetidor", "Copia una forma muchas veces con un desplazamiento."],
        ["Recortar trazados", "Hace que una línea se dibuje sola."],
        ["Zigzag, trazados ondulados y desplazar trazados", "Deforman el contorno de las formas."],
        ["Combinar trazados y relleno de degradado", "Unen formas y les dan degradados."],
      ] },
      { titulo: "Efectos y seguimiento", items: [
        ["Desenfoque gaussiano y de movimiento", "Suavizan o simulan velocidad."],
        ["Resplandor, sombra paralela y bisel", "Dan brillo, profundidad y volumen."],
        ["Curvas, niveles, tono/saturación, exposición, intensidad y Lumetri", "Corrigen el color de cada capa."],
        ["Ruido fractal y partículas", "Generan humo, nubes, texturas, chispas o lluvia."],
        ["Desplazamiento turbulento, deformación de onda, malla y licuar", "Deforman la imagen de forma animada."],
        ["Keylight y chroma", "Quitan fondos verdes o azules."],
        ["Barridos (lineal, radial, persianas)", "Transiciones para mostrar u ocultar capas."],
        ["Eco, deformación de tiempo y movimiento de píxeles", "Estelas y cámara lenta suave."],
        ["Seguimiento de movimiento, estabilizador y rastreador de cámara 3D", "Pegan un texto a algo que se mueve, quitan el temblor o reconstruyen la cámara del video."],
        ["Relleno según el contenido", "Borra objetos de un video rellenando con el fondo."],
        ["Extrusión 3D, luz de entorno y sombras", "Dan volumen real a textos y formas en 3D."],
      ] },
      { titulo: "Exportar", items: [
        ["Cola de procesamiento", "Pon varias composiciones y expórtalas juntas."],
        ["Gráficos esenciales", "Convierte una animación en plantilla editable."],
        ["Lottie", "Exporta animaciones livianas para páginas web y apps."],
      ] },
    ],
    paneles: [
      ["Proyecto", "Tus archivos y composiciones."],
      ["Composición", "El visor donde ves y acomodas la escena."],
      ["Línea de tiempo", "Las capas, sus propiedades y fotogramas clave."],
      ["Efectos y ajustes preestablecidos", "Buscador de efectos para arrastrarlos a una capa."],
      ["Controles de efectos", "Los ajustes de cada efecto de la capa seleccionada."],
      ["Seguimiento y cola de procesamiento", "Seguir movimiento y exportar."],
    ],
    consejos: [
      "Pocas cosas moviéndose bien se ven mejor que muchas a la vez.",
      "Usa suavizado en todos los fotogramas clave: los movimientos de golpe se ven mecánicos.",
      "Conecta varias capas a un objeto nulo para moverlas juntas.",
      "Precompón los grupos de capas que van juntos para no perderte en la línea de tiempo.",
      "Para la web, prueba exportar en Lottie: pesa mucho menos que un video.",
    ],
  },

  /* ------------------------------------------------------------------ MANTLING */
  mantling: {
    sirve: `Mantling es el programa de dibujo técnico de Abyss. Sirve para dibujar en 2D con medidas
      exactas: planos de casas y locales, plantas, cortes y fachadas, piezas mecánicas,
      instalaciones eléctricas e hidráulicas, diagramas y señalética, listos para imprimir a escala
      y compatibles con archivos DWG y DXF.`,
    pasos: [
      "Crea un dibujo y define las <strong>unidades</strong> (comando <code>UNITS</code>): metros, centímetros o milímetros.",
      "Dibuja con la <strong>línea de comandos</strong>: escribe <code>LINE</code>, haz clic en el primer punto y escribe la longitud y el ángulo.",
      "Activa las <strong>referencias a objetos</strong> (<code>OSNAP</code>) para enganchar extremos, centros e intersecciones, y el modo <strong>orto</strong> para líneas rectas.",
      "Crea <strong>capas</strong> (<code>LAYER</code>): muros, puertas, ventanas, cotas, textos, cada una con su color y tipo de línea.",
      "Agrega cotas (<code>DIMLINEAR</code>) y textos (<code>MTEXT</code>), y usa <strong>bloques</strong> para puertas, muebles y símbolos.",
      "Arma una <strong>presentación</strong> en el espacio papel con la escala, el cajetín y las ventanas gráficas, y exporta a PDF o imprime (<code>PLOT</code>).",
    ],
    grupos: [
      { titulo: "Dibujo", herramientas: [
        ["Línea (LINE)", "Segmentos rectos con longitud y ángulo exactos."],
        ["Polilínea (PLINE)", "Varios tramos unidos en un solo objeto, con arcos y grosor."],
        ["Círculo (CIRCLE) y arco (ARC)", "Por centro y radio, por tres puntos o tangentes."],
        ["Rectángulo (RECTANG) y polígono (POLYGON)", "Rectángulos con esquinas redondeadas o en chaflán y polígonos regulares."],
        ["Elipse (ELLIPSE) y spline (SPLINE)", "Curvas suaves y elipses exactas."],
        ["Sombreado (HATCH)", "Rellena áreas con tramas de materiales: concreto, tierra, ladrillo."],
        ["Texto de líneas múltiples (MTEXT) y tabla (TABLE)", "Notas, títulos y cuadros de datos."],
      ] },
      { titulo: "Edición", herramientas: [
        ["Desplazar, copiar y girar (MOVE, COPY, ROTATE)", "Mueven, copian y giran con puntos base exactos."],
        ["Escala y estirar (SCALE, STRETCH)", "Agrandan, achican o estiran parte de un dibujo."],
        ["Simetría (MIRROR)", "Dibujas una mitad y obtienes la otra."],
        ["Matriz (ARRAY)", "Copias en filas y columnas, en círculo o a lo largo de un camino."],
        ["Desfase (OFFSET)", "Paralelas a una distancia exacta: ideal para el grosor de los muros."],
        ["Recortar y alargar (TRIM, EXTEND)", "Cortan lo que sobra o alargan hasta otra línea."],
        ["Empalme y chaflán (FILLET, CHAMFER)", "Redondean o cortan en diagonal las esquinas."],
        ["Partir, unir, descomponer y longitud (BREAK, JOIN, EXPLODE, LENGTHEN)", "Dividen, juntan, separan objetos o cambian su largo."],
        ["Igualar propiedades (MATCHPROP)", "Copia la capa, color y tipo de línea de un objeto a otros."],
      ] },
      { titulo: "Precisión", herramientas: [
        ["Referencias a objetos (OSNAP)", "Enganchan el cursor a puntos exactos: extremo, punto medio, centro, intersección, perpendicular."],
        ["Orto (ORTHO) y rastreo polar (POLAR)", "Fijan las líneas en horizontal, vertical o en los ángulos que elijas."],
        ["Rejilla y resolución (GRID, SNAP)", "Una cuadrícula para dibujar a intervalos fijos."],
        ["SCP (UCS)", "Cambia el origen y la dirección de los ejes para dibujar girado."],
        ["Medir (DISTANCE, AREA, MEASUREGEOM)", "Distancias, ángulos, áreas y perímetros."],
      ] },
    ],
    funciones: [
      { titulo: "Cotas y anotación", items: [
        ["Cotas lineal, alineada, de radio, de diámetro y de ángulo", "Medidas del dibujo que se actualizan si cambias el objeto."],
        ["Cota continua y de línea base", "Cadenas de cotas seguidas desde un mismo punto."],
        ["Directriz múltiple (MLEADER)", "Flechas con notas que señalan partes del dibujo."],
        ["Estilos de cota (DIMSTYLE)", "Tamaño de flechas, textos y unidades de todas las cotas."],
        ["Escala de anotación", "Textos y cotas que mantienen su tamaño en cualquier escala de impresión."],
      ] },
      { titulo: "Organizar", items: [
        ["Capas y tipos de línea (LAYER, LINETYPE)", "Color, grosor y tipo (continua, discontinua, de eje) de cada parte del dibujo."],
        ["Bloques y atributos (BLOCK, INSERT, ATTDEF, WBLOCK)", "Piezas repetidas con datos, como puertas numeradas o un cajetín con nombre y fecha."],
        ["Referencias externas (XREF)", "Usan otro plano como base sin copiarlo."],
        ["Restricciones (GEOMCONSTRAINT, DIMCONSTRAINT)", "Reglas como paralelo, perpendicular o una medida fija que se respetan al editar."],
        ["Propiedades rápidas", "Cambian capa, color y medidas del objeto seleccionado."],
      ] },
      { titulo: "Imprimir y compartir", items: [
        ["Espacio modelo y espacio papel", "Dibujas a tamaño real en el modelo y armas las hojas en el papel."],
        ["Presentaciones y ventanas gráficas (LAYOUT, VIEWPORT)", "Hojas con varias vistas del plano a distintas escalas."],
        ["Imprimir y publicar (PLOT, PUBLISH)", "Imprimen o exportan una o varias hojas a PDF."],
        ["Conjunto de planos", "Ordena todas las hojas de un proyecto."],
        ["Importar PDF (PDFIMPORT)", "Convierte un plano en PDF en líneas editables."],
        ["Limpiar y auditar (PURGE, AUDIT)", "Quitan lo que no se usa y reparan errores del archivo."],
        ["Vista 3D (3DORBIT) y operaciones de sólidos", "Giran la vista para revisar en 3D."],
      ] },
    ],
    paneles: [
      ["Línea de comandos", "Abajo: escribes el comando y el programa te va pidiendo los datos."],
      ["Cinta de opciones", "Los comandos agrupados por tema: dibujo, edición, anotación, capas."],
      ["Propiedades", "Capa, color, tipo de línea y medidas del objeto seleccionado."],
      ["Administrador de capas", "Crear, encender, apagar, bloquear y dar color a las capas."],
      ["Barra de estado", "Activa orto, rastreo polar, referencias a objetos y rejilla."],
    ],
    consejos: [
      "Dibuja siempre a tamaño real (escala 1:1); la escala se elige solo al imprimir.",
      "Pon cada cosa en su capa desde el principio: después es mucho más difícil ordenar.",
      "Deja las referencias a objetos encendidas: un plano con líneas que casi se tocan da problemas al acotar.",
      "Lee la línea de comandos: siempre dice qué dato espera el programa.",
      "Guarda en DWG para trabajar y entrega en PDF para que cualquiera lo pueda abrir.",
    ],
  },

  /* ------------------------------------------------------------------ SEALROOM */
  sealroom: {
    sirve: `Sealroom es el programa de fotografía de Abyss. Sirve para importar y organizar todas tus
      fotos, elegir las mejores de una sesión, revelar archivos RAW de cámara, corregir luz, color y
      detalle en muchas fotos a la vez y exportarlas listas para imprimir o publicar. Tus fotos
      originales nunca se modifican.`,
    pasos: [
      "En la <strong>Biblioteca</strong>, <strong>importa</strong> tus fotos (RAW de cámara, JPEG o del celular).",
      "Revísalas en la cuadrícula o con la lupa, y márcalas con estrellas, banderas (seleccionada o rechazada) o etiquetas de color.",
      "Ordénalas en <strong>colecciones</strong> o álbumes y agrega palabras clave para encontrarlas después.",
      "Pasa a <strong>Revelado</strong> y ajusta en orden: perfil, balance de blancos, exposición, contraste, luces y sombras.",
      "Afina el color y el detalle; usa <strong>máscaras</strong> para ajustar solo el cielo, la persona o el fondo.",
      "Copia los ajustes a las fotos parecidas (<strong>Sincronizar</strong>) y <strong>exporta</strong> en JPEG con el tamaño y la marca de agua que quieras.",
    ],
    grupos: [
      { titulo: "Biblioteca", herramientas: [
        ["Cuadrícula y lupa", "Ves muchas fotos a la vez o una sola en grande."],
        ["Comparar y encuesta", "Dos fotos lado a lado, o varias a la vez para elegir la mejor."],
        ["Estrellas, banderas y etiquetas de color", "Califican y marcan las fotos para filtrarlas."],
        ["Colecciones y álbumes", "Agrupan fotos sin moverlas de su carpeta."],
        ["Palabras clave y metadatos", "Datos de la cámara, autor y palabras para buscar."],
        ["Personas", "Agrupa las fotos por las caras que aparecen."],
        ["Copia virtual", "Prueba otra edición de la misma foto sin duplicar el archivo."],
      ] },
      { titulo: "Herramientas de revelado", herramientas: [
        ["Recortar y enderezar", "Encuadran la foto y enderezan el horizonte."],
        ["Quitar y clonar", "Borran manchas del sensor, granos o cosas que molestan."],
        ["Ojos rojos", "Corrige los ojos rojos del flash."],
        ["Máscaras", "Ajustes en una sola zona: sujeto, cielo, fondo, pincel, degradado lineal o radial, rango de color o de luminancia."],
      ] },
    ],
    funciones: [
      { titulo: "Ajustes de revelado", items: [
        ["Perfil y calibración", "La base de color de la foto, según la cámara."],
        ["Balance de blancos (temperatura y matiz)", "Quita los tonos amarillos o azules de la luz."],
        ["Exposición, contraste, iluminaciones, sombras, blancos y negros", "La luz de la foto, zona por zona."],
        ["Textura, claridad y eliminar neblina", "Dan detalle, fuerza a los medios tonos o quitan la bruma."],
        ["Intensidad y saturación", "Avivan los colores; la intensidad cuida los tonos de piel."],
        ["Curva de tonos", "Control fino del contraste y de cada canal de color."],
        ["Mezclador de color (HSL) y color de punto", "Cambian el tono, la saturación y la luz de un color concreto."],
        ["Gradación de color", "Tiñe sombras, medios tonos y luces con colores distintos, como en el cine."],
        ["Detalle: enfoque y reducción de ruido", "Nitidez y limpieza del ruido de fotos con poca luz."],
        ["Correcciones de lente", "Quitan la distorsión, la aberración cromática y las esquinas oscuras de cada lente."],
        ["Geometría y Upright", "Enderezan edificios y líneas inclinadas."],
        ["Efectos: viñeta y granulado", "Oscurecen las orillas o dan aspecto de película."],
      ] },
      { titulo: "Para trabajar más rápido", items: [
        ["Ajustes preestablecidos", "Guardan un estilo para aplicarlo de un clic."],
        ["Copiar, pegar y sincronizar ajustes", "Pasan la edición de una foto a muchas."],
        ["Historial e instantáneas", "Vuelven a cualquier paso o guardan versiones de la edición."],
        ["Combinación de fotos: HDR y panorama", "Juntan varias fotos en una de gran rango o en un panorama."],
      ] },
      { titulo: "Salida", items: [
        ["Exportar", "JPEG, PNG o TIFF con el tamaño, la calidad y el nombre que elijas."],
        ["Marca de agua", "Pone tu nombre o logo en las fotos exportadas."],
        ["Presentación, libro, mapa e imprimir", "Muestran tus fotos en pase de diapositivas, en un libro, en el mapa o en hojas para imprimir."],
      ] },
    ],
    paneles: [
      ["Carpetas y colecciones", "A la izquierda, dónde están tus fotos y cómo las agrupaste."],
      ["Histograma", "Arriba a la derecha: muestra si la foto está muy oscura o muy clara."],
      ["Ajustes", "A la derecha, todos los controles de revelado en orden."],
      ["Tira de fotos", "Abajo, para pasar de una foto a otra."],
      ["Metadatos y palabras clave", "Datos de la cámara y tus etiquetas."],
    ],
    consejos: [
      "Si tu cámara puede, toma las fotos en RAW: aguantan mucho más ajuste que un JPEG.",
      "Primero elige, después edita: marca las buenas con una bandera y revela solo esas.",
      "Ajusta primero la luz y el balance de blancos; el color fino va después.",
      "Edita una foto de la sesión y sincroniza sus ajustes con las demás.",
      "Mira el histograma: si toca los bordes, perdiste detalle en las luces o en las sombras.",
    ],
  },

  /* ------------------------------------------------------------------ JELLYON */
  jellyon: {
    sirve: `Jellyon es el programa de animación 2D de Abyss. Sirve para animar personajes y
      escenas, cortos animados, explicaciones animadas, stickers, GIF, animaciones para la web y
      banners, dibujando con vectores y animando cuadro a cuadro, con interpolaciones o con huesos.`,
    pasos: [
      "Crea un documento eligiendo el tamaño del escenario y los <strong>fotogramas por segundo</strong> (24 para animación, 30 para web).",
      "Dibuja con pincel, lápiz o formas; separa cada parte (cabeza, cuerpo, brazos, fondo) en su propia <strong>capa</strong>.",
      "Convierte lo que vas a reutilizar en <strong>símbolo</strong>: un gráfico, un clip de película o un botón. Queda guardado en la <strong>biblioteca</strong>.",
      "Para mover algo, crea una <strong>interpolación</strong>: pon el objeto en un fotograma clave, cámbialo en otro y el programa anima lo de en medio.",
      "Para animación a mano, dibuja cuadro a cuadro con el <strong>papel cebolla</strong> encendido para ver los cuadros vecinos.",
      "Agrega sonido si quieres y exporta en GIF animado, video, SVG, sprites o Lottie.",
    ],
    grupos: [
      { titulo: "Seleccionar y transformar", herramientas: [
        ["Selección", "Elige y mueve objetos completos."],
        ["Selección directa", "Edita los puntos de un trazo o forma."],
        ["Lazo y varita mágica", "Seleccionan a mano o por color."],
        ["Transformación libre", "Escala, gira, inclina y deforma."],
        ["Asset Warp", "Coloca puntos sobre un dibujo o imagen para doblarlo y animarlo sin huesos."],
      ] },
      { titulo: "Dibujar y pintar", herramientas: [
        ["Pincel", "Trazos vectoriales con forma de pincel; reconoce la presión del lápiz."],
        ["Lápiz", "Líneas a mano alzada, rectas o suavizadas."],
        ["Pluma", "Curvas exactas con puntos de ancla."],
        ["Rectángulo, elipse y polígono", "Formas básicas con relleno y trazo."],
        ["Texto y texto vertical", "Textos que también se pueden animar."],
        ["Bote de pintura y bote de tinta", "Rellenan zonas cerradas o cambian el color del contorno."],
        ["Ancho", "Hace los trazos más gruesos o delgados en partes."],
        ["Degradado", "Ajusta degradados de relleno."],
        ["Borrador y cuentagotas", "Borran trazos o rellenos y toman colores."],
      ] },
      { titulo: "Animar y ver", herramientas: [
        ["Hueso y vincular", "Arman el esqueleto de un personaje para doblar brazos y piernas."],
        ["Cámara", "Acerca, aleja, gira y recorre la escena como una cámara de cine."],
        ["Sector", "Corta la escena en partes para exportarlas."],
        ["Mano y zoom", "Mueven y acercan la vista."],
      ] },
    ],
    funciones: [
      { titulo: "Línea de tiempo", items: [
        ["Fotogramas clave y fotogramas clave vacíos", "Marcan los momentos donde algo cambia o empieza un dibujo nuevo."],
        ["Capas y carpetas", "Separan las partes del dibujo y las ordenan."],
        ["Escenas", "Dividen una animación larga en partes."],
        ["Papel cebolla", "Muestra los cuadros de antes y de después para dibujar con fluidez."],
        ["Profundidad de capa", "Coloca capas más cerca o más lejos de la cámara para dar profundidad."],
      ] },
      { titulo: "Interpolaciones", items: [
        ["Interpolación de movimiento", "Anima posición, escala, rotación y color de un símbolo entre dos puntos."],
        ["Interpolación clásica", "La forma tradicional de animar un símbolo entre fotogramas clave."],
        ["Interpolación de forma", "Transforma una figura en otra poco a poco."],
        ["Editor de movimiento", "Ajusta la curva de cada propiedad para acelerar o frenar el movimiento."],
      ] },
      { titulo: "Símbolos y efectos", items: [
        ["Gráficos, clips de película y botones", "Los tres tipos de símbolo: dibujos sincronizados con la línea de tiempo, animaciones independientes y botones interactivos."],
        ["Biblioteca", "Todos los símbolos, sonidos e imágenes del documento; cambias uno y cambian todas sus copias."],
        ["Filtros y modos de fusión", "Sombras, desenfoques y brillos sobre símbolos, y formas de mezclarlos."],
        ["Máscaras", "Muestran una capa solo dentro de una forma."],
        ["Sonido", "Agrega música, voces o efectos sincronizados con la animación."],
      ] },
      { titulo: "Exportar", items: [
        ["GIF animado y video", "Para redes, presentaciones y mensajes."],
        ["SVG, Lottie y hojas de sprites", "Para páginas web, apps y videojuegos."],
        ["Plantillas", "Documentos listos con el tamaño de cada plataforma."],
      ] },
    ],
    paneles: [
      ["Herramientas", "La barra con todas las herramientas de dibujo y animación."],
      ["Línea de tiempo", "Capas y fotogramas: aquí se arma toda la animación."],
      ["Propiedades", "Opciones de lo seleccionado: color, tamaño, posición, filtros."],
      ["Biblioteca", "Tus símbolos y recursos."],
      ["Color y muestras", "Colores y degradados del documento."],
      ["Alinear y transformar", "Ordenan y ajustan objetos con medidas exactas."],
    ],
    consejos: [
      "Empieza por una animación corta, como una pelota que rebota: enseña casi todo lo básico.",
      "Para un movimiento natural, deja más cuadros cerca del inicio y del final (suavizado).",
      "Convierte en símbolo todo lo que se repite: la animación pesa menos y se cambia más fácil.",
      "Ponle nombre a cada capa: en una animación larga ahorra muchísimo tiempo.",
      "Anima primero el movimiento grande (el cuerpo) y después los detalles (pelo, ropa).",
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

    const lista = (pares) => `<dl class="guia-herramientas">${pares.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join("")}</dl>`;
    const porGrupos = (grupos, clave) => grupos.map((g) => `
      <div class="guia-grupo">
        <h5>${g.titulo} <span>${g[clave].length}</span></h5>
        ${lista(g[clave])}
      </div>`).join("");
    const fila = (titulo, contenido, extra = "") => `
      <div class="guia-fila">
        <h4>${titulo}${extra}</h4>
        <div>${contenido}</div>
      </div>`;

    const programas = PROGRAMAS.filter((p) => GUIA_PROGRAMAS[p.id]).map((p) => {
      const g = GUIA_PROGRAMAS[p.id];
      const total = g.grupos.reduce((t, x) => t + x.herramientas.length, 0);
      // Formatos y dónde se usa: los mismos datos de la página del programa
      const ficha = (PAGINAS_PROGRAMA[p.id]?.ficha || []).filter(([dato]) => ["Disponible en", "Abre", "Exporta", "Formatos", "Color"].includes(dato));
      return `
        <section class="guia-programa" id="guia-${p.id}" style="--acento:${p.acento}">
          <header class="guia-programa__cabeza">
            <img src="${imagenesPrograma(p.id).logo}" alt="Logo de ${p.nombre}" loading="lazy">
            <div>
              <h3>${p.nombre}</h3>
              ${etiquetasPrograma(p.id)}
            </div>
            <span class="guia-programa__botones">
              <a class="guia-boton" href="#programas/${p.id}">Ver programa</a>
              <a class="guia-boton guia-boton--blanco" href="${p.app ? `web.html#${p.id}` : "#abyss-web"}">Abrir en Abyss Web</a>
            </span>
          </header>
          ${fila("Para qué sirve", `<p>${g.sirve}</p>`)}
          ${fila("Cómo empezar", `<ol>${g.pasos.map((x) => `<li>${x}</li>`).join("")}</ol>`)}
          ${fila("Herramientas", porGrupos(g.grupos, "herramientas"), `<span class="guia-cuenta">${total}</span>`)}
          ${fila("Menús y funciones", porGrupos(g.funciones, "items"))}
          ${fila("Paneles", lista(g.paneles))}
          ${ficha.length ? fila("Archivos", `<dl class="guia-ficha">${ficha.map(([dato, valor]) => `<div><dt>${dato}</dt><dd>${valor}</dd></div>`).join("")}</dl>`) : ""}
          ${fila("Consejos", `<ul>${g.consejos.map((x) => `<li>${x}</li>`).join("")}</ul>`)}
          <a class="guia-subir" href="#" data-subir>↑ Volver a la lista de programas</a>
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
    const bajar = (destino) => {
      const barra = raiz.querySelector(".panel__barra");
      if (destino) raiz.scrollTo({ top: destino.offsetTop - (barra?.offsetHeight || 0), behavior: "smooth" });
    };
    raiz.querySelectorAll(".guia-indice [data-ir]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      bajar(raiz.querySelector(`#guia-${a.dataset.ir}`));
    }));
    raiz.querySelectorAll("[data-subir]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      bajar(raiz.querySelector(".guia-indice"));
    }));
  },
});
