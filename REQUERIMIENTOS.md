# App móvil de autoconocimiento

**17 de diciembre de 2026** · Resumen general de requisitos

[Ver la propuesta visual actualizada](docs/mockups/README.md) · [Sistema de diseño](design-system/MASTER.md) · [Arquitectura y primer recorrido](docs/arquitectura.md)

**Objetivo de la app.** Quiero reconocer qué me importa, cómo actúo y qué voy aprendiendo de mí. Puedo escribirlo con mis palabras, repasar los conceptos hasta interiorizarlos y volver a mis respuestas para ver cómo cambian con el tiempo.

## Módulos

Cada enlace abre los requisitos, los ejemplos y las decisiones pendientes del módulo.

| Módulo | Para qué me sirve | Fase sugerida | Tu prioridad | Avance real |
| --- | --- | --- | --- | --- |
| [01. Objetivos](modulos/01-objetivos.md) | Organizar pendientes y objetivos, seguir mi avance y revivir mis logros. | Ahora | Por decidir | Sin verificar |
| [02. Conceptos](modulos/02-conceptos.md) | Guardar lo que aprendo y elegir cuándo repasarlo. | Ahora | Por decidir | Sin verificar |
| [03. Hábitos](modulos/03-habitos.md) | Registrar lo que practico y observar cómo me afecta. | Ahora | Por decidir | Sin verificar |
| [04. Listas](modulos/04-listas.md) | Organizar mis descubrimientos, ideas y deseos. | Ahora | Por decidir | Sin verificar |

Para elegir el orden de desarrollo, cambia «Por decidir» por «Ahora», «Después» o «Explorar». El avance se registra por separado. Aún no se ha verificado ninguna funcionalidad.

## Mi día

**Diseño elegido · Opción B con portada fotográfica.** La fecha y el saludo acompañan la foto del objetivo principal. Debajo del avance veo el siguiente paso. «Para hoy» reúne los pendientes y repasos. «Hábitos» muestra cuántos marqué de los que elegí para el inicio.

El inicio es personalizable. Desde aquí puedo hacer cuatro cosas.

- Ver el avance de mi objetivo principal, el siguiente paso y su fecha o la próxima revisión. Al tocarlo, veo el detalle. Los demás pendientes de hoy aparecen por separado.
- Consultar los conceptos que elegí repasar hoy.
- Marcar los hábitos que seleccioné para el inicio.
- Añadir una idea o una respuesta a mis listas.

[Mi día en móvil](docs/mockups/v2/01c-mi-dia-portada.png) · [Tablet](docs/mockups/v2/09-tablet-portada.png) · [Escritorio](docs/mockups/v2/10-escritorio-portada.png) · [Instalación, conexión y errores](docs/mockups/v2/08-pwa.png)

## Exportación

Puedo exportar toda mi información, un módulo, una lista o entradas concretas. Antes de guardar reviso qué incluye el archivo. Compartirlo es una decisión aparte. La propuesta es generar un archivo Markdown (`.md`) y, si selecciono imágenes, incluirlas en una carpeta junto al archivo con enlaces que pueda abrir fuera de la app.

**Cómo comprobarlo.** Al exportar todo, conservo mis pendientes y objetivos con sus fechas, etapas, pasos y estados, además de las medallas de «Mis logros» con sus portadas, fotos y capturas en orden. También conservo los conceptos y recordatorios, el historial de hábitos con sus observaciones y las listas con su orden, niveles, marcas y cambios.

Si elijo solo «Mis talentos», el archivo contiene únicamente esa lista.

[Revisar una lista](docs/mockups/v2/06-exportacion.png) · [Elegir módulo o entradas y compartir](docs/mockups/v2/06b-alcance.png) · [Exportación completa e imágenes](docs/mockups/v2/06c-archivo.png)

## Alcance y privacidad

**Sin IA ni voz.** Quedan fuera las integraciones con IA, los asistentes, las sugerencias generadas por IA, la grabación, la transcripción y las conversaciones por voz. Las [ideas descartadas](ideas-descartadas/README.md) se conservan solo como registro, fuera de la implementación.

**Decidido.** Una cuenta privada y una base central permitirán usar los mismos datos en el iPhone y la Mac. La primera versión guardará con internet. Los textos y las fotos se cifrarán en el dispositivo antes de enviarse. La misma clave de recuperación permitirá desbloquearlos en ambos equipos.

**Pendiente.** Configurar el alojamiento y probar el respaldo, la restauración y el borrado antes de usar información personal. Compartir un archivo exportado requiere una acción explícita. [Arquitectura y alcance](docs/arquitectura.md)
