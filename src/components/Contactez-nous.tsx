// ContactPage.js
import React, { useState } from 'react';
import Navbar from './Navbar'; // Chemin vers votre composant Navbar
import Footer from './Footer'; // Chemin vers votre composant Footer

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    comments: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
// ContactPage.js - MODIFIER LA FONCTION handleSubmit
const handleSubmit = async (e) => {
  e.preventDefault();
  
  try {
    // Envoyer les données à votre API
    const response = await fetch('http://localhost:5000/api/contact-leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...formData,
        submittedAt: new Date().toISOString(),
        ipAddress: 'user-ip', // Vous pouvez récupérer l'IP réelle côté serveur
        status: 'new'
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('Lead enregistré:', result);
      // Réinitialiser le formulaire
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        comments: ''
      });
    } else {
      throw new Error('Erreur lors de l\'envoi');
    }
  } catch (error) {
    console.error('Erreur:', error);
  }
};
  

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <Navbar />
      
      {/* Contenu principal avec marge en haut */}
      <main className="flex-grow bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Section principale avec grid pour hauteur égale */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            
            {/* Colonne de gauche - Carte avec image et informations */}
            <div className="flex flex-col">
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col h-full">
                {/* Image en haut - hauteur réduite */}
                <div className="flex-shrink-0">
                  <img 
                    src="/images/Immagine WhatsApp 2025-10-29 ore 14.20.25_a1adece0.jpg" 
                    alt="BMD Promo" 
                    className="w-full h-48 object-cover" // h-48 au lieu de h-64
                  />
                </div>
                
                {/* Informations de contact en bas - padding réduit */}
                <div className="p-6 flex-grow"> {/* p-6 au lieu de p-8 */}
                  <h2 className="text-2xl font-bold text-gray-900 mb-6"> {/* text-2xl au lieu de text-3xl */}
                    Office In Morocco
                  </h2>
                  
                  <div className="space-y-4"> {/* space-y-4 au lieu de space-y-6 */}
                    {/* Adresse */}
                    <div className="flex items-start">
                      <div className="bg-amber-100 p-2 rounded-lg mr-3 flex-shrink-0"> {/* p-2 au lieu de p-3 */}
                        <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1 text-sm">Adresse</h3> {/* text-sm */}
                        <p className="text-gray-600 text-sm">Hay Tissir,<br />Casablanca</p> {/* text-sm */}
                      </div>
                    </div>

                    {/* Téléphone */}
                    <div className="flex items-start">
                      <div className="bg-amber-100 p-2 rounded-lg mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1 text-sm">Téléphone</h3>
                        <p className="text-gray-600 text-sm">(+212) 706077312</p>
                      </div>
                    </div>

                    {/* Horaires */}
                    <div className="flex items-start">
                      <div className="bg-amber-100 p-2 rounded-lg mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1 text-sm">Horaires d'ouverture</h3>
                        <p className="text-gray-600 text-sm">
                          Monday – Friday: 9:00-20:00<br />
                          Saturday: 11:00 – 15:00
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-start">
                      <div className="bg-amber-100 p-2 rounded-lg mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1 text-sm">Email</h3>
                        <p className="text-gray-600 text-sm">contactinfo@gmail.com</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Colonne de droite - Formulaire de contact avec hauteur réduite */}
            <div className="flex flex-col">
              <div className="bg-white rounded-2xl shadow-2xl p-6 h-full flex flex-col"> {/* p-6 au lieu de p-8 */}
                <h2 className="text-2xl font-bold text-gray-900 mb-4"> {/* text-2xl et mb-4 */}
                  Envoyez-Nous Un Message
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-4 flex-grow flex flex-col"> {/* space-y-4 au lieu de space-y-6 */}
                  <div className="flex-grow space-y-4">
                    {/* Ligne des 3 champs */}
                    <div className="grid md:grid-cols-3 gap-3"> {/* gap-3 au lieu de gap-4 */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1"> {/* mb-1 au lieu de mb-2 */}
                          Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-sm" // px-3 py-2 et text-sm
                          placeholder="Votre nom"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          E-Mail
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-sm"
                          placeholder="votre@email.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                          Phone
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-sm"
                          placeholder="+212 XX XX XX XX"
                        />
                      </div>
                    </div>

                    {/* Sujet */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-sm"
                        placeholder="Sujet de votre message"
                      />
                    </div>

                    {/* Commentaires */}
                    <div className="flex-grow">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Comments
                      </label>
                      <textarea
                        name="comments"
                        value={formData.comments}
                        onChange={handleChange}
                        required
                        className="w-full h-24 px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all resize-none text-sm" // h-24 au lieu de h-32
                        placeholder="Votre message..."
                      ></textarea>
                    </div>
                  </div>

                  {/* Bouton d'envoi */}
                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:shadow-amber-500/30 transform hover:scale-105 transition-all duration-300 text-base mt-auto" // py-3 et text-base
                  >
                    Envoyez Nous Un Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ContactPage;