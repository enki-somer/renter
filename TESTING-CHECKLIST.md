# 🧪 Comprehensive Testing Checklist

## Automated Testing

### 1. Run Database Tests
```bash
cd apps/backend
npm run test-db
```
**Expected**: ✅ All database connections and schema validation pass

### 2. Run Complete API Test Suite
```bash
npm run test-api
```
**Expected**: ✅ All CRUD operations work, identifies unit creation issue

---

## Manual Frontend Testing

### 3. Homepage Testing
- [ ] Visit `http://localhost:3000`
- [ ] ✅ Arabic RTL layout displays correctly
- [ ] ✅ API health status shows (green/red indicators)
- [ ] ✅ Navigation cards are clickable
- [ ] ✅ "إدارة المباني" button works

### 4. Buildings Page Testing (`/buildings`)
- [ ] ✅ Buildings list loads (may be empty initially)
- [ ] ✅ "إضافة مبنى جديد" button opens form
- [ ] ✅ Create building form validation works
- [ ] ✅ Can create building with Arabic/English names
- [ ] ✅ Building appears in grid after creation
- [ ] ✅ Edit button opens form with existing data
- [ ] ✅ Delete button shows confirmation dialog
- [ ] ✅ "عرض" button navigates to building details

### 5. Building Detail Page Testing (`/buildings/{id}`)
- [ ] ✅ Building header shows name and address
- [ ] ✅ Stats cards show correct counts
- [ ] ✅ "إضافة طابق" button opens floor form
- [ ] ✅ Can create floors with custom numbers
- [ ] ✅ Floor appears in list after creation
- [ ] ✅ "إضافة وحدة" button opens unit form
- [ ] ❌ **ISSUE**: Unit creation may fail here
- [ ] ✅ Visual floor editor displays
- [ ] ✅ Units appear as draggable boxes
- [ ] ✅ Can drag units to reposition
- [ ] ✅ Unit positions save automatically
- [ ] ✅ Click unit to select/deselect
- [ ] ✅ Delete unit button works

---

## API Endpoint Testing (Manual)

### 6. Building Endpoints
```bash
# GET all buildings
curl http://localhost:5000/api/buildings

# POST create building
curl -X POST http://localhost:5000/api/buildings \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Building","name_ar":"مبنى تجريبي","total_floors":2}'

# GET building details
curl http://localhost:5000/api/buildings/{id}/details
```

### 7. Floor Endpoints
```bash
# POST create floor
curl -X POST http://localhost:5000/api/floors \
  -H "Content-Type: application/json" \
  -d '{"building_id":"uuid","floor_number":1,"total_units":4}'

# GET floors by building
curl http://localhost:5000/api/buildings/{id}/floors
```

### 8. Unit Endpoints (Focus on debugging)
```bash
# POST create unit - THIS IS WHERE THE ISSUE IS
curl -X POST http://localhost:5000/api/units \
  -H "Content-Type: application/json" \
  -d '{
    "floor_id":"uuid",
    "building_id":"uuid", 
    "unit_number":"101",
    "unit_type":"apartment",
    "unit_type_ar":"شقة"
  }'
```

---

## Performance Testing

### 9. Load Testing
- [ ] Create 10+ buildings rapidly
- [ ] Create 5+ floors per building
- [ ] Create 10+ units per floor
- [ ] Test drag-and-drop with many units
- [ ] Check database query performance

### 10. Mobile Responsiveness
- [ ] Test on mobile browser (iPhone/Android view)
- [ ] ✅ Arabic text displays correctly on mobile
- [ ] ✅ Touch interactions work for drag-and-drop
- [ ] ✅ Forms are usable on mobile
- [ ] ✅ Navigation works on small screens

---

## Production Readiness Checklist

### 11. Security
- [ ] ✅ API rate limiting works
- [ ] ✅ Input validation prevents SQL injection
- [ ] ✅ CORS configured correctly
- [ ] ✅ Error messages don't expose sensitive data

### 12. Error Handling
- [ ] ✅ Database connection failures handled gracefully
- [ ] ✅ API errors show user-friendly messages
- [ ] ✅ Loading states display during operations
- [ ] ✅ Network errors handled in frontend

### 13. Data Integrity
- [ ] ✅ Foreign key constraints work
- [ ] ✅ Cascade deletes work properly
- [ ] ✅ Arabic text stored/retrieved correctly
- [ ] ✅ Unit positions persist accurately

---

## Issue Identification

### Known Issues to Test:
1. **Unit Creation Problem** - Focus on this
   - Check form validation
   - Verify API payload
   - Check database constraints
   - Test foreign key relationships

2. **Database Connection** 
   - Ensure .env file is loaded
   - Verify PostgreSQL is running
   - Check connection credentials

3. **Arabic RTL Issues**
   - Test text direction
   - Verify font loading
   - Check form layouts

---

## Test Results Template

```
## Test Results - [Date]

### Automated Tests
- Database: ✅ PASS / ❌ FAIL
- API Suite: ✅ PASS / ❌ FAIL

### Manual Tests
- Homepage: ✅ PASS / ❌ FAIL
- Buildings CRUD: ✅ PASS / ❌ FAIL  
- Visual Editor: ✅ PASS / ❌ FAIL
- Unit Creation: ❌ FAIL - [Error details]

### Issues Found:
1. [Issue description]
2. [Issue description]

### Production Ready: YES / NO
```

---

**Run the automated tests first, then work through the manual checklist systematically!** 🚀
