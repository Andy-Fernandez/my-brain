# Auditoría UX · App de autoconocimiento

**17 de diciembre de 2026 · 7 láminas · 21 vistas móviles**  
[Propuesta actualizada](mockups/README.md) · [Requisitos generales](../REQUERIMIENTOS.md) · [Sistema de diseño](../design-system/MASTER.md)

> **Auditoría inicial.** Los hallazgos y las mediciones corresponden a las siete láminas originales enlazadas en cada sección. La [segunda versión](mockups/README.md) incorpora los cambios de UX y la ampliación posterior de Objetivos con pendientes, etapas, historias y medallas.

[Cobertura](#cobertura-de-requisitos) · [Tablas por pantalla](#hallazgos-por-pantalla) · [Tacto y lectura](#uso-con-una-mano-color-y-lectura) · [Contraste](#contraste-medido-en-las-imágenes) · [PWA](#pwa-y-estados-que-faltan) · [Escalado](#escalado-por-bloque) · [Pruebas de flujo](#pruebas-de-aceptación-para-el-siguiente-prototipo)

**La primera corrección debería ser aclarar qué datos se guardan y cuáles salen de la app.** En «Caminar» ya aparece «Hecho» mientras sigue pendiente «Guardar registro». En «Mis talentos» hay un ejemplo personal que desaparece de la vista previa. En ambos casos la persona debe poder anticipar el resultado antes de salir o guardar el archivo.

La identidad visual funciona mejor en el objetivo principal. El número «1 de 3», la barra y el paso tachado coinciden entre Inicio y el detalle. Conviene conservar esa claridad en los repasos, las marcas de hábitos y los elementos exportados.

**Cómo leer el informe** · Las tablas por pantalla reúnen 25 hallazgos, 9 de ellos críticos. Cada encabezado numerado abre la lámina correspondiente. Las letras I, C y D indican izquierda, centro y derecha. «Falta» indica que el diseño entregado deja sin mostrar el dato, el acceso o el resultado. Los tamaños proyectados, la accesibilidad interactiva y el comportamiento de la PWA necesitan validación en un prototipo.

| Severidad | Criterio |
|---|---|
| Crítica | Impide completar o verificar una tarea esencial, expone información privada a una selección dudosa o crea riesgo de pérdida de datos. |
| Media | Exige adivinar una acción, dificulta la lectura o el toque, o genera un error recuperable. |
| Baja | Añade ruido, repite una acción o introduce una inconsistencia menor. |

## Cobertura de requisitos

| Área | Evidencia visible | Cobertura pendiente |
|---|---|---|
| [Mi día](../REQUERIMIENTOS.md#mi-día) | Objetivo con avance, concepto de hoy, dos hábitos marcables, alta en una lista y personalización. | Acceso a varios repasos, estado sin pendientes, ocultar y recuperar bloques, retorno al guardar y resultado de la marca diaria. |
| [Objetivos](../modulos/01-objetivos.md) | Conversión voluntaria desde un deseo, motivo, fecha, principal, tres pasos, uno tachado y acción de cierre. | Alta directa, cambio de principal, cierre con pendientes y acceso posterior al objetivo logrado. |
| [Conceptos](../modulos/02-conceptos.md) | Texto, origen, situación de aplicación, repaso de hoy, opciones relativas y fecha libre. | Formulario para escribir o pegar, significado personal, momento de confirmar el repaso y actualización de Inicio. |
| [Hábitos](../modulos/03-habitos.md) | Varios hábitos, creación anunciada, favoritos, selección de visibles, nota opcional, días con y sin nota y selector de historial. | Alta efectiva, guardado en un toque, acceso al historial y aislamiento de registros al cambiar de hábito. |
| [Listas](../modulos/04-listas.md) | Nombre, tres formatos, ejemplo, ítem tachado visible, niveles, versiones y deseo sin fecha. | Acceso a todas las listas, edición por entrada, desmarcar, cambio de nivel y posición, conservación del orden y consulta de versiones. |
| [Exportación](../REQUERIMIENTOS.md#exportación) | Cuatro alcances anunciados. Se ilustra elegir una lista, revisar tres títulos y guardar un archivo Markdown. | Entrada al flujo, selección de módulo o entradas, contenido completo verificable, resultado del guardado y decisión separada de compartir. |

La conversación de requisitos y los módulos vigentes excluyen voz e IA. Los calendarios duplicables y el repaso espaciado siguen postergados. Un historial por días y la elección manual de otra fecha sí corresponden al alcance actual. [Registro de decisiones](../ideas-descartadas/README.md)

## Hallazgos por pantalla

### [01 · Mi día](mockups/01-mi-dia.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **01-I · Mi día.** La frase del concepto ocupa cinco líneas en media columna y omite «la otra persona» respecto a 03-C. «Hoy» oculta cuántos hay. En el bloque vecino las dos marcas están a unos 31–34 px entre centros proyectados. | Crítica | Consultar los conceptos elegidos y marcar el hábito correcto con una mano. | Apilar objetivo, repaso y hábitos. Mostrar «Repasar 2 conceptos» cuando haya dos y un fragmento literal que abra el original. Dar una fila de 48 px más 8 px de separación a cada hábito. |
| **01-I · Acciones.** El objetivo tiene flecha, «Conceptos» carece de señal de apertura y el gran corazón de Listas compite con «Añadir a una lista». | Media | Abrir el objetivo y sus pasos, consultar, capturar una idea. | Hacer tocables las tarjetas de consulta y rotular su destino. Reducir el corazón. Conservar el botón blanco inferior para capturar y ofrecer «Ver listas» como opción secundaria. |
| **01-C · Personalizar.** «Objetivo principal» tiene flecha donde las otras filas tienen interruptor. Los puntos sugieren arrastre y queda incierto qué ocurre con la selección al ocultar Hábitos. | Media | Elegir principal, ordenar el inicio y decidir qué hábitos aparecen. | Rotular «Cambiar objetivo». Ofrecer «Subir» y «Bajar». Al ocultar Hábitos conservar la selección y explicarlo. Al guardar, volver al inicio con el orden elegido. |
| **01-D · Nueva entrada.** El selector ilustrado ocupa un cuarto del alto. Al llegar desde Inicio se activa Listas y el cursor aparece sin teclado. | Media | Guardar rápidamente una idea o respuesta con ejemplo opcional. | Compactar el destino en una fila editable, poner el foco en la respuesta y mantener «Añadir ejemplo» accesible. Volver al origen con «Guardado en Qué hago cuando amo». Proteger el borrador al volver. |

### [02 · De deseo a objetivo](mockups/02-de-deseo-a-objetivo.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **02-I · Deseos.** Solo «Probar cerámica» muestra la conversión. «Ver el mar» y «Aprender italiano» presentan flechas sin indicar qué permiten. | Media | Guardar algo que quiero comprar, lograr, hacer o decir sin compromiso y convertirlo cuando yo decida. | Mostrar «Convertir en objetivo» en el detalle de cada deseo. El alta debe aceptar texto sin fecha. Cancelar la conversión devuelve al deseo intacto. |
| **02-C · Nuevo objetivo.** La única procedencia dibujada es «Desde Deseos». Falta el camino desde la pestaña Objetivos y el estado al cambiar de principal. | Crítica | Crear directamente o desde Listas y elegir un único objetivo principal. | Añadir «Nuevo objetivo» en Objetivos. Abrir el mismo formulario vacío o con el deseo elegido. Si ya existe un principal, identificar cuál será reemplazado y conservarlo en la lista. |
| **02-C · Edición.** Hay dos cursores simultáneos, campos verdes en el módulo amarillo, fecha de enero sin año y filas de pasos muy compactas. | Media | Redactar objetivo, motivo, plazo y subobjetivos. | Etiquetar «Objetivo» y «Por qué me importa», mostrar un solo foco y campos neutros. Indicar el año al cruzar diciembre. Ampliar las filas y rotular «Añadir paso». |
| **02-D · Objetivo principal.** «Marcar como logrado» domina con dos pasos pendientes. Falta el estado tras cerrar y la ruta para volver a leer el logro. | Crítica | Tachar pasos o el objetivo completo, consultar lo logrado y reflejarlo en «Mi día». | Priorizar la siguiente marca. Mantener el cierre manual, informar de los dos pendientes antes de confirmar y conservar sus estados. Mostrar el objetivo tachado en «Logrados» y actualizar Inicio. |
| **02-D · Subobjetivos.** «Reservar plaza» y «Asistir» están pendientes con colores distintos. | Baja | Distinguir pendientes de cumplidos. | Dar la misma apariencia a los pendientes. Conservar tachado, marca y contador para los cumplidos. |

### [03 · Conceptos](mockups/03-conceptos.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **03-I · Conceptos.** Una tarjeta y su dibujo ocupan casi todo «Para hoy». «Hacer una cosa a la vez» carece de fecha bajo «Más adelante». | Media | Encontrar todos los repasos y saber cuándo vuelven. | Usar filas con texto, fecha y acceso al detalle. Indicar cuántos hay hoy y cuándo termina la revisión. Mostrar la fecha de cada próximo repaso o «Sin programar» si se admite. |
| **03-C · Mi concepto.** El lápiz y «Guardar concepto» mezclan lectura y edición. Aparece «Cuándo me sirve», pero falta el significado personal. El alta por escritura o pegado queda oculta. | Crítica | Escribir o pegar, explicar con mis palabras y recordar cómo aplicarlo. | Diseñar el alta con «Concepto», «Qué significa para mí» y «Cuándo me sirve». Aceptar texto pegado y mantener el origen opcional. En lectura dar prioridad a «Programar próximo repaso». |
| **03-D · Volver a ver.** La misma idea pasa de «Para hoy» a «Mañana» sin mostrar qué acción efectuó el cambio. «Confirmar fecha» y «Guardar concepto» sugieren dos confirmaciones. | Media | Reprogramar después de leer y ver el cambio en «Mi día». | En repaso, confirmar una vez con «Programar para mañana, 18 dic». Actualizar la cola de hoy. En el alta, aplicar la fecha al borrador. Mostrar el calendario al elegir otra fecha. |

### [04 · Hábitos](mockups/04-habitos.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **04-I · Mis hábitos.** «Caminar» domina. En «Escribir» estrella y marca quedan a unos 30–33 px entre centros si ambas son acciones. Escribir figura como favorito y queda fuera de Inicio, mientras «Leer» aparece en Inicio sin estrella. El acceso al historial queda escondido. | Media | Crear y gestionar varios hábitos, favoritos, selección para Inicio e historial. | Las láminas sugieren dos decisiones independientes. Si se confirma, rotular «Favorito» y «Mostrar en Mi día» por separado en alta y detalle. Abrir detalle e historial desde el nombre y separar el registro diario. |
| **04-C · Caminar.** Coinciden «Hecho», «Omitir nota» y «Guardar registro». Al volver desde aquí resulta imposible saber si la actividad ya se guardó. | Crítica | Registrar hoy desde Inicio con observación opcional. | Guardar la marca en un toque y confirmar «Registrado hoy · Deshacer». Ofrecer «Añadir nota» y luego «Guardar nota» sobre el mismo día. Volver sin nota debe conservar la marca. |
| **04-D · Historial.** El icono superior y «Ver calendario» parecen repetir la acción. «Diciembre» carece de año. | Baja | Consultar por hábito días con y sin nota. | Mantener selector y registros, mostrar mes y año, y reunir el filtro de fecha en un control. Al cambiar a «Leer», mostrar solo sus días y notas. |

### [05 · Listas](mockups/05-listas.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **05-I · Mis listas.** Dos tarjetas consumen cerca del 44 % del alto. «Ideas» y «Qué me gusta de mí» aparecen en 06-C y quedan fuera de esta vista. «Cómo me gusta que me traten» carece de acceso visible. | Media | Encontrar listas personales, tantas como necesite, sin mezclar preguntas distintas. | Presentar un catálogo desplazable con nombre y formato en cada fila. Reutilizarlo para capturar y exportar. Mantener diferenciadas las listas de trato, sentirse amado y acciones propias al amar. |
| **05-C · Por niveles.** Las asas sugieren arrastrar. No se ve cómo elegir otra posición o cruzar de nivel por toque o teclado. El lápiz tampoco identifica qué se edita. | Crítica | Mover entre niveles y ordenar dentro de cada uno según criterio personal. | Ofrecer «Mover → nivel → posición», incluido «Al principio», y «Editar lista» aparte. Mantener la posición al reabrir y anunciar el destino. Tratar «Mucho», «Bastante» y «Un poco» como ejemplos. |
| **05-D · Mis verdades.** «Actual» y «Anterior» son claros. El nombre cambia respecto al catálogo, se omite el año y queda oculto cómo llegar al historial desde una entrada. | Media | Actualizar una verdad y recuperar lo que pensaba antes. | Conservar el nombre de la lista. Mostrar «Ver historial» por entrada, fechar cada versión con año y guardar la nueva como actual. Reducir la flor para poder comparar ambos textos. |

### [05b · Formatos de listas](mockups/05b-formatos-de-listas.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **05b-I · Nueva lista.** El cursor está activo, pero las tres tarjetas grandes y el pie ocupan casi toda la vista disponible incluso sin teclado. | Media | Nombrar una lista y elegir entre simple, para tachar y por niveles. | Conservar las explicaciones breves en filas de selección única. Permitir avanzar del nombre al formato con el teclado abierto, mostrar errores junto al campo y conservar el formato elegido. |
| **05b-C · Mis pendientes.** El asa y la casilla están demasiado cerca. La flecha de deshacer añade otro modo ambiguo de desmarcar. El cuaderno consume cerca del 30 % del alto. | Crítica | Tachar y desmarcar sin mover, borrar ni convertir la entrada en objetivo. | Mantener una casilla reversible con zona amplia. Trasladar «Mover» al menú o a un modo de ordenación. Usar el título «Para tachar» como rótulo compacto. Conservar la entrada visible tras las dos acciones. |
| **05b-D · Mis talentos.** Se ve un ejemplo desplegado, pero el lápiz superior puede referirse a la lista o a la entrada. En las filas plegadas la flecha cambia de dirección y estilo. | Media | Escribir, editar, añadir ejemplos y ordenar en distintos momentos. | Rotular «Editar lista» y «Editar entrada» por separado. Dar a cada entrada «Añadir ejemplo» y «Mover». Mantener el ejemplo opcional también en los otros formatos. |

### [06 · Exportación](mockups/06-exportacion.png)

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| **06-I · Exportar.** La pantalla empieza con cerrar y ningún otro diseño muestra cómo abrirla. Se anuncian cuatro alcances y solo se desarrolla «Una lista». | Crítica | Exportar todo, un módulo, una lista o entradas concretas. | Añadir «Exportar» al menú de Inicio y al de cada módulo o lista. Para todo, pasar a revisión. Para un módulo, elegir uno de cuatro. Para entradas, mostrar selección múltiple y recuento. |
| **06-C · Elegir lista.** El catálogo visible difiere de 05-I. El formato se parece a otro selector. El alcance al volver de la revisión queda sin representar. | Media | Elegir exactamente una lista y comprobar la selección. | Compartir el catálogo, hacer seleccionable toda la fila y conservar la elección al retroceder. Presentar Markdown como dato si es el único formato. Rotular «Revisar Mis talentos». |
| **06-D · Vista previa.** En 05b-D «Escuchar con atención» tiene un ejemplo personal. Aquí aparecen solo los tres títulos. El candado y «Solo se guardará esta lista» no aclaran si ese ejemplo se incluye. | Crítica | Revisar el contenido exacto antes de guardar y controlar qué datos salen. | Mostrar el archivo completo o un resumen identificado con «Ver contenido completo». Indicar ejemplos e historial incluidos. Comprobar que el archivo coincida con la revisión y excluya otras listas. |
| **06-D · Guardar archivo.** Falta el resultado de guardar, cancelar o fallar. No se representa el momento en que se decide compartir. | Media | Guardar y compartir como decisiones independientes. | Mostrar el resultado que el navegador pueda confirmar, conservar la selección ante error y ofrecer «Reintentar». Ofrecer «Compartir» por separado tras una acción explícita. |

## Uso con una mano, color y lectura

Cada PNG mide 1536 × 1024 y contiene tres marcos de unos 464 × 964 px. La proyección conserva la proporción del marco y multiplica sus distancias por 360/464 o 390/464. Sirve para detectar colisiones. El área táctil invisible y el tamaño tipográfico CSS exacto solo pueden medirse en la interfaz interactiva.

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| En 01-I, los controles de Caminar y Leer están separados verticalmente por unos 40 px del original. En 05b-C, el asa y la casilla están a 49 px en horizontal. Al proyectarlos, quedan **31–34 px** y **38–41 px** entre centros. | Crítica | Mínimo del proyecto de 44 × 44 px CSS sin activar otro control. | Para dos blancos centrados de 44 px y un intervalo de 8 px hacen falta 52 px entre centros sobre el mismo eje. Separar las filas de hábitos y sacar el asa del lado de la casilla. Aumentar solo el área invisible produciría solapamiento. |
| Las filas de subobjetivos de 02-C se proyectan en unos 39–43 px de alto. Las marcas de 01-I se ven de 24–26 px. Los iconos superiores quedan lejos del pulgar. | Media | Pulsar, volver, editar y guardar con una mano. | Reservar al menos 44 × 44 px para cada acción independiente, aunque el dibujo mida 20–24 px. Usar filas de 48 px y 8 px libres entre acciones. Mantener las acciones frecuentes cerca del borde inferior seguro. |
| La barra inferior de las láminas 01–05b tiene cinco iconos sin rótulo. La diana de Objetivos y la marca circular de Hábitos se parecen. En formularios, cambiar de pestaña podría abandonar texto escrito. | Media | Orientación, navegación atrás y continuidad del borrador. | Añadir nombres visibles y accesibles a los cinco destinos, destacar el activo por forma y peso, preservar texto y origen. Mostrar foco al navegar con teclado. |
| El botón inferior habitual se proyecta en 54–58 px y ocupa una buena posición. Los signos «+» superiores de Deseos, Conceptos, Hábitos y Listas repiten el alta. | Baja | Jerarquía de la acción principal. | Conservar un solo botón de alta al alcance del pulgar. Reservar la cabecera para navegación y acciones de menor frecuencia. |
| El color identifica módulos en 01-I y cambia de función en 02-C/D, 03-I, 04-I y 05b-I/C. Un hábito rosa puede parecer una lista y una fila verde puede significar «cumplida» o «pendiente». | Media | Interpretar estados y mantener la orientación. | Usar acentos de módulo en cabeceras y fondos neutros en filas. Mostrar selección, nivel, favorito y logro mediante nombre, forma y marca. |
| Casi todos los títulos, entradas y acciones compiten en negrita. En 01-I el texto azul tiene una interlínea proyectada de unos 20–22 px. En 03-C, el dibujo aparece antes del texto que se quiere recordar. | Media | Leer frases largas y distinguir texto propio, etiquetas y acciones. | Probar Plus Jakarta Sans, cuerpo y campos de 16/24 px, ayudas de 14/20, títulos de 28/34 y CTA de 16/22. Al ampliar al 200 %, dejar crecer el texto, reducir dibujos y mantener acciones alcanzables. |

### Contraste medido en las imágenes

Se muestrearon 14 regiones de los siete archivos. Se tomaron colores representativos de los trazos y fondos mediante la mediana de píxeles oscuros y claros, excluyendo tonos intermedios del suavizado. Las razones son aproximadas. La muestra más baja fue **6,77:1** y supera el objetivo de 4,5:1. Los estados de foco, error, pulsación y sincronización requieren sus propias mediciones. [Cálculo del contraste](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

| Muestra | Texto | Fondo | Contraste aproximado |
|---|---|---|---|
| 01-I · Objetivo principal | `#040604` | `#F4E728` | 15,79:1 |
| 01-I · Frase del concepto | `#010405` | `#4F95FB` | 6,88:1 |
| 01-I · Hábitos | `#020606` | `#18E77A` | 12,36:1 |
| 01-I · Listas | `#040304` | `#F96DA0` | 7,57:1 |
| 01-I · Añadir a una lista | `#050407` | `#FDFDFD` | 20,10:1 |
| 04-C · Opcional | `#BBBABB` | `#020202` | 10,72:1 |
| 05b-I · Escribir y ordenar | `#000304` | `#4A93FC` | 6,77:1 |
| 06-D · Solo se guardará esta lista | `#F8F8F8` | `#010101` | 19,65:1 |

**Decisión de diseño** · Conservar tinta oscura sobre los cuatro acentos. La prioridad es dar un significado estable al color y liberar espacio para texto y acciones. El [MASTER](../design-system/MASTER.md) normaliza la tinta a un solo valor y calcula de nuevo los contrastes para esos pares.

## PWA y estados que faltan

Estas filas describen **riesgos de diseño pendientes de prueba**. Las láminas muestran una pantalla ideal de unos 748 px de alto a 360 px de ancho. En un área visible de 360 × 640 quedan aproximadamente 108 px por recuperar mediante desplazamiento o adaptación, incluso antes de escribir.

| Problema | Severidad | Requerimiento afectado | Mejora concreta |
|---|---|---|---|
| El botón inferior y la navegación ocupan dos franjas consecutivas. En 06-D el botón queda junto al borde físico. Falta una variante con recorte y zona de gestos. | Media | Áreas seguras en navegador y PWA instalada. | Reservar `env(safe-area-inset-top)`, `env(safe-area-inset-bottom)` y los laterales `left` y `right` en horizontal. Contar el espacio inferior una sola vez. Comprobar que la última fila suba por encima del pie completo. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) |
| Un marco de alto fijo puede dejar la última acción bajo las barras móviles al expandirse. | Media | Acceso al CTA en 360–390 px y pantallas bajas. | Tomar `100dvh` como altura mínima dinámica y evitar bloquear el contenido en `100vh`. Probar barras abiertas y retraídas, orientación horizontal y retorno desde el segundo plano. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length) |
| Los formularios de 01-D, 02-C, 03-C, 04-C y 05b-I carecen de estado con teclado. La nota y el motivo son especialmente vulnerables a quedar tapados. | Crítica | Escribir, revisar y guardar sin perder el borrador. | Probar el último campo con texto de varias líneas. Mantener cursor y error visibles, permitir desplazamiento y dejar Guardar alcanzable. Replegar la navegación si falta altura. El teclado puede reducir solo el área visual, incluso con altura dinámica. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) |
| Las marcas y los formularios carecen de estado sin conexión, error de escritura o recuperación. | Crítica | Saber si una reflexión o marca diaria se conserva. | Definir qué operaciones funcionan sin red. Separar «Sin conexión» de «Guardado en este dispositivo». Si falla el guardado, conservar la entrada, indicar el fallo y ofrecer reintento. Probar cerrar y reabrir después de una escritura confirmada. |
| Si se adopta sincronización, falta distinguir el guardado local del envío pendiente. | Media | Sincronización pendiente y reintentos. | Mostrar «2 cambios pendientes», detalle y «Reintentar». Al reconectar o reabrir, verificar que se envíen una sola vez. Diseñar también la recuperación manual por la disponibilidad limitada del envío en segundo plano. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) |
| Falta una vía de instalación y su variante para uso desde pantalla de inicio. | Media | Instalar sin interrumpir la tarea principal. | Añadir «Instalar» en el menú cuando esté disponible. En Safari de iPhone, explicar Compartir → Añadir a pantalla de inicio → Abrir como app web. Permitir descartar y ocultar la opción al abrir instalada. [Apple](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios) · [MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt) |
| Solo se ilustran estados con contenido. Un inicio vacío podría parecer una carga fallida. | Media | Primer uso y retorno tras terminar tareas. | Distinguir «Elige tu objetivo», «Hoy no hay conceptos pendientes», «Elige hábitos» y «Crea tu primera lista» de carga, fallo y bloques ocultos voluntariamente. Conservar una acción primaria por contexto. |

