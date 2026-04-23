import React, { useState } from 'react';
import { db } from '../firebaseConfig';
import { ref, get } from 'firebase/database';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getUserWorkshops } from '../workshopFilters';
import { ALLOWED_ROLES } from '../constants';

const normalizeRole = (rawRole) => {
  if (rawRole === 'workshop_admin') return 'admin';
  return ALLOWED_ROLES.includes(rawRole) ? rawRole : 'user';
};

const inferHighestWorkshopRole = (primaryRole, workshops) => {
  const normalizedPrimaryRole = normalizeRole(primaryRole);
  const workshopRoles = workshops ? Object.values(workshops).map(normalizeRole) : [];

  if (workshopRoles.includes('admin')) return 'admin';
  if (normalizedPrimaryRole === 'admin') return 'admin';
  if (workshopRoles.includes('mechanic')) return 'mechanic';
  if (normalizedPrimaryRole === 'mechanic') return 'mechanic';
  return 'user';
};

export default function LoginScreen({ setRole, goToRegister, users, goBack, setCurrentUsername, onWorkshopsReceived }) {

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState(null);

  const handleLogin = async () => {

    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      setError('Usuario y contraseña requeridos');
      return;
    }

    setLoading(true);

    try {
      const userRef = ref(db, `registeredUsers/${cleanUsername}`);
      const snapshot = await get(userRef);

      if (snapshot.exists()) {
        const user = snapshot.val();
        const workshops = await getUserWorkshops(cleanUsername).catch(() => ({}));
        const role = inferHighestWorkshopRole(user.role, workshops);

        if (user.password === password) {
          setCurrentUsername(cleanUsername);
          setError('');

          try {
            onWorkshopsReceived(role, workshops || { 'Taller Principal': role }, cleanUsername);
          } catch {
            onWorkshopsReceived(role, { 'Taller Principal': role }, cleanUsername);
          }

          return;
        }
      }

      const localUser = users.find(u => u.username === cleanUsername && u.password === password);

      if (localUser) {
        const role = normalizeRole(localUser.role);
        setCurrentUsername(cleanUsername);
        setError('');
        onWorkshopsReceived(role, { 'Taller Principal': role }, cleanUsername);
        return;
      }

      setError('Usuario o contraseña incorrectos');

    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
<SafeAreaView style={{flex:1}}>

<View style={styles.container}>

<View style={styles.hero}>

<View style={styles.bannerContainer}>
<Image
source={require('../assets/BannerPowerCar.png')}
style={styles.banner}
/>
</View>

<Text style={styles.mainText}>
Gestión inteligente de servicios automotrices
</Text>

</View>

<View style={styles.card}>

<View style={[
styles.inputContainer,
focus === 'user' && styles.inputFocus
]}>
<Ionicons name="person-outline" size={20} color="#64748b"/>
<TextInput
style={styles.input}
placeholder="Usuario"
placeholderTextColor="#64748b"
value={username}
onFocus={() => setFocus('user')}
onBlur={() => setFocus(null)}
onChangeText={setUsername}
/>
</View>

<View style={[
styles.inputContainer,
focus === 'pass' && styles.inputFocus
]}>
<Ionicons name="lock-closed-outline" size={20} color="#64748b"/>
<TextInput
style={styles.input}
placeholder="Contraseña"
placeholderTextColor="#64748b"
value={password}
onFocus={() => setFocus('pass')}
onBlur={() => setFocus(null)}
onChangeText={setPassword}
secureTextEntry
/>
</View>

{error ? (
<View style={styles.errorBox}>
<Ionicons name="warning-outline" size={18} color="#ff4d4d"/>
<Text style={styles.errorText}>{error}</Text>
</View>
) : null}

<TouchableOpacity
style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
onPress={handleLogin}
disabled={loading}
activeOpacity={0.8}
>
<Text style={styles.loginText}>
{loading ? 'Cargando...' : 'Ingresar'}
</Text>
</TouchableOpacity>

{/* SEPARADOR */}
<View style={styles.separatorContainer}>
<View style={styles.line}/>
<Text style={styles.separatorText}>o</Text>
<View style={styles.line}/>
</View>

<TouchableOpacity style={styles.registerBtn} onPress={goToRegister}>
<Text style={styles.registerText}>Crear Cuenta</Text>
</TouchableOpacity>

{goBack && (
<TouchableOpacity style={styles.backBtn} onPress={goBack}>
<Text style={styles.backText}>Volver</Text>
</TouchableOpacity>
)}

</View>

<View style={styles.footer}>
<Text style={styles.footerText}>
PowerCAR © 2026
</Text>
</View>

</View>

</SafeAreaView>
  );
}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:'#0b1220',
justifyContent:'center',
padding:20
},

hero:{
alignItems:'center',
marginBottom:30,
marginTop:20
},

bannerContainer:{
width:'100%',
backgroundColor:'#111827',
borderRadius:20,
padding:10,
marginBottom:20,
shadowColor:'#000',
shadowOpacity:0.4,
shadowRadius:10,
elevation:8
},

banner:{
width:'100%',
height:150,
borderRadius:15,
resizeMode:'cover'
},

mainText:{
color:'#fff',
fontSize:18,
fontWeight:'600',
textAlign:'center'
},

card:{
backgroundColor:'#111827',
borderRadius:20,
padding:22,
shadowColor:'#000',
shadowOpacity:0.4,
shadowRadius:10,
elevation:10
},

inputContainer:{
flexDirection:'row',
alignItems:'center',
backgroundColor:'#0b1220',
borderRadius:14,
paddingHorizontal:12,
marginBottom:15,
borderWidth:1,
borderColor:'#1f2937'
},

inputFocus:{
borderColor:'#ff3b30'
},

input:{
flex:1,
height:50,
color:'#fff',
marginLeft:10
},

errorBox:{
flexDirection:'row',
alignItems:'center',
backgroundColor:'rgba(255,59,48,0.1)',
padding:10,
borderRadius:10,
marginBottom:10
},

errorText:{
color:'#ff4d4d',
marginLeft:6
},

loginBtn:{
backgroundColor:'#ff3b30',
paddingVertical:16,
borderRadius:16,
alignItems:'center',
marginTop:10,
shadowColor:'#ff3b30',
shadowOpacity:0.5,
shadowRadius:10,
elevation:8
},

loginText:{
color:'#fff',
fontWeight:'bold',
fontSize:16
},

loginBtnDisabled:{
opacity:0.6
},

separatorContainer:{
flexDirection:'row',
alignItems:'center',
marginVertical:20
},

line:{
flex:1,
height:1,
backgroundColor:'#1f2937'
},

separatorText:{
color:'#64748b',
marginHorizontal:10
},

registerBtn:{
borderWidth:1.5,
borderColor:'#ff3b30',
paddingVertical:14,
borderRadius:14,
alignItems:'center'
},

registerText:{
color:'#ff3b30',
fontWeight:'bold'
},

backBtn:{
marginTop:15,
alignItems:'center'
},

backText:{
color:'#94a3b8'
},

footer:{
alignItems:'center',
marginTop:25
},

footerText:{
color:'#6b7280',
fontSize:12
}

});