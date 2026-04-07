/**
 * constants.js
 * Constantes globales para la aplicación PowerCar
 * Incluye roles, tipos de usuario y configuraciones
 */

// ============ ROLES Y PERMISOS ============

/**
 * Roles disponibles en el sistema
 * Cada rol tiene permisos específicos por taller
 */
export const ROLES = {
  ADMIN: 'admin',           // Admin del taller: gestiona todo
  MECHANIC: 'mechanic',     // Mecánico: ve citas, registro
  USER: 'user',             // Cliente: compra, citas
  WORKSHOP_ADMIN: 'workshop_admin', // Admin del taller (alias de admin)
};

/**
 * Roles permitidos en el sistema
 * Usar esta array para validación
 */
export const ALLOWED_ROLES = [
  ROLES.ADMIN,
  ROLES.MECHANIC,
  ROLES.USER,
  ROLES.WORKSHOP_ADMIN,
];

/**
 * Permisos por rol dentro de un taller
 * Define qué puede hacer cada rol en su taller
 */
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    canCreateProducts: true,
    canEditProducts: true,
    canDeleteProducts: true,
    canCreateServices: true,
    canEditServices: true,
    canDeleteServices: true,
    canViewAppointments: true,
    canApproveAppointments: true,
    canCancelAppointments: true,
    canViewFinancials: true,
    canManageUsers: true,
    canInviteUsers: true,
    canEditWorkshopSettings: true,
    canViewReports: true,
  },
  [ROLES.MECHANIC]: {
    canCreateProducts: false,
    canEditProducts: false,
    canDeleteProducts: false,
    canCreateServices: false,
    canEditServices: false,
    canDeleteServices: false,
    canViewAppointments: true,
    canApproveAppointments: true,
    canCancelAppointments: true,
    canViewFinancials: false,
    canManageUsers: false,
    canInviteUsers: false,
    canEditWorkshopSettings: false,
    canViewReports: false,
  },
  [ROLES.USER]: {
    canCreateProducts: false,
    canEditProducts: false,
    canDeleteProducts: false,
    canCreateServices: false,
    canEditServices: false,
    canDeleteServices: false,
    canViewAppointments: true,  // Solo sus propias citas
    canApproveAppointments: false,
    canCancelAppointments: false,
    canViewFinancials: false,
    canManageUsers: false,
    canInviteUsers: false,
    canEditWorkshopSettings: false,
    canViewReports: false,
  },
  [ROLES.WORKSHOP_ADMIN]: {
    // Alias de admin
    canCreateProducts: true,
    canEditProducts: true,
    canDeleteProducts: true,
    canCreateServices: true,
    canEditServices: true,
    canDeleteServices: true,
    canViewAppointments: true,
    canApproveAppointments: true,
    canCancelAppointments: true,
    canViewFinancials: true,
    canManageUsers: true,
    canInviteUsers: true,
    canEditWorkshopSettings: true,
    canViewReports: true,
  },
};

// ============ ESTADOS DE CITAS ============

export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
};

// ============ ESTADOS DE ÓRDENES ============

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

// ============ COLORES Y TEMA ============

export const COLORS = {
  PRIMARY: '#007bff',
  SUCCESS: '#28a745',
  DANGER: '#dc3545',
  WARNING: '#ffc107',
  INFO: '#17a2b8',
  LIGHT: '#f8f9fa',
  DARK: '#343a40',
  SECONDARY: '#6c757d',
};

// ============ VALIDACIONES ============

export const VALIDATION = {
  MIN_USERNAME_LENGTH: 3,
  MAX_USERNAME_LENGTH: 20,
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 50,
  MIN_WORKSHOP_NAME_LENGTH: 2,
  MAX_WORKSHOP_NAME_LENGTH: 50,
};

// ============ MENSAJES ============

