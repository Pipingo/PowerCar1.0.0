/**
 * Conexión de administrador para los scripts de mantenimiento.
 *
 * Usa el SDK de administrador de Firebase con una cuenta de servicio, así los
 * scripts siguen funcionando cuando las reglas de la base de datos bloquean
 * el acceso anónimo.
 *
 * Requisitos (ver .env.example y SECURITY.md):
 *   npm install --no-save firebase-admin
 *   GOOGLE_APPLICATION_CREDENTIALS=/ruta/fuera/del/repo/cuenta-servicio.json
 *   FIREBASE_DATABASE_URL=https://<tu-proyecto>-default-rtdb.firebaseio.com
 */

let admin;
try {
  admin = require('firebase-admin');
} catch {
  console.error('Falta firebase-admin. Instálalo con: npm install --no-save firebase-admin');
  process.exit(1);
}

const databaseURL = process.env.FIREBASE_DATABASE_URL;

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS || !databaseURL) {
  console.error(
    'Define GOOGLE_APPLICATION_CREDENTIALS y FIREBASE_DATABASE_URL antes de ejecutar este script (ver .env.example).'
  );
  process.exit(1);
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    databaseURL,
  });
}

const db = admin.database();
const auth = admin.auth();

/**
 * Reemplazo de las llamadas REST que usaban los scripts antes
 * (GET = leer, PUT = set, PATCH = update, DELETE = remove).
 */
async function requestJson(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const dbRef = db.ref(path);
  const body = options.body !== undefined ? JSON.parse(options.body) : undefined;

  if (method === 'GET') {
    const snapshot = await dbRef.once('value');
    return snapshot.val();
  }
  if (method === 'PUT') {
    await dbRef.set(body);
    return body;
  }
  if (method === 'PATCH') {
    await dbRef.update(body);
    return body;
  }
  if (method === 'DELETE') {
    await dbRef.remove();
    return null;
  }
  throw new Error(`Método no soportado: ${method}`);
}

module.exports = { admin, db, auth, requestJson };
