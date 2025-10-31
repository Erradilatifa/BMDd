const express = require('express');
const router = express.Router();
const { trackOrderByPhone, getOrdersByPhone } = require('../controllers/trackController');

// Route publique pour le suivi
router.get('/track', trackOrderByPhone);

// Route admin pour voir toutes les commandes d'un numéro
router.get('/admin/orders/:phone', getOrdersByPhone);

module.exports = router;