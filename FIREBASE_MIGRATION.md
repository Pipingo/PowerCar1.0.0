# Guía de Migración Firebase: Single-Tenant → Multi-Tenant

**Fecha:** 26-Mar-2026  
**Estado:** Listo para ejecutar  
**Riesgo:** ALTO - Ejecutar siempre sobre BACKUP

---

## 1. Pre-Migración (Crítico)

### 1.1 Hacer Backup Completo
```bash
# Exportar datos actuales de Firebase Console
# Path: Project Settings → Realtime Database → Backup

# O usando Firebase CLI:
firebase database:get / > backup_$(date +%Y%m%d_%H%M%S).json
```

### 1.2 Validar Estructura Actual
```
Esperado:
├── registeredUsers/
│   ├── usuario1/
│   │   ├── username
│   │   ├── password
│   │   └── role
│   └── usuario2/
├── products/
│   ├── prod_001/
│   │   ├── name
│   │   └── price
├── services/
├── appointments/
├── users/
└── chat/
```

**Nota:** Si faltan campos `workshopId`, proceder a migración.

---

## 2. Estrategia de Migración

### Opción A: Migración Suave (Recomendado)
```
1. Añadir taller predeterminado "Taller Principal" a todos los documentos
2. Mantener datos en Firebase tal cual (sin reorganizar)
3. Estructura plana con workshopId
4. Usar queries ordenadas por workshopId
```

### Opción B: Migración Completa
```
1. Backup total
2. Usar Firebase Admin SDK
3. Script que reorganiza datos
4. Estructura anidada: workshops/{tallerID}/products/
```

**Se usará Opción A (más segura)**

---

## 3. Script de Migración Node.js

### 3.1 Requisitos
```bash
npm install firebase-admin
```

### 3.2 Crear archivo: `migration/migrateToMultiTenant.js`

```javascript
/**
 * Script de migración a Multi-Tenant
 * Uso: node migrateToMultiTenant.js
 * 
 * ⚠️ BACKUP ANTES DE EJECUTAR
 */

const admin = require('firebase-admin');
const serviceAccount = require('../path/to/serviceAccountKey.json');

// Inicializar
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://powercar-603c3-default-rtdb.firebaseio.com/'
});

const db = admin.database();

// Constantes
const DEFAULT_WORKSHOP = 'Taller Principal';
const COLLECTIONS = [
  'products',
  'services',
  'appointments',
  'users',
  'orders',
  'chat',
  'onlineUsers'
];

/**
 * Migrar una colección: Agregar workshopId a documentos sin él
 */
async function migrateCollection(collectionName) {
  console.log(`\n📦 Migrando ${collectionName}...`);
  
  try {
    const snapshot = await db.ref(collectionName).once('value');
    
    if (!snapshot.exists()) {
      console.log(`  ⚠️  ${collectionName} no existe`);
      return { success: true, migrated: 0, skipped: 0 };
    }

    const data = snapshot.val();
    let migratedCount = 0;
    let skippedCount = 0;

    for (const [docId, docData] of Object.entries(data)) {
      if (!docData) continue;

      // Si ya tiene workshopId, saltar
      if (docData.workshopId) {
        skippedCount++;
        continue;
      }

      // Agregar workshopId por defecto
      await db.ref(`${collectionName}/${docId}/workshopId`).set(DEFAULT_WORKSHOP);
      migratedCount++;

      if ((migratedCount + skippedCount) % 10 === 0) {
        console.log(`  ✓ Procesados: ${migratedCount + skippedCount}`);
      }
    }

    console.log(`  ✅ ${collectionName}: ${migratedCount} migrados, ${skippedCount} ya existían`);
    return { success: true, migrated: migratedCount, skipped: skippedCount };
  } catch (error) {
    console.error(`  ❌ Error en ${collectionName}:`, error);
    return { success: false, error: error.message };
  }
}

/**
 * Crear registros de "workshops"
 */
async function createWorkshopsRegistry() {
  console.log(`\n🏢 Creando registry de workshops...`);
  
  try {
    // Crear entrada para taller principal
    const workshopData = {
      name: DEFAULT_WORKSHOP,
      createdAt: new Date().toISOString(),
      createdBy: 'system_migration',
      config: {
        city: 'Por Definir',
        address: 'Por Definir',
        phone: 'Por Definir'
      }
    };

    await db.ref(`workshops/${DEFAULT_WORKSHOP}`).set(workshopData);
    console.log(`  ✅ Workshop "${DEFAULT_WORKSHOP}" creado`);
  } catch (error) {
    console.error(`  ❌ Error creando workshop:`, error);
    return false;
  }
}

/**
 * Actualizar usuarios con estructura de workshops
 */
async function migrateUsers() {
  console.log(`\n👥 Migrando estructura de usuarios...`);
  
  try {
    const snapshot = await db.ref('registeredUsers').once('value');
    
    if (!snapshot.exists()) {
      console.log(`  ⚠️  No hay usuarios registrados`);
      return;
    }

    const users = snapshot.val();
    let migratedCount = 0;

    for (const [username, userData] of Object.entries(users)) {
      if (!userData) continue;

      // Si no tiene workshops object, crear uno
      if (!userData.workshops) {
        const role = userData.role || 'user';
        const workshopsObj = {
          [DEFAULT_WORKSHOP]: role
        };

        await db.ref(`registeredUsers/${username}/workshops`).set(workshopsObj);
        migratedCount++;

        if (migratedCount % 5 === 0) {
          console.log(`  ✓ Usuarios procesados: ${migratedCount}`);
        }
      }

      // Crear currentWorkshop
      await db.ref(`registeredUsers/${username}/currentWorkshop`).set(DEFAULT_WORKSHOP);
    }

    console.log(`  ✅ ${migratedCount} usuarios actualizados con estructura multi-taller`);
  } catch (error) {
    console.error(`  ❌ Error en migrateUsers:`, error);
  }
}

/**
 * Ejecutar migración completa
 */
async function runMigration() {
  console.log('🚀 Iniciando migración a Multi-Tenant...\n');
  console.log(`📍 Taller por defecto: "${DEFAULT_WORKSHOP}"`);
  console.log(`⚠️  Asegúrate de tener un BACKUP antes de continuar\n`);

  const startTime = Date.now();

  try {
    // Paso 1: Crear workshops registry
    await createWorkshopsRegistry();

    // Paso 2: Migrar colecciones
    const results = {};
    for (const collection of COLLECTIONS) {
      results[collection] = await migrateCollection(collection);
    }

    // Paso 3: Migrar usuarios
    await migrateUsers();

    // Resumen
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n✅ Migración completada en ${duration}s`);
    console.log('\n📊 Resumen:');
    console.log(JSON.stringify(results, null, 2));

    console.log(`\n✨ Próximos pasos:`);
    console.log(`1. Verificar datos en Firebase Console`);
    console.log(`2. Iniciar la app y probar login`);
    console.log(`3. Validar que los datos aparecen filtrados por taller`);

  } catch (error) {
    console.error('❌ Error fatal durante migración:', error);
  } finally {
    process.exit(0);
  }
}

