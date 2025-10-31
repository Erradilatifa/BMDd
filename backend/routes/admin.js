const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order'); // ✅ AJOUT: Modèle Order
const ContactLead = require('../models/ContactLead');
const { protect, restrictTo } = require('../controllers/authController');

const router = express.Router();

// 🔹 GESTION DES CLIENTS

// Route pour récupérer tous les clients (admin seulement)
router.get('/clients', protect, restrictTo('admin'), async (req, res) => {
  try {
    const clients = await User.find({ role: 'user' }).select('-password');
    
    res.status(200).json({
      status: 'success',
      results: clients.length,
      data: {
        clients
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des clients',
      error: error.message
    });
  }
});

// 🔹 GESTION DES CONTACTS (Contact Leads)

// Lister les leads de contact avec pagination et filtres
router.get('/contact-leads', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, q } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { subject: { $regex: q, $options: 'i' } },
      ];
    }

    const leads = await ContactLead.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ContactLead.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      results: leads.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: { leads },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des leads',
      error: error.message,
    });
  }
});

// Mettre à jour le statut d'un lead
router.patch('/contact-leads/:id/status', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['new', 'in_progress', 'resolved', 'archived'];
    if (!valid.includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Statut invalide' });
    }

    const lead = await ContactLead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!lead) {
      return res.status(404).json({ status: 'error', message: 'Lead non trouvé' });
    }

    res.status(200).json({ status: 'success', data: { lead } });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour du statut du lead',
      error: error.message,
    });
  }
});

// Supprimer un lead
router.delete('/contact-leads/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const lead = await ContactLead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ status: 'error', message: 'Lead non trouvé' });
    }
    res.status(200).json({ status: 'success', message: 'Lead supprimé avec succès' });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la suppression du lead',
      error: error.message,
    });
  }
});

// Route pour créer un nouveau client
router.post('/clients', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { name, email, password, boutique, telephone, ville, role } = req.body;
    
    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Un utilisateur avec cet email existe déjà'
      });
    }
    
    // Créer le nouveau client
    const newClient = await User.create({
      name,
      email,
      password,
      boutique,
      telephone,
      ville,
      role: role || 'user'
    });
    
    // Retourner le client sans le mot de passe
    newClient.password = undefined;
    
    res.status(201).json({
      status: 'success',
      message: 'Client créé avec succès',
      data: {
        client: newClient
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la création du client',
      error: error.message
    });
  }
});

// Route pour mettre à jour un client
router.patch('/clients/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { name, email, boutique, telephone, ville, role, password } = req.body;
    
    // Construire l'objet de mise à jour
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (boutique) updateData.boutique = boutique;
    if (telephone) updateData.telephone = telephone;
    if (ville) updateData.ville = ville;
    if (role) updateData.role = role;
    
    // Si un nouveau mot de passe est fourni, le hacher
    if (password) {
      const bcrypt = require('bcryptjs');
      updateData.password = await bcrypt.hash(password, 12);
    }
    
    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (email) {
      const existingUser = await User.findOne({ 
        email, 
        _id: { $ne: req.params.id } 
      });
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Cet email est déjà utilisé par un autre utilisateur'
        });
      }
    }
    
    const updatedClient = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    ).select('-password');
    
    if (!updatedClient) {
      return res.status(404).json({
        status: 'error',
        message: 'Client non trouvé'
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Client mis à jour avec succès',
      data: {
        client: updatedClient
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour du client',
      error: error.message
    });
  }
});

// Route pour supprimer un client
router.delete('/clients/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const deletedClient = await User.findByIdAndDelete(req.params.id);
    
    if (!deletedClient) {
      return res.status(404).json({
        status: 'error',
        message: 'Client non trouvé'
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Client supprimé avec succès'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la suppression du client',
      error: error.message
    });
  }
});

// 🔹 GESTION DES COMMANDES - ✅ NOUVEAU

// Récupérer toutes les commandes
router.get('/orders', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 10, status, phone } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (phone) filter.recipientPhone = { $regex: phone, $options: 'i' };
    
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Order.countDocuments(filter);
    
    res.status(200).json({
      status: 'success',
      results: orders.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: {
        orders
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des commandes',
      error: error.message
    });
  }
});

