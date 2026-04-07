/**
 * Script para asignar 3 talleres a todos los usuarios en Firebase
 * Usa Firebase REST API
 */

const fetch = require('node-fetch') || require('cross-fetch');
const fs = require('fs');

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

    // 2. Asignar 3 talleres a cada usuario
    const talleres = {
      'Taller Centro': 'user',
      'Taller Norte': 'mechanic',
      'Taller Sur': 'admin'
    };

    console.log('✅ Asignando talleres a usuarios...\n');

    for (const username of usernames) {
      console.log(`  Asignando a ${username}...`);
      
      const response = await fetch(
        `${FIREBASE_URL}/registeredUsers/${username}/workshops.json`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(talleres)
        }
      );

      if (response.ok) {
        console.log(`    ✓ ${username} ahora tiene acceso a 3 talleres`);
      } else {
        console.log(`    ✗ Error asignando talleres a ${username}`);
      }
    }

    console.log(`\n✨ ¡Listo! ${usernames.length} usuarios pueden moverse entre 3 talleres`);
    console.log('\n📱 Los talleres disponibles son:');
    console.log('  - Taller Centro (rol: user)');
    console.log('  - Taller Norte (rol: mechanic)');
    console.log('  - Taller Sur (rol: admin)\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

asignarTalleresAUsuarios();
