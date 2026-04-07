import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CartContext } from '../CartContext';
import { WorkshopContext } from '../WorkshopContext';
import { getProductsByWorkshop } from '../workshopFilters';

// Array de productos por defecto (fallback)
const defaultProducts = [
{
id: 1,
title: 'Aceite para Motor',
description: 'Aceite sintético premium que protege el motor y mejora el rendimiento.',
price: '₡7.500 - ₡12.500',
icon: require('../assets/products/aceite.png')
},
{
id: 2,
title: 'Filtro de Aire',
description: 'Filtro de aire de alto rendimiento que mejora la eficiencia del combustible.',
price: '₡5.000 - ₡10.000',
icon: require('../assets/products/filtro.png')
},
{
id: 3,
title: 'Batería',
description: 'Batería automotriz confiable con excelente potencia de arranque.',
price: '₡40.000 - ₡75.000',
icon: require('../assets/products/bateria.png')
},
{
id: 4,
title: 'Pastillas de Freno',
description: 'Pastillas de freno de alto desempeño y gran seguridad.',
price: '₡10.000 - ₡20.000',
icon: require('../assets/products/pastillas.jpg')
},
{
id: 5,
title: 'Llantas',
description: 'Llantas resistentes con gran tracción y durabilidad.',
price: '₡35.000 - ₡70.000',
icon: require('../assets/products/llantas.png')
},
{
id: 6,
title: 'Correas',
description: 'Correas de distribución de alta resistencia.',
price: '₡12.000 - ₡25.000',
icon: require('../assets/products/correas.jpg')
}
];

export default function ProductsScreen({ navigation }) {

// 🆕 Multi-Tenant
const { currentWorkshop } = useContext(WorkshopContext);
const { cart, addToCart } = useContext(CartContext);

// Estado para productos cargados de Firebase
const [products, setProducts] = useState(defaultProducts);
const [loading, setLoading] = useState(true);
const [hasError, setHasError] = useState(false);

/**
 * Cargar productos del taller actual desde Firebase
 */
useEffect(() => {
  if (!currentWorkshop) {
    console.warn('⚠️ currentWorkshop no disponible');
    setLoading(false);
    return;
  }

  const loadProducts = async () => {
    try {
      setLoading(true);
      setHasError(false);
      
      const productsData = await getProductsByWorkshop(currentWorkshop);
      
      if (productsData && productsData.length > 0) {
        // Usar productos de Firebase
        setProducts(productsData);
      } else {
        // Fallback a productos por defecto
        console.log('No hay productos en Firebase, usando defaults');
        setProducts(defaultProducts);
      }
    } catch (error) {
      console.error('Error cargando productos:', error);
      setHasError(true);
      setProducts(defaultProducts);
    } finally {
      setLoading(false);
    }
  };

  loadProducts();
}, [currentWorkshop]);

const handleAddToCart = (product) => {
addToCart({ ...product, workshopId: currentWorkshop });
Alert.alert('Producto agregado', `${product.title} fue añadido al carrito`);
};

return (

<SafeAreaView style={{flex:1, backgroundColor:'#0f172a'}}>

<ScrollView
style={styles.container}
showsVerticalScrollIndicator={false}
contentContainerStyle={{paddingBottom:45}}
>

<View style={styles.header}>

<TouchableOpacity
onPress={() => navigation.navigate('Home')}
style={styles.backBtn}
>
<Ionicons name="arrow-back" size={22} color="#fff"/>
</TouchableOpacity>

<Text style={styles.headerText}>Productos</Text>

<TouchableOpacity
onPress={() => navigation.navigate('Cart')}
style={styles.cartContainer}
>
<Ionicons name="cart" size={24} color="#fff"/>

{cart.length > 0 && (
<View style={styles.cartBadge}>
<Text style={styles.cartBadgeText}>{cart.length}</Text>
</View>
)}

</TouchableOpacity>

</View>

<Text style={styles.title}>Catálogo de Productos</Text>

{/* 🆕 Multi-Tenant: Mostrar taller actual */}
<View style={styles.workshopBadge}>
  <Ionicons name="storefront" size={12} color="#ff3b30" />
  <Text style={styles.workshopBadgeText}>{currentWorkshop || 'Taller'}</Text>
</View>

<Text style={styles.subtitle}>
Explora nuestra selección de repuestos y accesorios automotrices de alta calidad diseñados
para mantener tu vehículo funcionando en perfectas condiciones.
</Text>

{/* Loading State */}
{loading ? (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#ff3b30" />
    <Text style={styles.loadingText}>Cargando productos...</Text>
  </View>
) : hasError ? (
  <View style={styles.errorContainer}>
    <Ionicons name="alert-circle" size={40} color="#ff3b30" />
    <Text style={styles.errorText}>Error cargando productos</Text>
    <Text style={styles.errorSubtext}>Mostrando productos por defecto</Text>
  </View>
) : products.length === 0 ? (
  <View style={styles.emptyContainer}>
    <Ionicons name="cube-outline" size={40} color="#94a3b8" />
    <Text style={styles.emptyText}>No hay productos disponibles</Text>
  </View>
) : null}


{products.map((product) => (

<View key={product.id} style={styles.productCard}>

<View style={styles.productTop}>

<View style={styles.iconContainer}>
<Image
source={product.icon}
style={styles.productIcon}
/>
</View>

<View style={styles.productInfo}>
<Text style={styles.productTitle}>{product.title}</Text>
<Text style={styles.productPrice}>{product.price}</Text>
</View>

</View>

<Text style={styles.description}>{product.description}</Text>

<TouchableOpacity
style={styles.cartBtn}
onPress={() => handleAddToCart(product)}
>

<Ionicons name="cart-outline" size={20} color="#fff"/>
<Text style={styles.cartBtnText}>Agregar al carrito</Text>

</TouchableOpacity>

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
justifyContent:'space-between',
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
color:'#fff'
},

cartContainer:{
position:'relative',
backgroundColor:'#1e293b',
padding:10,
borderRadius:10
},

cartBadge:{
position:'absolute',
top:-6,
right:-6,
backgroundColor:'#ff3b30',
width:18,
height:18,
borderRadius:9,
alignItems:'center',
justifyContent:'center'
},

cartBadgeText:{
color:'#fff',
fontSize:11,
fontWeight:'bold'
},

title:{
fontSize:28,
fontWeight:'bold',
color:'#fff',
marginBottom:8
},

subtitle:{
color:'#cbd5f5',
marginBottom:25,
lineHeight:20
},

productCard:{
backgroundColor:'#1e293b',
padding:18,
borderRadius:16,
marginBottom:20,
elevation:6
},

productTop:{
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

productIcon:{
width:30,
height:30,
resizeMode:'contain'
},

productInfo:{
flex:1
},

productTitle:{
fontSize:18,
fontWeight:'bold',
color:'#fff'
},

productPrice:{
color:'#ff3b30',
fontWeight:'bold',
marginTop:4
},

description:{
color:'#cbd5f5',
marginBottom:15,
lineHeight:20
},

cartBtn:{
backgroundColor:'#ff3b30',
padding:12,
borderRadius:12,
flexDirection:'row',
alignItems:'center',
justifyContent:'center'
},

cartBtnText:{
color:'#fff',
fontWeight:'bold',
marginLeft:8
}

});