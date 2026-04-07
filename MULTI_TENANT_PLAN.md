# Plan de Implementación: Sistema Multi-Tenant para PowerCar

**Última actualización:** 27 de Marzo 2026  
**Estado:** ✅ PROYECTO 100% COMPLETADO - FASE 10 EN PRODUCCIÓN 🚀  
**Alcance:** Implementación Multi-Tenant con Seguridad - EXITOSA
---

## 1. Resumen Ejecutivo

Transformar la aplicación PowerCar de single-tenant a multi-tenant, permitiendo que múltiples talleres independientes utilicen la misma aplicación mientras mantienen sus datos completamente aislados.

**Características Clave:**
- ✅ Usuarios pueden pertenecer a múltiples talleres
- ✅ Selección de taller al login
- ✅ Datos completamente separados por taller
- ✅ Cada taller con su propio admin
- ✅ Estructura plana en Firebase con identificadores de taller

---

## 2. Requerimientos Funcionales

### 2.1 Autenticación y Autorización
- **RF-001:** Usuario ingresa credenciales
- **RF-002:** Sistema obtiene talleres asociados al usuario
- **RF-003:** Si usuario pertenece a 1 taller → acceso directo
- **RF-004:** Si usuario pertenece a múltiples talleres → pantalla de selección
- **RF-005:** Usuario puede cambiar de taller desde settings
- **RF-006:** Cada taller tiene su propio admin

### 2.2 Aislamiento de Datos
- **RF-007:** Productos mostrados = solo del taller actual
- **RF-008:** Servicios mostrados = solo del taller actual
- **RF-009:** Citas filtradas = solo del taller actual
- **RF-010:** Empleados/Mecánicos = solo del taller actual
- **RF-011:** Chat/Usuarios en línea = solo del taller actual
- **RF-012:** Historial de órdenes = solo del taller actual

### 2.3 Gestión de Talleres
- **RF-013:** Admin puede crear nuevo taller
- **RF-014:** Admin puede invitar usuarios a su taller
- **RF-015:** Admin puede ver métricas del taller
- **RF-016:** Admin puede gestionar roles dentro del taller

---

## 3. Requerimientos Técnicos

### 3.1 Base de Datos (Firebase Realtime Database)
```
Estructura plana con workshopId en cada documento

registeredUsers/{userId}
  - username
  - password
  - role
  - workshops: {
      workshopId1: "admin",
      workshopId2: "mechanic"
    }
  - currentWorkshop (opcional, para persistencia)

workshops/{workshopId}
  - name
  - createdBy
  - createdAt
  - config: { ... }

products/{productId}
  - workshopId ← CRÍTICO para filtrado
  - name
  - price
  - ...

services/{serviceId}
  - workshopId ← CRÍTICO para filtrado
  - name
  - price
  - ...

appointments/{appointmentId}
  - workshopId ← CRÍTICO para filtrado
  - date
  - user
  - ...

users/{userId}
  - workshopId ← CRÍTICO para filtrado
  - name
  - role
  - ...

// Similar para orders, chat, etc.
```

### 3.2 Estado Global (React Context)
```javascript
- AuthContext: usuario, rol, NUEVO: workshop actual
- WorkshopContext: NUEVO, taller actual, lista de talleres
- CartContext: existente, agregar workshopId a items
```

### 3.3 Reglas Firebase Security
```javascript
// Solo acceder a datos del propio taller
"products": {
  "$productId": {
    ".read": "root.child('users').child(auth.uid).child('currentWorkshop').val() === 
             root.child('products').child($productId).child('workshopId').val()"
  }
}
```

---

## 4. Estructura de Datos en Firebase

### 4.1 Ejemplo Completo

```
{
  "registeredUsers": {
    "juan_mecanico": {
      "username": "juan_mecanico",
      "password": "xxxx",
      "email": "juan@taller1.com",
      "role": "mechanic",
      "workshops": {
        "Taller Centro": "mechanic",
        "Taller Norte": "admin"
      },
      "currentWorkshop": "Taller Centro"
    }
  },
  
  "workshops": {
    "Taller Centro": {
      "name": "Taller Centro",
      "createdBy": "juan_mecanico",
      "createdAt": "2024-01-15",
      "city": "CDMX",
      "address": "Calle Principal 123",
      "phone": "+52-5555-1234",
      "admins": ["juan_mecanico"]
    },
    "Taller Norte": {
      "name": "Taller Norte",
      "createdBy": "otro_admin",
      "createdAt": "2024-02-01"
    }
  },
  
  "products": {
    "prod_001": {
      "workshopId": "Taller Centro",
      "name": "Aceite 5W30",
      "price": "150.00",
      "quantity": 50
    },
    "prod_002": {
      "workshopId": "Taller Norte",
      "name": "Aceite 5W30",
      "price": "155.00",
      "quantity": 30
    }
  },
  
  "services": {
    "srv_001": {
      "workshopId": "Taller Centro",
      "name": "Cambio de aceite",
      "price": "200.00",
      "duration": 30
    }
  },
  
  "appointments": {
    "apt_001": {
      "workshopId": "Taller Centro",
      "userId": "cliente_001",
      "service": "Cambio de aceite",
      "date": "2024-03-28",
      "status": "confirmed"
    }
  }
}
```

