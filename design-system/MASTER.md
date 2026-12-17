# Sistema de diseño · App de autoconocimiento

**Referencia visual · 17 de diciembre de 2026**  
[Requisitos](../REQUERIMIENTOS.md) · [Propuesta actualizada](../docs/mockups/README.md) · [Láminas elegidas de Objetivos](../docs/mockups/objetivos/README.md) · [Auditoría inicial](../docs/auditoria-ux.md)

La tarea principal es volver a algo que me importa, registrarlo o repasarlo en pocos pasos. Al abrir la app debo poder leer mi objetivo, marcar un hábito, consultar los conceptos del día o guardar una idea sin atravesar una pantalla de presentación.

Los tokens compartidos se basan en las cinco láminas elegidas de Objetivos. Se tomaron muestras de zonas uniformes para normalizar el color. Las medidas se estimaron al llevar cada pantalla de las láminas a un ancho de referencia de 375 px y se ajustaron a una escala común. Los requisitos funcionales y sus decisiones abiertas se consultan en los módulos.

## 1. Identidad y jerarquía

- Conservar fondo casi negro, superficies de color sólido, esquinas redondeadas, titulares geométricos y dibujos de línea. Dar el mayor peso al contenido de la persona.
- **[Mi día · Diseño elegido](../docs/mockups/v2/01c-mi-dia-portada.png)**. La opción B define el inicio. Mostrar fecha, saludo, nombre del objetivo principal y avance sobre la foto del objetivo. Mantener el motivo de la foto a la derecha y oscurecer la zona de lectura a la izquierda. El ejemplo de las dos tazas corresponde a «Cuidar mis amistades».
- Situar el siguiente paso con su fecha o la próxima revisión en una fila de grafito al pie de la portada. En «Para hoy», reunir pendientes y repasos. En «Hábitos», mostrar las marcas y el recuento de los hábitos visibles. Dejar «Añadir a una lista» al alcance del pulgar. Respetar el orden personalizado.
- Si el objetivo carece de foto, conservar la misma jerarquía sobre el fondo oscuro. Para el primer uso, consultar el [estado sin objetivo](../docs/mockups/v2/01b-estados.png).
- Reservar un botón blanco prominente para la acción principal del paso. Las acciones de cada fila siguen disponibles directamente. Mostrar las acciones secundarias como texto o borde, con etiqueta comprensible.
- Las ilustraciones acompañan un título. En móvil ocuparán hasta un cuarto del ancho de la tarjeta y unos 72 px de alto. Reducirlas primero si hay poco espacio. Omitirlas al escribir, en listas densas y cuando obliguen a cortar contenido.
- Mantener el vocabulario en primera persona para preguntas y en infinitivo para acciones. Por ejemplo, «¿Qué noté en mí?», «Guardar nota» y «Ver historial». Confirmar con un resultado concreto, como «Guardado en Mis talentos».

## 2. Color y contraste

| Token | Valor | Aplicación y referencia |
|---|---|---|
| `color.canvas` | `#080808` | Fondo de la app. Las zonas oscuras muestreadas van de `#050505` a `#080808`. |
| `color.surface` | `#1D1D1D` | Grafito de campos y filas, basado en el formulario de «Crear y organizar». |
| `color.surface-raised` | `#2F2F2F` | Tarjetas neutras y mensajes destacados, basado en «Mi día y cierre». |
| `color.text` | `#FEFEFE` | Texto principal sobre oscuro. Es también el relleno del botón primario observado en «En marcha» y «Añadir historias». |
| `color.text-inverse` | `#080808` | Tinta sobre los botones blancos, tarjetas de módulo y chips amarillos. |
| `color.text-secondary` | `#B3B3B3` | Ayudas y fechas sobre fondos opacos. Se aclaró ligeramente el gris de la pestaña inactiva de «En marcha». |
| `color.text-disabled` | `#A0A0A0` | Controles inactivos en fondos opacos, con estado deshabilitado explícito. |
| `color.accent` | `#FDE535` | Amarillo de la tarjeta principal de «En marcha». Unifica los amarillos de selección, progreso y estados de Objetivos. |
| `color.error` | `#FF8383` | Texto y señal de error sobre fondos opacos. Coral del sistema vigente, porque las láminas carecen de un estado de error. |
| `color.control-border` | `#8F8F8F` | Contornos informativos de campos y controles sobre fondos oscuros opacos. |
| `color.divider` | `#626262` | Separadores decorativos en listas. |
| `color.media-scrim` | `#000000` al 70 % mínimo | Capa bajo texto, progreso y controles sobre fotos en «Mi día», «Mis logros» y «Añadir historias». |
| `color.text-on-media-secondary` | `#C7C7CC` | Metadatos y controles inactivos sobre la capa de las historias. |
| `color.conceptos` | `#5096FD` | Azul de módulo del sistema vigente. |
| `color.habitos` | `#18E77A` | Verde de módulo del sistema vigente. |
| `color.listas` | `#F96DA0` | Rosa de módulo del sistema vigente. En la tarjeta «Deseos» se observa un rosa cercano, `#F86896`. |

