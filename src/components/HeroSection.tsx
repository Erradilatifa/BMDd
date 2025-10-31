import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const BMDWebsite = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [showUnmuteButton, setShowUnmuteButton] = useState(false);

  useEffect(() => {
    // Cache le site pendant 5 secondes
    const timer = setTimeout(() => {
      setIsLoading(false);
      setShowUnmuteButton(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  // Écran de chargement avec animation du scooter
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center z-50" >
        <div className="text-center">
          {/* Animation du scooter en cercle */}
          <div className="relative w-80 h-80 mx-auto">
            {/* Image du scooter 3D qui tourne */}
            <div className="absolute inset-0 animate-spin-slow">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <img 
                  src="/images/scooter-bmd.png" 
                  alt="BMD Scooter"
                  className="w-48 h-48 object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes spin-reverse {
            from { transform: rotate(360deg); }
            to { transform: rotate(0deg); }
          }
          @keyframes loading {
            0% { width: 0%; }
            100% { width: 100%; }
          }
          .animate-spin-slow {
            animation: spin-reverse 5s linear 1;
          }
          .animate-loading {
            animation: loading 5s linear forwards;
          }
        `}</style>
      </div>
    );
  }

  // Site web principal après le chargement
  return (
    <>
      <div className="h-16 md:h-20"></div>
            
      <section className="relative overflow-hidden min-h-screen flex items-center" id='home'>
        {/* Fond vidéo avec overlay */}
        <div className="absolute inset-0 w-full h-full z-0">
          <div className="absolute inset-0 bg-gray-900">
            <iframe
              id="youtube-video"
              className="absolute inset-0 w-full h-full object-cover scale-150 origin-center"
              src={`https://www.youtube.com/embed/YluhsPMQSVE?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&playlist=YluhsPMQSVE&controls=0&modestbranding=1&showinfo=0&rel=0&iv_load_policy=3&start=6&enablejsapi=1`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="BMD Delivery Video"
            ></iframe>
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/70 via-blue-800/40 to-blue-900/70"></div>
        </div>
                
        {/* Contenu avec animations */}
        <div className="container mx-auto relative z-10 px-6 py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 z-10">
              {/* Titre principal */}
              <div className="bg-blue-800/80 px-8 py-6 rounded-xl backdrop-blur-sm max-w-2xl">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white">
                  Livraison <span className="text-amber-400">Express</span> au Maroc
                </h1>
              </div>
                            
              {/* Texte avec opacité réduite */}
              <p className="text-lg text-gray-100 max-w-lg mt-6 bg-blue-900/50 px-4 py-3 rounded-lg">
                BMD est une société située au cœur de la capitale économique du royaume
                de maroc, notre société dispose de plusieurs compétences dédiée
                à la satisfaction de nos clients
              </p>
                
              <div className="flex flex-wrap gap-4 mt-6">
                <Link to="/contact" className="bg-amber-500 hover:bg-amber-600 px-6 py-3 text-lg font-semibold text-white shadow-lg hover:shadow-amber-500/30 transition-all rounded-lg">
                  Livrer avec BMD
                </Link>
                <button className="px-6 py-3 text-lg border-2 border-white text-white hover:bg-white/10 rounded-lg transition-all">
                  CONNEXION
                </button>
              </div>
            </div>
          </div>
        </div>
                
        {/* Indicateur de scroll */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <div className="w-6 h-6 border-2 border-white rounded-full"></div>
        </div>

        {/* Bouton pour activer le son - discret */}
        {showUnmuteButton && isMuted && (
          <button
            onClick={() => {
              setIsMuted(false);
              setShowUnmuteButton(false);
            }}
            className="fixed bottom-8 right-8 z-50 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 rounded-full shadow-lg transition-all"
            title="Activer le son"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
          </button>
        )}
      </section>
    </>
  );
};

export default BMDWebsite;