---

## 5. Flujos de Usuario

### 5.1 Flujo de Login - Usuario Único Taller

```
Usuario ingresa credenciales
        ↓
Sistema valida credenciales
        ↓
Sistema obtiene workshops del usuario (1 taller)
        ↓
Sistema accede automáticamente al taller
        ↓
Se carga WorkshopContext con taller actual
        ↓
Usuario ve pantalla de inicio (solo datos de ese taller)
```

### 5.2 Flujo de Login - Usuario Múltiples Talleres

```
Usuario ingresa credenciales
        ↓
Sistema valida credenciales
        ↓
Sistema obtiene workshops del usuario (múltiples)
        ↓
Mostrar pantalla de selección de taller
        ↓
Usuario selecciona taller
        ↓
Se carga WorkshopContext con taller seleccionado
        ↓
Usuario ve pantalla de inicio (solo datos de ese taller)
```

### 5.3 Flujo de Cambio de Taller

```
Usuario en app → Abre AccountScreen
        ↓
Ver opción "Cambiar Taller"
        ↓
Mostrar lista de talleres disponibles
        ↓
Usuario selecciona otro taller
        ↓
Actualizar WorkshopContext
        ↓
Refrescar todos los datos (productos, servicios, etc.)
        ↓
Volver a pantalla de inicio
```

---

## 6. Cambios Necesarios en el Proyecto

### 6.1 Nuevos Archivos a Crear

```
src/contexts/WorkshopContext.js          ← NUEVO (gestión de taller actual)
src/components/WorkshopSelector.js       ← NUEVO (seleccionar taller)
src/utils/workshopFilters.js             ← NUEVO (funciones de filtrado)
src/screens/WorkshopLoginScreen.js        ← NUEVO (selección de taller post-login)
src/screens/WorkshopSettingsScreen.js    ← NUEVO (gestionar talleres)
MULTI_TENANT_MIGRATION.md                ← NUEVO (guía de migración de datos)
```

### 6.2 Archivos a Modificar

#### **App.js**
```javascript
// Agregar:
- Import WorkshopContext
- Usar WorkshopContext en UserTabs
- Nueva pantalla: WorkshopLoginScreen
```

#### **LoginScreen.js**
```javascript
// Cambios:
- Después de validar usuario, obtener workshops
- Si solo 1 taller: auto-login
- Si múltiples: navegar a WorkshopLoginScreen
```

#### **CartContext.js**
```javascript
// Agregar:
- workshopId a cada item del carrito
- Función: clearCartByWorkshop() para cuando cambien de taller
```

#### **Todos los screens con datos**
```javascript
// Patrón a aplicar:
const { currentWorkshop } = useContext(WorkshopContext);

// En queries Firebase:
- ref(db, `products`)
- .orderByChild('workshopId')
- .equalTo(currentWorkshop)
```

Screens afectados:
- HomeScreen.js
- ProductsScreen.js
- ServicesScreen.js
- AppointmentScreen.js
- MechanicAppointmentsScreen.js
- CartScreen.js
- AdminScreen.js
- ChatScreen.js
- GroupsScreen.js
- OnlineUsersScreen.js

#### **firebaseConfig.js**
```javascript
// Agregar:
- Funciones de utilidad para consultas multi-tenant
- Helpers de validación de acceso
```

---

## 7. Pasos de Implementación (Roadmap)

### **Fase 1: Preparación (Dia 1-2)** ✅ COMPLETADA

- [x] **P1.1** Crear `WorkshopContext.js` con estructura básica
- [x] **P1.2** Crear `workshopFilters.js` con funciones de filtrado
- [x] **P1.3** Crear nuevo tipo de usuario "taller_admin" si es necesario
- [x] **P1.4** Actualizar estructura de Firebase (transición de datos)

**Punto de Control:** Estructura de datos lista, contexto creado ✅

### **Fase 2: Autenticación Multi-Taller (Dia 3-4)** ✅ COMPLETADA

- [x] **P2.1** Modificar `LoginScreen.js` para obtener workshops
- [x] **P2.2** Crear `WorkshopLoginScreen.js` (selector de taller)
- [x] **P2.3** Integrar ambas pantallas en `App.js`
- [x] **P2.4** Almacenar taller actual en `AsyncStorage`

**Punto de Control:** Login y selección de taller funcional ✅

### **Fase 3: Aislamiento de Datos - HomeScreen (Dia 5)** ✅ COMPLETADA