## Escalado por bloque

Propuesta para los tamaños que faltan en las imágenes. A 360–390 px, dejar 16 px de margen por lado. A 768 px, dejar 24 px. Desde 1280 px, centrar un conjunto de hasta 1184 px, con navegación lateral de 192 px, separación de 32 px y hasta 960 px para el contenido. Alinear el orden visual, la lectura y el foco.

| Bloque | Móvil · 360–390 px | Tablet · 768 px | Escritorio · 1280 px o más |
|---|---|---|---|
| Mi día | Objetivo con avance, repaso, filas de hábitos y captura en una columna. | Objetivo arriba, dos columnas de 350 px para repaso y hábitos. Captura accesible abajo. | Dos columnas de 468 px. Objetivo y repaso junto a hábitos y captura. Respetar el orden personalizado. |
| Personalización y nueva entrada | Selector compacto encima del contenido. Una acción de guardado. | Formulario centrado hasta 560 px. Ejemplo debajo del texto. | Edición hasta 616 px con contexto o vista de Inicio en 320 px si aporta información. |
| Deseos y Objetivos | Lista → detalle → edición. Pasos verticales de ancho completo. | Índice de 280 px y detalle de 420 px. Edición extensa en una columna. | Índice de 320 px y detalle de 616 px con progreso, motivo y pasos alineados. |
| Conceptos y repaso | Cola de hoy → lectura → próxima fecha. | Cola de 280 px y lectura de 420 px. Selector de fecha dentro del detalle. | Cola de 320 px y lectura de 616 px. Mantener el calendario compacto y la acción junto al concepto. |
| Hábitos e historial | Una fila por hábito. Nota opcional en detalle e historial por fecha. | Hábitos en 280 px, día y notas en 420 px. | Selector en 320 px y registro con historial en 616 px. La nota se mantiene junto a su fecha. |
| Catálogo y tres formatos | Filas de ancho completo. Niveles apilados. Mover por menú. | Catálogo de 280 px y lista de 420 px. Conservar niveles apilados para respuestas largas. | Catálogo de 320 px y detalle de 616 px. Usar el ancho del detalle para el texto y el orden vertical. |
| Versiones de una verdad | Actual seguida de las anteriores, fecha completa. | Lectura centrada hasta 560 px, con versiones sucesivas. | Comparar actual y anterior en dos columnas de 468 px si caben. Las demás versiones siguen en orden cronológico. |
| Exportación | Alcance → selección cuando corresponda → revisión → guardar. | Pasos centrados hasta 560 px y nombre de archivo con salto de línea. | Selección de 320 px y previsualización de 616 px. Actualizar recuento y contenido juntos. Guardar dentro del panel de revisión. |

