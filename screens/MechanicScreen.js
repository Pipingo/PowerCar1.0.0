import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkshopContext } from '../WorkshopContext';

export default function MechanicScreen({ setRole, goToGroups, goToAppointments }) {
  // 🆕 Multi-Tenant
  const { currentWorkshop, userWorkshops } = useContext(WorkshopContext);
  return (
    <View style={styles.container}>
      {/* 🆕 Workshop Indicator */}
      {currentWorkshop && (
        <View style={styles.workshopBadge}>
          <Ionicons name="storefront" size={18} color="#fff" />
          <Text style={styles.workshopText}>{currentWorkshop}</Text>
          <Text style={styles.roleText}>({userWorkshops[currentWorkshop] || 'mechanic'})</Text>
        </View>
      )}
      
      <Text style={styles.text}>Bienvenido, Mecánico</Text>
      <TouchableOpacity style={styles.chatBtn} onPress={goToGroups}>
        <Text style={styles.chatText}>Ver seguimientos de clientes</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.appointmentBtn} onPress={goToAppointments}>
        <Text style={styles.chatText}>Gestionar citas agendadas</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoutBtn} onPress={() => setRole(null)}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', paddingTop: 60 },
  workshopBadge: { position: 'absolute', top: 20, left: 20, right: 20, backgroundColor: '#2a9d8f', flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 },
  workshopText: { color: '#fff', fontWeight: 'bold', marginLeft: 8, flex: 1 },
  roleText: { color: '#fff', fontSize: 12, opacity: 0.9 },
  text: { fontSize: 22, fontWeight: 'bold', marginBottom: 30 },
  chatBtn: { backgroundColor: '#007bff', padding: 10, borderRadius: 8, marginBottom: 10 },
  appointmentBtn: { backgroundColor: '#2a9d8f', padding: 10, borderRadius: 8, marginBottom: 10 },
  chatText: { color: '#fff', fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#ccc', padding: 10, borderRadius: 8 },
  logoutText: { color: '#333', fontWeight: 'bold' }
});
