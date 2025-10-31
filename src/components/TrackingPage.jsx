import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Phone, Package, Clock, CheckCircle, Truck, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TrackOrder = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // ✅ AJOUTER LA FONCTION ICI
  const handleTrackOrder = async (e) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      setError('Veuillez entrer votre numéro de téléphone');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Appel vers votre backend
      const response = await fetch(`http://localhost:5000/api/orders/track?phone=${phoneNumber}`);
      const data = await response.json();
      
      if (data.success) {
        setOrderData(data.order);
      } else {
        setError(data.message || 'Aucune commande trouvée pour ce numéro');
        setOrderData(null);
      }
    } catch (err) {
      setError('Erreur de connexion. Veuillez réessayer.');
      setOrderData(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'preparing': return <Package className="w-5 h-5 text-blue-600" />;
      case 'shipped': return <Truck className="w-5 h-5 text-orange-600" />;
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-600" />;
      default: return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      'confirmed': 'Confirmée',
      'preparing': 'En préparation',
      'shipped': 'En cours de livraison',
      'delivered': 'Livrée'
    };
    return statusMap[status] || 'En attente';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img 
              src="/images/WhatsApp Image 2025-04-03 at 14.33.02.png" 
              alt="BMD Logo" 
              className="h-16 w-auto"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Black Man Delivery</h1>
              <p className="text-gray-600">Service de Livraison Professionnel</p>
            </div>
          </div>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="text-center bg-gradient-to-r from-green-50 to-blue-50">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2">
              <Package className="w-8 h-8 text-green-600" />
              Suivi de Votre Colis
            </CardTitle>
            <p className="text-gray-600">
              Entrez votre numéro de téléphone pour suivre l'état de votre commande
            </p>
          </CardHeader>

          <CardContent className="p-6">
            {/* ✅ FORMULAIRE QUI UTILISE handleTrackOrder */}
            <form onSubmit={handleTrackOrder} className="mb-8">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      type="tel"
                      placeholder="Votre numéro de téléphone (ex: 0706077312)"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="pl-10 py-3 text-lg"
                      disabled={loading}
                    />
                  </div>
                  {error && (
                    <p className="text-red-500 text-sm mt-2">{error}</p>
                  )}
                </div>
                <Button 
                  type="submit" 
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white py-3 px-8"
                >
                  {loading ? (
                    <>
                      <Clock className="w-5 h-5 mr-2 animate-spin" />
                      Recherche...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Suivre
                    </>
                  )}
                </Button>
              </div>
            </form>

            {/* Résultats du suivi */}
            {orderData && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    État de votre commande
                  </h3>
                  
                  {/* Statut actuel */}
                  <div className="flex items-center gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
                    {getStatusIcon(orderData.status)}
                    <div>
                      <p className="font-semibold text-gray-900">
                        Statut: {getStatusText(orderData.status)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Dernière mise à jour: {new Date(orderData.lastUpdate).toLocaleString('fr-FR')}
                      </p>
                    </div>
                  </div>

                  {/* Détails de la commande */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Informations de livraison</h4>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">Destinataire:</span> {orderData.recipientName}</p>
                        <p><span className="font-medium">Téléphone:</span> {orderData.recipientPhone}</p>
                        <p><span className="font-medium">Adresse:</span> {orderData.deliveryAddress}</p>
                        <p><span className="font-medium">Ville:</span> {orderData.city}</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Détails de la commande</h4>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">N° Commande:</span> {orderData.orderNumber}</p>
                        <p><span className="font-medium">Date de commande:</span> {new Date(orderData.orderDate).toLocaleDateString('fr-FR')}</p>
                        <p><span className="font-medium">Type de colis:</span> {orderData.packageType}</p>
                        <p><span className="font-medium">Poids:</span> {orderData.weight} kg</p>
                      </div>
                    </div>
                  </div>

                  {/* Timeline du statut */}
                  <div className="mt-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Historique du statut</h4>
                    <div className="space-y-3">
                      {orderData.statusHistory?.map((history, index) => (
                        <div key={index} className="flex items-center gap-3">
                          {getStatusIcon(history.status)}
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{getStatusText(history.status)}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(history.timestamp).toLocaleString('fr-FR')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Message si aucune commande trouvée */}
            {!orderData && !loading && phoneNumber && (
              <div className="text-center py-8">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Aucune commande trouvée pour ce numéro de téléphone.</p>
                <p className="text-sm text-gray-500 mt-2">
                  Vérifiez votre numéro ou contactez notre service client.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bouton retour */}
        <div className="text-center mt-6">
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            className="border-green-600 text-green-600 hover:bg-green-50"
          >
            <Home className="w-4 h-4 mr-2" />
            Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;