/**
 * Migra los usuarios de PowerCar a Firebase Authentication y borra las
 * contraseñas en texto plano de Realtime Database.
 *
 * Para cada usuario de registeredUsers:
 *  1. Crea su cuenta en Firebase Authentication (si no existe) con la misma
 *     contraseña que tenía. Si esa contraseña tiene menos de 6 caracteres
 *     (el mínimo de Firebase) o no existe, genera una temporal y la muestra.
 *  2. Guarda el uid en registeredUsers/<usuario>/uid y en uidToUsername/<uid>
 *     (y completa username/role si faltaban, porque las reglas los exigen).
 *  3. Borra registeredUsers/<usuario>/password.
 *
 * Por defecto solo muestra lo que haría (simulación). Para aplicar cambios:
 *   node scripts/migrarUsuariosAuth.js --aplicar
 *
 * Requiere firebase-admin y una cuenta de servicio (ver SECURITY.md).
 * Ejecútalo una sola vez, ANTES de publicar las nuevas reglas de la base.
 */

const crypto = require('crypto');
const { auth, db } = require('./firebaseAdmin');
const { usernameToEmail, validateUsername, MIN_PASSWORD_LENGTH } = require('../authUsername');

const APPLY = process.argv.includes('--aplicar');

const generateTempPassword = () => crypto.randomBytes(9).toString('base64url');

async function findOrCreateAuthUser(username, password) {
  const email = usernameToEmail(username);

  try {
    const existing = await auth.getUserByEmail(email);
    return { uid: existing.uid, created: false, tempPassword: null };
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }

  const usable = typeof password === 'string' && password.length >= MIN_PASSWORD_LENGTH;
  const finalPassword = usable ? password : generateTempPassword();

  if (!APPLY) {
    return { uid: '(simulación)', created: true, tempPassword: usable ? null : '(se generará)' };
  }

  const created = await auth.createUser({ email, password: finalPassword, displayName: username });
  return { uid: created.uid, created: true, tempPassword: usable ? null : finalPassword };
}

async function migrate() {
  console.log(APPLY ? 'Aplicando migración...\n' : 'SIMULACIÓN (no se cambia nada). Usa --aplicar para migrar.\n');

  const users = (await db.ref('registeredUsers').once('value')).val() || {};
  const usernames = Object.keys(users);
  console.log(`Usuarios encontrados: ${usernames.length}\n`);

  const summary = { migrated: 0, alreadyDone: 0, skipped: [], tempPasswords: [] };

  for (const username of usernames) {
    const user = users[username] || {};

    if (user.uid && user.password === undefined) {
      summary.alreadyDone += 1;
      continue;
    }

    const usernameError = validateUsername(username);
    if (usernameError) {
      summary.skipped.push(`${username}: ${usernameError}`);
      continue;
    }

    try {
      const { uid, created, tempPassword } = await findOrCreateAuthUser(username, user.password);

      if (APPLY) {
        await db.ref().update({
          [`registeredUsers/${username}/username`]: username,
          [`registeredUsers/${username}/role`]: user.role || 'user',
          [`registeredUsers/${username}/uid`]: uid,
          [`registeredUsers/${username}/password`]: null,
          [`uidToUsername/${uid}`]: username,
        });
      }

      summary.migrated += 1;
      if (tempPassword) summary.tempPasswords.push({ username, tempPassword });
      console.log(`  ✓ ${username}${created ? '' : ' (ya tenía cuenta)'}`);
    } catch (error) {
      summary.skipped.push(`${username}: ${error.message}`);
    }
  }

  console.log('\nResumen');
  console.log(`  Migrados: ${summary.migrated}`);
  console.log(`  Ya migrados antes: ${summary.alreadyDone}`);

  if (summary.skipped.length > 0) {
    console.log(`  Omitidos (${summary.skipped.length}):`);
    summary.skipped.forEach((line) => console.log(`    - ${line}`));
  }

  if (summary.tempPasswords.length > 0) {
    console.log('\nContraseñas temporales (entrégalas en privado y pide que las cambien):');
    summary.tempPasswords.forEach(({ username, tempPassword }) =>
      console.log(`    - ${username}: ${tempPassword}`)
    );
  }
}

migrate()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error en la migración:', error.message);
    process.exit(1);
  });