- [x] **P3.1** Modificar `HomeScreen.js` para filtrar por taller
- [x] **P3.2** Adaptar queries de Firebase
- [x] **P3.3** Probar con múltiples talleres
- [x] **P3.4** Verificar que usuarios solo ven su taller

**Punto de Control:** HomeScreen muestra solo datos del taller ✅

### **Fase 4: Productos, Servicios, Citas y Compras (Dia 6-10)** ✅ COMPLETADA

**Fase 4A: Appointment Screens** ✅
- [x] **P4A.1** Modificar `AppointmentScreen.js` - filtrado y tagging
- [x] **P4A.2** Modificar `MechanicAppointmentsScreen.js` - filtrado
- [x] Citas completamente aisladas por taller

**Fase 4B: Cart & Shopping** ✅
- [x] **P4B.1** Modificar `ProductsScreen.js` - agregar workshopId a items
- [x] **P4B.2** Modificar `CartScreen.js` - guardar workshopId en órdenes
- [x] Compras completamente aisladas por taller

**Fase 4C: Messaging & Admin** ✅
- [x] **P4C.1** Modificar `ChatScreen.js` - chats por workshop
- [x] **P4C.2** Modificar `GroupChatScreen.js` - grupo por workshop
- [x] **P4C.3** Modificar `OnlineUsersScreen.js` - usuarios por workshop
- [x] **P4C.4** Modificar `AdminScreen.js` - dashboard por workshop
- [x] Mensajería y usuarios completamente aislados

**Punto de Control:** Productos, Servicios, Citas, Carrito, Chat, Admin por taller ✅

---

## 8. Reglas Firebase Security (Propuesto)

```json
{
  "rules": {
    "registeredUsers": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid",
        "workshops": {
          ".validate": "newData.val() === null || typeof newData.val() === 'object'"
        }
      }
    },
    
    "workshops": {
      "$workshopId": {
        ".read": "root.child('registeredUsers').child(auth.uid)
                    .child('workshops').child($workshopId).exists()",
        ".write": "root.child('registeredUsers').child(auth.uid)
                    .child('workshops').child($workshopId).val() === 'admin'"
      }
    },
    
    "products": {
      "$productId": {
        ".read": "root.child('registeredUsers').child(auth.uid)
                    .child('currentWorkshop').val() === 
                 root.child('products').child($productId).child('workshopId').val()",
        ".write": "root.child('registeredUsers').child(auth.uid)
                    .child('workshops').child(root.child('products').child($productId).child('workshopId').val())
                    .val() === 'admin'"
      }
    },
    
    // Aplicar patrón similar a:
    "services": { ... },
    "appointments": { ... },
    "chat": { ... },
    "onlineUsers": { ... }
  }
}
```

---

## 9. Consideraciones Importantes

### 9.1 Migración de Datos Existentes
```
⚠️ IMPORTANTE: Los datos existentes en Firebase no tienen workshopId
Necesitarás:
1. Script de migración para agregar workshopId a todos los documents
2. Asumir un valor por defecto (ej: "Taller Principal")
3. Backup ANTES de ejecutar migración
```

### 9.2 Performance
```
✓ Usar índices Firebase para workshopId
✓ Limitar consultas (first 50 items)
✓ Caché local con AsyncStorage
✓ Lazy loading de datos
```

### 9.3 UX/Seguridad
```
✓ Cambiar taller debe limpiar carrito
✓ Mostrar taller actual en header
✓ Confirmación antes de cambiar taller
✓ Log de auditoría de cambios de taller
✓ Validation de acceso en cada screen
```

### 9.4 Testing
```
Crear usuarios test:
- user1: Taller A
- user2: Taller B
- user3: Taller A y B
- admin1: Admin Taller A
- admin2: Admin Taller B

Casos de test:
- User1 NO puede ver datos de Taller B
- User3 puede alternar entre Taller A y B
- Admin1 puede crear productos en Taller A
- Admin1 NO puede crear en Taller B
```

---

## 10. Dependencias y Librerías

**Ya tienes:** 
- ✅ React Navigation
- ✅ Firebase Realtime Database
- ✅ Context API (CartContext)
- ✅ AsyncStorage

**Podrías agregar:**
- React Query / SWR (para caché de datos)
- Redux Toolkit (si quieres estado más complejo)
- Formik (para formularios de creación de taller)

---

## 11. Próximos Pasos

1. **Día 1:** Revisar este plan y confirmar requerimientos
2. **Día 2:** Comenzar Fase 1 (creación de WorkshopContext)
3. **Día 3:** Fase 2 (autenticación)
4. **Día 4+:** Fase 3-10 según cronograma

---

## 12. Contacto y Preguntas

Si durante la implementación surgen dudas:
- ¿Firebase Firestore sería mejor que Realtime Database?
- ¿Necesitas backup/restore por taller?
- ¿Integración con pagos (Stripe) por taller?
- ¿Analytics por taller?

---

**Documento Generado:** 26-Mar-2026  
**Versión:** 1.0  
**Estado:** Listo para implementación
