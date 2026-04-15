import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Modal, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkshopContext } from '../WorkshopContext';

export default function MechanicScreen({ setRole, goToGroups, goToAppointments }) {
  const { currentWorkshop, userWorkshops, switchWorkshop, getAvailableWorkshops } = useContext(WorkshopContext);
  const [showWorkshopPicker, setShowWorkshopPicker] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const currentRole = userWorkshops[currentWorkshop] || 'mechanic';
  const availableWorkshops = getAvailableWorkshops();

  const handleSwitchWorkshop = async (workshopName) => {
    setIsSwitching(true);
    const success = await switchWorkshop(workshopName);
    setIsSwitching(false);

    if (!success) {
      Alert.alert('Error', 'No se pudo cambiar de taller.');
      return;
    }

    setShowWorkshopPicker(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <Ionicons name="construct" size={18} color="#f97316" />
              <Text style={styles.heroBadgeText}>Mecánico en turno</Text>
            </View>
            <TouchableOpacity style={styles.heroLogoutSmall} onPress={() => setRole(null)}>
              <Ionicons name="log-out-outline" size={18} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Panel Mecánico</Text>
          <Text style={styles.subtitle}>Gestiona seguimientos y citas del taller activo en un solo lugar.</Text>

          {currentWorkshop ? (
            <View style={styles.workshopBadge}>
              <Ionicons name="storefront" size={16} color="#e2e8f0" />
              <Text style={styles.workshopText}>{currentWorkshop}</Text>
              <Text style={styles.roleText}>{currentRole}</Text>
            </View>
          ) : null}

          {availableWorkshops.length > 1 ? (
            <TouchableOpacity style={styles.switchBtn} onPress={() => setShowWorkshopPicker(true)} disabled={isSwitching}>
              <Ionicons name="swap-horizontal" size={18} color="#fff" />
              <Text style={styles.switchBtnText}>{isSwitching ? 'Cambiando...' : 'Cambiar taller'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Acciones rápidas</Text>

          <TouchableOpacity style={[styles.actionCard, styles.actionCardPrimary]} onPress={goToGroups} activeOpacity={0.88}>
            <View style={styles.actionIconWrap}>
              <Ionicons name="chatbubble-ellipses" size={24} color="#fff" />
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={styles.actionTitle}>Seguimientos de clientes</Text>
              <Text style={styles.actionSubtitle}>Revisa conversaciones y avances de cada caso.</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionCard, styles.actionCardSecondary]} onPress={goToAppointments} activeOpacity={0.88}>
            <View style={[styles.actionIconWrap, styles.secondaryIconWrap]}>
              <Ionicons name="calendar" size={24} color="#0f172a" />
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={[styles.actionTitle, styles.secondaryText]}>Gestionar citas</Text>
              <Text style={[styles.actionSubtitle, styles.secondaryTextMuted]}>Actualiza estados y agrega notas técnicas.</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#0f172a" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={() => setRole(null)}>
          <Ionicons name="power" size={18} color="#f8fafc" />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showWorkshopPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleccionar taller</Text>
              <TouchableOpacity onPress={() => setShowWorkshopPicker(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={availableWorkshops}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.workshopOption, item === currentWorkshop && styles.activeWorkshopOption]}
                  onPress={() => handleSwitchWorkshop(item)}
                  disabled={isSwitching}
                >
                  <Ionicons name="storefront" size={20} color={item === currentWorkshop ? '#2563eb' : '#475569'} />
                  <View style={styles.optionTextWrap}>
                    <Text style={[styles.optionTitle, item === currentWorkshop && styles.optionTitleActive]}>{item}</Text>
                    <Text style={styles.optionRole}>Rol: {userWorkshops[item] || 'user'}</Text>
                  </View>
                  {item === currentWorkshop ? <Ionicons name="checkmark-circle" size={20} color="#2563eb" /> : null}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#020617',
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 26,
  },
  heroCard: {
    backgroundColor: '#111827',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1f2937',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroBadge: {
    backgroundColor: '#0b1220',
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  heroBadgeText: {
    color: '#f8fafc',
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
  },
  heroLogoutSmall: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0b1220',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  subtitle: {
    marginTop: 8,
    color: '#94a3b8',
    lineHeight: 20,
    fontSize: 14,
  },
  workshopBadge: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  workshopText: {
    flex: 1,
    marginLeft: 8,
    color: '#f1f5f9',
    fontWeight: '700',
  },
  roleText: {
    color: '#f97316',
    fontWeight: '800',
    textTransform: 'uppercase',
    fontSize: 11,
  },
  switchBtn: {
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchBtnText: {
    color: '#fff',
    fontWeight: '800',
    marginLeft: 8,
  },
  actionsSection: {
    marginTop: 18,
  },
  sectionTitle: {
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
    marginLeft: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  actionCard: {
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionCardPrimary: {
    backgroundColor: '#1d4ed8',
  },
  actionCardSecondary: {
    backgroundColor: '#f59e0b',
  },
  actionIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  secondaryIconWrap: {
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  actionTextWrap: {
    flex: 1,
    paddingRight: 8,
  },
  actionTitle: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
  },
  actionSubtitle: {
    color: 'rgba(255,255,255,0.86)',
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
  },
  secondaryText: {
    color: '#0f172a',
  },
  secondaryTextMuted: {
    color: 'rgba(15,23,42,0.8)',
  },
  logoutBtn: {
    marginTop: 6,
    backgroundColor: '#334155',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#475569',
  },
  logoutText: {
    color: '#f8fafc',
    marginLeft: 8,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '75%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  workshopOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  activeWorkshopOption: {
    backgroundColor: '#eff6ff',
  },
  optionTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  optionTitle: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 15,
  },
  optionTitleActive: {
    color: '#1d4ed8',
  },
  optionRole: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
});
