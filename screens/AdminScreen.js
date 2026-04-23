import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, ActivityIndicator, SafeAreaView, Image } from 'react-native';
import { db } from '../firebaseConfig';
import { ref, get, update, remove, push } from 'firebase/database';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WorkshopContext } from '../WorkshopContext';
import * as ImagePicker from 'expo-image-picker';

const initialProductForm = {
  name: '',
  price: '',
  stock: '',
  status: 'Disponible',
  description: '',
  image: ''
};

export default function AdminScreen({ setRole, currentRole, goToOnline }) {
  const insets = useSafeAreaInsets();
  const {
    currentWorkshop,
    isUserAdminInCurrentWorkshop,
    getCurrentUserRole,
    refreshCurrentWorkshopInfo
  } = useContext(WorkshopContext);
  const isWorkshopAdmin = isUserAdminInCurrentWorkshop();
  const [appointments, setAppointments] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeSection, setActiveSection] = useState('appointments');
  const [productForm, setProductForm] = useState(initialProductForm);
  const [editingProductId, setEditingProductId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [workshopBackgroundImage, setWorkshopBackgroundImage] = useState('');
  const [uploadingWorkshopBackground, setUploadingWorkshopBackground] = useState(false);
  const [dashboardWarning, setDashboardWarning] = useState('');

  const requestGalleryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Se necesita permiso para acceder a la galeria.');
      return false;
    }
    return true;
  };

  const pickProductImage = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const imageUri = result.assets[0].uri;
      setUploadingImage(true);

      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'product_upload.jpg'
      });
      formData.append('upload_preset', 'powercar_chat');

      const uploadResponse = await fetch('https://api.cloudinary.com/v1_1/dunbqlyaz/image/upload', {
        method: 'POST',
        body: formData,
      });

      const uploadJson = await uploadResponse.json();
      if (!uploadJson.secure_url) {
        throw new Error('upload-failed');
      }

      setProductForm(prev => ({ ...prev, image: uploadJson.secure_url }));
      Alert.alert('Imagen lista', 'La imagen del producto fue cargada correctamente.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo subir la imagen. Intenta de nuevo.');
    } finally {
      setUploadingImage(false);
    }
  };

  const loadWorkshopBackground = async () => {
    try {
      if (!currentWorkshop) {
        setWorkshopBackgroundImage('');
        return;
      }

      const workshopSnapshot = await get(ref(db, `workshops/${currentWorkshop}`));
      if (!workshopSnapshot.exists()) {
        setWorkshopBackgroundImage('');
        return;
      }

      const workshopData = workshopSnapshot.val() || {};
      setWorkshopBackgroundImage(workshopData.backgroundImage || '');
    } catch (error) {
      console.error('Error cargando fondo del taller:', error);
      setWorkshopBackgroundImage('');
    }
  };

  const pickWorkshopBackgroundImage = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const imageUri = result.assets[0].uri;
      setUploadingWorkshopBackground(true);

      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'workshop_background.jpg'
      });
      formData.append('upload_preset', 'powercar_chat');

      const uploadResponse = await fetch('https://api.cloudinary.com/v1_1/dunbqlyaz/image/upload', {
        method: 'POST',
        body: formData,
      });

      const uploadJson = await uploadResponse.json();
      if (!uploadJson.secure_url) {
        throw new Error('upload-failed');
      }

      setWorkshopBackgroundImage(uploadJson.secure_url);
      Alert.alert('Fondo listo', 'La imagen de fondo del taller se cargo correctamente.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo subir el fondo. Intenta de nuevo.');
    } finally {
      setUploadingWorkshopBackground(false);
    }
  };

  const saveWorkshopBackground = async () => {
    if (!currentWorkshop) {
      Alert.alert('Sin taller', 'Selecciona un taller para guardar su fondo.');
      return;
    }

    if (uploadingWorkshopBackground) {
      Alert.alert('Espera', 'El fondo aun se esta subiendo.');
      return;
    }

    try {
      await update(ref(db, `workshops/${currentWorkshop}`), {
        backgroundImage: workshopBackgroundImage.trim(),
      });

      await refreshCurrentWorkshopInfo(currentWorkshop);
      Alert.alert('Fondo guardado', 'El taller ahora tiene su propio fondo.');
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const clearWorkshopBackground = async () => {
    if (!currentWorkshop) return;

    try {
      await update(ref(db, `workshops/${currentWorkshop}`), {
        backgroundImage: '',
      });

      setWorkshopBackgroundImage('');
      await refreshCurrentWorkshopInfo(currentWorkshop);
      Alert.alert('Fondo eliminado', 'El taller vuelve a usar el fondo por defecto.');
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const getDatabaseErrorMessage = (error) => {
    const raw = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
    if (raw.includes('forbidden-workshop')) {
      return 'No puedes modificar registros de otro taller.';
    }
    if (raw.includes('permission-denied')) {
      return 'No tienes permisos sobre la base de datos.';
    }
    if (raw.includes('unavailable') || raw.includes('network')) {
      return 'No hay conexion estable con Firebase.';
    }
    return 'Operacion de base de datos no completada.';
  };

  useEffect(() => {
    if (currentRole === 'admin' && currentWorkshop && isWorkshopAdmin) {
      loadDashboard();
      loadWorkshopBackground();
      return;
    }

    setAppointments([]);
    setProducts([]);
    setOrders([]);
    setWorkshopBackgroundImage('');
  }, [currentRole, currentWorkshop, isWorkshopAdmin]);

  const assertRecordBelongsToCurrentWorkshop = async (collection, id) => {
    const snapshot = await get(ref(db, `${collection}/${id}`));

    if (!snapshot.exists()) {
      const notFoundError = new Error('Record not found');
      notFoundError.code = 'record-not-found';
      throw notFoundError;
    }

    const record = snapshot.val() || {};
    if (record.workshopId !== currentWorkshop) {
      const forbiddenError = new Error('forbidden-workshop');
      forbiddenError.code = 'forbidden-workshop';
      throw forbiddenError;
    }
  };

  const loadDashboard = async () => {
    setLoading(true);
    setDashboardWarning('');

    const results = await Promise.allSettled([
      loadAppointments(),
      loadProducts(),
      loadOrders()
    ]);

    const failedSections = [];
    if (results[0].status === 'rejected') failedSections.push('citas');
    if (results[1].status === 'rejected') failedSections.push('productos');
    if (results[2].status === 'rejected') {
      failedSections.push('pedidos');
      setOrders([]);
    }

    if (failedSections.length > 0) {
      const warning = `No se pudo cargar: ${failedSections.join(', ')}.`;
      setDashboardWarning(warning);
      Alert.alert('Carga parcial', `${warning} Revisa reglas/permisos de Realtime Database.`);
    }

    setLoading(false);
  };

  const loadAppointments = async () => {
    const snapshot = await get(ref(db, 'appointments'));
    const data = snapshot.val() || {};
    const apps = Object.entries(data).map(([id, value]) => ({ id, ...value }));
    const filtered = apps.filter(app => app.workshopId === currentWorkshop);
    setAppointments(filtered);
  };

  const loadProducts = async () => {
    const snapshot = await get(ref(db, 'products'));
    const data = snapshot.val() || {};
    const prods = Object.entries(data).map(([id, value]) => ({ id, ...value }));
    const filtered = prods.filter(prod => prod.workshopId === currentWorkshop);
    setProducts(filtered);
  };

  const loadOrders = async () => {
    const snapshot = await get(ref(db, 'cartOrders'));
    const data = snapshot.val() || {};
    const loadedOrders = Object.entries(data).map(([id, value]) => ({ id, ...value }));
    const filtered = loadedOrders.filter(order => order.workshopId === currentWorkshop);
    filtered.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    setOrders(filtered);
  };

  const changeAppointmentStatus = async (id, newStatus) => {
    try {
      await assertRecordBelongsToCurrentWorkshop('appointments', id);
      await update(ref(db, `appointments/${id}`), { status: newStatus });
      loadAppointments();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const deleteAppointment = async (id) => {
    try {
      await assertRecordBelongsToCurrentWorkshop('appointments', id);
      await remove(ref(db, `appointments/${id}`));
      loadAppointments();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const changeProductStatus = async (id, newStatus) => {
    try {
      await assertRecordBelongsToCurrentWorkshop('products', id);
      await update(ref(db, `products/${id}`), { status: newStatus });
      loadProducts();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const deleteProduct = async (id) => {
    try {
      await assertRecordBelongsToCurrentWorkshop('products', id);
      await remove(ref(db, `products/${id}`));
      if (editingProductId === id) {
        setEditingProductId(null);
        setProductForm(initialProductForm);
      }
      loadProducts();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const editProduct = (product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name || '',
      price: product.price || '',
      stock: String(product.stock ?? ''),
      status: product.status || 'Disponible',
      description: product.description || '',
      image: product.image || ''
    });
    setActiveSection('products');
  };

  const clearProductForm = () => {
    setEditingProductId(null);
    setProductForm(initialProductForm);
  };

  const saveProduct = async () => {
    if (!isWorkshopAdmin || !currentWorkshop) {
      Alert.alert('Acceso denegado', 'Solo el admin del taller actual puede gestionar productos.');
      return;
    }

    if (uploadingImage) {
      Alert.alert('Espera', 'La imagen aun se esta subiendo. Intenta guardar cuando termine.');
      return;
    }

    const cleanName = productForm.name.trim();
    const cleanPrice = productForm.price.trim();
    const cleanStock = productForm.stock.toString().trim();
    const stockValue = Number.parseInt(cleanStock, 10);

    if (!cleanName || !cleanPrice || !cleanStock) {
      Alert.alert('Validacion', 'Nombre, precio y stock son obligatorios.');
      return;
    }

    if (!Number.isInteger(stockValue) || stockValue < 0) {
      Alert.alert('Validacion', 'El stock debe ser un numero entero mayor o igual a 0.');
      return;
    }

    const payload = {
      name: cleanName,
      price: cleanPrice,
      stock: stockValue,
      status: productForm.status || 'Disponible',
      description: productForm.description.trim(),
      image: productForm.image.trim(),
      workshopId: currentWorkshop
    };

    try {
      if (editingProductId) {
        await assertRecordBelongsToCurrentWorkshop('products', editingProductId);
        await update(ref(db, `products/${editingProductId}`), payload);
        Alert.alert('Producto actualizado', 'Los cambios fueron guardados.');
      } else {
        await push(ref(db, 'products'), payload);
        Alert.alert('Producto creado', 'El producto fue agregado correctamente.');
      }

      clearProductForm();
      loadProducts();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const changeOrderStatus = async (id, newStatus) => {
    try {
      await assertRecordBelongsToCurrentWorkshop('cartOrders', id);
      await update(ref(db, `cartOrders/${id}`), { status: newStatus });
      loadOrders();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const deleteOrder = async (id) => {
    try {
      await assertRecordBelongsToCurrentWorkshop('cartOrders', id);
      await remove(ref(db, `cartOrders/${id}`));
      loadOrders();
    } catch (error) {
      Alert.alert('Error', getDatabaseErrorMessage(error));
    }
  };

  const getBadgeStyle = (status) => {
    if (status === 'Pendiente') return styles.badgePending;
    if (status === 'En revision') return styles.badgeReview;
    if (status === 'Listo') return styles.badgeReady;
    if (status === 'Agotado') return styles.badgeOut;
    if (status === 'Despachado') return styles.badgeReady;
    return styles.badgeNeutral;
  };

  if (currentRole !== 'admin' || !isWorkshopAdmin) {
    return (
      <View style={styles.lockedContainer}>
        <Ionicons name="lock-closed" size={60} color="#d9534f" />
        <Text style={styles.lockedTitle}>Acceso restringido</Text>
        <Text style={styles.lockedSubtitle}>Este apartado solo puede verlo el administrador del taller actual.</Text>
        <Text style={styles.lockedSubtitle}>Rol en {currentWorkshop || 'taller actual'}: {getCurrentUserRole() || 'sin asignar'}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => setRole(null)}>
          <Text style={styles.logoutText}>Ir a inicio de sesion</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 0 }]}
      >
      <View style={styles.hero}>
        <View>
          <Text style={styles.heroEyebrow}>Power<Text style={styles.brandCar}>CAR</Text> Control Center</Text>
          <Text style={styles.heroTitle}>Panel Administrativo</Text>
          <Text style={styles.heroSubtitle}>Gestiona citas, productos y pedidos del carrito desde un solo lugar.</Text>
        </View>
        <View style={styles.heroActions}>
          {goToOnline ? (
            <TouchableOpacity style={styles.onlineBtn} onPress={goToOnline}>
              <Ionicons name="people" size={15} color="#fff" />
              <Text style={styles.onlineBtnText}>Usuarios conectados</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.logoutBtn} onPress={() => setRole(null)}>
            <Text style={styles.logoutText}>Cerrar sesion</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{appointments.length}</Text>
          <Text style={styles.statLabel}>Citas totales</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{products.length}</Text>
          <Text style={styles.statLabel}>Productos</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{orders.length}</Text>
          <Text style={styles.statLabel}>Pedidos carrito</Text>
        </View>
      </View>

      <View style={styles.backgroundConfigCard}>
        <Text style={styles.formTitle}>Fondo del taller actual</Text>
        <Text style={styles.itemLine}>Taller: {currentWorkshop}</Text>

        <TouchableOpacity
          style={styles.imagePickerBtn}
          onPress={pickWorkshopBackgroundImage}
          disabled={uploadingWorkshopBackground}
        >
          <Ionicons name="image" size={16} color="#fff" />
          <Text style={styles.imagePickerBtnText}>
            {uploadingWorkshopBackground ? 'Subiendo fondo...' : 'Elegir fondo de galeria'}
          </Text>
        </TouchableOpacity>

        {workshopBackgroundImage ? (
          <View style={styles.imagePreviewWrap}>
            <Image source={{ uri: workshopBackgroundImage }} style={styles.imagePreview} resizeMode="cover" />
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.primaryAction} onPress={saveWorkshopBackground}>
                <Text style={styles.primaryActionText}>Guardar fondo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dangerAction} onPress={clearWorkshopBackground}>
                <Text style={styles.dangerActionText}>Quitar fondo</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <Text style={styles.emptyText}>Este taller aun no tiene un fondo personalizado.</Text>
        )}
      </View>

      <View style={styles.sectionTabs}>
        <TouchableOpacity style={[styles.tabButton, activeSection === 'appointments' && styles.tabButtonActive]} onPress={() => setActiveSection('appointments')}>
          <Text style={[styles.tabText, activeSection === 'appointments' && styles.tabTextActive]}>Citas</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabButton, activeSection === 'products' && styles.tabButtonActive]} onPress={() => setActiveSection('products')}>
          <Text style={[styles.tabText, activeSection === 'products' && styles.tabTextActive]}>Productos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabButton, activeSection === 'orders' && styles.tabButtonActive]} onPress={() => setActiveSection('orders')}>
          <Text style={[styles.tabText, activeSection === 'orders' && styles.tabTextActive]}>Pedidos</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.refreshBtn} onPress={loadDashboard}>
        <Ionicons name="refresh" size={16} color="#fff" />
        <Text style={styles.refreshText}>Actualizar datos</Text>
      </TouchableOpacity>

      {dashboardWarning ? (
        <View style={styles.warningBox}>
          <Ionicons name="warning" size={18} color="#8a5a00" />
          <Text style={styles.warningText}>{dashboardWarning}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#0f4c5c" />
          <Text style={styles.loaderText}>Cargando panel...</Text>
        </View>
      ) : null}

      {!loading && activeSection === 'appointments' ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Gestion completa de citas</Text>
          {appointments.length === 0 ? <Text style={styles.emptyText}>No hay citas registradas.</Text> : null}

          {appointments.map((app) => (
            <View key={app.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{app.name || 'Sin nombre'}</Text>
                <View style={[styles.badge, getBadgeStyle(app.status)]}>
                  <Text style={styles.badgeText}>{app.status || 'Pendiente'}</Text>
                </View>
              </View>
              <Text style={styles.itemLine}>Usuario: {app.email || 'N/A'}</Text>
              <Text style={styles.itemLine}>Telefono: {app.phone || 'N/A'}</Text>
              <Text style={styles.itemLine}>Fecha: {app.date || 'N/A'} | Hora: {app.time || 'N/A'}</Text>
              <Text style={styles.itemLine}>Vehiculo: {app.vehicle || 'N/A'} | Placa: {app.plate || 'N/A'}</Text>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.secondaryAction} onPress={() => changeAppointmentStatus(app.id, 'En revision')}>
                  <Text style={styles.secondaryActionText}>En revision</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryAction} onPress={() => changeAppointmentStatus(app.id, 'Listo')}>
                  <Text style={styles.primaryActionText}>Marcar listo</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.dangerAction} onPress={() => deleteAppointment(app.id)}>
                  <Text style={styles.dangerActionText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {!loading && activeSection === 'products' ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Gestion de productos del carrito</Text>
          <Text style={styles.itemLine}>Taller actual: {currentWorkshop}</Text>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>{editingProductId ? 'Editar producto' : 'Nuevo producto'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre"
              value={productForm.name}
              onChangeText={(value) => setProductForm(prev => ({ ...prev, name: value }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Precio (ej: ₡25000)"
              value={productForm.price}
              onChangeText={(value) => setProductForm(prev => ({ ...prev, price: value }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Stock (ej: 10)"
              keyboardType="numeric"
              value={productForm.stock}
              onChangeText={(value) => setProductForm(prev => ({ ...prev, stock: value }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Descripcion"
              value={productForm.description}
              onChangeText={(value) => setProductForm(prev => ({ ...prev, description: value }))}
            />
            <TouchableOpacity style={styles.imagePickerBtn} onPress={pickProductImage} disabled={uploadingImage}>
              <Ionicons name="images" size={16} color="#fff" />
              <Text style={styles.imagePickerBtnText}>{uploadingImage ? 'Subiendo imagen...' : 'Elegir imagen de galeria'}</Text>
            </TouchableOpacity>

            {productForm.image ? (
              <View style={styles.imagePreviewWrap}>
                <Image source={{ uri: productForm.image }} style={styles.imagePreview} resizeMode="cover" />
                <TouchableOpacity
                  style={styles.removeImageBtn}
                  onPress={() => setProductForm(prev => ({ ...prev, image: '' }))}
                >
                  <Ionicons name="trash" size={14} color="#fff" />
                  <Text style={styles.removeImageText}>Quitar imagen</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <View style={styles.statusSelector}>
              {['Disponible', 'Nuevo', 'Agotado'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[styles.statusPill, productForm.status === status && styles.statusPillActive]}
                  onPress={() => setProductForm(prev => ({ ...prev, status }))}
                >
                  <Text style={[styles.statusPillText, productForm.status === status && styles.statusPillTextActive]}>{status}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.primaryAction} onPress={saveProduct}>
                <Text style={styles.primaryActionText}>{editingProductId ? 'Guardar cambios' : 'Crear producto'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryAction} onPress={clearProductForm}>
                <Text style={styles.secondaryActionText}>Limpiar</Text>
              </TouchableOpacity>
            </View>
          </View>

          {products.length === 0 ? <Text style={styles.emptyText}>No hay productos registrados.</Text> : null}
          {products.map((product) => (
            <View key={product.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{product.name || 'Sin nombre'}</Text>
                <View style={[styles.badge, getBadgeStyle(product.status)]}>
                  <Text style={styles.badgeText}>{product.status || 'Disponible'}</Text>
                </View>
              </View>
              <Text style={styles.itemLine}>Precio: {product.price || 'N/A'}</Text>
              <Text style={styles.itemLine}>Stock: {product.stock ?? 0}</Text>
              <Text style={styles.itemLine}>Descripcion: {product.description || 'Sin descripcion'}</Text>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.secondaryAction} onPress={() => changeProductStatus(product.id, 'Disponible')}>
                  <Text style={styles.secondaryActionText}>Disponible</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryAction} onPress={() => changeProductStatus(product.id, 'Agotado')}>
                  <Text style={styles.secondaryActionText}>Agotado</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryAction} onPress={() => editProduct(product)}>
                  <Text style={styles.primaryActionText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.dangerAction} onPress={() => deleteProduct(product.id)}>
                  <Text style={styles.dangerActionText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {!loading && activeSection === 'orders' ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Pedidos del carrito</Text>
          {orders.length === 0 ? <Text style={styles.emptyText}>Todavia no hay pedidos confirmados.</Text> : null}

          {orders.map((order) => (
            <View key={order.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>Pedido de {order.username || 'anonimo'}</Text>
                <View style={[styles.badge, getBadgeStyle(order.status)]}>
                  <Text style={styles.badgeText}>{order.status || 'Pendiente'}</Text>
                </View>
              </View>

              <Text style={styles.itemLine}>Fecha: {String(order.createdAt || 'N/A').replace('T', ' ').slice(0, 16)}</Text>
              <Text style={styles.itemLine}>Subtotal: ₡{Number(order.subtotal || 0).toFixed(2)}</Text>
              <Text style={styles.itemLine}>Impuesto: ₡{Number(order.tax || 0).toFixed(2)}</Text>
              <Text style={styles.itemLine}>Total: ₡{Number(order.total || 0).toFixed(2)}</Text>

              <Text style={styles.itemsTitle}>Productos del pedido:</Text>
              {(order.items || []).map((item, index) => (
                <Text key={`${order.id}-${index}`} style={styles.itemLine}>- {item.title} x{item.quantity}</Text>
              ))}

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.secondaryAction} onPress={() => changeOrderStatus(order.id, 'En revision')}>
                  <Text style={styles.secondaryActionText}>En revision</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryAction} onPress={() => changeOrderStatus(order.id, 'Despachado')}>
                  <Text style={styles.primaryActionText}>Despachado</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.dangerAction} onPress={() => deleteOrder(order.id)}>
                  <Text style={styles.dangerActionText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f7f8'
  },
  container: {
    flex: 1,
    backgroundColor: '#f4f7f8'
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100
  },
  hero: {
    backgroundColor: '#000000',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14
  },
  heroEyebrow: {
    color: '#bfe1e8',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4
  },
  brandCar: {
    color: '#ff3b30'
  },
  heroTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800'
  },
  heroSubtitle: {
    color: '#e6f2f4',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 14
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  onlineBtn: {
    backgroundColor: '#000706',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  onlineBtnText: {
    color: '#fff',
    fontWeight: '700',
    marginLeft: 6,
    fontSize: 12
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e2eaec'
  },
  statNumber: {
    fontSize: 24,
    color: '#000a0c',
    fontWeight: '800'
  },
  statLabel: {
    fontSize: 13,
    color: '#000000',
    marginTop: 4
  },
  sectionTabs: {
    flexDirection: 'row',
    backgroundColor: '#dce9ed',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12
  },
  tabButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center'
  },
  tabButtonActive: {
    backgroundColor: '#000405'
  },
  tabText: {
    fontSize: 13,
    color: '#000000',
    fontWeight: '700'
  },
  tabTextActive: {
    color: '#fff'
  },
  refreshBtn: {
    backgroundColor: '#12942e',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 8
  },
  refreshText: {
    color: '#fff',
    fontWeight: '700'
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2eaec',
    padding: 14
  },
  backgroundConfigCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2eaec',
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 12
  },
  itemCard: {
    borderWidth: 1,
    borderColor: '#e3ebee',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fbfdfd'
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000000',
    flex: 1,
    marginRight: 8
  },
  itemLine: {
    fontSize: 13,
    color: '#000000',
    marginBottom: 4
  },
  itemsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000000',
    marginTop: 6,
    marginBottom: 6
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700'
  },
  badgePending: { backgroundColor: '#f28f3b' },
  badgeReview: { backgroundColor: '#000000' },
  badgeReady: { backgroundColor: '#000000' },
  badgeOut: { backgroundColor: '#d64550' },
  badgeNeutral: { backgroundColor: '#000000' },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8
  },
  primaryAction: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8
  },
  primaryActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700'
  },
  secondaryAction: {
    backgroundColor: '#e1edf1',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8
  },
  secondaryActionText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '700'
  },
  dangerAction: {
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8
  },
  dangerActionText: {
    color: '#b4232c',
    fontSize: 12,
    fontWeight: '700'
  },
  formCard: {
    borderWidth: 1,
    borderColor: '#d7e4e8',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#f7fbfc',
    marginBottom: 12
  },
  formTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 10
  },
  input: {
    borderWidth: 1,
    borderColor: '#d2e1e6',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#fff',
    marginBottom: 8
  },
  imagePickerBtn: {
    backgroundColor: '#0f4c5c',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  imagePickerBtnText: {
    color: '#fff',
    fontWeight: '700',
    marginLeft: 8,
    fontSize: 13,
  },
  imagePreviewWrap: {
    borderWidth: 1,
    borderColor: '#d7e4e8',
    borderRadius: 10,
    padding: 8,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  imagePreview: {
    width: '100%',
    height: 170,
    borderRadius: 8,
    backgroundColor: '#e2eaec',
  },
  removeImageBtn: {
    marginTop: 8,
    alignSelf: 'flex-end',
    backgroundColor: '#b4232c',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeImageText: {
    color: '#fff',
    fontWeight: '700',
    marginLeft: 6,
    fontSize: 12,
  },
  statusSelector: {
    flexDirection: 'row',
    marginBottom: 8
  },
  statusPill: {
    backgroundColor: '#e2edf1',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8
  },
  statusPillActive: {
    backgroundColor: '#000000'
  },
  statusPillText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 12
  },
  statusPillTextActive: {
    color: '#fff'
  },
  emptyText: {
    textAlign: 'center',
    color: '#000000',
    marginVertical: 8
  },
  loaderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24
  },
  loaderText: {
    marginTop: 8,
    color: '#000303'
  },
  warningBox: {
    backgroundColor: '#fff4db',
    borderWidth: 1,
    borderColor: '#ffd98f',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center'
  },
  warningText: {
    marginLeft: 8,
    color: '#7a4d00',
    flex: 1,
    fontSize: 12,
    fontWeight: '600'
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20
  },
  lockedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center'
  },
  lockedSubtitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center'
  },
  logoutBtn: {
    backgroundColor: '#f0f3f4',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'flex-start'
  },
  logoutText: {
    color: '#000000',
    fontWeight: '700'
  }
});