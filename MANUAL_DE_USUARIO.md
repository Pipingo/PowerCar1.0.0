# Manual de Usuario - PowerCar 0.0.1

**Última Actualización:** Abril 23, 2026  
**Versión:** 0.0.1  
**Para:** Usuarios Finales y Administradores de Talleres

---

## Índice
1. [Introducción](#introduccion)
2. [Instalación y Acceso](#instalacion)
3. [Tu Primer Login](#primer-login)
4. [Navegación Básica](#navegacion)
5. [Roles y Permisos](#roles)
6. [Funcionalidades para Usuarios](#funcionalidades-usuarios)
7. [Funcionalidades para Mecánicos](#funcionalidades-mecanicos)
8. [Funcionalidades para Administradores](#funcionalidades-admin)
9. [Gestión de Carrito y Compras](#carrito)
10. [Agendar Citas](#citas)
11. [Chat y Comunicación](#chat)
12. [Gestión de Perfil](#perfil)
13. [Solución de Problemas](#problemas)

---

## 1. Introducción {#introduccion}

**PowerCar** es una aplicación móvil que conecta clientes con talleres mecánicos para:

- 🚗 **Comprar productos** para tu vehículo
- 🔧 **Solicitar servicios** de reparación
- 📅 **Agendar citas** con mecánicos
- 💬 **Comunicarse** con el taller
- 📱 **Rastrear órdenes** en tiempo real

### ¿Quién puede usar PowerCar?

- **Usuarios (Clientes):** Compra servicios y productos
- **Mecánicos:** Gestiona citas y servicios
- **Administradores:** Gestiona el taller y personal

---

## 2. Instalación y Acceso {#instalacion}

### En tu Teléfono

#### Opción 1: Usar Expo Go (Recomendado)

1. Descarga **Expo Go** desde:
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Abre la aplicación y escanea el código QR proporcionado

3. ¡La app se cargará en tu teléfono!

#### Opción 2: Instalación Directa (Próximamente)
- Descarga directamente desde la tienda de apps

### En tu Computadora

1. Abre el navegador web
2. Ve a la URL proporcionada
3. Presiona **w** en la terminal

---

## 3. Tu Primer Login {#primer-login}

### Paso 1: Pantalla de Bienvenida
Verás la pantalla de login con dos opciones:
- **Usuario/Cliente:** Compra servicios
- **Taller:** Acceso para mecánicos y administradores

### Paso 2: Crear Cuenta (Si es primera vez)

**Opción: Crear Nuevo Usuario**

1. Toca en **"Crear Cuenta"**
2. Completa:
   - **Nombre Completo**
   - **Email:** (debe ser válido)
   - **Contraseña:** (mínimo 6 caracteres)
   - **Confirmar Contraseña**

3. Toca **"Registrarse"**
4. Se te asignará automáticamente al taller predeterminado

### Paso 3: Seleccionar Taller (Si perteneces a varios)

Si tu cuenta está asociada a múltiples talleres:

1. Se mostrará una lista de talleres
2. Selecciona el taller donde quieres trabajar
3. Toca **"Seleccionar"**

✅ **¡Listo!** Accederás a la pantalla principal

---

## 4. Navegación Básica {#navegacion}

### Menú Inferior (Tab Bar)

Encontrarás los siguientes botones:

| Icono | Pantalla | Descripción |
|-------|----------|-------------|
| 🏠 | **Home** | Pantalla principal del taller |
| ℹ️ | **Información** | Datos del taller |
| 🛒 | **Productos** | Catálogo de productos |
| 🔧 | **Servicios** | Servicios disponibles |
| 📅 | **Citas** | Agendar citas |
| 📦 | **Órdenes** | Tu historial de compras |
| ☎️ | **Contacto** | Datos de contacto |
| 👤 | **Perfil** | Tu cuenta y configuración |

### Botón FAB (Flotante)

En la esquina inferior derecha hay un botón redondo:
- **Toca una vez:** Abre acciones rápidas
- **Arrastra:** Mueve el botón verticalmente
- **Acciones rápidas:**
  - 💬 Abrir chat
  - 👥 Ver usuarios en línea
  - 🗣️ Chats grupales

---

## 5. Roles y Permisos {#roles}

### 👥 Usuario (Cliente)
**Qué puedes hacer:**
- ✅ Ver catálogo de productos
- ✅ Comprar productos
- ✅ Ver servicios disponibles
- ✅ Agendar citas
- ✅ Ver mis órdenes
- ✅ Comunicarme con el taller
- ✅ Ver mi perfil

**NO puedes:**
- ❌ Editar catálogo
- ❌ Gestionar citas ajenas
- ❌ Acceder a panel administrativo

### 🔧 Mecánico
**Qué puedes hacer:**
- ✅ Ver citas asignadas
- ✅ Actualizar estado de citas
- ✅ Comunicarme con clientes
- ✅ Ver mi perfil

**NO puedes:**
- ❌ Editar catálogo
- ❌ Crear usuarios
- ❌ Acceder a reportes financieros

### 👨‍💼 Administrador
**Qué puedes hacer:**
- ✅ Gestionar todo lo anterior
- ✅ Crear/editar/eliminar productos
- ✅ Crear/editar/eliminar servicios
- ✅ Agregar mecánicos
- ✅ Ver reportes de órdenes
- ✅ Gestionar facturación

---

## 6. Funcionalidades para Usuarios {#funcionalidades-usuarios}

### Ver Productos

1. Toca el ícono 🛒 **Productos**
2. Verás una lista de productos disponibles
3. Cada producto muestra:
   - Nombre
   - Precio en CRC
   - Descripción
   - Imagen

**Para comprar:**
1. Toca el producto
2. Selecciona **cantidad**
3. Toca **"Agregar al Carrito"**

### Ver Servicios

1. Toca el ícono 🔧 **Servicios**
2. Verás una lista de servicios:
   - Cambio de aceite
   - Reparación de frenos
   - Alineación, etc.

3. Selecciona un servicio para ver detalles

### Mi Perfil

1. Toca el ícono 👤 **Perfil**
2. Verás:
   - Tu nombre
   - Email
   - Taller actual
   - Opción para cambiar de taller

**Para cambiar de taller:**
1. Toca **"Cambiar Taller"**
2. Selecciona otro taller de la lista
3. Presiona **"Confirmar"**

---

## 7. Funcionalidades para Mecánicos {#funcionalidades-mecanicos}

### Ver Mis Citas

1. Toca el ícono 📅 **Mis Citas**
2. Verás citas asignadas en tu nombre
3. Cada cita muestra:
   - Cliente
   - Servicio
   - Fecha y hora
   - Estado (Pendiente, Confirmada, Completada)

### Actualizar Estado de Cita

1. Selecciona una cita
2. Toca **"Actualizar Estado"**
3. Elige:
   - Pendiente
   - Confirmada
   - Completada

### Comunicarme con Clientes

1. Toca el botón FAB (esquina inferior derecha)
2. Selecciona **"Chat"**
3. Elige un cliente
4. Envía mensajes

---

## 8. Funcionalidades para Administradores {#funcionalidades-admin}

### Panel de Administrador

1. Al loguear con rol **admin**, irás automáticamente al panel

2. Opciones disponibles:
   - 📦 Gestionar Productos
   - 🔧 Gestionar Servicios
   - 👤 Gestionar Empleados
   - 📊 Ver Reportes
   - ⚙️ Configuración

### Agregar Nuevo Producto

1. En Panel Admin → **Gestionar Productos**
2. Toca **"+ Nuevo Producto"**
3. Completa:
   - Nombre
   - Precio
   - Stock disponible
   - Descripción
   - Imagen (foto o galería)
4. Toca **"Guardar"**

### Agregar Nuevo Servicio

1. En Panel Admin → **Gestionar Servicios**
2. Toca **"+ Nuevo Servicio"**
3. Completa:
   - Nombre
   - Precio
   - Duración estimada
   - Descripción
4. Toca **"Guardar"**

---

## 9. Gestión de Carrito y Compras {#carrito}

### Agregar Productos al Carrito

1. En **Productos**, selecciona un producto
2. Ingresa la cantidad deseada
3. Toca **"Agregar al Carrito"**
4. Verás confirmación: ✅ "Producto añadido"

### Ver Mi Carrito

1. Toca el ícono 🛒 **Carrito**
2. Verás:
   - Lista de productos agregados
   - Cantidad de cada uno
   - Precio unitario
   - Precio total

### Modificar Cantidad

1. En el carrito, selecciona un producto
2. Toca **"-"** para disminuir o **"+"** para aumentar
3. El total se actualiza automáticamente

### Eliminar Producto

1. En el carrito, busca el producto
2. Toca el ícono 🗑️ **Eliminar**
3. Confirma la eliminación

### Realizar Compra

1. Revisa tu carrito
2. Verifica el precio total
3. Toca **"Proceder al Pago"**
4. Sigue el proceso de pago
5. Recibirás confirmación por email

### Ver Mis Órdenes

1. Toca el ícono 📦 **Mis Órdenes**
2. Verás todas tus compras anteriores:
   - Fecha
   - Productos
   - Total pagado
   - Estado (Pendiente, Pagada, Entregada)

---

## 10. Agendar Citas {#citas}

### Crear Nueva Cita

1. Toca el ícono 📅 **Citas**
2. Toca **"+ Agendar Nueva Cita"**
3. Completa:
   - **Servicio:** Selecciona de la lista
   - **Fecha:** Toca para abrir calendario
   - **Hora:** Selecciona hora disponible
4. Toca **"Agendar"**

### Ver Mis Citas

1. En **Citas**, verás tu historial:
   - Próximas citas
   - Citas pasadas
   - Estado de cada una

### Cancelar Cita

1. Selecciona una cita pendiente
2. Toca **"Cancelar Cita"**
3. Ingresa motivo (opcional)
4. Confirma

### Cambiar Cita

1. Selecciona una cita
2. Toca **"Modificar"**
3. Selecciona nueva fecha/hora
4. Toca **"Guardar Cambios"**

---

## 11. Chat y Comunicación {#chat}

### Chat Individual

1. Toca el botón FAB (botón flotante)
2. Selecciona **"Chat"**
3. Elige un contacto
4. Escribe tu mensaje
5. Toca **"Enviar"** 📤

### Chat Grupal

1. Toca el botón FAB
2. Selecciona **"Chats Grupales"**
3. Elige un grupo o crea uno
4. Escribe y envía mensajes

### Ver Usuarios En Línea

1. Toca el botón FAB
2. Selecciona **"Usuarios En Línea"**
3. Verás lista de usuarios conectados
4. Toca para iniciar conversación

### Notificaciones

- Recibirás notificaciones cuando:
  - Nuevo mensaje
  - Cita confirmada
  - Orden lista
  - Respuesta del taller

---

## 12. Gestión de Perfil {#perfil}

### Editar Mi Perfil

1. Toca 👤 **Perfil**
2. Toca **"Editar Perfil"**
3. Puedes cambiar:
   - Nombre
   - Email
   - Teléfono
   - Foto de perfil

4. Toca **"Guardar Cambios"**

### Cambiar Contraseña

1. En **Perfil**, toca **"Cambiar Contraseña"**
2. Ingresa:
   - Contraseña actual
   - Nueva contraseña
   - Confirmar nueva contraseña
3. Toca **"Cambiar"**

### Cambiar de Taller

1. En **Perfil**, toca **"Cambiar Taller"**
2. Selecciona nuevo taller
3. Toca **"Confirmar"**
4. ⚠️ Tu carrito se vaciará

### Cerrar Sesión

1. En **Perfil**, toca **"Cerrar Sesión"**
2. Confirma

---

## 13. Solución de Problemas {#problemas}

### No puedo iniciar sesión

**Problema:** Email o contraseña incorrectos

**Solución:**
1. Verifica que escribiste correctamente tu email
2. Revisa MAYÚSCULAS/minúsculas en la contraseña
3. Si olvidaste contraseña, toca **"Olvidé mi contraseña"**
4. Sigue las instrucciones por email

### No me carga la aplicación

**Problema:** Pantalla en blanco o error

**Solución:**
1. Cierra completamente la aplicación
2. Reinicia tu teléfono
3. Asegúrate de tener conexión a internet
4. Vuelve a abrir la aplicación
5. Si persiste, desinstala y reinstala Expo Go

### Mi carrito se vació sin motivo

**Problema:** Cambié de taller

**Causa:** Al cambiar de taller, el carrito se limpia automáticamente para evitar comprar productos de talleres diferentes

**Solución:**
- Vuelve al taller anterior si necesitas esos productos

### No veo nuevos productos

**Problema:** Catálogo no actualiza

**Solución:**
1. Recarga la pantalla (Swipe hacia abajo)
2. Cierra y reabre la aplicación
3. Asegúrate de estar en el taller correcto

### Mi cita dice "No disponible"

**Problema:** No puedo agendar en cierta hora

**Causa:** Otra persona ya agendó esa hora o el mecánico no está disponible

**Solución:**
- Selecciona otra fecha u hora disponible

### Conexión a Internet

**Si ves error de conexión:**

1. Verifica que tienes Wi-Fi o datos móviles activados
2. Intenta conectarte a otra red
3. Reinicia tu router
4. Si es problema del taller, espera a que se restablezca la conexión

### Chat no envía mensajes

**Problema:** Los mensajes se quedan pendientes

**Solución:**
1. Verifica conexión a internet
2. Intenta enviar de nuevo
3. Si persiste, cierra y reabre el chat

---

## Preguntas Frecuentes (FAQ)

### ¿Cuáles son los métodos de pago?

Actualmente aceptamos:
- 💳 Tarjeta de crédito/débito
- 📲 Transferencia bancaria
- 💵 Efectivo (en taller)

### ¿Cuánto tarda la entrega?

Depende del taller y producto:
- Productos en stock: 1-3 días
- Productos especiales: 5-10 días

### ¿Puedo devolver un producto?

Sí, contáctate con el taller dentro de 30 días con el ticket de compra.

### ¿Cuál es el costo de la cita?

Depende del servicio. Verás el precio antes de agendar.

### ¿Qué hago si no fui a mi cita?

Contacta al taller lo antes posible para reprogramar. Cancelaciones tardías pueden tener costo.

### ¿Puedo cambiar de taller?

Sí, desde **Perfil → Cambiar Taller**. Tu carrito se vaciará.

### ¿Mis datos son seguros?

✅ Sí, usamos encriptación moderna y Firebase de Google.

---

## Contacto y Soporte

Si tienes problemas no resueltos:

📧 **Email:** support@powercar.app  
☎️ **Teléfono:** +506 (Número del taller)  
💬 **Chat:** Desde la aplicación (Botón FAB)

---

**Última Actualización:** Abril 23, 2026  
**Versión:** 0.0.1

¡Gracias por usar PowerCar! 🚗⚙️

