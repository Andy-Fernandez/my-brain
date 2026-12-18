# Arquitectura de la app de autoconocimiento

## Arquitectura elegida

Una sola persona abrirá la misma PWA en el iPhone y la Mac. Una cuenta privada da acceso a una base central. Los cambios guardados se consultan desde ambos dispositivos. La interfaz usa React, TypeScript y Vite y se distribuye por HTTPS.

La implementación de Ideas usa Supabase para la cuenta y PostgreSQL para guardar las ideas cifradas. La migración limita el acceso a los registros de cada cuenta autenticada. El proyecto se configurará con una sola cuenta habilitada y el registro público desactivado. [Configuración de Auth](https://supabase.com/docs/guides/auth/general-configuration) · [Permisos de la base](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Conexión y cifrado

- La primera versión necesita internet para consultar la cuenta y guardar. Si se interrumpe la conexión durante la edición, el formulario conserva el texto mientras siga abierto y permite reintentar. Un cambio solo se confirma cuando lo acepta la base central.
- El dispositivo genera una clave de recuperación aleatoria de 256 bits. En cada dispositivo, se inicia sesión con un código de correo y se introduce esa misma clave para desbloquear. La clave se importa a Web Crypto como clave no exportable y permanece en memoria mientras la app está desbloqueada. El código del correo por sí solo no permite descifrar el contenido.
- Con el desbloqueo rápido activado, la app solicita una clave de acceso de la plataforma con verificación de usuario obligatoria. Usa la [extensión PRF de WebAuthn](https://www.w3.org/TR/webauthn-3/#prf-extension) con una sal aleatoria para obtener una clave AES-256-GCM. En el almacenamiento local del navegador solo se guarda, para esta función, el identificador de la credencial, la sal y una copia cifrada de la clave de recuperación. El cifrado autentica la cuenta y el identificador de la credencial. En cada desbloqueo se valida la clave recuperada contra el verificador de la cuenta. Si falla, se puede introducir la clave de recuperación manualmente.
- La app oculta la interfaz al pasar a segundo plano. Al volver, comprueba el tiempo transcurrido aunque el sistema haya suspendido los temporizadores. A partir de dos minutos descarta la clave en uso y desmonta las vistas privadas. **Bloquear** y **Salir de la app** lo hacen inmediatamente. Al recargar se vuelve a solicitar la verificación. [Uso y recuperación](../app/README.md#desbloqueo-rápido)
- La app cifra cada idea, sus ejemplos, sus fechas y su historial con AES-256-GCM antes de enviarlos. El cifrado autentica también la cuenta, el identificador y la revisión. Supabase recibe el contenido cifrado, un verificador cifrado de la clave y los metadatos de operación, como el correo de la cuenta, los identificadores, el tamaño y la revisión. El código que sirve el alojamiento web se ejecuta en el dispositivo, por lo que forma parte de la confianza del sistema. [Parámetros de AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) · [Gestión de claves](https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html)
- Las fotos se cifrarán en el dispositivo antes de subirse cuando se implemente el adjunto de imágenes. El cifrado de Ideas ya funciona en pruebas. La implementación de fotos queda pendiente.

El correo, la región y el plan del proveedor se eligen al configurar el servicio. [Acceso por código de correo](https://supabase.com/docs/guides/auth/auth-email-passwordless)

## Módulos y persistencia

- Un solo proyecto contiene Objetivos, Conceptos, Hábitos y Listas. «Mi día» consulta los módulos para mostrar lo que toca hoy y usa las mismas operaciones para modificarlo.
- Los módulos tendrán sus propias entidades y reglas. Un objetivo agrupa pasos e historias. Un hábito conserva un registro por fecha. Una lista conserva el orden y las versiones de sus entradas. Cada concepto guarda la fecha del próximo repaso.
- Las pantallas acceden a los datos mediante las operaciones de cada módulo. La base central usará identificadores estables y cambios de esquema versionados. Los cambios relacionados, como una edición y su versión previa, se guardarán en una sola transacción.
- Se expresarán las fechas de calendario de hábitos y repasos como `AAAA-MM-DD`. Los instantes de creación y edición se guardarán con ISO 8601 en UTC.

## Datos personales

- La versión con cuenta y cifrado se probó con datos ficticios y un servicio simulado. El proyecto de Supabase y el alojamiento HTTPS siguen pendientes. El modo de desarrollo local usa su propia base IndexedDB.
- Antes de incorporar datos reales se probarán el acceso privado, la restauración de un respaldo completo y el borrado de registros y fotos. El respaldo conservará registros, relaciones, historial, orden y fotos. En Supabase, los archivos requieren una copia aparte de la que respalda la base de datos. [Respaldos de base de datos](https://supabase.com/docs/guides/platform/backups)
- La exportación Markdown permitirá leer fuera de la app o compartir una selección después de revisarla. El formato de respaldo restaurable se versionará para conservar todos los datos necesarios al importar. [Requisitos de exportación](../REQUERIMIENTOS.md#exportación)

## Primer recorrido con la cuenta privada

Entrar con la misma cuenta en el iPhone y la Mac. Crear una idea ficticia con un ejemplo desde «Mi día» en el iPhone. Verla en «Listas» desde la Mac, editarla y comprobar que el iPhone recupera la versión actual y el historial al volver a abrir la lista. Comprobar también que una visita sin sesión queda fuera de los datos.
