import React, { useContext, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Animated, ImageBackground } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkshopContext } from '../WorkshopContext';

export default function HomeScreen({ navigation }) {

const { currentWorkshop, currentWorkshopInfo } = useContext(WorkshopContext);
const workshopBackgroundImage = currentWorkshopInfo?.backgroundImage || '';
const hasWorkshopBackground = Boolean(workshopBackgroundImage);

// 🔥 ANIMACIÓN SEGURA
const fadeAnim = useRef(new Animated.Value(0)).current;
const slideAnim = useRef(new Animated.Value(30)).current;

useEffect(() => {
  Animated.parallel([
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true
    }),
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true
    })
  ]).start();
}, []);

// 🔥 DATA
const stats = [
  { icon: 'car-sport', number: '12', label: 'Vehículos hoy' },
  { icon: 'calendar', number: '5', label: 'Citas' },
  { icon: 'build', number: '3', label: 'En proceso' },
  { icon: 'cash', number: '₡420', label: 'Ingresos' }
];

const quickActions = [
  { icon: 'add-circle', label: 'Nueva Orden', screen: 'Cart' },
  { icon: 'calendar', label: 'Agendar Cita', screen: 'Appointment' },
  { icon: 'people', label: 'Clientes', screen: 'Contact' },
  { icon: 'cube', label: 'Inventario', screen: 'Products' }
];

const features = [
{ icon: 'construct', text: 'Herramientas avanzadas y tecnología moderna' },
{ icon: 'time', text: 'Procesos optimizados para servicio rápido' },
{ icon: 'shield-checkmark', text: 'Garantía en cada reparación realizada' }
];

const services = [
{ icon:'car', title:'Mantenimiento General'},
{ icon:'speedometer', title:'Diagnóstico Computarizado'},
{ icon:'water', title:'Cambio de Aceite'},
{ icon:'build', title:'Reparación de Motor'}
];

const benefits = [
'Más de 15 años de experiencia en el sector automotriz',
'Mecánicos certificados y altamente capacitados',
'Equipos de diagnóstico de última generación',
'Garantía total en todos los servicios realizados'
];

const recentActivity = [
  { icon: 'checkmark-circle', text: 'Orden #123 completada', time: 'Hace 5 min' },
  { icon: 'car', text: 'Nuevo vehículo registrado', time: 'Hace 20 min' },
  { icon: 'calendar', text: 'Cita agendada', time: 'Hace 1h' }
];

const content = (
<>
<View style={[styles.header, hasWorkshopBackground && styles.headerOnImage]}>
  <View>
    <Text style={styles.greeting}>Bienvenido 👋</Text>
    <Text style={styles.workshop}>{currentWorkshop || 'Taller'}</Text>
  </View>

  <TouchableOpacity style={styles.notification} activeOpacity={0.7}>
    <Ionicons name="notifications" size={22} color="#fff" />
    <View style={styles.badge}/>
  </TouchableOpacity>
</View>

<ScrollView style={[styles.container, hasWorkshopBackground && styles.containerTransparent]} showsVerticalScrollIndicator={false}>

<Animated.View style={{
  opacity: fadeAnim,
  transform: [{ translateY: slideAnim }]
}}>

<Image
source={require('../assets/BannerPowerCar.png')}
style={styles.banner}
/>

<View style={styles.descriptionBox}>
  <Text style={styles.title}>
    Mantenimiento <Text style={styles.brand}>Profesional</Text>
  </Text>

  <Text style={styles.subtitle}>
    Nuestro taller automotriz ofrece soluciones completas en reparación,
    diagnóstico y mantenimiento de vehículos.
  </Text>
</View>

{/* 🔥 DASHBOARD */}
<View style={styles.statsContainer}>
  {stats.map((item,index)=>(
    <TouchableOpacity key={index} style={styles.statCard} activeOpacity={0.7}>
      <Ionicons name={item.icon} size={20} color="#ff3b30"/>
      <Text style={styles.statNumber}>{item.number}</Text>
      <Text style={styles.statLabel}>{item.label}</Text>
    </TouchableOpacity>
  ))}
</View>

{/* 🔥 ACCIONES */}
<Text style={styles.sectionTitle}>Acciones rápidas</Text>

<View style={styles.actionsContainer}>
  {quickActions.map((item,index)=>(
    <TouchableOpacity 
      key={index} 
      style={styles.actionBtn}
      onPress={()=>navigation.navigate(item.screen)}
      activeOpacity={0.7}
    >
      <Ionicons name={item.icon} size={24} color="#fff"/>
      <Text style={styles.actionText}>{item.label}</Text>
    </TouchableOpacity>
  ))}
</View>

{/* 🔥 FEATURES */}
<View style={styles.features}>
{features.map((feature,index)=>(
<View key={index} style={styles.featureCard}>
<Ionicons name={feature.icon} size={28} color="#ff3b30"/>
<Text style={styles.featureText}>{feature.text}</Text>
</View>
))}
</View>

{/* 🔥 SERVICIOS */}
<View style={styles.section}>
<Text style={styles.sectionTitle}>Servicios Destacados</Text>

<View style={styles.serviceGrid}>
{services.map((service,index)=>(
<View key={index} style={styles.serviceCard}>
<Ionicons name={service.icon} size={32} color="#ff3b30"/>
<Text style={styles.serviceText}>{service.title}</Text>
</View>
))}
</View>
</View>

{/* 🔥 BENEFICIOS */}
<View style={styles.section}>
<Text style={styles.sectionTitle}>¿Por qué elegirnos?</Text>

{benefits.map((item,index)=>(
<View key={index} style={styles.benefitRow}>
<Ionicons name="checkmark-circle" size={18} color="#22c55e"/>
<Text style={styles.benefitText}>{item}</Text>
</View>
))}
</View>

{/* 🔥 CÓMO FUNCIONA */}
<View style={styles.section}>
<Text style={styles.sectionTitle}>¿Cómo funciona?</Text>

<Text style={styles.infoText}>1. El cliente agenda una cita o llega al taller.</Text>
<Text style={styles.infoText}>2. Se realiza un diagnóstico completo del vehículo.</Text>
<Text style={styles.infoText}>3. Se genera una orden de trabajo detallada.</Text>
<Text style={styles.infoText}>4. Se ejecuta la reparación con control de calidad.</Text>
<Text style={styles.infoText}>5. Se entrega el vehículo con garantía.</Text>

</View>

{/* 🔥 ACTIVIDAD */}
<Text style={styles.sectionTitle}>Actividad reciente</Text>

<View style={styles.activityContainer}>
  {recentActivity.map((item,index)=>(
    <View key={index} style={styles.activityItem}>
      <Ionicons name={item.icon} size={20} color="#ff3b30"/>
      <View style={{marginLeft:10}}>
        <Text style={styles.activityText}>{item.text}</Text>
        <Text style={styles.activityTime}>{item.time}</Text>
      </View>
    </View>
  ))}
</View>

<View style={styles.footer}>
<Text style={styles.footerText}>PowerCAR © 2026</Text>
</View>

</Animated.View>

</ScrollView>
</>
);

