import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ref, get } from 'firebase/database';
import { db } from './firebaseConfig';

export const WorkshopContext = createContext();

/**
 * WorkshopProvider - Gestor de contexto para multi-tenancy
 * Responsabilidades:
 * - Mantener el taller actual activo
 * - Gestionar lista de talleres del usuario
 * - Persistir selección de taller en AsyncStorage
 * - Limpiar datos al cambiar de taller
 */
export const WorkshopProvider = ({ children }) => {
  // Estado principal
  const [currentWorkshop, setCurrentWorkshop] = useState(null);
  const [userWorkshops, setUserWorkshops] = useState({}); // { workshopName: role, ... }
  const [currentWorkshopInfo, setCurrentWorkshopInfo] = useState(null);
  const [isLoadingWorkshop, setIsLoadingWorkshop] = useState(true);

  /**
   * Inicializar: Cargar taller guardado en AsyncStorage
   */
  useEffect(() => {
    const loadSavedWorkshop = async () => {
      try {
        const saved = await AsyncStorage.getItem('currentWorkshop');
        if (saved) {
          setCurrentWorkshop(saved);
        }
      } catch (error) {
        console.error('Error cargando workshop guardado:', error);
      } finally {
        setIsLoadingWorkshop(false);
      }
    };

    loadSavedWorkshop();
  }, []);

  /**
   * Establecer talleres disponibles para el usuario
   * @param {Object} workshops - { "Taller Centro": "admin", "Taller Norte": "mechanic" }
   */
  const setUserWorkshopsList = (workshops) => {
    setUserWorkshops(workshops || {});
  };

  /**
   * Cambiar al taller especificado y persistir
   * @param {string} workshopName - Nombre del taller a cambiar
   */
  const switchWorkshop = async (workshopName, workshopSource = userWorkshops) => {
    try {
      if (!workshopSource || !workshopSource.hasOwnProperty(workshopName)) {
        console.error(`Usuario no tiene acceso a taller: ${workshopName}`);
        return false;
      }

      setCurrentWorkshop(workshopName);
      await AsyncStorage.setItem('currentWorkshop', workshopName);
      return true;
    } catch (error) {
      console.error('Error al cambiar de taller:', error);
      return false;
    }
  };

  /**
   * Cargar metadata del taller actual (ej: fondo personalizado)
   */
  const refreshCurrentWorkshopInfo = async (workshopName = currentWorkshop) => {
    try {
      if (!workshopName) {
        setCurrentWorkshopInfo(null);
        return;
      }

      const snapshot = await get(ref(db, `workshops/${workshopName}`));
      const workshopData = snapshot.exists() ? snapshot.val() : {};

      setCurrentWorkshopInfo({
        name: workshopName,
        ...workshopData,
      });
    } catch (error) {
      console.error('Error cargando metadata del taller:', error);
      setCurrentWorkshopInfo({ name: workshopName || '' });
    }
  };

  useEffect(() => {
    refreshCurrentWorkshopInfo();
  }, [currentWorkshop]);

  /**
   * Obtener rol del usuario en el taller actual
   * @returns {string} - El rol del usuario (admin, mechanic, user, etc.)
   */
  const getCurrentUserRole = () => {
    if (!currentWorkshop) return null;
    return userWorkshops[currentWorkshop] || null;
  };

  /**
   * Verificar si el usuario es admin en el taller actual
   * @returns {boolean}
   */
  const isUserAdminInCurrentWorkshop = () => {
    const role = getCurrentUserRole();
    return role === 'admin' || role === 'workshop_admin';
  };

  /**
   * Obtener lista de talleres disponibles
   * @returns {Array} - Array de nombres de talleres
   */
  const getAvailableWorkshops = () => {
    return Object.keys(userWorkshops);
  };

  /**
   * Verificar si usuario tiene acceso a múltiples talleres
   * @returns {boolean}
   */
  const hasMultipleWorkshops = () => {
    return Object.keys(userWorkshops).length > 1;
  };

  /**
   * Limpiar datos al logout (opcional)
   */
  const clearWorkshopData = async () => {
    try {
      setCurrentWorkshop(null);
      setUserWorkshops({});
      setCurrentWorkshopInfo(null);
      await AsyncStorage.removeItem('currentWorkshop');
    } catch (error) {
      console.error('Error limpiando datos de Workshop:', error);
    }
  };

  /**
   * Validar que el workshopId pertenece al usuario
   * Útil para queries de Firebase
   * @param {string} workshopId - ID del taller a validar
   * @returns {boolean}
   */
  const validateWorkshopAccess = (workshopId) => {
    return userWorkshops.hasOwnProperty(workshopId);
  };

  const value = {
    // Estado
    currentWorkshop,
    userWorkshops,
    currentWorkshopInfo,
    isLoadingWorkshop,

    // Métodos
    setUserWorkshopsList,
    switchWorkshop,
    getCurrentUserRole,
    isUserAdminInCurrentWorkshop,
    getAvailableWorkshops,
    hasMultipleWorkshops,
    validateWorkshopAccess,
    clearWorkshopData,
    refreshCurrentWorkshopInfo,
  };

  return (
    <WorkshopContext.Provider value={value}>
      {children}
    </WorkshopContext.Provider>
  );
};
