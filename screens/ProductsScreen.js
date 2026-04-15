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

export default function ProductsScreen({ navigation }) {
  const { currentWorkshop } = useContext(WorkshopContext);
  const { cart, addToCart } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const normalizeProduct = useCallback((item) => {
    const parsedStock = Number.parseInt(item?.stock, 10);
    return {
      ...item,
      title: item?.title || item?.name || 'Producto sin nombre',
      stock: Number.isInteger(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
      brand: item?.brand || 'PowerCAR',
      type: item?.type || 'General',
      icon: item?.icon || require('../assets/products/aceite.png'),
      image: item?.image || '',
      entryDate: item?.entryDate || '-',
      newArrival: Boolean(item?.newArrival),
    };
  }, []);

  const loadProducts = useCallback(async () => {
    if (!currentWorkshop) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      const data = await getProductsByWorkshop(currentWorkshop);
      const normalized = data?.length ? data.map(normalizeProduct) : [];
      setProducts(normalized);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [currentWorkshop, normalizeProduct]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleAddToCart = useCallback((product) => {
    if ((product.stock ?? 0) <= 0) {
      Alert.alert('Sin stock', 'Este producto esta agotado en este taller.');
      return;
    }

    const cartQuantity = cart
      .filter(item => item.id === product.id && item.workshopId === currentWorkshop)
      .reduce((sum, item) => sum + (item.quantity || 1), 0);

    if (cartQuantity >= product.stock) {
      Alert.alert('Stock insuficiente', `Solo hay ${product.stock} unidad(es) disponibles en este taller.`);
      return;
    }

    addToCart({ ...product, workshopId: currentWorkshop });
    Alert.alert('Producto agregado', product.title);
  }, [addToCart, cart, currentWorkshop]);

  const renderItem = ({ item }) => {
    const stockColor = item.stock <= 0 ? '#ef4444' : item.stock > 10 ? '#22c55e' : '#f97316';
    return (
      <Pressable style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }], marginBottom: 20 }]}>
        <LinearGradient colors={['#1e293b', '#0f172a']} style={styles.card}>
          <View style={styles.rowTop}>
            <View style={styles.iconBg}>
              <Image
                source={item.image && String(item.image).startsWith('http') ? { uri: item.image } : item.icon}
                style={styles.icon}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.info}>Marca: {item.brand} | Tipo: {item.type}</Text>
              <Text style={styles.price}><Ionicons name="pricetag" size={14} color="#ff3b30" /> {item.price}</Text>
              <Text style={[styles.info, { color: stockColor }]}>
                {item.stock <= 0 ? 'Agotado' : item.stock < 5 ? '¡Agotándose! Stock: ' + item.stock : 'Stock: ' + item.stock}
              </Text>
              {item.newArrival && <Text style={styles.newBadge}>¡Nuevo!</Text>}
              <Text style={styles.entryDate}>Ingreso: {item.entryDate}</Text>
            </View>
            <TouchableOpacity onPress={() => handleAddToCart(item)} activeOpacity={0.7} style={styles.addBtn} disabled={item.stock <= 0}>
              <Ionicons name="add-circle" size={36} color="#ff3b30" />
            </TouchableOpacity>
          </View>
          <Text style={styles.description}>{item.description}</Text>
        </LinearGradient>
      </Pressable>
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
      ) : products.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="cube-outline" size={58} color="#64748b" />
          <Text style={styles.emptyTitle}>Sin productos en este taller</Text>
          <Text style={styles.emptySubtitle}>Un admin del taller debe crear productos desde el panel admin.</Text>
        </View>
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
  addBtn: { marginLeft: 10 },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  emptyTitle: {
    color: '#e2e8f0',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 14,
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#94a3b8',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  }
});