import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function AboutScreen({ navigation }) {
  const valores = [
    { icon: 'shield-checkmark', title: 'Calidad', desc: 'garantía en cada servicio.' },
    { icon: 'people', title: 'Profesionalismo', desc: 'personal capacitado y certificado.' },
    { icon: 'time', title: 'Puntualidad', desc: 'tiempos claros y cumplidos.' },
    { icon: 'cash', title: 'Transparencia', desc: 'precios justos y comunicación directa.' },
  ];

  const servicios = [
    'Mantenimiento general',
    'Diagnóstico computarizado',
    'Reparación de motores',
    'Sistema de frenos y suspensión',
    'Sistema eléctrico',
    'Cambio de fluidos'
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Home')}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Nuestra Historia</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>Sobre <Text style={styles.brandRed}>PowerCAR</Text></Text>

        {/* Misión */}
        <LinearGradient colors={['#1e293b', '#0f172a']} style={styles.section}>
          <Text style={styles.sectionTitle}>Nuestra Misión</Text>
          <Text style={styles.text}>
            En <Text style={styles.brandInline}>PowerCAR</Text> nos comprometemos a brindar servicios automotrices confiables,
            transparentes y de alta calidad, apoyados por tecnología moderna y un equipo técnico especializado.
          </Text>
        </LinearGradient>

        {/* Valores */}
        <Text style={styles.subtitle}>Nuestros Valores</Text>
        {valores.map((val, idx) => (
          <LinearGradient
            key={idx}
            colors={['#0f172a', '#1e293b']}
            style={styles.valueCard}
          >
            <View style={styles.iconContainer}>
              <Ionicons name={val.icon} size={24} color="#ff3b30" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.valueText}><Text style={styles.bold}>{val.title}:</Text> {val.desc}</Text>
            </View>
          </LinearGradient>
        ))}

        {/* Servicios Destacados */}
        <Text style={styles.subtitle}>Servicios Destacados</Text>
        {servicios.map((service, idx) => (
          <View key={idx} style={styles.serviceCard}>
            <View style={styles.checkIconBg}>
              <Image source={require('../assets/check.png')} style={styles.checkIcon} />
            </View>
            <Text style={styles.serviceText}>{service}</Text>
          </View>
        ))}

        {/* Contacto */}
        <TouchableOpacity style={styles.contactBtn} onPress={() => navigation.navigate('Contact')}>
          <Text style={styles.contactText}>Contáctanos</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  container: { flex: 1, padding: 20 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  backBtn: { backgroundColor: '#1e293b', padding: 10, borderRadius: 12 },
  headerText: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginLeft: 12 },

  title: { fontSize: 30, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 30 },
  brandRed: { color: '#ff3b30' },
  brandInline: { color: '#ff3b30', fontWeight: '700' },

  section: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6
  },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#ff3b30' },
  text: { fontSize: 16, lineHeight: 24, color: '#cbd5f5' },

  subtitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 15 },

  valueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 14,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4
  },
  iconContainer: {
    backgroundColor: '#1f2937',
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  valueText: { fontSize: 16, color: '#fff' },
  bold: { fontWeight: 'bold' },

  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3
  },
  checkIconBg: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  checkIcon: { width: 18, height: 18, resizeMode: 'contain' },
  serviceText: { color: '#cbd5f5', fontSize: 16 },

  contactBtn: {
    backgroundColor: '#ff3b30',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5
  },
  contactText: { color: '#fff', fontWeight: 'bold', fontSize: 18 }
});