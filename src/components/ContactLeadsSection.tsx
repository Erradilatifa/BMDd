// ContactLeadsSection.js
import React, { useState, useEffect } from 'react';
import { 
  Mail, Phone, Calendar, Eye, 
  Search, Download, RefreshCw, X,
  MessageCircle, User
} from 'lucide-react';

const ContactLeadsSection = () => {
  const [contactLeads, setContactLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Données mock simplifiées
  const mockContactLeads = [
    {
      id: '1',
      name: 'Mohamed Ali',
      email: 'mohamed.ali@email.com',
      phone: '+212 612 345 678',
      subject: 'Demande de livraison express',
      message: 'Bonjour, je souhaite utiliser vos services de livraison pour mon commerce situé à Casablanca.',
      submittedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      name: 'Fatima Zahra',
      email: 'fatima.zahra@email.com',
      phone: '+212 698 765 432',
      subject: 'Devis service commercial',
      message: 'Je recherche un partenariat pour mes livraisons quotidiennes.',
      submittedAt: '2024-01-14T15:45:00Z'
    }
  ];

  const loadLeads = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      let resp: Response | null = null;
      if (token) {
        resp = await fetch('http://localhost:5000/api/admin/contact-leads?limit=100', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
      }

      // If not logged or forbidden, fallback to public GET
      if (!resp || resp.status === 401 || resp.status === 403) {
        resp = await fetch('http://localhost:5000/api/contact-leads?limit=100');
      }

      const result = await resp.json();
      if (resp.ok && result?.status === 'success' && Array.isArray(result.data?.leads)) {
        const mapped = result.data.leads.map((l: any) => ({
          id: l._id,
          name: l.name,
          email: l.email,
          phone: l.phone,
          subject: l.subject,
          message: l.comments || l.message,
          submittedAt: l.submittedAt || l.createdAt || new Date().toISOString(),
        }));
        setContactLeads(mapped);
        setFilteredLeads(mapped);
      } else {
        setContactLeads([]);
        setFilteredLeads([]);
      }
    } catch (e: any) {
      console.warn('Contact leads load error:', e?.message || e);
      try {
        // Final fallback to public
        const resp = await fetch('http://localhost:5000/api/contact-leads?limit=100');
        const result = await resp.json();
        if (resp.ok && result?.status === 'success' && Array.isArray(result.data?.leads)) {
          const mapped = result.data.leads.map((l: any) => ({
            id: l._id,
            name: l.name,
            email: l.email,
            phone: l.phone,
            subject: l.subject,
            message: l.comments || l.message,
            submittedAt: l.submittedAt || l.createdAt || new Date().toISOString(),
          }));
          setContactLeads(mapped);
          setFilteredLeads(mapped);
        } else {
          setContactLeads([]);
          setFilteredLeads([]);
        }
      } catch (_) {
        setContactLeads([]);
        setFilteredLeads([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  useEffect(() => {
    const filtered = contactLeads.filter(lead =>
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.subject.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredLeads(filtered);
  }, [searchTerm, contactLeads]);

  const handleViewLead = (lead) => {
    setSelectedLead(lead);
    setShowModal(true);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadLeads();
  };

  const handleExport = () => {
    const headers = ['Nom', 'Email', 'Téléphone', 'Sujet', 'Date', 'Message'];
    const csvData = filteredLeads.map(lead => [
      lead.name,
      lead.email,
      lead.phone,
      lead.subject,
      new Date(lead.submittedAt).toLocaleDateString('fr-FR'),
      lead.message.substring(0, 100)
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `leads-contact-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-8 border border-slate-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-700">Chargement des demandes de contact...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats simplifiées */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Total Demandes</p>
              <p className="text-2xl font-bold text-slate-900">{contactLeads.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <MessageCircle className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Aujourd'hui</p>
              <p className="text-2xl font-bold text-slate-900">
                {contactLeads.filter(lead => 
                  new Date(lead.submittedAt).toDateString() === new Date().toDateString()
                ).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <User className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-200">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher une demande..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 h-12 border border-slate-200 focus:border-blue-500 rounded-xl bg-white text-slate-900 placeholder-slate-400 outline-none transition-colors"
            />
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={handleRefresh}
              disabled={refreshing}
              className="h-12 px-4 bg-slate-100 text-slate-700 hover:bg-slate-200 border-0 rounded-xl transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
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

      {/* Liste des leads */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">
              Demandes de Contact ({filteredLeads.length})
            </h2>
            <div className="text-sm text-slate-500">
              Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </div>
        
        {filteredLeads.length === 0 ? (
          <div className="p-16 text-center">
            <div className="inline-flex p-4 rounded-full bg-slate-100 mb-4">
              <MessageCircle className="h-12 w-12 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Aucune demande trouvée
            </h3>
            <p className="text-slate-500">
              {searchTerm ? 'Essayez avec d\'autres termes de recherche' : 'Aucune demande de contact reçue'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Sujet
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Message
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                          <span className="text-white font-semibold text-sm">
                            {lead.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 text-sm">{lead.name}</div>
                          <div className="text-xs text-slate-500">{lead.email}</div>
                          <div className="text-xs text-slate-500">{lead.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 text-sm">{lead.subject}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs text-slate-600 line-clamp-2 max-w-xs">{lead.message}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-500">{formatDate(lead.submittedAt)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewLead(lead)}
                        className="inline-flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Voir les détails"
                      >
                        <Eye className="h-4 w-4" />
                        Voir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Détails simplifié */}
      {showModal && selectedLead && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">
                    {selectedLead.name}
                  </h3>
                  <p className="text-slate-500">Détails de la demande</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <X className="h-5 w-5 text-slate-600" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <span className="text-xs font-semibold text-blue-900 uppercase">Email</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{selectedLead.email}</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-2xl border border-green-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="h-4 w-4 text-green-600" />
                      <span className="text-xs font-semibold text-green-900 uppercase">Téléphone</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{selectedLead.phone}</p>
                  </div>
                </div>

                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageCircle className="h-4 w-4 text-purple-600" />
                    <span className="text-xs font-semibold text-purple-900 uppercase">Sujet</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{selectedLead.subject}</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageCircle className="h-4 w-4 text-slate-600" />
                    <span className="text-xs font-semibold text-slate-900 uppercase">Message</span>
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedLead.message}</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4 text-slate-600" />
                    <span className="text-xs font-semibold text-slate-900 uppercase">Date d'envoi</span>
                  </div>
                  <p className="text-sm text-slate-700">{formatDate(selectedLead.submittedAt)}</p>
                </div>
              </div>
              
              <div className="mt-8 flex gap-3">
                <button 
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-12 px-6 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                >
                  Fermer
                </button>
                <a 
                  href={`mailto:${selectedLead.email}?subject=Réponse: ${selectedLead.subject}`}
                  className="flex-1 h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 rounded-xl shadow-lg shadow-blue-500/30 transition-all font-medium flex items-center justify-center gap-2"
                >
                  <Mail className="h-5 w-5" />
                  Répondre
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactLeadsSection;