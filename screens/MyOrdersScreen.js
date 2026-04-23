import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../firebaseConfig';
import { ref, onValue } from 'firebase/database';
import { WorkshopContext } from '../WorkshopContext';

export default function MyOrdersScreen({ navigation, currentUsername }) {
  const { currentWorkshop } = useContext(WorkshopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('Todos');
  const listFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!currentUsername || !currentWorkshop) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ordersRef = ref(db, 'orders');

    const unsubscribe = onValue(
      ordersRef,
      (snapshot) => {
        const data = snapshot.val() || {};
        const loadedOrders = Object.entries(data)
          .map(([id, value]) => ({ id, ...value }))
          .filter((order) => order.username === currentUsername && order.workshopId === currentWorkshop)
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

        setOrders(loadedOrders);
        setLoading(false);
      },
      () => {
        setOrders([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUsername, currentWorkshop]);

  const statusColor = (status) => {
    if (status === 'Despachado') return '#22c55e';
    if (status === 'En revision') return '#f59e0b';
    if (status === 'Pendiente') return '#38bdf8';
    return '#64748b';
  };

  const filteredOrders = useMemo(() => {
    if (selectedStatus === 'Todos') return orders;
    return orders.filter((order) => (order.status || 'Pendiente') === selectedStatus);
  }, [orders, selectedStatus]);

  const quickFilters = ['Todos', 'Pendiente', 'En revision', 'Despachado'];

  const handleFilterChange = (nextFilter) => {
    if (nextFilter === selectedStatus) return;

    Animated.timing(listFade, {
      toValue: 0.35,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      setSelectedStatus(nextFilter);
      Animated.timing(listFade, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }).start();
    });
  };

  const emptyMessage = useMemo(() => {
    if (!currentWorkshop) return 'Selecciona un taller para ver tus pedidos.';
    return 'Aun no tienes pedidos en este taller.';
  }, [currentWorkshop]);

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Pedido #{item.id.slice(-6)}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status || 'Pendiente'}</Text>
        </View>
      </View>

      <Text style={styles.line}>Fecha: {String(item.createdAt || '-').replace('T', ' ').slice(0, 16)}</Text>
      <Text style={styles.line}>Subtotal: C{Number(item.subtotal || 0).toFixed(2)}</Text>
      <Text style={styles.line}>Impuesto: C{Number(item.tax || 0).toFixed(2)}</Text>
      <Text style={styles.totalLine}>Total: C{Number(item.total || 0).toFixed(2)}</Text>

      <Text style={styles.itemsTitle}>Productos:</Text>
      {(item.items || []).map((orderItem, index) => (
        <Text key={`${item.id}-${index}`} style={styles.itemLine}>- {orderItem.title} x{orderItem.quantity}</Text>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Mis pedidos</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.workshopText}>Taller: {currentWorkshop || 'No seleccionado'}</Text>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#ff3b30" />
          <Text style={styles.centerText}>Cargando pedidos...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.centerBox}>
          <Ionicons name="receipt-outline" size={54} color="#64748b" />
          <Text style={styles.centerText}>{emptyMessage}</Text>
        </View>
      ) : (
        <>
          <View style={styles.filtersWrap}>
            {quickFilters.map((filter) => {
              const isActive = selectedStatus === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  style={[styles.filterChip, isActive && styles.filterChipActive]}
                  onPress={() => handleFilterChange(filter)}
                >
                  <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>{filter}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Animated.View style={{ flex: 1, opacity: listFade }}>
            <Text style={styles.resultText}>
              Mostrando {filteredOrders.length} pedido(s) - Filtro: {selectedStatus}
            </Text>

            <FlatList
              data={filteredOrders}
              keyExtractor={(item) => item.id}
              renderItem={renderOrder}
              contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
              ListEmptyComponent={
                <View style={styles.emptyFilterBox}>
                  <Text style={styles.centerText}>No hay pedidos con estado {selectedStatus}.</Text>
                </View>
              }
            />
          </Animated.View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  workshopText: {
    color: '#94a3b8',
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  filtersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  filterChip: {
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  filterChipActive: {
    backgroundColor: '#ff3b30',
    borderColor: '#ff3b30',
  },
  filterChipText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  resultText: {
    color: '#94a3b8',
    paddingHorizontal: 16,
    marginTop: 10,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  centerText: {
    marginTop: 12,
    color: '#cbd5e1',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1f2937',
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  statusBadge: {
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  statusText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  line: {
    color: '#cbd5e1',
    marginTop: 2,
  },
  totalLine: {
    color: '#fca5a5',
    marginTop: 6,
    fontWeight: '700',
  },
  itemsTitle: {
    color: '#fff',
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 4,
  },
  itemLine: {
    color: '#cbd5e1',
    marginBottom: 2,
  },
  emptyFilterBox: {
    paddingTop: 30,
    alignItems: 'center',
  },
});