return (

<SafeAreaView style={{flex:1, backgroundColor:'#0f172a'}}>

{hasWorkshopBackground ? (
<ImageBackground source={{ uri: workshopBackgroundImage }} style={styles.backgroundImage} resizeMode="cover">
<View style={styles.backgroundOverlay}>{content}</View>
</ImageBackground>
) : content}
</SafeAreaView>
);
}

const styles = StyleSheet.create({

backgroundImage: {
  flex: 1,
},

backgroundOverlay: {
  flex: 1,
  backgroundColor: 'rgba(5, 10, 20, 0.72)',
},

container:{ flex:1, backgroundColor:'#0f172a' },

containerTransparent:{ backgroundColor:'transparent' },

header:{
flexDirection:'row',
justifyContent:'space-between',
alignItems:'center',
padding:20,
backgroundColor:'#1e293b'
},

headerOnImage:{ backgroundColor:'rgba(15, 23, 42, 0.75)' },

greeting:{ color:'#94a3b8' },
workshop:{ color:'#fff', fontWeight:'bold', fontSize:18 },

notification:{ backgroundColor:'#0f172a', padding:10, borderRadius:12 },
badge:{ position:'absolute', top:5, right:5, width:8, height:8, backgroundColor:'#ff3b30', borderRadius:10 },

banner:{ width:'90%', height:180, borderRadius:20, alignSelf:'center', marginVertical:15 },

descriptionBox:{ paddingHorizontal:20 },

title:{ fontSize:26, color:'#fff', fontWeight:'bold' },
brand:{ color:'#ff3b30' },

subtitle:{ color:'#cbd5f5', marginTop:10, lineHeight:20 },

statsContainer:{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between', padding:20 },

statCard:{ 
backgroundColor:'#1e293b', 
width:'48%', 
padding:15, 
borderRadius:16, 
marginBottom:12,
elevation:5
},

statNumber:{ color:'#fff', fontWeight:'bold', fontSize:18 },
statLabel:{ color:'#94a3b8', fontSize:12 },

sectionTitle:{ color:'#fff', fontSize:18, fontWeight:'bold', marginTop:20, marginLeft:20 },

actionsContainer:{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between', padding:20 },

actionBtn:{ 
backgroundColor:'#ff3b30', 
width:'48%', 
padding:18, 
borderRadius:16, 
alignItems:'center', 
marginBottom:10,
elevation:5
},

actionText:{ color:'#fff', marginTop:5 },

features:{ flexDirection:'row', paddingHorizontal:20, marginTop:10 },

featureCard:{ flex:1, backgroundColor:'#1e293b', margin:5, padding:15, borderRadius:14, alignItems:'center' },
featureText:{ color:'#e2e8f0', marginTop:5, fontSize:12, textAlign:'center' },

section:{ paddingHorizontal:20, marginTop:20 },

serviceGrid:{ flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between' },
serviceCard:{ backgroundColor:'#1e293b', width:'48%', padding:15, borderRadius:14, marginBottom:10, alignItems:'center' },
serviceText:{ color:'#fff', marginTop:5 },

benefitRow:{ flexDirection:'row', alignItems:'center', marginBottom:10 },
benefitText:{ color:'#e2e8f0', marginLeft:8 },

infoText:{ color:'#cbd5f5', marginBottom:6 },

activityContainer:{ padding:20 },
activityItem:{ flexDirection:'row', marginBottom:12 },
activityText:{ color:'#fff' },
activityTime:{ color:'#64748b', fontSize:12 },

footer:{ alignItems:'center', marginVertical:30 },
footerText:{ color:'#64748b' }

});