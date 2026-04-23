/**
 * Script para asignar talleres con esta regla:
 * - Todos los usuarios quedan con rol base "user"
 * - Cada taller recibe 3 usuarios con rol "mechanic"
 *
 * Usa Firebase REST API
 */

if (typeof fetch !== 'function') {
  throw new Error('Este script requiere Node.js 18+ (fetch global).');
}

const FIREBASE_URL = "https://powercar-603c3-default-rtdb.firebaseio.com";

async function asignarTalleresAUsuarios() {
  try {
    console.log('📍 Obteniendo usuarios registrados...\n');

    // 1. Obtener todos los usuarios
    const usersResponse = await fetch(`${FIREBASE_URL}/registeredUsers.json`);
    const users = await usersResponse.json();

    if (!users) {
      console.log('❌ No hay usuarios registrados');
      return;
    }

    const usernames = Object.keys(users);
    console.log(`✅ Encontrados ${usernames.length} usuarios\n`);

    if (usernames.length === 0) {
      console.log('❌ No hay usuarios para asignar');
      return;
    }

    const workshopNames = ['Taller Centro', 'Taller Norte', 'Taller Sur'];

    // Base: todos inician como "user" en todos los talleres.
    const assignments = {};
    usernames.forEach((username) => {
      assignments[username] = {
        'Taller Centro': 'user',
        'Taller Norte': 'user',
        'Taller Sur': 'user',
      };
    });

    // Asignar 3 mechanics por taller con rotacion para repartir carga.
    workshopNames.forEach((workshopName, workshopIndex) => {
      for (let i = 0; i < 3 && i < usernames.length; i += 1) {
        const username = usernames[(workshopIndex * 3 + i) % usernames.length];
        assignments[username][workshopName] = 'mechanic';
      }
    });

    console.log('✅ Aplicando asignacion de roles por taller...\n');

    for (const username of usernames) {
      const workshops = assignments[username];

      const [workshopsResponse, roleResponse] = await Promise.all([
        fetch(
          `${FIREBASE_URL}/registeredUsers/${username}/workshops.json`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(workshops)
          }
        ),
        fetch(
          `${FIREBASE_URL}/registeredUsers/${username}/role.json`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify('user')
          }
        )
      ]);

      if (workshopsResponse.ok && roleResponse.ok) {
        console.log(`  ✓ ${username}: Centro(${workshops['Taller Centro']}), Norte(${workshops['Taller Norte']}), Sur(${workshops['Taller Sur']})`);
      } else {
        console.log(`  ✗ Error asignando roles a ${username}`);
      }
    }

    console.log('\n📊 Resumen de mechanics por taller:');
    workshopNames.forEach((workshopName) => {
      const mechanics = usernames.filter((username) => assignments[username][workshopName] === 'mechanic');
      console.log(`  - ${workshopName}: ${mechanics.length} mechanic(s) -> ${mechanics.join(', ')}`);
    });

    console.log(`\n✨ Listo. ${usernames.length} usuarios actualizados.`);
    console.log('   Rol base global: user para todos.');
    console.log('   Roles por taller: 3 mechanics por cada zona.\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

asignarTalleresAUsuarios();
