import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  SafeAreaView,
  Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ContactScreen({ navigation }) {

const [form, setForm] = useState({
name:'',
email:'',
phone:'',
message:''
});

const handleSubmit = () => {
Alert.alert('Mensaje enviado','Tu mensaje fue enviado correctamente.');
setForm({ name:'', email:'', phone:'', message:'' });
};

const openLink = (url) => {
Linking.openURL(url);
};

return(
<SafeAreaView style={{flex:1, backgroundColor:'#0b1220'}}>

<ScrollView
style={styles.container}
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:60}}
>

<View style={styles.header}>

<TouchableOpacity
style={styles.backBtn}
onPress={()=> navigation.navigate('Home')}
>
<Ionicons name="arrow-back" size={22} color="#fff"/>
</TouchableOpacity>

<Text style={styles.headerText}>Contacto</Text>

<View style={{width:40}}/>

</View>

<Text style={styles.title}>Contáctanos</Text>

<Text style={styles.subtitle}>
¿Tienes alguna consulta? Nuestro equipo está listo para ayudarte.
</Text>

<View style={styles.formCard}>

<View style={styles.inputGroup}>
<Ionicons name="person-outline" size={20} color="#64748b"/>
<TextInput
style={styles.input}
placeholder="Tu Nombre"
placeholderTextColor="#64748b"
value={form.name}
onChangeText={(text)=> setForm({...form,name:text})}
/>
</View>

<View style={styles.inputGroup}>
<Ionicons name="mail-outline" size={20} color="#64748b"/>
<TextInput
style={styles.input}
placeholder="Tu Email"
placeholderTextColor="#64748b"
keyboardType="email-address"
value={form.email}
onChangeText={(text)=> setForm({...form,email:text})}
/>
</View>

<View style={styles.inputGroup}>
<Ionicons name="call-outline" size={20} color="#64748b"/>
<TextInput
style={styles.input}
placeholder="Tu Teléfono"
placeholderTextColor="#64748b"
keyboardType="phone-pad"
value={form.phone}
onChangeText={(text)=> setForm({...form,phone:text})}
/>
</View>

{/* Campo mensaje limpio */}
<View style={[styles.inputGroup,{alignItems:'flex-start'}]}>
<TextInput
style={[styles.input,{height:100}]}
placeholder="Tu Mensaje"
placeholderTextColor="#64748b"
multiline
value={form.message}
onChangeText={(text)=> setForm({...form,message:text})}
/>
</View>

<TouchableOpacity
style={styles.sendBtn}
activeOpacity={0.8}
onPress={handleSubmit}
>
<Ionicons name="send-outline" size={20} color="#fff"/>
<Text style={styles.sendText}>Enviar Mensaje</Text>
</TouchableOpacity>

</View>

<View style={styles.infoCard}>

<Text style={styles.infoTitle}>Información</Text>

<View style={styles.infoRow}>
<Ionicons name="location-outline" size={20} color="#ff3b30"/>
<Text style={styles.infoText}>Costa Rica</Text>
</View>

<View style={styles.infoRow}>
<Ionicons name="call-outline" size={20} color="#ff3b30"/>
<Text style={styles.infoText}>+506 8888-8888</Text>
</View>

<View style={styles.infoRow}>
<Ionicons name="mail-outline" size={20} color="#ff3b30"/>
<Text style={styles.infoText}>info@powercar.com</Text>
</View>

<View style={styles.infoRow}>
<Ionicons name="time-outline" size={20} color="#ff3b30"/>
<Text style={styles.infoText}>L-V 8AM - 6PM</Text>
</View>

</View>

{/* 🔥 FOOTER PROFESIONAL MEJORADO */}
<View style={styles.footer}>

<Text style={styles.footerTitle}>PowerCar</Text>

<Text style={styles.footerSubtitle}>
Soluciones automotrices profesionales para el cuidado y mantenimiento de tu vehículo.
</Text>

<View style={styles.footerDivider} />

<View style={styles.footerRow}>
<Ionicons name="build-outline" size={16} color="#ff3b30"/>
<Text style={styles.footerText}>Mantenimiento y reparación</Text>
</View>

