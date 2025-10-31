const Order = require('../models/Order');

exports.trackOrderByPhone = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Numéro de téléphone requis'
      });
    }

    // Nettoyer le numéro de téléphone
    const cleanPhone = phone.replace(/\s+/g, '');

    // Chercher la commande par numéro de téléphone
    const order = await Order.findOne({ 
      recipientPhone: cleanPhone 
    }).sort({ createdAt: -1 });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Aucune commande trouvée pour ce numéro de téléphone'
      });
    }

    res.status(200).json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        recipientName: order.recipientName,
        recipientPhone: order.recipientPhone,
        deliveryAddress: order.deliveryAddress,
        city: order.city,
        packageType: order.packageType,
        weight: order.weight,
        orderDate: order.orderDate,
        lastUpdate: order.lastUpdate,
        statusHistory: order.statusHistory
      }
    });

  } catch (error) {
    console.error('Erreur suivi commande:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la recherche de commande'
    });
  }
};

exports.getOrdersByPhone = async (req, res) => {
  try {
    const { phone } = req.params;

    const orders = await Order.find({ 
      recipientPhone: phone 
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders: orders
    });

  } catch (error) {
    console.error('Erreur récupération commandes:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};