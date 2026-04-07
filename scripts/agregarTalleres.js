/**
 * Script para agregar 3 talleres a Firebase
 * Y asignar al usuario "Edward"
 */

const firebase = require('firebase-app-compat');
require('firebase-database-compat');

const firebaseConfig = {
  apiKey: "AIzaSyC3RJ2fa88MUHwY2lmZpw2h9s7IEhHoFBY",
  authDomain: "powercar-603c3.firebaseapp.com",
  projectId: "powercar-603c3",
  databaseURL: "https://powercar-603c3-default-rtdb.firebaseio.com/",
  storageBucket: "powercar-603c3.appspot.com",
  messagingSenderId: "231275592149",
  appId: "1:231275592149:android:0709220fa5525fb859255c"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

async function agregarTalleres() {
  try {
    console.log('📍 Iniciando inserción de talleres...\n');

    // 1. Crear 3 talleres
    const talleres = {
      'Taller Centro': {
        name: 'Taller Centro',
        location: 'Centro de la ciudad',
        createdAt: new Date().toISOString(),
        createdBy: 'admin'
      },
      'Taller Norte': {
        name: 'Taller Norte',
        location: 'Zona norte',
        createdAt: new Date().toISOString(),
        createdBy: 'admin'
      },
      'Taller Sur': {
        name: 'Taller Sur',
        location: 'Zona sur',
        createdAt: new Date().toISOString(),
        createdBy: 'admin'
      }
    };

    // 2. Agregar talleres a Firebase
    console.log('✅ Agregando talleres...');
    await db.ref('workshops').set(talleres);
    console.log('✅ Talleres agregados exitosamente\n');

    // 3. Obtener todos los usuarios registrados
    console.log('✅ Obteniendo usuarios registrados...');
    const usersSnapshot = await db.ref('registeredUsers').once('value');
    const users = usersSnapshot.val() || {};
    const usernames = Object.keys(users);

    console.log(`✅ Encontrados ${usernames.length} usuarios\n`);

    // 4. Asignar 3 talleres a cada usuario
    console.log('✅ Asignando 3 talleres a todos los usuarios...\n');
    
    const rolesRotation = ['user', 'mechanic', 'admin'];
    
    for (let i = 0; i < usernames.length; i++) {
      const username = usernames[i];
      const userWorkshops = {
        'Taller Centro': rolesRotation[i % 3],
        'Taller Norte': rolesRotation[(i + 1) % 3],
        'Taller Sur': rolesRotation[(i + 2) % 3]
      };

      await db.ref(`registeredUsers/${username}/workshops`).set(userWorkshops);
      console.log(`  ✓ ${username}: Centro (${rolesRotation[i % 3]}), Norte (${rolesRotation[(i + 1) % 3]}), Sur (${rolesRotation[(i + 2) % 3]})`);
    }

    console.log(`\n✨ ¡Listo! ${usernames.length} usuarios pueden moverse entre 3 talleres`);
    console.log('\n📱 En la app, cuando abras AccountScreen verás:');
    console.log('  - "Tu Taller" mostrando el taller actual');
    console.log('  - Botón "Cambiar Taller" para switching\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

agregarTalleres();