El gris cálido que rodea las pantallas pertenece a la presentación de las láminas. El fondo de la interfaz es `color.canvas`.

### Pares de texto verificados

Cada valor se calculó a partir de la luminancia relativa sRGB de los dos colores y se redondeó a dos decimales. El umbral del sistema es **4,5:1 para todo texto**, con un mínimo calculado de **5,02:1** entre los pares aprobados. [Método de contraste del W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

| Texto | Lienzo `#080808` | Superficie `#1D1D1D` | Superficie alta `#2F2F2F` | Foto compuesta `#4D4D4D` |
|---|---|---|---|---|
| Principal `#FEFEFE` | 19,86:1 | 16,71:1 | 13,27:1 | 8,38:1 |
| Secundario `#B3B3B3` | 9,55:1 | 8,04:1 | 6,39:1 | — |
| Inactivo `#A0A0A0` | 7,66:1 | 6,45:1 | 5,12:1 | — |
| Acento `#FDE535` | 15,67:1 | 13,19:1 | 10,48:1 | 6,62:1 |
| Error `#FF8383` | 8,42:1 | 7,09:1 | 5,63:1 | — |
| Secundario sobre foto `#C7C7CC` | — | — | — | 5,02:1 |

| Tinta inversa | Fondo del botón o distintivo | Contraste |
|---|---|---|
| `#080808` | Blanco `#FEFEFE` | 19,86:1 |
| `#080808` | Objetivos `#FDE535` | 15,67:1 |
| `#080808` | Conceptos `#5096FD` | 6,79:1 |
| `#080808` | Hábitos `#18E77A` | 12,16:1 |
| `#080808` | Listas y Deseos `#F96DA0` | 7,37:1 |

**Reglas de combinación**

- En la portada de «Mi día» y en las historias, una capa negra al 70 % sobre una foto blanca da como máximo `#4D4D4D` al componer en sRGB. Mantener esa opacidad mínima detrás de toda la zona que ocupe el texto. Dejar que el degradado se desvanezca fuera de ella. Mostrar los errores sobre grafito opaco.
- Para iconos informativos, contornos necesarios y foco, exigir al menos 3:1 con lo adyacente. `color.control-border` alcanza 6,19:1 en el lienzo, 5,21:1 en superficie y 4,14:1 en superficie alta. Dar un respaldo opaco a los controles cuya legibilidad dependa de una foto, como el aro de selección.
- Sobre los cuatro acentos usar tinta oscura. Si una tarjeta necesita una acción de alto énfasis dentro, usar pastilla oscura con texto claro.
- Reservar el color para identificar el módulo. Usar filas neutras en el interior, con la misma apariencia para dos pendientes equivalentes. El tachado, la marca y el texto transmiten «Hecho». Una estrella con nombre accesible indica «Favorito». El estado «En Mi día» se identifica por separado si se mantiene esa opción.
- Para la selección usar marca y etiqueta. Para los niveles usar su nombre y orden. En todo error indicar qué pasó y cómo recuperarse. El foco debe verse tanto sobre un fondo de color como sobre uno oscuro, con un contorno bicolor de 2 px por banda.

## 3. Tipografía, espaciado, radios y elevación

**Familia** · Plus Jakarta Sans con la sans serif del sistema como alternativa. La familia sigue la dirección tipográfica de las láminas y el tamaño se expresa en píxeles CSS de referencia. En implementación, usar unidades escalables.

| Token | Uso | 360–390 px · tamaño / interlínea | Desde 768 px | Peso |
|---|---|---|---|---|
| `type.display` | Título principal de «Mi día» u «Objetivos» | 40 / 44 | 48 / 52 | 800 |
| `type.title` | Título de vista secundaria, como «Añadir fotos» | 32 / 38 | 36 / 42 | 800 |
| `type.feature` | Nombre destacado de objetivo o concepto | 28 / 32 | 32 / 38 | 800 |
| `type.section` | Encabezado de sección | 24 / 30 | 24 / 30 | 750 |
| `type.body` | Entrada, reflexión, ejemplo o campo | 16 / 24 | 16 / 24 | 400–500 |
| `type.action` | Acción o nombre de fila | 16 / 22 | 16 / 22 | 700 |
| `type.meta` | Fecha, ayuda y contador de historias | 14 / 20 | 14 / 20 | 500 |
| `type.nav` | Etiqueta de navegación | 12 / 16 | 14 / 20 | 500–700 |

Permitir que los títulos y respuestas crezcan en altura. En una vista resumida ofrecer «Ver completo» si se limita el texto. En la lectura, la edición y la exportación conservar el contenido entero. Procurar 35–60 caracteres por línea en móvil y 60–75 en escritorio. Probar con tildes, signos de apertura, nombres largos y ampliación de texto al 200 %.

| Tokens de espaciado | Uso |
|---|---|
| `space.1` = 4 px, `space.2` = 8 px | Separaciones cortas. Usar 8 px entre etiqueta y campo, miniaturas o acciones contiguas. |
| `space.3` = 12 px, `space.4` = 16 px | Relleno compacto y separación entre tarjetas. Usar 16 px de margen móvil y de relleno en tarjetas estándar. |
| `space.5` = 20 px, `space.6` = 24 px | Relleno de tarjetas destacadas y separación entre secciones. |
| `space.8` = 32 px | Separación entre regiones independientes en pantallas amplias. |

| Token | Valor | Uso |
|---|---|---|
| `radius.sm` | 8 px | Miniaturas compactas e imágenes de fila. |
| `radius.md` | 12 px | Campos, filas activas y miniaturas del selector. |
| `radius.lg` | 16 px | Foto de historia dentro del detalle y mensajes de confirmación. |
| `radius.xl` | 20 px | Tarjetas de objetivo y superficies destacadas. |
| `radius.full` | Mitad del lado más corto | Botones en pastilla e indicadores. En marcos cuadrados crea el círculo de la medalla. |
| `elevation.base` | 0, sin sombra | Lienzo, tarjetas y controles. El borde y el contraste de la superficie delimitan cada plano. |
| `elevation.overlay` | Plano superior, sin sombra | Mensajes superpuestos sobre grafito opaco y controles de historia sobre `color.media-scrim`. |

Los campos y filas activas tienen 48 px de altura mínima. El botón principal tiene 52 px de altura mínima y texto centrado. En pantallas grandes se limita a su panel y a 360 px cuando aparece solo. Cada área activa mide al menos 44 × 44 px CSS. Preferir 48 × 48 px, con iconos de 20–24 px y 8 px entre acciones vecinas.

## 4. Composición responsive

El contenido determina si caben dos paneles. Cuando se amplía el texto, se abre el teclado o se divide la pantalla, recuperar una columna si deja de caber la vista doble. Mantener los campos, la selección y la posición de lectura en ese cambio.

| Ancho disponible | Estructura y presupuesto horizontal | Navegación |
|---|---|---|
| 360–390 px | Márgenes de 16 px. Quedan 328–358 px para una única columna fluida. Permitir desplazamiento vertical. | Barra inferior de cinco destinos con icono, nombre y estado activo. Usar todo el ancho seguro. |
| 768 px | Márgenes de 24 px. Quedan 720 px. Caben dos bloques de 350 px con 20 px de separación o un índice de 280 px y detalle de 420 px. Formulario único centrado hasta 560 px. | Conservar la barra inferior. Si se elige una fila, identificar su detalle y mantener visible la selección. |
| 1280 px o más | Centrar el conjunto hasta 1184 px. Reservar 192 px para navegación y 32 px de separación. Quedan 960 px, por ejemplo 320 + 24 + 616. Lectura y edición hasta 640 px. | Pasar los mismos cinco destinos a una barra lateral. Acción principal junto al contenido que modifica. |

En los anchos intermedios, mantener el patrón anterior hasta que entre la composición siguiente. Los paneles con contenido independiente pueden ir en paralelo. Los pasos de una acción conservan su secuencia.

En [Mi día](../docs/mockups/README.md#mi-día-en-tres-tamaños), apilar «Para hoy» y «Hábitos» en móvil. Desde 768 px, situarlos en columnas de igual ancho bajo la portada común y el siguiente paso. Ajustar el recorte de la foto conservando sus proporciones. A partir de 1280 px, mantener la portada dentro del área de contenido y pasar la navegación al lateral. Para los demás bloques, consultar la [auditoría](../docs/auditoria-ux.md#escalado-por-bloque).

## 5. Controles y flujos

| Patrón | Comportamiento propuesto |
|---|---|
| Navegación | «Mi día», «Objetivos», «Conceptos», «Hábitos», «Listas». Activo con forma, peso y estado accesible. Al ampliar el texto, permitir que las etiquetas ocupen más espacio o pasar a un menú rotulado de destinos. «Atrás» devuelve al origen con posición, selección y borrador. |
| Acciones generales | En «Mi día», el botón de ajustes de la portada tiene el nombre accesible «Menú» y permite abrir «Personalizar», «Exportar» e «Instalar» cuando proceda. En escritorio, situar estas acciones en la barra lateral. En una lista o módulo, «Exportar» parte de ese alcance y lo muestra antes de continuar. |
| Registro diario | Una pulsación registra el hábito del día y permite deshacer. Ofrecer luego «Añadir nota». Mostrar «Registrado» tras confirmar la escritura. La nota se asocia al mismo hábito y fecha. |
| Progreso | Mostrar «2 de 5 pasos» y barra proporcional con nombre accesible. La marca permite tachar y desmarcar, el título abre el detalle y la miniatura abre las historias. Separar las áreas activas. Si se cierra el objetivo con pasos abiertos, indicar cuántos quedan y qué se conservará. |
| Mis logros | Al cerrar un objetivo, mostrar una única medalla en «Mis logros». Cada foto ocupa una historia. Mantener disponibles «Anterior», «Siguiente» y «Salir». Al completar un pendiente, ofrecer «Deshacer» y conservarlo en el historial de pendientes. |
| Repaso | Durante la lectura, «Programar próximo repaso». En el selector mostrar fecha concreta junto a «Mañana». Durante el alta aplicar la fecha al borrador y guardar el concepto una vez. |
| Reordenación | Junto al arrastre, ofrecer «Mover» con destino y posición, «Subir» y «Bajar» por toque o teclado. Trasladar el foco con la entrada y confirmar, por ejemplo, «Primera en Mucho». [Alternativas al arrastre](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) |
| Edición | Distinguir «Editar lista» y «Editar entrada». Permitir pegar texto y añadir un ejemplo opcional. Al editar una verdad, conservar la versión anterior con fecha y acceso desde la entrada. |
| Confirmación y error | Dar respuesta visual inmediata. Durante el guardado, indicar que está en curso y evitar dobles envíos. Conservar lo escrito ante errores, explicarlos junto al campo y ofrecer reintento. Anunciar el resultado sin mover el foco. Si se descartan cambios, pedir confirmación. |
| Exportación | Mostrar alcance, entradas, ejemplos y versiones que se incluirán. Si hay imágenes, revisar las portadas y las historias en orden, con enlaces desde el Markdown. Compartir requiere una acción explícita posterior. Al cancelar o fallar, conservar la selección. |

Los controles deben admitir teclado, mostrar foco visible y tener nombres que describan su acción y estado. Los dibujos de apoyo son decorativos. En un diálogo, mover el foco al contenido, ofrecer cierre visible y devolverlo al origen. Reducir movimiento cuando se solicita y mantener las respuestas de pulsación sin desplazar el diseño.

## 6. PWA en móvil

| Situación | Criterio de aceptación |
|---|---|
| Pantalla instalada o en navegador | Usar como referencia una altura mínima de `100dvh` para acompañar las barras móviles. Permitir que el contenido crezca y se desplace. Comprobar el primer y el último control al expandir o retraer las barras. [Unidades dinámicas](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length) |
| Recortes y gestos | Aplicar las cuatro áreas seguras `env(safe-area-inset-*)` en los bordes expuestos, también en horizontal. Reservar al final del contenido la altura real del pie, incluida la zona segura una sola vez. [Áreas seguras](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) |
| Teclado virtual | Mantener visibles el campo enfocado, el cursor y la acción alcanzable dentro del área visible. Si hace falta, retirar temporalmente la navegación inferior y dejar la acción en el flujo desplazable. Restaurar posición y navegación al cerrar el teclado. [Área visual del navegador](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) |
| Sin conexión | Informar qué se puede consultar o guardar. Mostrar «Guardado en este dispositivo» solo después de una escritura local confirmada. Si falla, mantener el texto disponible y ofrecer «Reintentar». |
| Sincronización, si se adopta | Distinguir «Pendiente de sincronizar», «Sincronizado» y «Error de sincronización». Mostrar la cantidad pendiente y ofrecer reintento manual. Al recuperar conexión o reabrir, comprobar que cada registro se transfiera una vez. [Compatibilidad de la sincronización en segundo plano](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) |
| Instalación | Ofrecer «Instalar» en el menú cuando el navegador lo permita. En Safari de iPhone, orientar a Compartir → Añadir a pantalla de inicio → Abrir como app web. Si se descarta la invitación, continuar la tarea. Ocultarla en modo instalado. [Apple](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios) · [MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt) |

## Decisiones que siguen abiertas

El diseño debe admitir decidir más adelante qué ocurre con el deseo original, cómo se cierra el último subobjetivo, si habrá avisos externos, cómo se relacionan favoritos e inicio y quién nombra los niveles. También quedan por definir almacenamiento, protección, respaldo, restauración, borrado, permisos y alcance sin conexión. La sincronización es una variante condicionada a esa decisión.
