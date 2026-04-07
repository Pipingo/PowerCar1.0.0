import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkshopContext } from '../WorkshopContext';
import { getServicesByWorkshop } from '../workshopFilters';

const defaultServices = [
{
title:'Mantenimiento General',
description:'Cambio de aceite y filtros, revisión de motor y fluidos, chequeo preventivo completo.',
price:'Desde ₡25.000',
icon:require('../assets/services/mantenimiento.png')
},
{
title:'Frenos y Suspensión',
description:'Inspección y cambio de pastillas y discos, alineación y balanceo.',
price:'Desde ₡18.000',
icon:require('../assets/services/frenos.png')
},
{
title:'Sistema Eléctrico',
description:'Diagnóstico de batería y alternador, reparación de cableado.',
price:'Desde ₡15.000',
icon:require('../assets/services/electrico.png')
},
{
title:'Diagnóstico Computarizado',
description:'Escaneo de errores, revisión de sensores y ECU.',
price:'Desde ₡12.000',
icon:require('../assets/services/diagnostico.jpg')
},
{
title:'Transmisión',
description:'Mantenimiento de caja y reparación de embrague.',
price:'Desde ₡30.000',
icon:require('../assets/services/transmision.png')
},
{
title:'Climatización',
description:'Recarga de aire acondicionado y limpieza de ductos.',
price:'Desde ₡25.000',
icon:require('../assets/services/climatizacion.jpg')
},
{
title:'Alineación',
description:'Alineación de ruedas y revisión de suspensión.',
price:'Desde ₡22.000',
icon:require('../assets/services/alineacion.png')
},
{
title:'Reparación de Motor',
description:'Revisión de válvulas, correas y fugas del motor.',
price:'Desde ₡40.000',
icon:require('../assets/services/motor.jpg')
},
{
title:'Cambio de Fluidos',
description:'Cambio de aceite, líquido de frenos y refrigerante.',
price:'Desde ₡20.000',
icon:require('../assets/services/fluidos.png')
}
];

export default function ServicesScreen({ navigation }) {

// 🆕 Multi-Tenant
const { currentWorkshop } = useContext(WorkshopContext);

// Estado para servicios cargados de Firebase
const [services, setServices] = useState(defaultServices);
const [loading, setLoading] = useState(true);
const [hasError, setHasError] = useState(false);

/**
 * Cargar servicios del taller actual desde Firebase
 */
useEffect(() => {
  if (!currentWorkshop) {
    console.warn('⚠️ currentWorkshop no disponible');
    setLoading(false);
    return;
  }

  const loadServices = async () => {
    try {
      setLoading(true);
      setHasError(false);
      
      const servicesData = await getServicesByWorkshop(currentWorkshop);
      
      if (servicesData && servicesData.length > 0) {
        setServices(servicesData);
      } else {
        console.log('No hay servicios en Firebase, usando defaults');
        setServices(defaultServices);
      }
    } catch (error) {
      console.error('Error cargando servicios:', error);
      setHasError(true);
      setServices(defaultServices);
    } finally {
      setLoading(false);
    }
  };

  loadServices();
}, [currentWorkshop]);

return(

<SafeAreaView style={{flex:1,backgroundColor:'#0f172a'}}>

<ScrollView
style={styles.container}
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:45}}
>

<View style={styles.header}>

<TouchableOpacity
onPress={()=>navigation.navigate('Home')}
style={styles.backBtn}
>
<Ionicons name="arrow-back" size={22} color="#fff"/>
</TouchableOpacity>

<Text style={styles.headerText}>Servicios</Text>

</View>

<Text style={styles.title}>Nuestros Servicios</Text>

{/* 🆕 Multi-Tenant: Mostrar taller actual */}
<View style={styles.workshopBadge}>
  <Ionicons name="storefront" size={12} color="#ff3b30" />
  <Text style={styles.workshopBadgeText}>{currentWorkshop || 'Taller'}</Text>
</View>

{/* Loading State */}
{loading ? (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#ff3b30" />
    <Text style={styles.loadingText}>Cargando servicios...</Text>
  </View>
) : hasError ? (
  <View style={styles.errorContainer}>
    <Ionicons name="alert-circle" size={40} color="#ff3b30" />
    <Text style={styles.errorText}>Error cargando servicios</Text>
    <Text style={styles.errorSubtext}>Mostrando servicios por defecto</Text>
  </View>
) : services.length === 0 ? (
  <View style={styles.emptyContainer}>
    <Ionicons name="build-outline" size={40} color="#94a3b8" />
    <Text style={styles.emptyText}>No hay servicios disponibles</Text>
  </View>
) : null}

{services.map((service,index)=>(

<View key={index} style={styles.serviceCard}>

<View style={styles.serviceTop}>

<View style={styles.iconContainer}>
<Image
source={service.icon}
style={styles.serviceIcon}
/>
</View>

<View style={styles.serviceInfo}>
<Text style={styles.serviceTitle}>{service.title}</Text>
<Text style={styles.servicePrice}>{service.price}</Text>
</View>

</View>

<Text style={styles.description}>{service.description}</Text>

</View>

))}

</ScrollView>

</SafeAreaView>

);
}

const styles = StyleSheet.create({

container:{
flex:1,
padding:20
},

// 🆕 Multi-Tenant: Badge del taller
workshopBadge:{
flexDirection:'row',
alignItems:'center',
alignSelf:'flex-start',
backgroundColor:'rgba(255, 59, 48, 0.1)',
paddingHorizontal:12,
paddingVertical:6,
borderRadius:6,
marginBottom:15,
marginTop:10
},

workshopBadgeText:{
fontSize:12,
color:'#ff3b30',
marginLeft:6,
fontWeight:'600',
textTransform:'uppercase',
letterSpacing:0.3
},

// Loading, Error, Empty states
loadingContainer:{
alignItems:'center',
justifyContent:'center',
paddingVertical:60
},

loadingText:{
marginTop:15,
fontSize:16,
color:'#94a3b8',
fontWeight:'600'
},

errorContainer:{
alignItems:'center',
justifyContent:'center',
paddingVertical:60
},

errorText:{
marginTop:12,
fontSize:16,
color:'#ff3b30',
fontWeight:'700'
},

errorSubtext:{
marginTop:6,
fontSize:12,
color:'#94a3b8'
},

emptyContainer:{
alignItems:'center',
justifyContent:'center',
paddingVertical:60
},

emptyText:{
marginTop:12,
fontSize:16,
color:'#94a3b8',
fontWeight:'600'
},

header:{
flexDirection:'row',
alignItems:'center',
marginBottom:20
},

backBtn:{
backgroundColor:'#1e293b',
padding:10,
borderRadius:10
},

headerText:{
fontSize:22,
fontWeight:'bold',
color:'#fff',
marginLeft:10
},

title:{
fontSize:28,
fontWeight:'bold',
color:'#fff',
marginBottom:20
},

serviceCard:{
backgroundColor:'#1e293b',
padding:18,
borderRadius:16,
marginBottom:20
},

serviceTop:{
flexDirection:'row',
alignItems:'center',
marginBottom:10
},

iconContainer:{
backgroundColor:'#fff',
width:50,
height:50,
borderRadius:12,
alignItems:'center',
justifyContent:'center',
marginRight:15
},

serviceIcon:{
width:30,
height:30,
resizeMode:'contain'
},

serviceInfo:{
flex:1
},

serviceTitle:{
fontSize:18,
fontWeight:'bold',
color:'#fff'
},

servicePrice:{
color:'#ff3b30',
fontWeight:'bold',
marginTop:4
},

description:{
color:'#cbd5f5',
lineHeight:20
}

});