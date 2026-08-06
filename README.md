# PowerCar 1.0.0

Aplicación móvil para talleres mecánicos construida con Expo, React Native y Firebase.

## Inicio rápido

1. Copia `.env.example` a `.env`.
2. Completa las variables de Firebase con los valores de tu proyecto.
3. Instala dependencias con `npm install`.
4. Inicia la app con `npm start`.

## Variables de entorno

La app usa variables públicas de Expo para la configuración de Firebase. No subas valores reales al repositorio. Mantén los secretos únicamente en tu entorno local o en el proveedor de despliegue.

Los scripts de mantenimiento leen `FIREBASE_URL` y `PREVIOUS_MECHANICS` desde tu entorno local.

## Scripts

- `npm start`: inicia Expo.
- `npm run android`: ejecuta en Android.
- `npm run ios`: ejecuta en iOS.
- `npm run web`: ejecuta en web.
- `npm run assign:workshop-admins`: script de mantenimiento para asignar administradores por taller.
