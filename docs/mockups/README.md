# App de autoconocimiento · Segunda versión

[Requisitos](../../REQUERIMIENTOS.md) · [Sistema de diseño](../../design-system/MASTER.md) · [Auditoría de los originales](../auditoria-ux.md)

## Mi día · Portada fotográfica elegida

**La opción B es el diseño de inicio.** La fecha, el saludo y el avance aparecen sobre la foto del objetivo principal. Debajo se ve el siguiente paso con su fecha. «Para hoy» reúne los pendientes y repasos. «Hábitos» muestra el avance del día y permite marcar cada actividad.

[Móvil](v2/01c-mi-dia-portada.png) · [Tablet](v2/09-tablet-portada.png) · [Escritorio](v2/10-escritorio-portada.png)

![Mi día con dos cafés en la portada, el objetivo Cuidar mis amistades, el siguiente paso y las acciones del día](v2/01c-mi-dia-portada.png)

## Explorar las pantallas

Las vistas de cada lámina se leen de izquierda a derecha. Algunas muestran decisiones independientes. Por ejemplo, en «Crear» puedes elegir entre una tarea puntual y una meta con pasos. Cambiar el objetivo principal es otra acción.

| Lámina | Izquierda | Centro | Derecha |
|---|---|---|---|
| [Personalización y captura](v2/01-mi-dia.png) | Referencia anterior de inicio, opción A | Orden y visibilidad | Entrada con teclado |
| [Primer uso y cierre](v2/01b-estados.png) | Inicio vacío | Último repaso programado | Cierre con dos pasos abiertos |
| [Objetivos](v2/02-objetivos.png) | Elegir qué crear | Pendiente «Comprar una fuente» | Confirmar cambio de principal |
| [Conceptos](v2/03-conceptos.png) | Para hoy y más adelante | Significado y aplicación | Programar la siguiente fecha |
| [Hábitos](v2/04-habitos.png) | Registro diario y favoritos | Observación opcional | Días con y sin nota |
| [Listas](v2/05-listas.png) | Ocho listas y sus formatos | Orden personal por niveles | Versión actual y anterior |
| [Formatos](v2/05b-formatos-de-listas.png) | Nombrar y elegir formato | Marcar o desmarcar | Leer el ejemplo de un talento |
| [Entradas y deseos](v2/05c-entradas.png) | Consultar versiones | Editar con un ejemplo | Tachar un deseo o abrirlo |
| [Exportar una lista](v2/06-exportacion.png) | Elegir alcance | Seleccionar la lista | Revisar texto y ejemplo |
| [Otras selecciones](v2/06b-alcance.png) | Un módulo con imágenes | Dos entradas concretas | Resultado de guardar la lista completa |
| [Exportación completa](v2/06c-archivo.png) | Revisar los cuatro módulos | Elegir portada e historias | Recuperarse de un fallo |
| [Crear y ordenar](v2/07-edicion.png) | Escribir o pegar un concepto | Crear un hábito | Elegir nivel y posición |
| [Instalación y conexión](v2/08-pwa.png) | Menú y ayuda en Safari | Cambios locales pendientes de envío | Error con el texto recuperable |

### Objetivos y deseos

La marca de un deseo permite tacharlo y desmarcarlo. Tocar el nombre abre tres posibilidades. Puedes crear un pendiente, iniciar un objetivo o añadir un paso a uno existente. En el ejemplo, «Salir con un amigo» se convierte en «Proponer una salida» dentro de «Cuidar mis amistades». El avance corresponde a las acciones que dependan de ti.

El conjunto elegido para Objetivos se complementa con las nuevas vistas de creación, cambio de principal y cierre. Para recorrerlo, abre [En marcha](objetivos/01-en-marcha.png), [Crear y organizar](objetivos/02-crear-y-organizar.png), [Mi día y cierre](objetivos/03-mi-dia-y-cierre.png), [Mis logros](objetivos/04-mis-logros.png) y [Añadir historias](objetivos/05-anadir-historias.png). La [guía del módulo](objetivos/README.md) explica cómo se conservan las historias al cerrar cada objetivo.

### Repasar y registrar

Al tocar «Repasar 2 conceptos» se abre la cola de hoy. La lectura separa lo que aprendiste, qué significa para ti y cuándo te sirve. Tras programar el próximo repaso, la cola se actualiza. «Al día» aparece al terminar el último.

![Cola de conceptos, lectura del significado personal y selección de la siguiente fecha](v2/03-conceptos.png)

Al marcar «Caminar», la confirmación de la actividad y el guardado de la nota son independientes. Puedes volver sin escribir o deshacer la marca. En el historial se ven días con y sin observaciones. El selector cambia de hábito.