// Récupérer une commande spécifique
router.get('/orders/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Commande non trouvée'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération de la commande',
      error: error.message
    });
  }
});

// Mettre à jour une commande complète
router.patch('/orders/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const {
      recipientPhone,
      recipientName,
      deliveryAddress,
      city,
      packageType,
      weight,
      status
    } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Commande non trouvée'
      });
    }
    
    // Mettre à jour les champs fournis
    if (recipientPhone) order.recipientPhone = recipientPhone;
    if (recipientName) order.recipientName = recipientName;
    if (deliveryAddress) order.deliveryAddress = deliveryAddress;
    if (city) order.city = city;
    if (packageType) order.packageType = packageType;
    if (weight) order.weight = weight;
    
    // Si le statut change, ajouter à l'historique
    if (status && status !== order.status) {
      const validStatuses = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          status: 'error',
          message: 'Statut invalide'
        });
      }
      
      order.status = status;
      order.statusHistory.push({
        status: status,
        timestamp: new Date(),
        note: `Statut mis à jour: ${status}`
      });
    }
    
    order.lastUpdate = new Date();
    await order.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Commande mise à jour avec succès',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour de la commande',
      error: error.message
    });
  }
});

// Mettre à jour le statut d'une commande uniquement
router.patch('/orders/:id/status', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { status, note } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Statut invalide'
      });
    }
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Commande non trouvée'
      });
    }
    
    // Mettre à jour le statut
    order.status = status;
    order.lastUpdate = new Date();
    order.statusHistory.push({
      status: status,
      timestamp: new Date(),
      note: note || `Statut mis à jour: ${status}`
    });
    
    await order.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Statut de commande mis à jour avec succès',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
});

// Créer une nouvelle commande (admin)
router.post('/orders', protect, restrictTo('admin'), async (req, res) => {
  try {
    const {
      recipientPhone,
      recipientName,
      deliveryAddress,
      city,
      packageType,
      weight,
      status = 'confirmed'
    } = req.body;
    
    // Générer un numéro de commande unique
    const orderNumber = 'BMD-' + Date.now();
    
    const newOrder = new Order({
      orderNumber,
      recipientPhone,
      recipientName,
      deliveryAddress,
      city,
      packageType,
      weight,
      status,
      statusHistory: [{
        status: status,
        note: 'Commande créée par admin'
      }]
    });
    
    await newOrder.save();
    
    res.status(201).json({
      status: 'success',
      message: 'Commande créée avec succès',
      data: {
        order: newOrder
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la création de la commande',
      error: error.message
    });
  }
});

// Supprimer une commande
router.delete('/orders/:id', protect, restrictTo('admin'), async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Commande non trouvée'
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Commande supprimée avec succès'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la suppression de la commande',
      error: error.message
    });
  }
});

// 🔹 STATISTIQUES - ✅ NOUVEAU

// Récupérer les statistiques générales
router.get('/stats', protect, restrictTo('admin'), async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalClients = await User.countDocuments({ role: 'user' });
    
    const ordersByStatus = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.status(200).json({
      status: 'success',
      data: {
        totalOrders,
        totalClients,
        ordersByStatus,
        recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
});

// 🔹 RECHERCHE AVANCÉE - ✅ NOUVEAU

// Rechercher des commandes par téléphone ou nom
router.get('/search', protect, restrictTo('admin'), async (req, res) => {
  try {
    const { q, type = 'all' } = req.query;
    
    if (!q) {
      return res.status(400).json({
        status: 'error',
        message: 'Terme de recherche requis'
      });
    }
    
    let searchFilter = {};
    
    if (type === 'phone') {
      searchFilter.recipientPhone = { $regex: q, $options: 'i' };
    } else if (type === 'name') {
      searchFilter.recipientName = { $regex: q, $options: 'i' };
    } else {
      searchFilter = {
        $or: [
          { recipientPhone: { $regex: q, $options: 'i' } },
          { recipientName: { $regex: q, $options: 'i' } },
          { orderNumber: { $regex: q, $options: 'i' } }
        ]
      };
    }
    
    const orders = await Order.find(searchFilter)
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.status(200).json({
      status: 'success',
      results: orders.length,
      data: {
        orders
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la recherche',
      error: error.message
    });
  }
});

module.exports = router;