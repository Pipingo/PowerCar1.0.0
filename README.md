# PowerCar 1.0.0

Aplicación móvil para talleres mecánicos construida con Expo, React Native y Firebase.

## Inicio rápido

1. Copia `.env.example` a `.env`.
2. Completa las variables de Firebase con los valores de tu proyecto.
3. Instala dependencias con `npm install`.
4. Inicia la app con `npm start`.

## Variables de entorno

La app lee la configuración de Firebase de variables públicas de Expo (`EXPO_PUBLIC_FIREBASE_*`), definidas en `.env`. No subas valores reales al repositorio.

Los scripts de mantenimiento usan el SDK de administrador de Firebase y leen `GOOGLE_APPLICATION_CREDENTIALS` y `FIREBASE_DATABASE_URL` de tu entorno.

## Seguridad

Las cuentas usan Firebase Authentication: las contraseñas nunca se guardan en la base de datos. Consulta [SECURITY.md](SECURITY.md) para activar la autenticación, migrar los usuarios existentes y publicar las reglas de `database.rules.json`.

## Scripts

- `npm start`: inicia Expo.
- `npm run android`: ejecuta en Android.
- `npm run ios`: ejecuta en iOS.
- `npm run web`: ejecuta en web.
- `npm run assign:workshop-admins`: script de mantenimiento para asignar administradores por taller.
- `npm run migrate:auth`: migra los usuarios existentes a Firebase Authentication (ver SECURITY.md).
