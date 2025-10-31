# API Client Management - Fixed Endpoints

## Problem Fixed
The admin dashboard was losing data on refresh because the backend was missing CREATE and UPDATE endpoints for clients. Now all CRUD operations persist to MongoDB correctly.

---

## Client Endpoints (All require Admin Auth)

### 1. **GET /api/admin/clients**
Fetch all clients
```json
Response:
{
  "status": "success",
  "results": 5,
  "data": {
    "clients": [...]
  }
}
```

---

### 2. **POST /api/admin/clients** ✅ NEW
Create a new client
```json
Request Body:
{
  "name": "Client Name",
  "email": "client@example.com",
  "password": "password123",
  "boutique": "Shop Name",
  "telephone": "0600000000",
  "ville": "Casablanca",
  "role": "user" // optional, defaults to 'user'
}

Response (201):
{
  "status": "success",
  "message": "Client créé avec succès",
  "data": {
    "client": {
      "_id": "...",
      "name": "Client Name",
      "email": "client@example.com",
      ...
    }
  }
}
```

**Validations:**
- ✅ Checks if email already exists
- ✅ Password is automatically hashed
- ✅ All required fields validated

---

### 3. **PATCH /api/admin/clients/:id** ✅ NEW
Update an existing client
```json
Request Body (all fields optional):
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "password": "newpassword", // optional
  "boutique": "Updated Shop",
  "telephone": "0611111111",
  "ville": "Rabat",
  "role": "admin"
}

Response (200):
{
  "status": "success",
  "message": "Client mis à jour avec succès",
  "data": {
    "client": {
      "_id": "...",
      "name": "Updated Name",
      ...
    }
  }
}
```

**Validations:**
- ✅ Checks email uniqueness (excluding current user)
- ✅ Password is hashed if provided
- ✅ Returns 404 if client not found

---

### 4. **DELETE /api/admin/clients/:id**
Delete a client
```json
Response (200):
{
  "status": "success",
  "message": "Client supprimé avec succès"
}
```

---

## Order Endpoints (Updated)

### **PATCH /api/admin/orders/:id** ✅ NEW
Update complete order details (not just status)
```json
Request Body (all fields optional):
{
  "recipientPhone": "0600000000",
  "recipientName": "New Name",
  "deliveryAddress": "New Address",
  "city": "New City",
  "packageType": "Documents",
  "weight": 2.5,
  "status": "confirmed" // also updates status history
}

Response (200):
{
  "status": "success",
  "message": "Commande mise à jour avec succès",
  "data": {
    "order": {...}
  }
}
```

### **PATCH /api/admin/orders/:id/status**
Update only the order status (existing route)

---

## Frontend Integration

Update your API calls in the admin dashboard:

```javascript
// CREATE CLIENT
const createClient = async (clientData) => {
  const response = await fetch('http://localhost:5000/api/admin/clients', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(clientData)
  });
  return response.json();
};

// UPDATE CLIENT
const updateClient = async (id, updates) => {
  const response = await fetch(`http://localhost:5000/api/admin/clients/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(updates)
  });
  return response.json();
};

// DELETE CLIENT
const deleteClient = async (id) => {
  const response = await fetch(`http://localhost:5000/api/admin/clients/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.json();
};
```

---

## Testing

Test the new endpoints:

```bash
# Create a client
curl -X POST http://localhost:5000/api/admin/clients \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Test Client",
    "email": "test@example.com",
    "password": "test123",
    "boutique": "Test Shop",
    "telephone": "0600000000",
    "ville": "Casablanca"
  }'

# Update a client
curl -X PATCH http://localhost:5000/api/admin/clients/CLIENT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"ville": "Rabat"}'
```

---

## What Changed

### Before ❌
- GET /api/admin/clients ✅
- POST /api/admin/clients ❌ (missing)
- PATCH /api/admin/clients/:id ❌ (missing)
- DELETE /api/admin/clients/:id ✅

**Result:** Data not saved to database, lost on refresh

### After ✅
- GET /api/admin/clients ✅
- POST /api/admin/clients ✅ (added)
- PATCH /api/admin/clients/:id ✅ (added)
- DELETE /api/admin/clients/:id ✅

**Result:** All changes persist to MongoDB correctly
