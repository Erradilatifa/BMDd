require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();

// ✅ Configuration CORS corrigée
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:8080', 'http://localhost:8081', 'http://localhost:5000'],
  credentials: true
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ SERVIR LES FICHIERS STATIQUES POUR LE DASHBOARD
app.use(express.static('public'));

// Connexion à MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bmd_database', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connecté à MongoDB'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Import des routes
const authRoutes = require('./routes/auth');
const trackRoutes = require('./routes/track');
const adminRoutes = require('./routes/admin');
const contactRoutes = require('./routes/contact');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', trackRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact-leads', contactRoutes);

// ✅ ROUTE POUR LE DASHBOARD ADMIN
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ✅ ROUTE DE TEST DASHBOARD
app.get('/dashboard', (req, res) => {
  res.json({ 
    message: '✅ Dashboard route fonctionne!',
    dashboard_url: 'http://localhost:5000/admin'
  });
});

// Route pour la page d'accueil de l'API
app.get('/', (req, res) => {
  res.json({
    message: '🚀 API BMD Delivery Service',
    version: '1.0.0',
    status: 'online',
    timestamp: new Date().toISOString(),
    endpoints: {
      test: 'GET /api/test',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      track: 'GET /api/orders/track?phone=XXXXXXXX',
      admin: 'GET /api/admin/orders',
      users: 'GET /api/users (dev only)',
      dashboard: 'GET /admin'
    }
  });
});

// Route de test
app.get('/api/test', (req, res) => {
  res.json({ 
    message: '✅ API BMD fonctionne!',
    timestamp: new Date().toISOString()
  });
});

// Route de test pour le suivi
app.get('/api/orders/test', (req, res) => {
  res.json({ 
    message: '✅ Module suivi commandes fonctionne!',
    endpoints: {
      track: 'GET /api/orders/track?phone=0706077312',
      all_orders: 'GET /api/admin/orders'
    }
  });
});

// Route temporaire pour voir les utilisateurs
app.get('/api/users', async (req, res) => {
  try {
    const User = require('./models/User');
    const users = await User.find().select('-password');
    res.json({
      status: 'success',
      count: users.length,
      data: { users }
    });
  } catch (error) {
    console.error('Erreur récupération users:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des utilisateurs'
    });
  }
});

// Route temporaire pour voir les commandes
app.get('/api/admin/all-orders', async (req, res) => {
  try {
    const Order = require('./models/Order');
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({
      status: 'success',
      count: orders.length,
      data: { orders }
    });
  } catch (error) {
    console.error('Erreur récupération commandes:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des commandes'
    });
  }
});

// Route pour créer une commande de test
app.post('/api/admin/orders/test', async (req, res) => {
  try {
    const Order = require('./models/Order');
    
    const testOrder = new Order({
      orderNumber: 'BMD-' + Date.now(),
      recipientPhone: '0706077312',
      recipientName: 'Client Test',
      deliveryAddress: '123 Rue Test, Casablanca',
      city: 'Casablanca',
      packageType: 'Documents',
      weight: 1.5,
      status: 'confirmed',
      statusHistory: [
        { 
          status: 'confirmed', 
          note: 'Commande créée pour test' 
        }
      ]
    });

    await testOrder.save();

    res.json({
      status: 'success',
      message: 'Commande test créée',
      data: { order: testOrder }
    });
  } catch (error) {
    console.error('Erreur création commande test:', error);
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la création de la commande test'
    });
  }
});

// Gestion des routes non trouvées
app.all('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} non trouvée`
  });
});

// ✅ CORRECTION : PORT 5000 au lieu de 5001
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📱 API disponible sur: http://localhost:${PORT}`);
  console.log(`📦 Module suivi: http://localhost:${PORT}/api/orders/test`);
  console.log(`👤 Module admin: http://localhost:${PORT}/api/admin/orders`);
  console.log(`🌐 Dashboard: http://localhost:${PORT}/admin`);
  console.log(`🔧 Test Dashboard: http://localhost:${PORT}/dashboard`);
});