/**
 * Registro, inicio y cierre de sesión con Firebase Authentication.
 *
 * Las contraseñas las guarda y verifica Firebase Authentication (con hash).
 * En Realtime Database solo queda el perfil: username, uid, role, workshops...
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { ref, get, update } from 'firebase/database';
import { auth, db } from './firebaseConfig';
import { usernameToEmail, validateUsername, MIN_PASSWORD_LENGTH } from './authUsername';

const ERROR_MESSAGES = {
  'auth/email-already-in-use': 'Ese nombre de usuario ya está registrado',
  'auth/invalid-credential': 'Usuario o contraseña incorrectos',
  'auth/invalid-login-credentials': 'Usuario o contraseña incorrectos',
  'auth/user-not-found': 'Usuario o contraseña incorrectos',
  'auth/wrong-password': 'Usuario o contraseña incorrectos',
  'auth/weak-password': `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e intenta de nuevo',
  'auth/network-request-failed': 'No hay conexión estable. Intenta de nuevo',
  'auth/operation-not-allowed': 'El inicio de sesión con contraseña no está activado en Firebase',
  PERMISSION_DENIED: 'Ese nombre de usuario ya está registrado',
};

export class AuthError extends Error {}

const toAuthError = (error) => {
  const code = error?.code || '';
  const message = ERROR_MESSAGES[code] || (code.toLowerCase().includes('permission')
    ? ERROR_MESSAGES.PERMISSION_DENIED
    : 'Ocurrió un error inesperado. Intenta de nuevo');
  return new AuthError(message);
};

/**
 * Crea la cuenta y el perfil del usuario. Rol inicial: 'user'.
 */
export async function registerUser(rawUsername, password) {
  const username = rawUsername.trim();

  const usernameError = validateUsername(username);
  if (usernameError) throw new AuthError(usernameError);
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(ERROR_MESSAGES['auth/weak-password']);
  }

  let credential;
  try {
    credential = await createUserWithEmailAndPassword(auth, usernameToEmail(username), password);
  } catch (error) {
    throw toAuthError(error);
  }

  const { uid } = credential.user;

  try {
    await update(ref(db), {
      [`registeredUsers/${username}`]: {
        username,
        uid,
        role: 'user',
        createdAt: new Date().toISOString(),
      },
      [`uidToUsername/${uid}`]: username,
    });
  } catch (error) {
    // Si no se pudo crear el perfil (por ejemplo, el nombre ya existía en la
    // base), se borra la cuenta recién creada para no dejarla huérfana.
    await credential.user.delete().catch(() => {});
    throw toAuthError(error);
  }

  await signOut(auth).catch(() => {});
  return { username, uid, role: 'user' };
}

/**
 * Inicia sesión y devuelve el perfil guardado en registeredUsers.
 */
export async function loginUser(rawUsername, password) {
  const username = rawUsername.trim();

  if (!username || !password) throw new AuthError('Usuario y contraseña requeridos');
  if (validateUsername(username)) throw new AuthError(ERROR_MESSAGES['auth/invalid-credential']);

  let credential;
  try {
    credential = await signInWithEmailAndPassword(auth, usernameToEmail(username), password);
  } catch (error) {
    throw toAuthError(error);
  }

  try {
    const snapshot = await get(ref(db, `registeredUsers/${username}`));
    const profile = snapshot.val();

    if (!profile || (profile.uid && profile.uid !== credential.user.uid)) {
      await signOut(auth).catch(() => {});
      throw new AuthError('No se encontró el perfil de este usuario');
    }

    return { username, uid: credential.user.uid, ...profile };
  } catch (error) {
    if (error instanceof AuthError) throw error;
    await signOut(auth).catch(() => {});
    throw toAuthError(error);
  }
}

export async function logoutUser() {
  await signOut(auth).catch(() => {});
}