export const MESSAGES = {
  // Autenticación
  AUTH_REQUIRED: 'Autenticación requerida',
  INVALID_CREDENTIALS: 'Usuario o contraseña incorrectos',
  USERNAME_ALREADY_EXISTS: 'Usuario ya existe',
  WEAK_PASSWORD: 'Contraseña muy débil',

  // Talleres
  WORKSHOP_NOT_FOUND: 'Taller no encontrado',
  NO_WORKSHOP_ACCESS: 'No tienes acceso a este taller',
  WORKSHOP_CREATED: 'Taller creado exitosamente',
  WORKSHOP_UPDATED: 'Taller actualizado',

  // Productos
  PRODUCT_CREATED: 'Producto creado',
  PRODUCT_UPDATED: 'Producto actualizado',
  PRODUCT_DELETED: 'Producto eliminado',
  PRODUCT_NOT_FOUND: 'Producto no encontrado',

  // Servicios
  SERVICE_CREATED: 'Servicio creado',
  SERVICE_UPDATED: 'Servicio actualizado',
  SERVICE_DELETED: 'Servicio eliminado',

  // Citas
  APPOINTMENT_CREATED: 'Cita creada',
  APPOINTMENT_UPDATED: 'Cita actualizada',
  APPOINTMENT_CANCELLED: 'Cita cancelada',
  APPOINTMENT_CONFIRMED: 'Cita confirmada',

  // Errores
  CONNECTION_ERROR: 'Error de conexión. Intenta nuevamente',
  UNEXPECTED_ERROR: 'Error inesperado',
  PERMISSION_DENIED: 'Permiso denegado',
};

// ============ RUTAS DE FIREBASE ============

export const FIREBASE_PATHS = {
  REGISTERED_USERS: 'registeredUsers',
  WORKSHOPS: 'workshops',
  PRODUCTS: 'products',
  SERVICES: 'services',
  APPOINTMENTS: 'appointments',
  USERS: 'users',
  ORDERS: 'orders',
  CHAT: 'chat',
  ONLINE_USERS: 'onlineUsers',
  GROUPS: 'groups',
};

// ============ CONFIGURACIÓN ============

export const APP_CONFIG = {
  APP_NAME: 'PowerCar',
  APP_VERSION: '1.0.0',
  ITEMS_PER_PAGE: 20,
  MAX_IMAGE_SIZE: '5MB',
  CACHE_TIMEOUT_MS: 300000, // 5 minutos
};

/**
 * Función helper: Obtener permisos de un rol en un taller
 * @param {string} role - Rol del usuario
 * @returns {Object} - Objeto de permisos
 */
export const getPermissionsByRole = (role) => {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[ROLES.USER];
};

/**
 * Función helper: Verificar si un rol tiene permiso específico
 * @param {string} role - Rol del usuario
 * @param {string} permission - Código de permiso (ej: 'canCreateProducts')
 * @returns {boolean}
 */
export const hasPermission = (role, permission) => {
  const permissions = getPermissionsByRole(role);
  return permissions[permission] === true;
};

/**
 * Función helper: Obtener label legible de un rol
 * @param {string} role - Rol
 * @returns {string} - Label en español
 */
export const getRoleLabel = (role) => {
  const labels = {
    [ROLES.ADMIN]: 'Administrador',
    [ROLES.WORKSHOP_ADMIN]: 'Administrador del Taller',
    [ROLES.MECHANIC]: 'Mecánico',
    [ROLES.USER]: 'Cliente',
  };
  return labels[role] || role;
};

/**
 * Función helper: Obtener label de estado de cita
 * @param {string} status - Estado
 * @returns {string} - Label en español
 */
export const getAppointmentStatusLabel = (status) => {
  const labels = {
    [APPOINTMENT_STATUS.PENDING]: 'Pendiente',
    [APPOINTMENT_STATUS.CONFIRMED]: 'Confirmada',
    [APPOINTMENT_STATUS.IN_PROGRESS]: 'En Progreso',
    [APPOINTMENT_STATUS.COMPLETED]: 'Completada',
    [APPOINTMENT_STATUS.CANCELLED]: 'Cancelada',
    [APPOINTMENT_STATUS.NO_SHOW]: 'No Presentó',
  };
  return labels[status] || status;
};

export default {
  ROLES,
  ALLOWED_ROLES,
  ROLE_PERMISSIONS,
  APPOINTMENT_STATUS,
  ORDER_STATUS,
  COLORS,
  VALIDATION,
  MESSAGES,
  FIREBASE_PATHS,
  APP_CONFIG,
  getPermissionsByRole,
  hasPermission,
  getRoleLabel,
  getAppointmentStatusLabel,
};