## Pruebas de aceptación para el siguiente prototipo

| Recorrido | Resultado que debe poder comprobarse |
|---|---|
| Crear un deseo, cancelar la conversión, retomarla y marcar «Elegir taller». Crear después un objetivo directamente. | El deseo inicial puede permanecer sin fecha. El objetivo elegido muestra 1 de 3 tanto en el detalle como en Inicio. Tras cerrarlo sigue disponible en Logrados. |
| Pegar un concepto, añadir significado y situación, programarlo para mañana y volver a programarlo tras leerlo. | Aparece en la fecha elegida con sus palabras originales. El nuevo repaso actualiza la cola una sola vez. |
| Marcar «Caminar» en dos días, solo uno con nota, y abrir «Leer». | Hay dos días y una nota en Caminar. Leer conserva sus propios registros. Marcar y volver sin escribir también funciona. |
| Guardar una acción en «Qué hago cuando amo», desmarcar «Comprar una libreta» y mover «Que me escuchen sin interrumpir» al primer lugar de otro nivel. | Las listas de cómo recibo amor conservan su contenido. La libreta sigue visible y no genera un objetivo. La posición elegida persiste al reabrir. |
| Cambiar «Prefiero trabajar solo» por «Prefiero empezar solo y luego contrastar ideas». | Se pueden leer ambas versiones, identificar la vigente, sus fechas y la entrada a la que pertenecen. |
| Exportar toda la app, un módulo, «Mis talentos» y dos entradas concretas en cuatro operaciones. | Comparar cada archivo con su vista previa. El completo conserva objetivos y pasos con estado, conceptos y recordatorios, días y notas de hábitos, listas con orden, niveles, marcas y cambios. En los parciales solo aparece lo elegido. El ejemplo personal tiene el tratamiento indicado en la revisión. Guardar nunca implica compartir. |
| Repetir la captura sin red y con teclado, volver atrás y reintentar ante un error. | El resultado distingue borrador, escritura confirmada y, si procede, envío pendiente. El reintento conserva la información y evita duplicados. |

**Validación pendiente en dispositivo** · Probar a 360 × 640, 390 × 844, 768 × 1024 y 1280 × 800, con orientación horizontal, texto al 200 %, tacto, teclado y lector de pantalla. En móvil contrastar navegador e instalación desde Inicio. Medir áreas activas y comprobar que el foco, la última fila y el CTA queden accesibles.

**Base de la revisión** · Se aplicaron las consultas del dominio `ux` de UI/UX Pro Max sobre contraste, áreas táctiles, diseño móvil, lectura, foco, arrastre y altura dinámica. Para áreas seguras, uso sin red, barra inferior y jerarquía de acciones se usaron las guías generales de la herramienta y las referencias técnicas enlazadas, al faltar coincidencias directas en su buscador. El MASTER se creó durante esta revisión como propuesta. La cobertura funcional procede de los requisitos vigentes.
