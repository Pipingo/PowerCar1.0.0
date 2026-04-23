# Manual Técnico - PowerCar 0.0.1

**Última Actualización:** Abril 23, 2026  
**Versión:** 0.0.1  
**Estado:** En Desarrollo (60% Completado)

---

## Índice
1. [Arquitectura del Proyecto](#arquitectura)
2. [Configuración Inicial](#configuracion)
3. [Stack Tecnológico](#stack)
4. [Estructura de Carpetas](#carpetas)
5. [Componentes Principales](#componentes)
6. [Contextos (State Management)](#contextos)
7. [Base de Datos](#basedatos)
8. [Autenticación](#autenticacion)
9. [Implementación Multi-Tenant](#multitenant)
10. [Guía de Desarrollo](#desarrollo)

---

## 1. Arquitectura del Proyecto {#arquitectura}

PowerCar es una aplicación móvil multi-tenant para la gestión integral de talleres mecánicos. La arquitectura utiliza:

- **Frontend:** React Native con Expo
- **Backend:** Firebase Realtime Database
- **Autenticación:** Firebase Authentication
- **State Management:** Context API (React)
- **Navegación:** React Navigation

### Diagrama Arquitectónico
```
┌─────────────────────────────────────────┐
│         Expo Mobile App                 │
│  (iOS, Android, Web)                    │
└────────────────┬────────────────────────┘
                 │
         ┌───────┴────────┐
         │                │
    ┌────▼────┐      ┌────▼────┐
    │ Context │      │ Firebase │
    │   API   │      │          │
    │ (Cart,  │      │(Auth +DB)│
    │Workshop)│      │          │
    └─────────┘      └──────────┘
```

---

## 2. Configuración Inicial {#configuracion}

### Requisitos Previos
```bash
Node.js 16+ 
npm o yarn
Expo CLI: npm install -g expo-cli
Firebase account
```

### Instalación del Proyecto
```bash
# Clonar repositorio
git clone https://github.com/Pipingo/PowerCar0.0.1
cd PowerCar0.0.1

# Instalar dependencias
npm install

# Configurar Firebase
# Editar firebaseConfig.js con credenciales

# Iniciar servidor de desarrollo
npm start

# En modo túnel (recomendado)
npm start -- --tunnel
```

---

## 3. Stack Tecnológico {#stack}

### Dependencias Principales
```json
{
  "expo": "^54.0.0",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "firebase": "^12.9.0",
  "@react-navigation/native": "^6.1.7",
  "@react-navigation/stack": "^6.3.21",
  "@react-navigation/bottom-tabs": "^6.6.1",
  "@react-native-async-storage/async-storage": "2.2.0",
  "expo-linear-gradient": "^55.0.12",
  "react-native-reanimated": "^4.3.0",
  "react-native-safe-area-context": "~5.6.0"
}
```

### Versiones Conocidas
- Metro Bundler integrado en Expo
- Babel para transpilación
- EAS (Expo Application Services) para builds

---

## 4. Estructura de Carpetas {#carpetas}

```
PowerCar0.0.1/
├── screens/                      # Componentes de pantallas
│   ├── LoginScreen.js           # Autenticación usuario
│   ├── WorkshopLoginScreen.js   # Selección de taller
│   ├── AdminScreen.js           # Panel de administrador
│   ├── MechanicScreen.js        # Panel de mecánico
│   ├── UserScreen.js            # Pantalla de usuario
│   ├── HomeScreen.js            # Inicio
│   ├── ProductsScreen.js        # Listado de productos
│   ├── CartScreen.js            # Carrito de compras
│   ├── ServicesScreen.js        # Servicios disponibles
│   ├── AppointmentScreen.js     # Agendar citas
│   ├── ChatScreen.js            # Chat de usuario
│   ├── GroupChatScreen.js       # Chat grupal
│   ├── ContactScreen.js         # Contacto
│   ├── AccountScreen.js         # Perfil de usuario
│   └── MyOrdersScreen.js        # Historial de órdenes
├── assets/                       # Archivos estáticos
│   ├── products/               # Imágenes de productos
│   └── services/               # Imágenes de servicios
├── scripts/                      # Scripts de utilidad
│   ├── agregarTalleres.js
│   ├── asignarTalleres.js
│   └── asignarAdminsPorTaller.js
├── App.js                        # Componente principal
├── CartContext.js               # Estado global del carrito
├── WorkshopContext.js           # Estado global del taller
├── firebaseConfig.js            # Configuración de Firebase
├── initializeFirebase.js        # Inicialización de Firebase
├── constants.js                 # Constantes de la app
├── package.json                 # Dependencias
└── README.md                    # Documentación

```

---

## 5. Componentes Principales {#componentes}

### App.js
Componente raíz que configura:
- Navegación principal (Stack + Tabs)
- Contextos (Cart, Workshop)
- Roles de usuario (admin, mechanic, user)
- FAB (Floating Action Button) draggable

**Características:**
- Navegación condicional según rol
- Bottom Tab Navigator dinámico
- FAB para acciones rápidas
- Manejo de logout

### LoginScreen.js
Pantalla de autenticación inicial:
- Email y contraseña
- Validación de credenciales en Firebase
- Asignación automática de taller (si el usuario pertenece a uno)
- Redirección a selección de taller (si pertenece a múltiples)

### WorkshopLoginScreen.js
Pantalla de selección de taller:
- Lista de talleres disponibles para el usuario
- Selección y confirmación
- Guardado en AsyncStorage y WorkshopContext

### CartScreen.js
Gestión del carrito:
- Validación multi-tenant (solo items del taller actual)
- Listado de productos con cantidad
- Cálculo total de precio
- Formateo de moneda (CRC)
- Guardado de órdenes en Firebase
- Manejo de errores de permisos y conexión

---

## 6. Contextos (State Management) {#contextos}

### CartContext.js
Maneja el estado global del carrito:
```javascript
{
  cart: [], // Array de items
  addToCart(item),
  removeFromCart(itemId),
  updateQuantity(itemId, quantity),
  clearCart(),
  clearCartByWorkshop(workshopId),
  getTotalPrice()
}
```

**Características:**
- Persistencia en AsyncStorage
- Validación de items duplicados
- Cálculo dinámico de totales
- Soporte multi-tenant

### WorkshopContext.js
Maneja el taller activo:
```javascript
{
  currentWorkshop: string,
  setCurrentWorkshop(workshopId),
  workshops: [],
  setWorkshops(workshopList)
}
```

**Características:**
- Persistencia en AsyncStorage
- Cambio de taller en tiempo real
- Sincronización global

---

## 7. Base de Datos {#basedatos}

### Estructura Firebase Realtime Database

```
/workshops/{workshopId}/
├── name: string
├── location: string
├── phone: string
├── admin: userId
└── createdAt: timestamp

/products/{workshopId}/{productId}/
├── name: string
├── price: number
├── description: string
├── image: string
├── stock: number
└── workshopId: string

/services/{workshopId}/{serviceId}/
├── name: string
├── price: number
├── duration: number
├── description: string
└── workshopId: string

/appointments/{workshopId}/{appointmentId}/
├── userId: string
├── serviceId: string
├── date: string (ISO 8601)
├── time: string (HH:mm)
├── status: "pending" | "confirmed" | "completed"
└── workshopId: string

/orders/{workshopId}/{orderId}/
├── userId: string
├── items: []
├── total: number
├── status: "pending" | "paid" | "completed"
├── createdAt: timestamp
└── workshopId: string

/users/{userId}/
├── email: string
├── name: string
├── role: "admin" | "mechanic" | "user"
├── workshops: [workshopId]
└── createdAt: timestamp

/chats/{workshopId}/{chatId}/
├── participants: [userId]
├── messages: {messageId: {...}}
└── workshopId: string
```

### Reglas de Seguridad Firebase
Ver `FIREBASE_SECURITY_SETUP.md` para configuración completa.

---

## 8. Autenticación {#autenticacion}

### Flujo de Autenticación

1. **Login Inicial**
   - Usuario ingresa email y contraseña
   - Firebase autentica credenciales
   - Se obtiene UID del usuario

2. **Detección de Talleres**
   - Sistema consulta `/users/{uid}/workshops`
   - Si 1 taller → selección automática
   - Si múltiples → pantalla de selección

3. **Selección de Taller**
   - Usuario elige taller de la lista
   - Se guarda en `WorkshopContext`
   - Se persiste en AsyncStorage

4. **Acceso a Pantallas**
   - Todas las pantallas validan `currentWorkshop`
   - Los datos se filtran por `workshopId`

### Logout
```javascript
// Limpiar sesión
- Firebase sign out
- Limpiar AsyncStorage
- Reset WorkshopContext
- Reset CartContext
```

---

## 9. Implementación Multi-Tenant {#multitenant}

### Principios de Aislamiento

**1. Aislamiento a Nivel de Usuario**
```javascript
// En LoginScreen.js
const userWorkshops = await get(ref(db, `/users/${currentUser.uid}/workshops`));
```

**2. Aislamiento a Nivel de Datos**
```javascript
// En HomeScreen.js
const productsRef = ref(db, `/products/${currentWorkshop}`);
const productsSnapshot = await get(productsRef);
```

**3. Validación en CartScreen**
```javascript
// Remover items de otros talleres
const itemsFromOtherWorkshops = cart.filter(item => 
  item.workshopId !== currentWorkshop
);
```

### Verificación Multi-Tenant

- ✅ HomeScreen filtra por currentWorkshop
- ✅ ProductsScreen aislado por taller
- ✅ ServicesScreen aislado por taller
- ✅ AppointmentScreen filtrado
- ✅ CartScreen valida items
- ✅ ChatScreen separado por taller
- ✅ MechanicAppointmentsScreen aislado

---

## 10. Guía de Desarrollo {#desarrollo}

### Agregar Nueva Pantalla

```javascript
// 1. Crear archivo en screens/MyNewScreen.js
export default function MyNewScreen({ navigation, currentUsername }) {
  return (
    <View>
      {/* Contenido */}
    </View>
  );
}

// 2. Importar en App.js
import MyNewScreen from './screens/MyNewScreen';

// 3. Agregar a navegación
<Stack.Screen name="MyNew" component={MyNewScreen} />
```

### Usar CartContext

```javascript
import { useContext } from 'react';
import { CartContext } from '../CartContext';

function MyComponent() {
  const { cart, addToCart, getTotalPrice } = useContext(CartContext);
  // Usar cart...
}
```

### Usar WorkshopContext

```javascript
import { WorkshopContext } from '../WorkshopContext';

function MyComponent() {
  const { currentWorkshop } = useContext(WorkshopContext);
  // Usar currentWorkshop...
}
```

### Query en Firebase

```javascript
import { ref, get } from 'firebase/database';
import { db } from '../firebaseConfig';

const dataRef = ref(db, `/products/${currentWorkshop}`);
const snapshot = await get(dataRef);
const data = snapshot.val();
```

### Métodos Comunes de Desarrollo

```bash
# Iniciar con live reload
npm start

# Iniciar en modo túnel
npm start -- --tunnel

# Compilar para Android
npm run android

# Compilar para iOS
npm run ios

# Compilar para Web
npm run web

# Ejecutar script
npm run assign:workshop-admins
```

---

## Errores Comunes

### SafeAreaView Deprecated
```
⚠️ WARN SafeAreaView has been deprecated
```
**Solución:** Usar `react-native-safe-area-context`

### Packages Incompatibles
```
expo-linear-gradient@55.0.12 - expected version: ~15.0.8
react-native-reanimated@4.3.0 - expected version: ~4.1.1
```
**Solución:** Actualizar dependencias en una próxima fase

### Errores de Permiso Firebase
```
Permission denied
```
**Solución:** Revisar reglas de seguridad en Firebase Rules

---

## Testing

### Manual Testing Checklist
- [ ] Login con credenciales válidas
- [ ] Selección de taller funciona
- [ ] Cambio de taller desde AccountScreen
- [ ] Carrito solo muestra items del taller actual
- [ ] Productos filtrados por taller
- [ ] Servicios filtrados por taller
- [ ] Chat separado por taller
- [ ] Citas asociadas al taller correcto

### Pruebas de Seguridad Multi-Tenant
- [ ] Usuario no puede acceder a datos de otro taller
- [ ] Items de otros talleres se limpian automáticamente
- [ ] Cambio de taller refleja nuevos datos

---

## Performance

### Optimizaciones Implementadas
- Bottom Tab Navigator dinámico
- FAB solo visible cuando se abre menú
- Lazy loading en listas

### Recomendaciones
- Implementar React.memo para componentes grandes
- Usar FlatList en lugar de ScrollView para listas largas
- Implementar paginación en resultados

---

## Deployment

### Build de Producción
```bash
# Configurar EAS
eas build --platform android --type apk

# Testflight (iOS)
eas build --platform ios

# Configurar variables de entorno
eas secret:create
```

---

## Recursos Adicionales

- [Documentación Expo](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [React Hooks](https://react.dev/reference/react/hooks)

---

**Última Actualización:** Abril 23, 2026  
**Mantenedor:** PowerCar Development Team
