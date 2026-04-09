import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  SafeAreaView
} from 'react-native';
import { db } from '../firebaseConfig';
import { ref, onValue, get, push } from 'firebase/database';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { WorkshopContext } from '../WorkshopContext';

export default function AppointmentScreen({ navigation, currentUsername }) {
  const { currentWorkshop } = useContext(WorkshopContext);
  const [appointments, setAppointments] = useState([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [profileVehicle, setProfileVehicle] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    vehicle: '',
    plate: ''
  });

  const formatDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const formatTime = (date) => {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setForm((prev) => ({ ...prev, date: formatDate(selectedDate) }));
    }
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setForm((prev) => ({ ...prev, time: formatTime(selectedTime) }));
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [currentWorkshop]);

  useEffect(() => {
    if (!currentUsername) return;

    setForm((prev) => ({ ...prev, email: currentUsername }));

    const vRef = ref(db, `registeredUsers/${currentUsername}/vehiculo`);

    const unsub = onValue(vRef, (snapshot) => {
      const v = snapshot.val();
      setProfileVehicle(v || null);

      if (v) {
        const vehicleStr = [v.marca, v.modelo, v.anno, v.tipo].filter(Boolean).join(' ');
        setForm((prev) => ({
          ...prev,
          vehicle: vehicleStr,
          plate: v.placa || ''
        }));
      }
    });

    return () => unsub();
  }, [currentUsername]);

  const loadAppointments = async () => {
    try {
      const snapshot = await get(ref(db, 'appointments'));
      const data = snapshot.val() || {};
      const apps = Object.entries(data).map(([id, value]) => ({ id, ...value }));

      setAppointments(
        apps.filter(
          (app) =>
            app.email === currentUsername &&
            app.workshopId === currentWorkshop
        )
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las citas.');
    }
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return Alert.alert('Error', 'El nombre es requerido.');
    if (!form.date) return Alert.alert('Error', 'Debes seleccionar una fecha.');
    if (!form.time) return Alert.alert('Error', 'Debes seleccionar una hora.');

    const today = new Date().toISOString().split('T')[0];

    if (form.date < today) return Alert.alert('Error', 'La fecha no puede ser en el pasado.');
    if (form.time < '08:00' || form.time > '17:00') return Alert.alert('Error', 'Hora entre 08:00 y 17:00.');

    const exists = appointments.some(
      (app) => app.date === form.date && app.time === form.time
    );

    if (exists) return Alert.alert('Error', 'Ya existe una cita en ese horario.');

    try {
      await push(ref(db, 'appointments'), {
        ...form,
        email: currentUsername,
        workshopId: currentWorkshop,
        status: 'Pendiente'
      });

      Alert.alert('✅ Cita agendada', 'Tu cita fue registrada correctamente');

      const vehicleStr = profileVehicle
        ? [profileVehicle.marca, profileVehicle.modelo, profileVehicle.anno, profileVehicle.tipo].filter(Boolean).join(' ')
        : '';

      setForm({
        name: '',
        email: currentUsername,
        phone: '',
        date: '',
        time: '',
        vehicle: vehicleStr,
        plate: profileVehicle?.placa || ''
      });

      loadAppointments();
    } catch {
      Alert.alert('Error', 'No se pudo agendar la cita.');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pendiente': return styles.pending;
      case 'En revision':
      case 'En revisión': return styles.inReview;
      case 'Listo': return styles.ready;
      default: return styles.pending;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

        <View style={styles.header}>
          <TouchableOpacity onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'))}>
            <Ionicons name="arrow-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Citas</Text>
        </View>

        <Text style={styles.subtitle}>
          Consulta el estado de tus citas y agenda nuevos servicios.
        </Text>

        {/* CARDS */}
        {appointments.map((app) => (
          <TouchableOpacity key={app.id} activeOpacity={0.85} style={styles.card}>

            <View style={styles.cardHeader}>
              <Ionicons name="calendar" size={18} color="#ff3b30" />
              
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.cardDate}>{app.date}</Text>
                <Text style={styles.cardTime}>{app.time}</Text>
              </View>
            </View>

            <Text style={styles.cardText}>
              <Ionicons name="person" size={14} color="#9ca3af" /> {app.name}
            </Text>

            <Text style={styles.cardText}>
              <Ionicons name="car" size={14} color="#9ca3af" /> {app.vehicle}
            </Text>

            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, getStatusClass(app.status)]}>
                {app.status}
              </Text>
            </View>

          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>Agendar Cita</Text>

        <Text style={styles.label}>Nombre</Text>
        <TextInput style={styles.input} value={form.name} placeholder="Tu Nombre" placeholderTextColor="#6b7280"
          onChangeText={(text) => setForm({ ...form, name: text })}
        />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput style={styles.input} value={form.phone} placeholder="Tu Teléfono" placeholderTextColor="#6b7280"
          keyboardType="phone-pad"
          onChangeText={(text) => setForm({ ...form, phone: text })}
        />

        <Text style={styles.label}>Fecha</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text style={form.date ? styles.inputText : styles.placeholderText}>
            {form.date || 'Seleccionar fecha'}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker value={new Date()} mode="date" minimumDate={new Date()} onChange={handleDateChange} />
        )}

        <Text style={styles.label}>Hora</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowTimePicker(true)}>
          <Text style={form.time ? styles.inputText : styles.placeholderText}>
            {form.time || 'Seleccionar hora'}
          </Text>
        </TouchableOpacity>

        {showTimePicker && (
          <DateTimePicker value={new Date()} mode="time" is24Hour={true} onChange={handleTimeChange} />
        )}

        <Text style={styles.label}>Vehículo</Text>

        {profileVehicle ? (
          <View style={styles.vehicleCard}>
            <Ionicons name="car" size={18} color="#ff3b30" />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.vehicleText}>
                {[profileVehicle.marca, profileVehicle.modelo, profileVehicle.anno, profileVehicle.tipo].filter(Boolean).join(' ')}
              </Text>
              <Text style={styles.vehiclePlate}>Placa: {profileVehicle.placa}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.vehicleCard}>
            <Ionicons name="alert-circle" size={18} color="#f87171" />
            <Text style={styles.vehicleNoData}>No tienes vehículo registrado.</Text>
          </View>
        )}

        <TouchableOpacity style={styles.btn} onPress={handleSubmit}>
          <Text style={styles.btnText}>Agendar Cita</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1220',
    paddingHorizontal: 18
  },

  contentContainer: {
    paddingBottom: 120
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },

  headerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12
  },

  subtitle: {
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 25,
    fontSize: 13,
    lineHeight: 18
  },

  card: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#ff3b30'
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },

  cardDate: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  },

  cardTime: {
    color: '#9ca3af',
    fontSize: 13
  },

  cardText: {
    color: '#9ca3af',
    marginBottom: 5
  },

  statusBadge: {
    marginTop: 10,
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start'
  },

  statusText: {
    fontWeight: '600'
  },

  pending: { color: '#facc15' },
  inReview: { color: '#38bdf8' },
  ready: { color: '#4ade80' },

  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 18,
    marginTop: 10,
    textAlign: 'center'
  },

  label: {
    color: '#9ca3af',
    marginBottom: 6
  },

  input: {
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    justifyContent: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#1f2937',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3
  },

  inputText: { color: '#fff' },
  placeholderText: { color: '#6b7280' },

  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    padding: 14,
    borderRadius: 14,
    marginBottom: 20
  },

  vehicleText: {
    color: '#fff',
    fontWeight: '600'
  },

  vehiclePlate: {
    color: '#6b7280',
    fontSize: 12
  },

  vehicleNoData: {
    color: '#f87171',
    marginLeft: 10
  },

  btn: {
    backgroundColor: '#ff3b30',
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
    shadowColor: '#ff3b30',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17
  }
});