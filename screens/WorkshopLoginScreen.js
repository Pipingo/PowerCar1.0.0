import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getRoleLabel } from '../constants';

/**
 * WorkshopLoginScreen
 * Pantalla para seleccionar taller cuando el usuario pertenece a múltiples
 */
export default function WorkshopLoginScreen({
  username,
  userRole,
  workshops,
  onSelectWorkshop,
  onLogout,
  navigation
}) {

  const [selectedWorkshop, setSelectedWorkshop] = useState(null);
  const [loading, setLoading] = useState(false);

  const workshopList = Object.entries(workshops).map(([name, role]) => ({
    name,
    role
  }));

  /**
   * Manejar selección de taller
   */
  const handleSelectWorkshop = async (workshopName) => {
    setSelectedWorkshop(workshopName);
    setLoading(true);
    
    try {
      if (onSelectWorkshop) {
        await onSelectWorkshop(workshopName, workshops[workshopName], username);
      }
    } catch (error) {
      console.error('Error seleccionando taller:', error);
      setLoading(false);
      setSelectedWorkshop(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../assets/user-icon.png')}
            style={styles.logo}
          />
          <Text style={styles.title}>
            Power<Text style={styles.brand}>CAR</Text>
          </Text>
          <Text style={styles.subtitle}>Selecciona un Taller</Text>
          <Text style={styles.userInfo}>
            👤 {username} • {getRoleLabel(userRole)}
          </Text>
        </View>

        {/* Talleres List */}
        <View style={styles.workshopsContainer}>
          <Text style={styles.sectionTitle}>Tus Talleres ({workshopList.length})</Text>

          {workshopList.map((workshop, index) => (
            <TouchableOpacity
              key={`${workshop.name}-${index}`}
              style={[
                styles.workshopCard,
                selectedWorkshop === workshop.name && styles.workshopCardSelected,
                loading && selectedWorkshop === workshop.name && styles.workshopCardLoading
              ]}
              onPress={() => handleSelectWorkshop(workshop.name)}
              disabled={loading}
              activeOpacity={0.7}
            >
              <View style={styles.workshopCardContent}>
                {/* Icon */}
                <View style={styles.workshopIcon}>
                  <Ionicons name="storefront" size={32} color="#ff3b30" />
                </View>

                {/* Info */}
                <View style={styles.workshopInfo}>
                  <Text style={styles.workshopName}>{workshop.name}</Text>
                </View>

                {/* Checkbox o Loading */}
                <View style={styles.workshopSelector}>
                  {loading && selectedWorkshop === workshop.name ? (
                    <ActivityIndicator size="small" color="#ff3b30" />
                  ) : selectedWorkshop === workshop.name ? (
                    <View style={styles.checked}>
                      <Ionicons name="checkmark" size={20} color="#fff" />
                    </View>
                  ) : (
                    <View style={styles.unchecked} />
                  )}
                </View>
              </View>

              {/* Divider */}
              {index < workshopList.length - 1 && <View style={styles.divider} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Instructions */}
        <View style={styles.instructions}>
          <Ionicons name="information-circle" size={16} color="#94a3b8" />
          <Text style={styles.instructionText}>
            Puedes cambiar de taller en cualquier momento desde la configuración de tu cuenta
          </Text>
        </View>

      </ScrollView>

      {/* Footer - Logout Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={onLogout}
          disabled={loading}
        >
          <Ionicons name="log-out-outline" size={18} color="#94a3b8" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
    paddingTop: 20,
  },

  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: '#ff3b30',
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },

  brand: {
    color: '#ff3b30',
  },

  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 8,
    fontWeight: '600',
  },

  userInfo: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 12,
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 15,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  workshopsContainer: {
    marginBottom: 30,
  },

  workshopCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#334155',
    overflow: 'hidden',
  },

  workshopCardSelected: {
    backgroundColor: '#1e3a3a',
    borderLeftColor: '#ff3b30',
    borderWidth: 1,
    borderColor: '#ff3b30',
  },

  workshopCardLoading: {
    opacity: 0.7,
  },

  workshopCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  workshopIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  workshopInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  workshopName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
  },

  workshopSelector: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  checked: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#ff3b30',
    alignItems: 'center',
    justifyContent: 'center',
  },

  unchecked: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#334155',
  },

  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 8,
  },

  instructions: {
    flexDirection: 'row',
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'flex-start',
    marginTop: 20,
    marginBottom: 20,
  },

  instructionText: {
    flex: 1,
    fontSize: 12,
    color: '#94a3b8',
    marginLeft: 8,
    lineHeight: 18,
  },

  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },

  logoutText: {
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 8,
  },
});