<View style={styles.footerRow}>
<Ionicons name="car-sport-outline" size={16} color="#ff3b30"/>
<Text style={styles.footerText}>Diagnóstico automotriz avanzado</Text>
</View>

<View style={styles.footerRow}>
<Ionicons name="shield-checkmark-outline" size={16} color="#ff3b30"/>
<Text style={styles.footerText}>Servicio confiable y garantizado</Text>
</View>

<View style={styles.footerDivider} />

<Text style={styles.footerSocialTitle}>Encuentranos también aqui</Text>

<View style={styles.socialIcons}>

<TouchableOpacity onPress={()=> openLink('https://facebook.com/')}>
<Ionicons name="logo-facebook" size={28} color="#1877F2"/>
</TouchableOpacity>

<TouchableOpacity onPress={()=> openLink('https://instagram.com/')}>
<Ionicons name="logo-instagram" size={28} color="#E1306C"/>
</TouchableOpacity>

<TouchableOpacity onPress={()=> openLink('https://wa.me/50688888888')}>
<Ionicons name="logo-whatsapp" size={28} color="#25D366"/>
</TouchableOpacity>

</View>

<View style={styles.footerDivider} />

<Text style={styles.copy}>
© 2026 PowerCar. Todos los derechos reservados.
</Text>

</View>

</ScrollView>
</SafeAreaView>
);
}

const styles = StyleSheet.create({

container:{
flex:1,
paddingHorizontal:18
},

header:{
flexDirection:'row',
alignItems:'center',
justifyContent:'space-between',
marginBottom:20
},

backBtn:{
backgroundColor:'#111827',
padding:10,
borderRadius:12
},

headerText:{
fontSize:24,
fontWeight:'bold',
color:'#fff'
},

title:{
fontSize:30,
fontWeight:'bold',
color:'#fff',
marginBottom:10
},

subtitle:{
color:'#94a3b8',
marginBottom:25,
lineHeight:20
},

formCard:{
backgroundColor:'#111827',
padding:18,
borderRadius:18,
marginBottom:20
},

inputGroup:{
flexDirection:'row',
alignItems:'center',
backgroundColor:'#0b1220',
borderRadius:12,
paddingHorizontal:12,
marginBottom:15,
borderWidth:1,
borderColor:'#1f2937'
},

input:{
flex:1,
color:'#fff',
padding:12
},

sendBtn:{
backgroundColor:'#ff3b30',
padding:16,
borderRadius:16,
flexDirection:'row',
alignItems:'center',
justifyContent:'center',
shadowColor:'#ff3b30',
shadowOpacity:0.5,
shadowRadius:10,
elevation:8
},

sendText:{
color:'#fff',
fontWeight:'bold',
marginLeft:8
},

infoCard:{
backgroundColor:'#111827',
padding:18,
borderRadius:18,
marginBottom:20
},

infoTitle:{
color:'#fff',
fontSize:18,
fontWeight:'bold',
marginBottom:12
},

infoRow:{
flexDirection:'row',
alignItems:'center',
marginBottom:10
},

infoText:{
color:'#cbd5f5',
marginLeft:10
},

footer:{
backgroundColor:'#111827',
padding:20,
borderRadius:20,
marginTop:10,
alignItems:'center'
},

footerTitle:{
color:'#fff',
fontSize:20,
fontWeight:'bold',
marginBottom:6
},

footerSubtitle:{
color:'#94a3b8',
fontSize:13,
textAlign:'center',
marginBottom:10,
lineHeight:18
},

footerDivider:{
width:'100%',
height:1,
backgroundColor:'#1f2937',
marginVertical:12
},

footerRow:{
flexDirection:'row',
alignItems:'center',
marginBottom:6
},

footerText:{
color:'#cbd5f5',
marginLeft:6,
fontSize:13
},

footerSocialTitle:{
color:'#fff',
fontWeight:'bold',
marginBottom:8
},

socialIcons:{
flexDirection:'row',
justifyContent:'space-between',
width:160,
marginTop:12
},

copy:{
color:'#6b7280',
fontSize:12,
marginTop:5,
textAlign:'center'
}

});