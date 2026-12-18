# App de autoconocimiento

Desde «Mi día» puedes añadir una idea con un ejemplo opcional. En «Listas» puedes volver a leerla, editarla y consultar las versiones anteriores. En la versión conectada, el dispositivo cifra el contenido antes de guardarlo en la cuenta.

## Probar en local

Desde este directorio, con Node.js 22.12 o posterior.

```sh
npm ci
npm run dev
```

Si ejecutas `npm run dev` sin configurar Supabase, se abre la demostración local. Usa datos ficticios. Este modo guarda en IndexedDB en el perfil de navegador y dirección que uses.

## Probar con la cuenta privada

1. En el proyecto de Supabase, aplica la migración [202612170001_private_ideas.sql](supabase/migrations/202612170001_private_ideas.sql). Crea la cuenta autorizada con su correo confirmado. Desactiva el registro público y los accesos anónimos. [Configuración de Auth](https://supabase.com/docs/guides/auth/general-configuration)
2. Configura el enlace mágico para enviar un código con `{{ .Token }}`. El SMTP integrado sirve para pruebas con correos del equipo del proyecto y tiene límites de envío. Configura SMTP propio para el acceso habitual. [Plantilla de código](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Entrega de correo](https://supabase.com/docs/guides/auth/auth-smtp)
3. Copia `.env.example` a `.env.local` y completa la URL de tu proyecto y su clave `sb_publishable_`. Vite incluye estas variables en el cliente. Mantén las claves administrativas fuera de la configuración de Vite. [Claves de API](https://supabase.com/docs/guides/getting-started/api-keys)
4. Ejecuta la compilación y la vista previa. Para probar desde el iPhone y la Mac, sirve la compilación por HTTPS en una dirección accesible desde ambos.

```sh
npm run build
npm run preview
```

Al entrar por primera vez, guarda la clave de recuperación y confírmala en la app. Usa esa misma clave para abrir tus ideas desde el otro dispositivo. Prueba con datos ficticios hasta verificar el respaldo y su restauración. [Decisión de arquitectura](../docs/arquitectura.md)

## Desbloqueo rápido

En la cuenta privada, introduce la clave de recuperación y pulsa **Activar en este dispositivo**. Acepta crear una clave de acceso y confírmala si el sistema lo pide. El dispositivo elige entre Face ID, huella o código según su configuración. El navegador y el proveedor de claves deben admitir [WebAuthn con PRF](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API/WebAuthn_extensions#prf). Para probarlo usa HTTPS o `localhost`.

- Si vuelves antes de dos minutos y la app sigue en memoria, retomas la pantalla en la que estabas.
- Al cumplir dos minutos en segundo plano, la app bloquea los datos y cierra los formularios. Guarda los cambios antes de salir. Si recargas o el sistema cierra la app por completo, tendrás que desbloquearla al abrirla.
- Si el aviso del sistema no aparece, toca **Desbloquear con el dispositivo**. También puedes elegir **Usar clave de recuperación**. Conserva esa clave por si cambias de dispositivo, borras los datos del sitio o el proveedor deja de estar disponible.
- **Mi cuenta → Desactivar desbloqueo rápido** elimina la copia cifrada del navegador. Puedes gestionar la clave de acceso por separado en el gestor de contraseñas del sistema.

## Volver y salir

Las flechas y el botón Atrás recorren las vistas anteriores. Tocar **Mi día** vuelve directamente al inicio. Desde ahí, Atrás pide confirmación. También puedes elegir **Mi cuenta → Salir de la app**. Al confirmar, los datos quedan bloqueados y la sesión de correo sigue abierta. Si el navegador impide cerrar la ventana, verás la pantalla de desbloqueo. Para dejar la cuenta usa **Cerrar sesión**.