![Hábitos con la marca separada del acceso al detalle, registro confirmado e historial de Caminar](v2/04-habitos.png)

### Volver a lo que pensabas

Desde una verdad, «Ver historial» lleva a las dos versiones fechadas. En las listas por niveles, «Mover» permite elegir el destino y la posición sin arrastrar. En el ejemplo de la lámina, «Que me escuchen sin interrumpir» ya figura primero en «Mucho».

![Catálogo de ocho listas, controles para mover entradas y versiones de una verdad personal](v2/05-listas.png)

### Revisar antes de guardar

En **Mi día**, abre el menú de ajustes de la portada y elige «Exportar». En escritorio, la acción está en la barra lateral. En «Mis talentos», el archivo de la lista completa contiene tres entradas y un ejemplo personal. Al elegir únicamente dos entradas, la revisión debe mostrar esas dos. La confirmación de tres entradas corresponde a la operación de lista completa. Compartir requiere una acción aparte.

![Revisión de Mis talentos con las tres entradas y el ejemplo personal incluido en el archivo](v2/06-exportacion.png)

En una exportación con fotos, la revisión muestra qué portadas y qué historias acompañan al archivo. Los pasos sin imagen conservan su texto y su posición. Si falla el guardado, se conserva la selección para poder reintentar.

## Mi día en tres tamaños

| [Móvil · 360–390 px](v2/01c-mi-dia-portada.png) | [Tablet · 768 px](v2/09-tablet-portada.png) | [Escritorio · 1280 px o más](v2/10-escritorio-portada.png) |
|---|---|---|
| Una columna y cinco destinos inferiores. Cada hábito tiene su propia fila. | La portada y el siguiente paso ocupan todo el ancho. «Para hoy» y «Hábitos» se leen en paralelo. | La portada se extiende a la derecha de la navegación lateral. Debajo quedan las dos columnas y el botón de captura centrado. |

![Mi día en escritorio con portada fotográfica, dos columnas y navegación lateral](v2/10-escritorio-portada.png)

## Decisiones para probar

- **Favoritos e inicio.** Las vistas prueban dos opciones independientes. «Leer» aparece en Inicio sin estrella y «Escribir» tiene estrella sin aparecer en Inicio.
- **Cierre.** Si quedan pasos abiertos, la propuesta destaca «Seguir con el objetivo» y permite confirmar el logro. El cierre de un pendiente conserva el registro. La medalla corresponde al cierre de un objetivo.
- **Niveles.** «Mucho», «Bastante» y «Un poco» ilustran una elección personal. Los nombres definitivos siguen abiertos.
- **Conexión.** La pantalla de sincronización ilustra una posibilidad si se elige guardar localmente y sincronizar. Un fallo de escritura muestra el texto recuperable. El almacenamiento, los permisos y el respaldo siguen por definir.

## Comprobación de diseño

La revisión aplicó el dominio `ux` de UI/UX Pro Max y el [MASTER](../../design-system/MASTER.md). En «Mi día», los centros de las marcas de Caminar y Leer estaban a unos 31 px al proyectar el [original](01-mi-dia.png) a 360 px. En el [diseño elegido](v2/01c-mi-dia-portada.png) quedan a unos 66 px. Esa distancia da espacio para dos áreas de 44 px con un intervalo mínimo de 8 px.

| Muestra de texto | Contraste aproximado |
|---|---|
| Objetivo principal sobre la zona oscura de la foto | 15,52:1 |
| Siguiente paso sobre grafito | 7,27:1 |
| Repasar 2 conceptos sobre negro | 18,59:1 |
| Registrado hoy sobre verde | 14,91:1 |
| Resumen de exportación sobre rosa | 7,77:1 |
| Error de escritura sobre grafito | 7,62:1 |
| Deshacer tras programar un repaso | 5,40:1 |

Las razones se estimaron sobre los PNG a partir de la luminancia relativa de colores representativos del texto y del fondo. Los valores de producción, la escala tipográfica y los márgenes se especifican en el MASTER.

**Pendiente de validar en una PWA funcional.** Medir las áreas táctiles y el contraste de cada estado, comprobar el recorrido del foco y «Atrás», y probar la ampliación al 200 %. Con el teclado abierto o al cambiar la altura de las barras del navegador, la última fila y el guardado deben seguir accesibles. Probar las cuatro áreas seguras en ambas orientaciones, la apertura desde el icono instalado, la conservación de borradores al fallar y los reintentos sin duplicados. Comparar los archivos generados con su vista previa.

[Indicaciones de generación de las láminas](v2/indicaciones.md)
