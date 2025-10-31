// src/services/api.js
const API_BASE_URL = 'http://localhost:5000/api';

// ==================== GESTION DES CLIENTS ====================

// Fonction pour récupérer tous les clients
export const fetchClients = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/clients`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des clients');
    }

    const data = await response.json();
    return data.data.clients;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

// Fonction pour supprimer un client
export const deleteClient = async (clientId) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/clients/${clientId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la suppression du client');
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

// ==================== GESTION DES COMMANDES ====================

// Récupérer toutes les commandes
export const fetchOrders = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/orders`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des commandes');
    }

    const data = await response.json();
    return data.data.orders;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

// Créer une commande de test
export const createTestOrder = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/orders/test`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la création de la commande test');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

// ==================== SUIVI DES COMMANDES (PUBLIC) ====================

// Suivre une commande par numéro de téléphone (sans authentification)
export const trackOrderByPhone = async (phone) => {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/track?phone=${phone}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Aucune commande trouvée pour ce numéro');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

// ==================== STATISTIQUES ====================

// Récupérer les statistiques
export const fetchStats = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/admin/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des statistiques');
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

// ==================== TEST API ====================

// Tester la connexion API
export const testAPI = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/test`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('API non disponible');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};