// Ejecutar
runMigration();
```

### 3.3 Descargar Service Account Key

1. Ir a: Firebase Console → Proyecto → Project Settings
2. Tab "Service Accounts"
3. Click "Generate New Private Key"
4. Guardar como: `migration/serviceAccountKey.json`

### 3.4 Ejecutar Migración

```bash
# Crear carpeta
mkdir migration

# Copiar script
cp migrateToMultiTenant.js migration/

# Descargar Key (manual desde Firebase Console)

# Ejecutar
node migration/migrateToMultiTenant.js
```

---

## 4. Validación Post-Migración

### 4.1 Verificación Manual en Firebase Console

```
1. products/prod_001 → debe tener workshopId: "Taller Principal"
2. services/srv_001 → debe tener workshopId: "Taller Principal"
3. appointments/apt_001 → debe tener workshopId: "Taller Principal"
4. registeredUsers/usuario1/workshops → { "Taller Principal": "admin" }
5. registeredUsers/usuario1/currentWorkshop → "Taller Principal"
6. workshops/Taller Principal → { name, createdAt, config }
```

### 4.2 Query de Validación en Firebase CLI

```bash
# Verificar que existen workshops
firebase database:get workshops

# Verificar estructura de usuarios
firebase database:get registeredUsers/usuario1

# Verificar workshopId en productos
firebase database:get products --limit=2
```

---

## 5. Rollback (Si algo falla)

```bash
# Restaurar desde backup
firebase database:update / < backup_YYYYMMDD_HHMMSS.json

# O desde Firebase Console: Restore
```

---

## 6. Checklist Pre-Implementación

- [ ] Backup completo descargado
- [ ] Service Account Key obtenida
- [ ] Script de migración preparado
- [ ] Datos validados (estructura correcta)
- [ ] Node.js v14+ instalado
- [ ] firebase-admin instalado
- [ ] TODO LISTO - Ejecutar migración

---

## 7. Después de Migración

### 7.1 En la app

1. ✅ WorkshopContext.js listo
2. ✅ workshopFilters.js listo
3. ✅ constants.js listo
4. ⏳ Fase 2: Modificar LoginScreen
5. ⏳ Fase 3: Adaptar HomeScreen

### 7.2 Reglas de Seguridad a Aplicar

```json
{
  "rules": {
    "products": {
      "$productId": {
        ".read": "root.child('registeredUsers').child(auth.uid).child('currentWorkshop').val() === 
                 root.child('products').child($productId).child('workshopId').val()"
      }
    }
  }
}
```

---

## 8. Soporte

Si tienes dudas o encuentras problemas:
- Revisar logs del script
- Consultar Firebase Documentation
- Usar Firebase Console para inspeccionar datos

**Status:** 🟢 Listo para ejecutar
