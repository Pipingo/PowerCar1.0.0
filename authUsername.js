/**
 * PowerCar identifica a las personas por nombre de usuario, pero Firebase
 * Authentication necesita un correo. Este módulo convierte el nombre de
 * usuario en un correo interno y estable que nunca recibe mensajes.
 *
 * El nombre se codifica en hexadecimal (UTF-8) para que:
 *  - "Edward" y "edward" sigan siendo cuentas distintas (los correos de
 *    Firebase no distinguen mayúsculas), y
 *  - cualquier carácter válido como clave de Realtime Database funcione.
 *
 * Lo usan tanto la app como los scripts de mantenimiento, por eso está en
 * CommonJS. No cambies el dominio ni la codificación después de migrar:
 * las cuentas existentes dejarían de coincidir.
 */

// Dominio reservado para documentación (RFC 2606): nunca entrega correo.
const AUTH_EMAIL_DOMAIN = 'powercar-users.example.com';

// La parte local de un correo admite 64 caracteres; cada byte usa 2 en hex.
const MAX_USERNAME_BYTES = 30;

const INVALID_USERNAME_CHARS = /[.#$\[\]/]/;

const MIN_PASSWORD_LENGTH = 6;

function usernameToHex(username) {
  return encodeURIComponent(username).replace(/%([0-9A-F]{2})|[\s\S]/gi, (match, hex) =>
    hex ? hex.toLowerCase() : match.charCodeAt(0).toString(16).padStart(2, '0')
  );
}

function usernameToEmail(username) {
  return `u${usernameToHex(username)}@${AUTH_EMAIL_DOMAIN}`;
}

/**
 * Devuelve un mensaje de error en español, o null si el nombre es válido.
 */
function validateUsername(username) {
  if (!username) return 'El usuario es obligatorio';
  if (INVALID_USERNAME_CHARS.test(username)) return 'El usuario no puede contener: . # $ [ ] /';
  if (usernameToHex(username).length / 2 > MAX_USERNAME_BYTES) {
    return `El usuario puede tener como máximo ${MAX_USERNAME_BYTES} caracteres`;
  }
  return null;
}

module.exports = {
  AUTH_EMAIL_DOMAIN,
  MAX_USERNAME_BYTES,
  MIN_PASSWORD_LENGTH,
  usernameToEmail,
  validateUsername,
};
