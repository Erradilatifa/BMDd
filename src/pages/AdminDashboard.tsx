import { useState, useEffect } from 'react';
import { 
  Users, Search, Eye, Mail, Phone, MapPin,
  Download, Shield, RefreshCw, AlertCircle,
  X, Building, LogOut, TrendingUp, UserCheck,
  Activity, BarChart3, Calendar, Filter, MoreVertical,
  Edit, Trash2, ChevronDown, Grid, List, Plus, MessageCircle
} from 'lucide-react';
import ContactLeadsSection from '../components/ContactLeadsSection';


const AdminDashboard = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking');
  const [viewMode, setViewMode] = useState('table');
  const [filterCity, setFilterCity] = useState('all');
  const [clientOrders, setClientOrders] = useState([] as any[]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [statusUpdates, setStatusUpdates] = useState({} as Record<string, string>);
  const [deliveryStatus, setDeliveryStatus] = useState({} as Record<string, string>);
  const [activeTab, setActiveTab] = useState<'users' | 'contact-leads'>(
    'users'
  );

  // États pour le formulaire
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    telephone: '',
    ville: '',
    boutique: '',
    role: 'user'
  });

  const fetchRealClients = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.status === 'success' && data.data && data.data.users) {
          return data.data.users;
        }
      }
      throw new Error('API non disponible');
    } catch (error) {
      throw error;
    }
  };


  const loadClients = async () => {
    try {
      setError('');
      setLoading(true);
      
      try {
        const realClientsData = await fetchRealClients();
        setApiStatus('real');
        
        const formattedClients = realClientsData.map((client) => ({
          id: client._id,
          name: client.name,
          email: client.email,
          telephone: client.telephone,
          ville: client.ville,
          boutique: client.boutique,
          role: client.role,
          statut: 'actif',
          dateInscription: client.createdAt ? 
            new Date(client.createdAt).toLocaleDateString('fr-FR') : 
            '26/10/2025'
        }));
        
        setClients(formattedClients);
        setFilteredClients(formattedClients);
        
      } catch (apiError) {
        setApiStatus('error');
        setError('API non disponible - Impossible de charger les clients');
        
        setClients([]);
        setFilteredClients([]);
      }
      
    } catch (err) {
      setApiStatus('error');
      setError('Erreur de chargement des données');
      setClients([]);
      setFilteredClients([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    let filtered = clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.telephone.includes(searchTerm) ||
      client.ville.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.boutique.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterCity !== 'all') {
      filtered = filtered.filter(client => client.ville === filterCity);
    }

    setFilteredClients(filtered);
  }, [searchTerm, clients, filterCity]);

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setShowModal(true);
    // Charger les commandes de ce client
    if (client?.telephone) {
      loadClientOrders(client.telephone);
    }
  };

  const loadClientOrders = async (phone: string) => {
    try {
      setOrdersLoading(true);
      setOrderError('');
      setClientOrders([]);
      const resp = await fetch(`http://localhost:5000/api/orders/admin/orders/${encodeURIComponent(phone)}`);
      const data = await resp.json();
      if (resp.ok && data?.success && Array.isArray(data.orders)) {
        setClientOrders(data.orders);
      } else {
        setOrderError(data?.message || 'Aucune commande trouvée');
      }
    } catch (e) {
      setOrderError('Erreur de chargement');
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleOrderStatusChange = (orderId: string, value: string) => {
    setStatusUpdates(prev => ({ ...prev, [orderId]: value }));
  };

  const handleSaveOrderStatus = async (orderId: string) => {
    const newStatus = statusUpdates[orderId];
    if (!newStatus) return;
    try {
      const token = localStorage.getItem('token');
      const resp = await fetch(`http://localhost:5000/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ status: newStatus })
      });
      const result = await resp.json();
      if (resp.ok && result?.status === 'success' && result.data?.order) {
        setClientOrders(prev => prev.map((o: any) => (o._id === orderId ? result.data.order : o)));
        setSuccess('Statut mis à jour');
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setOrderError(result?.message || 'Impossible de mettre à jour');
      }
    } catch (e) {
      setOrderError('Erreur réseau');
    }
  };

  const handleAddClient = () => {
    setFormData({
      name: '',
      email: '',
      telephone: '',
      ville: '',
      boutique: '',
      role: 'user'
    });
    setShowAddModal(true);
  };

  const handleEditClient = (client) => {
    setSelectedClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      telephone: client.telephone,
      ville: client.ville,
      boutique: client.boutique,
      role: client.role
    });
    setShowEditModal(true);
  };

  const handleDeleteClient = (client) => {
    setSelectedClient(client);
    setShowDeleteModal(true);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadClients();
  };

  const handleExport = () => {
    const headers = ['Nom', 'Email', 'Téléphone', 'Boutique', 'Ville', 'Date Inscription'];
    const csvData = filteredClients.map(client => [
      client.name,
      client.email,
      client.telephone,
      client.boutique,
      client.ville,
      client.dateInscription
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `clients-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      
      if (showAddModal) {
        // Ajouter un nouveau client via l'API
        const response = await fetch('http://localhost:5000/api/admin/clients', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            ...formData,
            password: formData.telephone // Utiliser le téléphone comme mot de passe par défaut
          })
        });

        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
          setSuccess('Client ajouté avec succès');
          setShowAddModal(false);
          // Recharger la liste des clients
          await loadClients();
        } else {
          setError(data.message || 'Erreur lors de l\'ajout du client');
        }
      } else if (showEditModal) {
        // Modifier un client existant via l'API
        const response = await fetch(`http://localhost:5000/api/admin/clients/${selectedClient.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        });

        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
          setSuccess('Client modifié avec succès');
          setShowEditModal(false);
          // Recharger la liste des clients
          await loadClients();
        } else {
          setError(data.message || 'Erreur lors de la modification du client');
        }
      }
    } catch (err) {
      setError('Erreur lors de l\'opération: ' + err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:5000/api/admin/clients/${selectedClient.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (response.ok && data.status === 'success') {
        setSuccess('Client supprimé avec succès');
        setShowDeleteModal(false);
        setSelectedClient(null);
        // Recharger la liste des clients
        await loadClients();
      } else {
        setError(data.message || 'Erreur lors de la suppression du client');
        setShowDeleteModal(false);
      }
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message);
      setShowDeleteModal(false);
    }
  };

  const handleLogout = () => {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  };

  const cities = ['all', ...new Set(clients.map(c => c.ville))];

  const stats = [
    {
      label: 'Total Utilisateurs',
      value: clients.length,
      icon: Users,
      gradient: 'from-blue-500 to-cyan-500',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
      trend: '+12%'
    },
    {
      label: 'Actifs',
      value: clients.filter(c => c.statut === 'actif').length,
      icon: UserCheck,
      gradient: 'from-green-500 to-emerald-500',
      bgLight: 'bg-green-50',
      textColor: 'text-green-600',
      trend: '100%'
    },
    {
      label: 'Boutiques',
      value: new Set(clients.map(c => c.boutique)).size,
      icon: Building,
      gradient: 'from-purple-500 to-pink-500',
      bgLight: 'bg-purple-50',
      textColor: 'text-purple-600',
      trend: '+3'
    },
    {
      label: 'Villes',
      value: new Set(clients.map(c => c.ville)).size,
      icon: MapPin,
      gradient: 'from-orange-500 to-red-500',
      bgLight: 'bg-orange-50',
      textColor: 'text-orange-600',
      trend: '+2'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block mb-6">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-100 border-t-blue-600"></div>
            <Shield className="h-10 w-10 text-blue-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-slate-700 font-semibold text-xl">
            Chargement du dashboard...
          </p>
          <p className="text-slate-500 text-sm mt-2">
            Récupération des données en cours
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Main Content */}
      <div>
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
                  Dashboard Admin
                </h1>
                <p className="text-slate-500 text-sm sm:text-base">Bienvenue, gérez vos utilisateurs</p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <span 
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium ${
                    apiStatus === 'real' 
                      ? 'bg-green-100 text-green-700 border border-green-200' 
                      : 'bg-amber-100 text-amber-700 border border-amber-200'
                  }`}
                >
                  {apiStatus === 'real' ? '● API Connectée' : '● Mode Démo'}
                </span>
                <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-100 rounded-full">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">AD</span>
                  </div>
                  <span className="hidden sm:inline text-sm font-medium text-slate-700">Admin</span>
                </div>
                <button
                  onClick={() => setActiveTab(prev => prev === 'contact-leads' ? 'users' : 'contact-leads')}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    activeTab === 'contact-leads' 
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm' 
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                  }`}
                  title="Demandes de contact"
                >
                  <MessageCircle className={`h-5 w-5 ${activeTab === 'contact-leads' ? 'text-white' : 'text-blue-600'}`} />
                </button>
                {activeTab === 'contact-leads' && (
                  <button
                    onClick={() => setActiveTab('users')}
                    className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    title="Retour clients"
                  >
                    <Users className="h-4 w-4" />
                    <span className="text-sm font-medium">Clients</span>
                  </button>
                )}
                <button 
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors"
                  title="Déconnexion"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="text-sm font-medium">Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <p className="text-green-800">{success}</p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="relative bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group border border-slate-200"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
                
                <div className="relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <stat.icon className="h-7 w-7 text-white" />
                    </div>
                    <span className="flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded-full text-xs font-semibold">
                      <TrendingUp className="h-3 w-3" />
                      {stat.trend}
                    </span>
                  </div>
                  
                  <h3 className="text-4xl font-bold text-slate-900 mb-2">
                    {stat.value}
                  </h3>
                  <p className="text-slate-600 text-sm font-medium">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Barre de navigation supprimée — l'action est maintenant dans l'en-tête */}

          {/* Filters & Search */}
          {activeTab === 'users' && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-slate-200">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher un utilisateur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 h-12 border border-slate-200 focus:border-blue-500 rounded-xl bg-white text-slate-900 placeholder-slate-400 outline-none transition-colors"
                />
              </div>
              
              <div className="flex gap-3 flex-wrap">
                <select
                  value={filterCity}
                  onChange={(e) => setFilterCity(e.target.value)}
                  className="px-4 h-12 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:border-blue-500 outline-none bg-white cursor-pointer"
                >
                  <option value="all">Toutes les villes</option>
                  {cities.filter(c => c !== 'all').map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>

                <div className="flex gap-2 bg-slate-100 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      viewMode === 'table' 
                        ? 'bg-white shadow-sm text-blue-600' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <List className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      viewMode === 'grid' 
                        ? 'bg-white shadow-sm text-blue-600' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Grid className="h-5 w-5" />
                  </button>
                </div>
                
                <button 
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="h-12 px-6 bg-slate-100 text-slate-700 hover:bg-slate-200 border-0 rounded-xl transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
                </button>

                {/* Bouton Ajouter en bleu */}
                <button 
                  onClick={handleAddClient}
                  className="h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2"
                >
                  <Plus className="h-5 w-5" />
                  Ajouter
                </button>
                
                <button 
                  onClick={handleExport}
                  className="h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2"
                >
                  <Download className="h-5 w-5" />
                  Exporter
                </button>
              </div>
            </div>
          </div>
          )}

          {/* Section principale */}
          {activeTab === 'contact-leads' ? (
            <ContactLeadsSection />
          ) : (
            viewMode === 'table' ? (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Utilisateurs ({filteredClients.length})
                    </h2>
                    <div className="text-sm text-slate-500">
                      Mis à jour: {new Date().toLocaleTimeString('fr-FR')}
                    </div>
                  </div>
                </div>
                
                {filteredClients.length === 0 ? (
                  <div className="p-16 text-center">
                    <div className="inline-flex p-4 rounded-full bg-slate-100 mb-4">
                      <Users className="h-12 w-12 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      Aucun utilisateur trouvé
                    </h3>
                    <p className="text-slate-500">
                      {searchTerm ? 'Essayez avec d\'autres termes de recherche' : 'Aucun utilisateur inscrit'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Utilisateur
                          </th>
                          <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Boutique
                          </th>
                          <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Ville
                          </th>
                          <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Inscription
                          </th>
                          <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {filteredClients.map((client) => (
                          <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                                  <span className="text-white font-semibold text-sm">
                                    {client.name.split(' ').map(n => n[0]).join('')}
                                  </span>
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-900 text-base">{client.name}</div>
                                  <div className="text-xs text-slate-500">ID: {client.id.substring(0, 8)}...</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="space-y-1">
                                <div className="text-sm text-slate-900">{client.email}</div>
                                <div className="text-sm text-slate-500">{client.telephone}</div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="text-sm font-medium text-slate-900">{client.boutique}</div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-sm text-slate-700">
                                <MapPin className="h-4 w-4" />
                                {client.ville}
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="text-sm text-slate-500">{client.dateInscription}</div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleViewClient(client)}
                                  className="inline-flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Voir"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleEditClient(client)}
                                  className="inline-flex items-center gap-2 px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Modifier"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteClient(client)}
                                  className="inline-flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Supprimer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredClients.map((client) => (
                  <div 
                    key={client.id}
                    className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm">
                        <span className="text-white font-bold text-lg">
                          {client.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 border border-green-200 rounded-full text-xs font-medium">
                        Actif
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">{client.name}</h3>
                    <p className="text-sm text-slate-500 mb-4">{client.boutique}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail className="h-4 w-4" />
                        {client.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Phone className="h-4 w-4" />
                        {client.telephone}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4" />
                        {client.ville}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewClient(client)}
                        className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border-0 rounded-xl transition-colors text-sm font-medium flex items-center justify-center gap-1"
                      >
                        <Eye className="h-4 w-4" />
                        Voir
                      </button>
                      <button
                        onClick={() => handleEditClient(client)}
                        className="flex-1 px-3 py-2 bg-green-100 text-green-700 hover:bg-green-200 border-0 rounded-xl transition-colors text-sm font-medium flex items-center justify-center gap-1"
                      >
                        <Edit className="h-4 w-4" />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDeleteClient(client)}
                        className="flex-1 px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 border-0 rounded-xl transition-colors text-sm font-medium flex items-center justify-center gap-1"
                      >
                        <Trash2 className="h-4 w-4" />
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </main>
      </div>

      {/* Modal Détails */}
      {showModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-2">
                    {selectedClient.name}
                  </h3>
                  <p className="text-slate-500">Détails du profil utilisateur</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <X className="h-5 w-5 text-slate-600" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <span className="text-xs font-semibold text-blue-900 uppercase">Email</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{selectedClient.email}</p>
                </div>
                
                <div className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Phone className="h-5 w-5 text-green-600" />
                    <span className="text-xs font-semibold text-green-900 uppercase">Téléphone</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{selectedClient.telephone}</p>
                </div>
                
                <div className="p-5 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Building className="h-5 w-5 text-purple-600" />
                    <span className="text-xs font-semibold text-purple-900 uppercase">Boutique</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{selectedClient.boutique}</p>
                </div>
                
                <div className="p-5 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl border border-orange-100">
                  <div className="flex items-center gap-3 mb-2">
                    <MapPin className="h-5 w-5 text-orange-600" />
                    <span className="text-xs font-semibold text-orange-900 uppercase">Ville</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{selectedClient.ville}</p>
                </div>

                <div className="p-5 bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="h-5 w-5 text-slate-600" />
                    <span className="text-xs font-semibold text-slate-900 uppercase">Date d'inscription</span>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{selectedClient.dateInscription}</p>
                </div>

                <div className="p-5 bg-white rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-slate-900">Commandes du client</h4>
                    {ordersLoading && (
                      <span className="text-sm text-slate-500">Chargement...</span>
                    )}
                  </div>
                  {orderError && (
                    <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{orderError}</div>
                  )}
                  {clientOrders.length === 0 && !ordersLoading ? (
                    <p className="text-slate-500 text-sm">Aucune commande trouvée pour ce client.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50">
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Commande</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Statut</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Ville</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Date</th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {clientOrders.map((o: any) => (
                            <tr key={o._id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                <div className="font-medium text-slate-900">{o.orderNumber}</div>
                                <div className="text-xs text-slate-500">{o.recipientName} • {o.recipientPhone}</div>
                              </td>
                              <td className="px-4 py-3">
                                <select
                                  value={statusUpdates[o._id] || o.status}
                                  onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
                                >
                                  <option value="pending">En attente</option>
                                  <option value="confirmed">Confirmée</option>
                                  <option value="preparing">En préparation</option>
                                  <option value="shipped">En cours</option>
                                  <option value="delivered">Livrée</option>
                                  <option value="cancelled">Annulée</option>
                                </select>
                              </td>
                              <td className="px-4 py-3 text-sm text-slate-700">{o.city}</td>
                              <td className="px-4 py-3 text-sm text-slate-700">{new Date(o.createdAt).toLocaleDateString('fr-FR')}</td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => handleSaveOrderStatus(o._id)}
                                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
                                >
                                  Mettre à jour
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-8 flex gap-3">
                <button 
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-12 px-6 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                >
                  Fermer
                </button>
                <button 
                  onClick={() => {
                    setShowModal(false);
                    handleEditClient(selectedClient);
                  }}
                  className="flex-1 h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl shadow-lg shadow-blue-500/30 transition-all font-medium"
                >
                  Modifier
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-2">
                    Ajouter un client
                  </h3>
                  <p className="text-slate-500">Remplissez les informations du nouveau client</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <X className="h-5 w-5 text-slate-600" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                      placeholder="Entrez le nom complet"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                      placeholder="entrez@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.telephone}
                      onChange={(e) => setFormData(prev => ({ ...prev, telephone: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                      placeholder="06 12 34 56 78"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Ville *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.ville}
                      onChange={(e) => setFormData(prev => ({ ...prev, ville: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                      placeholder="Entrez la ville"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Boutique *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.boutique}
                      onChange={(e) => setFormData(prev => ({ ...prev, boutique: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                      placeholder="Entrez le nom de la boutique"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Rôle
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none bg-white cursor-pointer"
                    >
                      <option value="user">Utilisateur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 h-12 px-6 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl shadow-lg shadow-blue-500/30 transition-all font-medium"
                  >
                    Ajouter le client
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* Modal Modifier */}
      {showEditModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-2">
                    Modifier {selectedClient.name}
                  </h3>
                  <p className="text-slate-500">Modifiez les informations du client</p>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <X className="h-5 w-5 text-slate-600" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.telephone}
                      onChange={(e) => setFormData(prev => ({ ...prev, telephone: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Ville *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.ville}
                      onChange={(e) => setFormData(prev => ({ ...prev, ville: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Boutique *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.boutique}
                      onChange={(e) => setFormData(prev => ({ ...prev, boutique: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Rôle
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 outline-none bg-white cursor-pointer"
                    >
                      <option value="user">Utilisateur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 h-12 px-6 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl shadow-lg shadow-blue-500/30 transition-all font-medium"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Supprimer */}
      {showDeleteModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl">
            <div className="p-8">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
                
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Supprimer le client
                </h3>
                
                <p className="text-slate-600 mb-6">
                  Êtes-vous sûr de vouloir supprimer <strong>{selectedClient.name}</strong> ? 
                  Cette action est irréversible.
                </p>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 h-12 px-6 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={handleDeleteConfirm}
                    className="flex-1 h-12 px-6 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white border-0 rounded-xl shadow-lg shadow-red-500/30 transition-all font-medium"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;