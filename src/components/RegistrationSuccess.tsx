import { Button } from '@/components/ui/button';
import { CheckCircle, Phone, Home, Shield, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RegistrationSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-white py-6 px-4">
      <div className="w-full max-w-6xl mx-auto">
        {/* Container principal avec sidebar logo et contenu */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar avec Logo */}
          <div className="lg:w-1/3">
            <div className="bg-gradient-to-b from-green-50 to-blue-50 rounded-2xl border border-gray-200 p-6 h-full">
              <div className="text-center">
                <img 
                  src="/images/WhatsApp Image 2025-04-03 at 14.33.02.png" 
                  alt="Black Man Delivery Logo" 
                  className="h-32 w-auto object-contain mx-auto mb-4"
                />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Black Man Delivery</h1>
                <p className="text-gray-600 mb-4">Service de Livraison Professionnel</p>
                
                {/* Statut de confirmation */}
                <div className="flex items-center justify-center gap-2 bg-white px-4 py-3 rounded-lg border border-green-200">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-green-700 font-medium">Demande Confirmée</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="lg:w-2/3">
            {/* Section de confirmation */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-6">
              <div className="text-center mb-6">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center border-2 border-green-200">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Demande Confirmée !
                </h1>
                
                <p className="text-gray-600 text-lg">
                  تم تأكيد الطلب بنجاح
                </p>
              </div>

              {/* Messages de confirmation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                {/* Carte Française */}
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="w-5 h-5 text-green-600" />
                    <h2 className="font-bold text-gray-900">Confirmation</h2>
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      Votre demande a été enregistrée avec succès. Nous vous remercions pour votre confiance.
                    </p>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      Votre demande sera confirmée par notre service client dans les 24 heures.
                    </p>
                  </div>
                </div>

                {/* Carte Arabe */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 text-right">
                  <div className="flex items-center gap-2 mb-3 justify-end">
                    <h2 className="font-bold text-gray-900">تأكيد الطلب</h2>
                    <Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      تم تسجيل طلبكم بنجاح. نشكركم على ثقتكم.
                    </p>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      سيتم تأكيد طلبكم من طرف خدمة الزبناء في غضون 24 ساعة
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact réduit */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-200">
                <h2 className="text-center font-bold text-gray-900 mb-3 text-sm">
                  Contactez-nous | اتصل بنا
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Contact français */}
                  <div className="text-center">
                    <h3 className="font-semibold text-gray-700 mb-2 text-sm">Pour toute question</h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-center gap-2 text-gray-800">
                        <Phone className="w-4 h-4 text-green-600" />
                        <span className="font-bold">(+212) 0706077312</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 text-gray-600 text-xs">
                        <Mail className="w-3 h-3" />
                        <span>support@bmd.ma</span>
                      </div>
                    </div>
                  </div>

                  {/* Contact arabe */}
                  <div className="text-center">
                    <h3 className="font-semibold text-gray-700 mb-2 text-sm">لأي استفسار</h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-center gap-2 text-gray-800">
                        <span className="font-bold">(+212) 0706077312</span>
                        <Phone className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex items-center justify-center gap-1 text-gray-600 text-xs">
                        <span>support@bmd.ma</span>
                        <Mail className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-center mt-3 pt-3 border-t border-gray-200">
                  <p className="text-gray-500 text-xs">
                    Service client disponible 24h/24 et 7j/7 | خدمة العملاء متاحة 24/7
                  </p>
                </div>
              </div>

              {/* Bouton d'action */}
              <div className="flex justify-center">
                <Button
                  onClick={() => navigate('/')}
                  className="bg-green-600 hover:bg-green-700 text-white py-3 px-8 rounded-lg font-semibold text-sm shadow-md transition-all duration-300"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Retour à l'accueil | العودة للرئيسية
                </Button>
              </div>

              {/* Message informatif */}
              <div className="text-center mt-4">
                <p className="text-gray-500 text-xs">
                  Vous recevrez un appel de confirmation dans les 24 heures | ستصلكم مكالمة تأكيد خلال 24 ساعة
                </p>
              </div>
            </div>

            {/* Footer réduit */}
            <div className="text-center">
              <p className="text-gray-400 text-xs">
                © 2024 Black Man Delivery. Tous droits réservés. | جميع الحقوق محفوظة
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationSuccess;