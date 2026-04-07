# Firebase Security Rules Setup Guide 🔐

**Date:** 27-Mar-2026  
**Purpose:** Step-by-step guide to apply multi-tenant security rules  
**Status:** Ready to Deploy

---

## Quick Start

Your PowerCar app is now **60% complete** with multi-tenant support. To secure it:

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Open your project → Realtime Database → Rules tab
3. Copy rules from `PHASE_6_VALIDATION.md`
4. Publish rules
5. Done! ✅

---

## Step-by-Step Setup

### Step 1: Access Firebase Console

```
1. Open: https://console.firebase.google.com
2. Select your PowerCar project
3. Left sidebar → Realtime Database
4. Click "Rules" tab at the top
```

### Step 2: Backup Current Data

**Before applying rules, backup your data:**

```
1. In Realtime Database menu → More options (⋮)
2. Select "Backup and Restore"
3. Click "Set up backups"
4. Follow the prompts
5. Create backup in Google Cloud Storage
```

### Step 3: Verify All Records Have workshopId

**Check that your data is ready:**

```javascript
// Test 1: Check products have workshopId
// In Firebase Console → Database → products
// Verify each product has: { workshopId: "Taller Centro", ... }

// Test 2: Check appointments have workshopId
// In Firebase Console → Database → appointments  
// Verify each appointment has: { workshopId: "Taller Centro", ... }

// Similar for: services, orders, onlineUsers, chats, groups
```

**If records are missing workshopId:**
- Run migration script (see below)
- Or add manually via Firebase Console

### Step 4: Copy the Security Rules

```json
// From PHASE_6_VALIDATION.md
// Copy the entire JSON rules object
```

### Step 5: Apply Rules

```
1. In Firebase Console → Realtime Database → Rules tab
2. Delete all existing content
3. Paste the new rules
4. Click "Publish" button
5. Confirm changes
```

### Step 6: Test Rules in Simulator

```
1. With rules now published, go back to Rules tab
2. Click "Simulator" (below the rules editor)
3. Test different user scenarios:
   - User reading products from their workshop
   - User reading products from other workshop
   - Admin creating product
   - Non-admin trying to create product
```

---

## Testing Scenarios

### Test 1: User Reads Own Workshop Data

```
Simulator Configuration:
- Authentication: juan_mecanico
- Location: /products/prod_001
- Type: read
- Simulation Data (if needed):
  registeredUsers/juan_mecanico/workshops/Taller Centro = mechanic
  products/prod_001/workshopId = Taller Centro

Expected Result: ✅ ALLOWED
```

### Test 2: User Cannot Read Other Workshop

```
Simulator Configuration:
- Authentication: juan_mecanico
- Location: /products/prod_002
- Type: read
- Simulation Data:
  registeredUsers/juan_mecanico/workshops/Taller Centro = mechanic
  (juan_mecanico does NOT have access to Taller Norte)
  products/prod_002/workshopId = Taller Norte

Expected Result: ❌ DENIED (Permission denied)
```

### Test 3: Non-Admin Cannot Write

```
Simulator Configuration:
- Authentication: user_123
- Location: /products
- Type: write
- Data to write: { workshopId: "Taller Centro", name: "Oil", price: "50" }
- Simulation Data:
  registeredUsers/user_123/workshops/Taller Centro = user
  (NOT admin)

Expected Result: ❌ DENIED (Only admins can write)
```

### Test 4: Admin Can Write

```
Simulator Configuration:
- Authentication: admin_001
- Location: /products
- Type: write
- Data to write: { workshopId: "Taller Centro", name: "Oil", price: "50" }
- Simulation Data:
  registeredUsers/admin_001/workshops/Taller Centro = admin

Expected Result: ✅ ALLOWED
```

---

## Migration Script

**If your records don't have workshopId, use this script:**

```javascript
// This script adds workshopId to existing records
// Run BEFORE applying security rules

// Option 1: Using Firebase Console (Manual)
// For each collection (products, services, appointments, etc.):
// 1. Export data as JSON
// 2. Add workshopId field to each record
// 3. Import back into Firebase

// Option 2: Using Node.js Admin SDK (Programmatic)

const admin = require('firebase-admin');
const serviceAccount = require('./path/to/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://your-project.firebaseio.com'
});

const db = admin.database();

async function migrateData() {
  const defaultWorkshop = 'Taller Principal';
  
  // Migrate products
  const productsRef = db.ref('products');
  const productsSnap = await productsRef.once('value');
  let updates = {};
  
  productsSnap.forEach(child => {
    if (!child.val().workshopId) {
      updates[`products/${child.key}/workshopId`] = defaultWorkshop;
    }
  });

  // Migrate services
  const servicesRef = db.ref('services');
  const servicesSnap = await servicesRef.once('value');
  servicesSnap.forEach(child => {
    if (!child.val().workshopId) {
      updates[`services/${child.key}/workshopId`] = defaultWorkshop;
    }
  });

  // Migrate appointments
  const appointmentsRef = db.ref('appointments');
  const appointmentsSnap = await appointmentsRef.once('value');
  appointmentsSnap.forEach(child => {
    if (!child.val().workshopId) {
      updates[`appointments/${child.key}/workshopId`] = defaultWorkshop;
    }
  });

  // Apply all updates
  await db.ref().update(updates);
  console.log('Migration complete!');
  process.exit(0);
}

migrateData().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
```

---

## Rollback Plan

**If something goes wrong:**

```
1. Rules are too restrictive and breaking app:
   - Go to Firebase Console → Realtime Database → Rules
   - Replace with previous rules
   - Click Publish
   - Test again

2. Data was corrupted:
   - Go to Backup and Restore
   - Restore from backup you created in Step 2
   - This will recover all data

3. Users cannot access their data:
   - Check workshopId values in database
   - Verify user workshopId assignments
   - Run diagnostic queries
```

---

## Common Issues & Solutions

### Issue 1: "Permission denied for /products"

**Cause:** Record doesn't have workshopId

**Solution:**
```sql
1. Check if record has workshopId field
2. If missing, add it: workshopId = "Taller Principal"
3. Re-run migration script
```

### Issue 2: "Admin cannot create products"

**Cause:** User workshopId/role mapping is wrong

**Solution:**
```sql
1. Verify in registeredUsers/{userId}/workshops/{workshopId} = "admin"
2. Ensure workshopId matches the product's workshopId
3. Check typos in workshop names (case-sensitive!)
```

### Issue 3: "Rules too strict - app broken"

**Cause:** Data doesn't match rule requirements

**Solution:**
```
1. Temporarily disable rules: Set all to .read = true, .write = true
2. Identify which operation is failing
3. Adjust rule or data to match
4. Re-apply stricter rules gradually
```

### Issue 4: "Simulator shows allowed but real app denies"

**Cause:** Simulation data doesn't match real database

**Solution:**
```
1. Check actual user ID in your app (console.log auth.uid)
2. Verify actual workshopId assignments
3. Use real user ID in simulator, not test IDs
```

---

## Monitoring Rules Violations

**After deploying rules, monitor for issues:**

```
1. Firebase Console → Logs
2. Look for:
   - "Permission denied" errors increasing
   - "Invalid data" validation failures
   - Unusual access patterns
3. Filter by:
   - User ID
   - Path (e.g., /products)
   - Error type
```

---

## Performance Considerations

**After applying rules:**

1. **Add Indexes for Queries**
   - Firebase suggests indexes automatically
   - Accept suggestions when you see them
   - Improves query performance

2. **Monitor Costs**
   - Rules don't increase billing
   - More specific filters = faster queries

3. **Client-Side Filtering**
   - Rules run on server (secure)
   - App already filters by workshopId (redundant but safe)
   - This is best practice for security

---

## Verification Checklist

After deploying rules:

- [ ] Rules published successfully
- [ ] Backup created before deployment
- [ ] All records have workshopId ✅
- [ ] Users can read their own workshop data
- [ ] Users cannot read other workshop data
- [ ] Admins can create/edit products
- [ ] Non-admins cannot create/edit products
- [ ] Online users list filtered by workshop
- [ ] Chat messages filtered by workshop
- [ ] Orders filtered by workshop (admin view)
- [ ] No console errors with current users
- [ ] App functionality maintained

---

## Next Steps

1. **Deploy Rules** (You are here)
2. **Phase 7:** Run comprehensive tests
3. **Phase 8:** Performance optimization
4. **Phase 9:** User acceptance testing
5. **Phase 10:** Production deployment

---

## Support

If you need help:

1. Check PHASE_6_VALIDATION.md for detailed rule explanations
2. Review test cases in this document
3. Use Firebase Simulator to debug
4. Check Firebase logs for specific errors
5. Verify workshopId exists in all records

---

**Last Updated:** 27-Mar-2026  
**Firebase Version:** Realtime Database  
**Security Level:** Multi-Tenant Enforced ✅
