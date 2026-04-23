import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CartContext } from '../CartContext';
import { WorkshopContext } from '../WorkshopContext';
import { db } from '../firebaseConfig';
import { ref, push, get, runTransaction } from 'firebase/database';

export default function CartScreen({ navigation, currentUsername }) {
  const { cart, removeFromCart, updateQuantity, getTotalPrice, clearCart, clearCartByWorkshop } = useContext(CartContext);
  const { currentWorkshop } = useContext(WorkshopContext);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const formatCurrency = (value) => {
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
  }).format(value);
};

  // 🆕 Multi-Tenant: Validar que carrito solo tiene items del taller actual
  useEffect(() => {
    if (cart.length === 0 || !currentWorkshop) return;

    // Filtrar items que pertenecen a OTRO taller
    const itemsFromOtherWorkshops = cart.filter(item => 
      item.workshopId && item.workshopId !== currentWorkshop
    );

    // Si hay items de otros talleres, limpiarlos
    if (itemsFromOtherWorkshops.length > 0) {
      itemsFromOtherWorkshops.forEach(item => {
        removeFromCart(item.id);
      });
      Alert.alert(
        'Carrito Actualizado',
        `Se removieron ${itemsFromOtherWorkshops.length} artículo(s) de otro taller.`
      );
    }
  }, [currentWorkshop]);

  const getDatabaseErrorMessage = (error) => {
    const raw = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
    if (raw.includes('permission-denied')) {
      return 'No tienes permisos para guardar pedidos.';
    }
    if (raw.includes('unavailable') || raw.includes('network')) {
      return 'No se pudo conectar con Firebase. Revisa tu internet y vuelve a intentar.';
    }
    return 'No se pudo guardar el pedido en base de datos.';
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Carrito Vacío', 'Añade productos antes de hacer pedido');
      return;
    }

    if (!currentWorkshop) {
      Alert.alert('Sin taller activo', 'Selecciona un taller antes de confirmar el pedido.');
      return;
    }

    try {
      setIsSavingOrder(true);

      // Validar stock por producto en el taller actual antes de guardar pedido
      for (const item of cart) {
        const productRef = ref(db, `products/${item.id}`);
        const snapshot = await get(productRef);

        if (!snapshot.exists()) {
          throw new Error(`stock-missing:${item.title}`);
        }

        const product = snapshot.val() || {};
        if (product.workshopId !== currentWorkshop) {
          throw new Error(`stock-forbidden:${item.title}`);
        }

        const availableStock = Number.parseInt(product.stock, 10);
        const requestedQty = Number.parseInt(item.quantity || 1, 10);
        const normalizedStock = Number.isInteger(availableStock) ? availableStock : 0;

        if (requestedQty > normalizedStock) {
          throw new Error(`stock-insufficient:${item.title}:${normalizedStock}`);
        }
      }

      // Descontar stock de cada producto comprado
      for (const item of cart) {
        const productRef = ref(db, `products/${item.id}`);
        const requestedQty = Number.parseInt(item.quantity || 1, 10);

        const transactionResult = await runTransaction(productRef, (current) => {
          if (!current || typeof current !== 'object') return current;

          const currentStock = Number.parseInt(current.stock, 10);
          const normalizedStock = Number.isInteger(currentStock) ? currentStock : 0;

          // Abortar sin mutar si el stock ya no alcanza.
          if (requestedQty > normalizedStock) return current;

          return {
            ...current,
            stock: normalizedStock - requestedQty,
          };
        }, { applyLocally: false });

        if (!transactionResult.committed) {
          // Diagnostico posterior para distinguir stock real vs permisos/reglas.
          const latestSnapshot = await get(productRef);
          if (!latestSnapshot.exists()) {
            throw new Error(`stock-missing:${item.title}`);
          }

          const latestProduct = latestSnapshot.val() || {};
          if (latestProduct.workshopId !== currentWorkshop) {
            throw new Error(`stock-forbidden:${item.title}`);
          }

          const latestStock = Number.parseInt(latestProduct.stock, 10);
          const normalizedLatestStock = Number.isInteger(latestStock) ? latestStock : 0;
          if (requestedQty > normalizedLatestStock) {
            throw new Error(`stock-insufficient:${item.title}:${normalizedLatestStock}`);
          }

          throw new Error(`stock-transaction:${item.title}`);
        }
      }

      const subtotal = parseFloat(getTotalPrice());
      const tax = parseFloat((subtotal * 0.13).toFixed(2));
      const total = parseFloat((subtotal + tax).toFixed(2));

      await push(ref(db, 'orders'), {
        username: currentUsername || 'anonimo',
        workshopId: currentWorkshop,
        items: cart.map(item => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity
        })),
        subtotal,
        tax,
        total,
        status: 'Pendiente',
        createdAt: new Date().toISOString()
      });

      Alert.alert('Pedido Confirmado', `Total: ₡${total.toFixed(2)}\nTu pedido será procesado pronto.`);
      clearCart();
      navigation.goBack();
    } catch (error) {
      const rawMessage = String(error?.message || '');
      if (rawMessage.startsWith('stock-insufficient:')) {
        const [, productName, available] = rawMessage.split(':');
        Alert.alert('Stock insuficiente', `${productName} solo tiene ${available} unidad(es) disponibles en este taller.`);
        return;
      }
      if (rawMessage.startsWith('stock-forbidden:')) {
        const [, productName] = rawMessage.split(':');
        Alert.alert('Error de taller', `${productName} no pertenece al taller actual.`);
        return;
      }
      if (rawMessage.startsWith('stock-missing:')) {
        const [, productName] = rawMessage.split(':');
        Alert.alert('Producto no disponible', `${productName} ya no existe en inventario.`);
        return;
      }
      if (rawMessage.startsWith('stock-transaction:')) {
        const [, productName] = rawMessage.split(':');
        Alert.alert('No se pudo confirmar stock', `No se pudo aplicar la actualizacion de inventario para ${productName}. Revisa permisos/reglas de Firebase e intenta nuevamente.`);
        return;
      }
      Alert.alert('Error', getDatabaseErrorMessage(error));
    } finally {
      setIsSavingOrder(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#007bff" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Carrito</Text>
          <View style={{ width: 24 }} />
        </View>

        <Text style={styles.title}>Mi Carrito de Compras</Text>

        {cart.length === 0 ? (
          <View style={styles.emptyCart}>
            <Ionicons name="cart-outline" size={80} color="#ddd" />
            <Text style={styles.emptyText}>Tu carrito está vacío</Text>
            <Text style={styles.emptySubtext}>Agrega productos desde la sección de Productos</Text>
            <TouchableOpacity 
              style={styles.continueShopping}
              onPress={() => navigation.navigate('Products')}
            >
              <Text style={styles.continueText}>Continuar Comprando</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {cart.map((item) => (
              <View key={item.id} style={styles.cartItem}>
                <View style={styles.itemInfo}>
                  <Ionicons name={item.icon} size={32} color="#ff4500" />
                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemPrice}>
  {formatCurrency(parseFloat(item.price))}
</Text>
                  </View>
                </View>

                <View style={styles.quantityControl}>
                  <TouchableOpacity 
                    style={styles.quantityBtn}
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    <Ionicons name="remove" size={20} color="#fff" />
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{item.quantity}</Text>
                  <TouchableOpacity 
                    style={styles.quantityBtn}
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Ionicons name="add" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity 
                  style={styles.removeBtn}
                  onPress={() => removeFromCart(item.id)}
                >
                  <Ionicons name="trash" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.summary}>
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>Subtotal:</Text>
    <Text style={styles.summaryValue}>
      {formatCurrency(parseFloat(getTotalPrice()))}
    </Text>
  </View>

  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>Impuesto (13%):</Text>
    <Text style={styles.summaryValue}>
      {formatCurrency(parseFloat(getTotalPrice()) * 0.13)}
    </Text>
  </View>

  <View style={[styles.summaryRow, styles.totalRow]}>
    <Text style={styles.totalLabel}>Total:</Text>
    <Text style={styles.totalValue}>
      {formatCurrency(parseFloat(getTotalPrice()) * 1.13)}
    </Text>
  </View>
</View>

            <TouchableOpacity style={[styles.checkoutBtn, isSavingOrder && styles.disabledBtn]} onPress={handleCheckout} disabled={isSavingOrder}>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.checkoutText}>{isSavingOrder ? 'Guardando pedido...' : 'Confirmar Pedido'}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.continueShopping}
              onPress={() => navigation.navigate('Products')}
            >
              <Text style={styles.continueText}>Continuar Comprando</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07122A',
    padding: 20
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    justifyContent: 'space-between'
  },

  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 30
  },

  emptyCart: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80
  },

  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 20
  },

  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    marginBottom: 30
  },

  cartItem: {
    backgroundColor: '#111C36',
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#1E2B4A'
  },

  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },

  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  itemPrice: {
    fontSize: 14,
    color: '#FF3B30',
    fontWeight: 'bold',
    marginTop: 4
  },

  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 15,
    backgroundColor: '#07122A',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1E2B4A'
  },

  quantityBtn: {
    backgroundColor: '#FF3B30',
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },

  quantityText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    minWidth: 30,
    textAlign: 'center'
  },

  removeBtn: {
    backgroundColor: '#FF3B30',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center'
  },

  summary: {
    backgroundColor: '#111C36',
    borderRadius: 20,
    padding: 20,
    marginVertical: 20,
    borderWidth: 1,
    borderColor: '#1E2B4A'
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },

  summaryLabel: {
    fontSize: 16,
    color: '#9CA3AF'
  },

  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#1E2B4A',
    paddingTop: 10,
    marginTop: 10
  },

  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF3B30'
  },

  checkoutBtn: {
    backgroundColor: '#FF3B30',
    padding: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10
  },

  disabledBtn: {
    opacity: 0.7
  },

  checkoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16
  },

  continueShopping: {
    backgroundColor: '#111C36',
    padding: 15,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E2B4A'
  },

  continueText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16
  }
});
