import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkshopContext } from '../WorkshopContext';
import { getServicesByWorkshop } from '../workshopFilters';
import { LinearGradient } from 'expo-linear-gradient';

const defaultServices = [
  { title:'Mantenimiento General', description:'Cambio de aceite y filtros, revisión de motor y fluidos, chequeo preventivo completo.', price:'₡25.000', icon:require('../assets/services/mantenimiento.png') },
  { title:'Frenos y Suspensión', description:'Inspección y cambio de pastillas y discos, alineación y balanceo.', price:'₡18.000', icon:require('../assets/services/frenos.png') },
  { title:'Sistema Eléctrico', description:'Diagnóstico de batería y alternador, reparación de cableado.', price:'₡15.000', icon:require('../assets/services/electrico.png') },
  { title:'Diagnóstico Computarizado', description:'Escaneo de errores, revisión de sensores y ECU.', price:'₡12.000', icon:require('../assets/services/diagnostico.jpg') },
  { title:'Transmisión', description:'Mantenimiento de caja y reparación de embrague.', price:'₡30.000', icon:require('../assets/services/transmision.png') },
  { title:'Climatización', description:'Recarga de aire acondicionado y limpieza de ductos.', price:'₡25.000', icon:require('../assets/services/climatizacion.jpg') },
  { title:'Alineación', description:'Alineación de ruedas y revisión de suspensión.', price:'₡22.000', icon:require('../assets/services/alineacion.png') },
  { title:'Reparación de Motor', description:'Revisión de válvulas, correas y fugas del motor.', price:'₡40.000', icon:require('../assets/services/motor.jpg') },
  { title:'Cambio de Fluidos', description:'Cambio de aceite, líquido de frenos y refrigerante.', price:'₡20.000', icon:require('../assets/services/fluidos.png') }
];

export default function ServicesScreen({ navigation }) {
  const { currentWorkshop } = useContext(WorkshopContext);
  const [services, setServices] = useState(defaultServices);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!currentWorkshop) {
      setLoading(false);
      return;
    }

    const loadServices = async () => {
      try {
        setLoading(true);
        setHasError(false);
        const servicesData = await getServicesByWorkshop(currentWorkshop);
        setServices(servicesData?.length ? servicesData : defaultServices);
      } catch (error) {
        setHasError(true);
        setServices(defaultServices);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, [currentWorkshop]);

  const renderItem = ({ item }) => (
    <LinearGradient colors={['#1e293b', '#0f172a']} style={styles.card}>
      <View style={styles.rowTop}>
        <View style={styles.iconBg}>
          <Image source={item.icon} style={styles.icon} />
        </View>
        <View style={{ flex:1, marginLeft:12 }}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.price}><Ionicons name="pricetag" size={14} color="#ff3b30" /> {item.price}</Text>
        </View>
      </View>
      <Text style={styles.description}>{item.description}</Text>
    </LinearGradient>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={()=>navigation.navigate('Home')}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Servicios</Text>
        <View />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#ff3b30" style={{ marginTop: 40 }} />
      ) : hasError ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={40} color="#ff3b30" />
          <Text style={styles.errorText}>Error cargando servicios</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex:1, backgroundColor:'#0f172a' },
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', padding:20 },
  headerText: { color:'#fff', fontSize:22, fontWeight:'bold' },
  card: { borderRadius:20, padding:15, marginBottom:20, shadowColor:'#000', shadowOffset:{width:0,height:5}, shadowOpacity:0.3, shadowRadius:8, elevation:8 },
  rowTop: { flexDirection:'row', alignItems:'center', marginBottom:10 },
  iconBg: { width:60, height:60, borderRadius:30, backgroundColor:'#1f2937', justifyContent:'center', alignItems:'center' },
  icon: { width:40, height:40, resizeMode:'contain' },
  title: { color:'#fff', fontWeight:'bold', fontSize:16 },
  price: { color:'#ff3b30', marginTop:2, fontWeight:'bold' },
  description: { color:'#cbd5f5', marginTop:10, lineHeight:20 },
  errorContainer: { alignItems:'center', justifyContent:'center', paddingVertical:60 },
  errorText: { fontSize:16, color:'#ff3b30', fontWeight:'700' },
});