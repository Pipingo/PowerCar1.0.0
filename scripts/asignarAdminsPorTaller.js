/**
 * Asigna un admin diferente por taller y actualiza workshops de cada usuario.
 *
 * Uso:
 *   node scripts/asignarAdminsPorTaller.js
 */

const FIREBASE_URL = 'https://powercar-603c3-default-rtdb.firebaseio.com';
const WORKSHOPS = ['Taller Centro', 'Taller Norte', 'Taller Sur'];
const ADMIN_ROLES = ['admin', 'workshop_admin'];

const normalizeRole = (role) => {
  if (role === 'workshop_admin') return 'admin';
  if (['admin', 'mechanic', 'user'].includes(role)) return role;
  return 'user';
};

const requestJson = async (path, options = {}) => {
  if (typeof fetch !== 'function') {
    throw new Error('Este script requiere Node.js 18+ (fetch global).');
  }

  const response = await fetch(`${FIREBASE_URL}/${path}.json`, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${path} (${response.status})`);
  }

  if (response.status === 204) return null;
  return response.json();
};

const rotateUniqueAdmins = (users) => {
  if (users.length === 0) return [];

  const picked = [];
  for (let i = 0; i < WORKSHOPS.length; i += 1) {
    picked.push(users[i % users.length]);
  }

  return picked;
};

async function asignarAdminsPorTaller() {
  console.log('Obteniendo usuarios registrados...');
  const users = (await requestJson('registeredUsers')) || {};
  const usernames = Object.keys(users);

  if (usernames.length === 0) {
    console.log('No hay usuarios registrados.');
    return;
  }

  const adminCandidates = usernames.filter((username) => {
    const role = normalizeRole(users[username]?.role);
    return ADMIN_ROLES.includes(role);
  });

  const fallbackCandidates = usernames.filter((username) => normalizeRole(users[username]?.role) === 'mechanic');
  const candidatePool = adminCandidates.length > 0
    ? adminCandidates
    : (fallbackCandidates.length > 0 ? fallbackCandidates : usernames);

  const admins = rotateUniqueAdmins(candidatePool);
  const adminByWorkshop = {};

  WORKSHOPS.forEach((workshopName, index) => {
    adminByWorkshop[workshopName] = admins[index];
  });

  console.log('Admins seleccionados por taller:');
  Object.entries(adminByWorkshop).forEach(([workshop, username]) => {
    console.log(`- ${workshop}: ${username}`);
  });

  for (const username of usernames) {
    const current = users[username] || {};
    const userWorkshops = {};

    WORKSHOPS.forEach((workshopName) => {
      if (adminByWorkshop[workshopName] === username) {
        userWorkshops[workshopName] = 'admin';
      } else {
        const previousRole = normalizeRole(current?.workshops?.[workshopName]);
        userWorkshops[workshopName] = previousRole === 'admin' ? 'user' : previousRole;
      }
    });

    await requestJson(`registeredUsers/${username}/workshops`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userWorkshops),
    });
  }

  for (const [workshopName, adminUsername] of Object.entries(adminByWorkshop)) {
    await requestJson(`workshops/${workshopName}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: workshopName,
        adminUsername,
        updatedAt: new Date().toISOString(),
      }),
    });
  }

  console.log('Asignacion completada con exito.');
}

asignarAdminsPorTaller().catch((error) => {
  console.error('Error al asignar admins por taller:', error.message);
  process.exit(1);
});
