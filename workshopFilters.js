import { ref, query, orderByChild, equalTo, get } from 'firebase/database';
import { db } from './firebaseConfig';

/**
 * workshopFilters.js
 * Funciones utilitarias para filtrar datos por taller en Firebase
 * Uso en screens: Importar funciones y usarlas en useEffect
 */

/**
 * Obtener referencia de query filtrada por taller
 * @param {string} path - Ruta en Firebase (ej: 'products')
 * @param {string} workshopId - ID del taller actual
 * @returns {Query} - Query de Firebase filtrada
 * 
 * Ejemplo:
 * const productRef = getWorkshopQuery('products', currentWorkshop);
 * const snapshot = await get(productRef);
 */
export const getWorkshopQuery = (path, workshopId) => {
  if (!workshopId) {
    console.warn('⚠️ workshopId vacío en getWorkshopQuery');
    return null;
  }

  return query(
    ref(db, path),
    orderByChild('workshopId'),
    equalTo(workshopId)
  );
};

/**
 * Obtener todos los productos de un taller
 * @param {string} workshopId - ID del taller
 * @returns {Promise<Array>} - Array de productos
 */
export const getProductsByWorkshop = async (workshopId) => {
  try {
    if (!workshopId) throw new Error('workshopId requerido');

    const productRef = getWorkshopQuery('products', workshopId);
    const snapshot = await get(productRef);

    if (snapshot.exists()) {
      return Object.entries(snapshot.val()).map(([key, value]) => ({
        id: key,
        ...value,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error en getProductsByWorkshop:', error);
    return [];
  }
};

/**
 * Obtener todos los servicios de un taller
 * @param {string} workshopId - ID del taller
 * @returns {Promise<Array>} - Array de servicios
 */
export const getServicesByWorkshop = async (workshopId) => {
  try {
    if (!workshopId) throw new Error('workshopId requerido');

    const serviceRef = getWorkshopQuery('services', workshopId);
    const snapshot = await get(serviceRef);

    if (snapshot.exists()) {
      return Object.entries(snapshot.val()).map(([key, value]) => ({
        id: key,
        ...value,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error en getServicesByWorkshop:', error);
    return [];
  }
};

/**
 * Obtener todas las citas de un taller
 * @param {string} workshopId - ID del taller
 * @returns {Promise<Array>} - Array de citas
 */
export const getAppointmentsByWorkshop = async (workshopId) => {
  try {
    if (!workshopId) throw new Error('workshopId requerido');

    const appointmentRef = getWorkshopQuery('appointments', workshopId);
    const snapshot = await get(appointmentRef);

    if (snapshot.exists()) {
      return Object.entries(snapshot.val()).map(([key, value]) => ({
        id: key,
        ...value,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error en getAppointmentsByWorkshop:', error);
    return [];
  }
};

/**
 * Obtener todos los usuarios/mecánicos de un taller
 * @param {string} workshopId - ID del taller
 * @returns {Promise<Array>} - Array de usuarios
 */
export const getUsersByWorkshop = async (workshopId) => {
  try {
    if (!workshopId) throw new Error('workshopId requerido');

    const userRef = getWorkshopQuery('users', workshopId);
    const snapshot = await get(userRef);

    if (snapshot.exists()) {
      return Object.entries(snapshot.val()).map(([key, value]) => ({
        id: key,
        ...value,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error en getUsersByWorkshop:', error);
    return [];
  }
};

/**
 * Obtener información de un taller específico
 * @param {string} workshopName - Nombre del taller
 * @returns {Promise<Object>} - Datos del taller
 */
export const getWorkshopInfo = async (workshopName) => {
  try {
    if (!workshopName) throw new Error('workshopName requerido');

    const workshopRef = ref(db, `workshops/${workshopName}`);
    const snapshot = await get(workshopRef);

    if (snapshot.exists()) {
      return {
        name: workshopName,
        ...snapshot.val(),
      };
    }
    return null;
  } catch (error) {
    console.error('Error en getWorkshopInfo:', error);
    return null;
  }
};

/**
 * Obtener talleres de un usuario
 * @param {string} username - Nombre de usuario
 * @returns {Promise<Object>} - { "Taller Centro": "admin", "Taller Norte": "mechanic" }
 */
export const getUserWorkshops = async (username) => {
  try {
    if (!username) throw new Error('username requerido');

    const userRef = ref(db, `registeredUsers/${username}/workshops`);
    const snapshot = await get(userRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (error) {
    console.error('Error en getUserWorkshops:', error);
    return {};
  }
};

/**
 * Validar que un documento pertenece al taller (seguridad)
 * @param {Object} document - Documento a validar
 * @param {string} workshopId - ID del taller esperado
 * @returns {boolean} - True si el documento pertenece al taller
 */
export const validateDocumentWorkshop = (document, workshopId) => {
  if (!document || !workshopId) return false;
  return document.workshopId === workshopId;
};

/**
 * Filtrar array de documentos por taller
 * Útil para data local antes de persister en BD
 * @param {Array} documents - Array de documentos
 * @param {string} workshopId - ID del taller
 * @returns {Array} - Documentos filtrados
 */
export const filterDocumentsByWorkshop = (documents, workshopId) => {
  if (!Array.isArray(documents) || !workshopId) return [];
  return documents.filter(doc => doc.workshopId === workshopId);
};

/**
 * Obtener estadísticas básicas de un taller
 * @param {string} workshopId - ID del taller
 * @returns {Promise<Object>} - Estadísticas
 */
export const getWorkshopStats = async (workshopId) => {
  try {
    if (!workshopId) throw new Error('workshopId requerido');

    const [products, services, appointments, users] = await Promise.all([
      getProductsByWorkshop(workshopId),
      getServicesByWorkshop(workshopId),
      getAppointmentsByWorkshop(workshopId),
      getUsersByWorkshop(workshopId),
    ]);

    return {
      totalProducts: products.length,
      totalServices: services.length,
      totalAppointments: appointments.length,
      totalUsers: users.length,
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error en getWorkshopStats:', error);
    return null;
  }
};

/**
 * Hook simulado - Para usar luego en screens
 * Nota: Convertir a hook custom si es necesario
 * 
 * Ejemplo de uso en screen:
 * const products = useWorkshopData('products', currentWorkshop);
 */
export const useWorkshopData = (path, workshopId) => {
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!workshopId) {
      setData([]);
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const query = getWorkshopQuery(path, workshopId);
        const snapshot = await get(query);

        if (snapshot.exists()) {
          const items = Object.entries(snapshot.val()).map(([key, value]) => ({
            id: key,
            ...value,
          }));
          setData(items);
        } else {
          setData([]);
        }
      } catch (error) {
        console.error(`Error cargando ${path} para workshop:`, error);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [path, workshopId]);

  return { data, loading };
};

export default {
  getWorkshopQuery,
  getProductsByWorkshop,
  getServicesByWorkshop,
  getAppointmentsByWorkshop,
  getUsersByWorkshop,
  getWorkshopInfo,
  getUserWorkshops,
  validateDocumentWorkshop,
  filterDocumentsByWorkshop,
  getWorkshopStats,
};
