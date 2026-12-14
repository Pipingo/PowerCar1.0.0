/**
 * Reemplaza mecanicos actuales por nuevos mecanicos por zona.
 *
 * Acciones:
 * 1) Quita rol mechanic por taller a una lista de usuarios previa.
 * 2) Crea 3 mecanicos nuevos por zona (si no existen).
 * 3) Asigna esos nuevos usuarios como mechanic solo en su zona.
 *
 * Uso:
 *   node scripts/reemplazarMecanicosPorZona.js
 */

const crypto = require('crypto');
const { auth, requestJson } = require('./firebaseAdmin');
const { usernameToEmail } = require('../authUsername');

const WORKSHOPS = ['Taller Centro', 'Taller Norte', 'Taller Sur'];

const PREVIOUS_MECHANICS = [
  'Adriaa',
  'Arian',
  'Brayan',
  'Dilan',
  'Dilanyicopapiequisde',
  'Edward',
  'ElWaza',
  'Fabian',
  'ISLANDBOY67',
];

const NEW_MECHANICS_BY_ZONE = {
  'Taller Centro': ['mecanico_centro'],
  'Taller Norte': ['mecanico_norte'],
  'Taller Sur': ['mecanico_sur'],
};

const defaultWorkshopsAsUser = () => ({
  'Taller Centro': 'user',
  'Taller Norte': 'user',
  'Taller Sur': 'user',
});

/**
 * Crea la cuenta de Firebase Authentication del usuario si no existe.
 * Devuelve la contraseña temporal generada, o null si la cuenta ya existía.
 */
const ensureAuthAccount = async (username, existingUid) => {
  if (existingUid) return { uid: existingUid, tempPassword: null };

  const email = usernameToEmail(username);
  try {
    const existing = await auth.getUserByEmail(email);
    return { uid: existing.uid, tempPassword: null };
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }

  const tempPassword = crypto.randomBytes(9).toString('base64url');
  const created = await auth.createUser({ email, password: tempPassword, displayName: username });
  return { uid: created.uid, tempPassword };
};

const mergeWorkshops = (existingWorkshops = {}) => {
  const merged = defaultWorkshopsAsUser();
  WORKSHOPS.forEach((w) => {
    if (existingWorkshops[w] === 'admin' || existingWorkshops[w] === 'workshop_admin') {
      merged[w] = existingWorkshops[w];
    }
  });
  return merged;
};

async function replaceMechanicsByZone() {
  console.log('Obteniendo usuarios registrados...');
  const users = (await requestJson('registeredUsers')) || {};

  // 1) Quitar mechanic a mecanicos anteriores (manteniendo admin si existiera)
  for (const username of PREVIOUS_MECHANICS) {
    const current = users[username];
    if (!current) continue;

    const workshops = mergeWorkshops(current.workshops || {});

    await requestJson(`registeredUsers/${username}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: 'user',
        workshops,
      }),
    });

    console.log(`- ${username}: ahora role=user y sin mechanic por zona`);
  }

  // 2) Crear y asignar nuevos mecanicos por zona
  for (const [zone, usernames] of Object.entries(NEW_MECHANICS_BY_ZONE)) {
    for (const username of usernames) {
      const current = users[username] || {};
      const workshops = mergeWorkshops(current.workshops || {});
      workshops[zone] = 'mechanic';

      const { uid, tempPassword } = await ensureAuthAccount(username, current.uid);

      const payload = {
        username,
        uid,
        role: 'mechanic',
        workshops,
      };

      await requestJson(`registeredUsers/${username}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      await requestJson(`uidToUsername/${uid}`, {
        method: 'PUT',
        body: JSON.stringify(username),
      });

      console.log(`- ${username}: mechanic en ${zone}`);
      if (tempPassword) {
        console.log(`  Contraseña temporal (entrégala en privado): ${tempPassword}`);
      }
    }
  }

  console.log('\nResumen final:');
  for (const [zone, usernames] of Object.entries(NEW_MECHANICS_BY_ZONE)) {
    console.log(`  ${zone}: ${usernames.join(', ')}`);
  }

  console.log('\nProceso completado.');
}

replaceMechanicsByZone().then(() => process.exit(0)).catch((error) => {
  console.error('Error en reemplazo de mecanicos:', error.message);
  process.exit(1);
});
