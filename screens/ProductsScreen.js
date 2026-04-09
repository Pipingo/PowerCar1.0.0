import React, { useContext, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
  ActivityIndicator,
  Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CartContext } from '../CartContext';
import { WorkshopContext } from '../WorkshopContext';
import { getProductsByWorkshop } from '../workshopFilters';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, BounceIn, Layout, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const defaultProducts = [
  { id: 1, title: 'Aceite Sintético Premium 5W-30', description: 'Protección total para tu motor, mejora el rendimiento y reduce desgaste.', price: '₡7.500 - ₡12.500', icon: require('../assets/products/aceite.png'), stock: 15, brand: 'MotorTech', type: 'Aceite', newArrival: true, entryDate: '2026-04-01' },
  { id: 2, title: 'Filtro de Aire Alto Rendimiento', description: 'Filtro que mejora la eficiencia de combustible y protege el motor.', price: '₡5.000 - ₡10.000', icon: require('../assets/products/filtro.png'), stock: 25, brand: 'AirFlow', type: 'Filtro', newArrival: false, entryDate: '2026-03-15' },
  { id: 3, title: 'Batería Automotriz 12V 60Ah', description: 'Batería confiable con excelente potencia de arranque y larga duración.', price: '₡40.000 - ₡75.000', icon: require('../assets/products/bateria.png'), stock: 10, brand: 'PowerCell', type: 'Batería', newArrival: true, entryDate: '2026-04-05' },
  { id: 4, title: 'Pastillas de Freno High Performance', description: 'Pastillas de freno con gran seguridad y durabilidad.', price: '₡10.000 - ₡20.000', icon: require('../assets/products/pastillas.jpg'), stock: 30, brand: 'BrakeMaster', type: 'Pastillas de freno', newArrival: false, entryDate: '2026-03-20' },
  { id: 5, title: 'Llantas Todo Terreno 17"', description: 'Llantas resistentes con gran tracción y durabilidad.', price: '₡35.000 - ₡70.000', icon: require('../assets/products/llantas.png'), stock: 12, brand: 'TireMax', type: 'Llantas', newArrival: false, entryDate: '2026-03-10' },
  { id: 6, title: 'Correas de Distribución Durables', description: 'Correas de alta resistencia que aseguran el correcto funcionamiento del motor.', price: '₡12.000 - ₡25.000', icon: require('../assets/products/correas.jpg'), stock: 20, brand: 'DriveTech', type: 'Correas', newArrival: true, entryDate: '2026-04-03' }
];

export default function ProductsScreen({ navigation }) {
  const { currentWorkshop } = useContext(WorkshopContext);
  const { cart, addToCart } = useContext(CartContext);
  const [products, setProducts] = useState(defaultProducts);
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    try {
      const data = await getProductsByWorkshop(currentWorkshop);
      setProducts(data?.length ? data : defaultProducts);
    } catch {
      setProducts(defaultProducts);
    } finally {
      setLoading(false);
    }
  }, [currentWorkshop]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleAddToCart = useCallback((product, animationValue) => {
    addToCart({ ...product, workshopId: currentWorkshop });
    animationValue.value = withSpring(1.5, undefined, () => {
      animationValue.value = withSpring(1);
    });
    Alert.alert('Producto agregado', product.title);
  }, [addToCart, currentWorkshop]);

  const renderItem = ({ item, index }) => {
    const stockColor = item.stock > 10 ? '#22c55e' : '#f97316';
    const scale = useSharedValue(1);
    const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
      <Animated.View entering={FadeInUp.delay(index * 100)} layout={Layout.springify()} style={{ marginBottom: 20 }}>
        <Pressable style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }] }]}> 
          <LinearGradient colors={['#1e293b', '#0f172a']} style={styles.card}>
            <View style={styles.rowTop}>
              <Animated.View entering={BounceIn.duration(600)} style={styles.iconBg}>
                <Image source={item.icon} style={styles.icon} />
              </Animated.View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.info}>Marca: {item.brand} | Tipo: {item.type}</Text>
                <Text style={styles.price}><Ionicons name="pricetag" size={14} color="#ff3b30" /> {item.price}</Text>
                <Text style={[styles.info, { color: stockColor }]}>{item.stock < 5 ? '¡Agotándose! Stock: ' + item.stock : 'Stock: ' + item.stock}</Text>
                {item.newArrival && <Animated.Text entering={BounceIn} style={styles.newBadge}>¡Nuevo!</Animated.Text>}
                <Text style={styles.entryDate}>Ingreso: {item.entryDate}</Text>
              </View>
              <TouchableOpacity onPress={() => handleAddToCart(item, scale)} activeOpacity={0.7} style={styles.addBtn}>
                <Animated.View style={animatedStyle}>
                  <Ionicons name="add-circle" size={36} color="#ff3b30" />
                </Animated.View>
              </TouchableOpacity>
            </View>
            <Text style={styles.description}>{item.description}</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Productos</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')}>
          <View>
            <Ionicons name="cart" size={24} color="#fff" />
            {cart.length > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{cart.length}</Text></View>
            )}
          </View>
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#ff3b30" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  badge: { position: 'absolute', top: -5, right: -8, backgroundColor: '#ff3b30', borderRadius: 10, paddingHorizontal: 5 },
  badgeText: { color: '#fff', fontSize: 10 },
  card: { borderRadius: 20, padding: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  rowTop: { flexDirection: 'row', alignItems: 'center' },
  iconBg: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#1f2937', justifyContent: 'center', alignItems: 'center' },
  icon: { width: 40, height: 40, resizeMode: 'contain' },
  title: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  price: { color: '#ff3b30', marginTop: 2, fontWeight: 'bold' },
  info: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  newBadge: { color: '#22c55e', fontWeight: 'bold', marginTop: 2, fontSize: 12 },
  entryDate: { color: '#94a3b8', fontSize: 11, marginTop: 1, fontStyle: 'italic' },
  description: { color: '#cbd5f5', marginTop: 10 },
  addBtn: { marginLeft: 10 }
});
