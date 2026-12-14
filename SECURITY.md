# Seguridad de PowerCar

Este documento explica cómo PowerCar maneja las cuentas y qué hay que hacer
en la consola de Firebase para activar la protección completa.

## Cómo funciona ahora

- **Contraseñas:** las guarda y verifica **Firebase Authentication**, que las
  almacena con hash. La app ya no lee ni compara contraseñas, y las reglas de
  la base de datos rechazan cualquier campo `password` en `registeredUsers`.
- **Nombre de usuario:** se sigue entrando con usuario y contraseña. Por
  dentro, `authUsername.js` convierte el usuario en un correo interno
  (`u<hex>@powercar-users.example.com`) que nunca recibe mensajes.
- **Configuración de Firebase:** se lee de variables de entorno
  (`.env`, ver `.env.example`). No hay claves escritas en el código.
- **Cuentas fijas eliminadas:** se quitaron las cuentas `admin/admin`,
  `mecanico/mecanico` y `usuario/usuario` que estaban en `App.js`.
- **Reglas de la base:** `database.rules.json` exige sesión iniciada para leer
  o escribir, y solo un admin puede cambiar el rol o los talleres de otra
  persona.
- **Scripts de mantenimiento:** usan el SDK de administrador con una cuenta de
  servicio (`scripts/firebaseAdmin.js`) en lugar de escribir en la base sin
  autenticación.

## Pasos para activarlo (una sola vez, en este orden)

1. **Configura el `.env`.** Copia `.env.example` a `.env` y completa los
   valores de *Consola de Firebase > Configuración del proyecto > Tus apps*.
2. **Activa el inicio de sesión con contraseña.** *Authentication > Método de
   acceso > Correo electrónico/contraseña > Habilitar.*
3. **Descarga una cuenta de servicio.** *Configuración del proyecto > Cuentas
   de servicio > Generar nueva clave privada.* Guarda el JSON **fuera** del
   repositorio y define en tu terminal:

   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS=/ruta/segura/cuenta-servicio.json
   export FIREBASE_DATABASE_URL=https://<tu-proyecto>-default-rtdb.firebaseio.com
   npm install --no-save firebase-admin
   ```

4. **Migra los usuarios existentes.** Primero en modo simulación y luego de
   verdad:

   ```bash
   node scripts/migrarUsuariosAuth.js
   node scripts/migrarUsuariosAuth.js --aplicar
   ```

   El script crea las cuentas en Authentication con la misma contraseña que
   tenía cada persona y borra las contraseñas de la base. Si una contraseña
   tenía menos de 6 caracteres, genera una temporal y la muestra al final:
   entrégala en privado.

5. **Publica las reglas.** Copia el contenido de `database.rules.json` en
   *Realtime Database > Reglas* y publica (o usa `firebase deploy --only database`).
6. **Prueba la app:** registro, inicio de sesión, cambio de taller, citas,
   carrito y chat.

## Pendientes recomendados

- Los admins de taller (rol `admin` solo dentro de `workshops`) no pasan la
  regla de admin, que mira el rol global. Si deben poder cambiar roles,
  asígnales `role: "admin"` o ajusta las reglas.
- `products`, `services`, `appointments`, `orders`, `chats` y `groups` ahora
  exigen sesión, pero cualquier usuario con sesión puede leerlos y escribirlos.
  El siguiente paso es limitar cada uno a su dueño o a su taller.
- La configuración anterior de Firebase sigue en el historial de git. Las API
  keys web de Firebase no son secretas por sí mismas (la protección son las
  reglas), pero puedes restringir la clave a tu app en Google Cloud Console.
