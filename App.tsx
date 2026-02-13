import React, { useState, useEffect, useCallback } from 'react';
import { ViewMode, Product, Category, SavoirFaireContent } from './types';
import { INITIAL_PRODUCTS, CATEGORIES as INITIAL_CATEGORIES, INITIAL_SAVOIR_FAIRE } from './constants';
import ClientView from './components/ClientView';
import AdminView from './components/AdminView';
import { LockKeyhole, Delete, Clock, ChevronRight } from 'lucide-react';

const INACTIVITY_TIMEOUT_MS = 120000; // 2 minutes reset

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.SCREENSAVER);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [savoirFaireContent, setSavoirFaireContent] = useState<SavoirFaireContent>(INITIAL_SAVOIR_FAIRE);
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  
  // Screensaver State
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  // Auth State
  const [adminPin, setAdminPin] = useState('0000');
  const [pin, setPin] = useState('');
  const [isPinError, setIsPinError] = useState(false);

  // Handle inactivity to reset to Screensaver
  useEffect(() => {
    const checkInactivity = () => {
      if (viewMode === ViewMode.ADMIN) return; // Don't logout admin automatically while working
      if (Date.now() - lastActivity > INACTIVITY_TIMEOUT_MS && viewMode !== ViewMode.SCREENSAVER) {
        setViewMode(ViewMode.SCREENSAVER);
      }
    };

    const timer = setInterval(checkInactivity, 10000);
    const resetActivity = () => setLastActivity(Date.now());

    window.addEventListener('touchstart', resetActivity);
    window.addEventListener('click', resetActivity);

    return () => {
      clearInterval(timer);
      window.removeEventListener('touchstart', resetActivity);
      window.removeEventListener('click', resetActivity);
    };
  }, [lastActivity, viewMode]);

  // Clock Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Screensaver Logic (Consolidated) ---
  const getScreensaverConfig = () => {
    const hour = currentTime.getHours();
    let targetCats: string[] = [];
    let phaseTitle = "";
    let subTitle = "";

    // Logique temporelle stricte
    if (hour < 11) {
       // Matin : Viennoiserie uniquement
       targetCats = ['viennoiserie']; 
       phaseTitle = "Douceur du Matin";
       subTitle = "Le réveil gourmand";
    } else if (hour >= 11 && hour < 15) {
       // Midi : Traiteur (Sandwichs) uniquement
       targetCats = ['traiteur'];
       phaseTitle = "Pause Déjeuner";
       subTitle = "Fait maison & Frais";
    } else {
       // Après-midi/Soir : Invendus uniquement
       targetCats = ['invendu'];
       phaseTitle = "Panier Anti-Gaspi";
       subTitle = "Offres de fin de journée";
    }

    // Filtrer les produits qui ont une image ET qui appartiennent à la catégorie du moment
    const filteredProducts = products.filter(p => 
      p.image && 
      p.image.trim().length > 0 && 
      targetCats.includes(p.categoryId)
    );

    // Fallback : Si aucune image pour la catégorie du moment
    if (filteredProducts.length === 0) {
      return { 
        products: products.filter(p => p.image && p.image.trim().length > 0), 
        title: "L'Artisan Boulanger",
        subTitle: "Savoir-faire & Tradition"
      };
    }

    return { products: filteredProducts, title: phaseTitle, subTitle };
  };

  const screensaverConfig = getScreensaverConfig();
  const slideshowProducts = screensaverConfig.products;
  const currentProduct = slideshowProducts[currentBgIndex];

  // Background Slideshow Timer
  useEffect(() => {
    if (viewMode !== ViewMode.SCREENSAVER) return;
    
    // Reset index if list shrinks
    if (currentBgIndex >= slideshowProducts.length) {
      setCurrentBgIndex(0);
    }

    const interval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % (slideshowProducts.length > 0 ? slideshowProducts.length : 1));
    }, 6000); // Change image every 6 seconds

    return () => clearInterval(interval);
  }, [viewMode, slideshowProducts.length]);

  // Reset PIN when entering login screen
  useEffect(() => {
    if (viewMode === ViewMode.LOGIN) {
      setPin('');
      setIsPinError(false);
    }
  }, [viewMode]);

  // --- Product Handlers ---
  const handleProductUpdate = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleProductAdd = (newProduct: Product) => {
    setProducts(prev => [...prev, newProduct]);
  };

  const handleProductDelete = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // --- Category Handlers ---
  const handleCategoryAdd = (newCategory: Category) => {
    setCategories(prev => [...prev, newCategory]);
  };

  const handleCategoryUpdate = (updatedCategory: Category) => {
    setCategories(prev => prev.map(c => c.id === updatedCategory.id ? updatedCategory : c));
  };

  const handleCategoryDelete = (id: string) => {
    if (products.some(p => p.categoryId === id)) {
      alert("Impossible de supprimer cette catégorie car elle contient des produits.");
      return;
    }
    setCategories(prev => prev.filter(c => c.id !== id));
  };
  
  // --- Savoir Faire Handler ---
  const handleSavoirFaireUpdate = (content: SavoirFaireContent) => {
    setSavoirFaireContent(content);
  };

  const handlePinInput = (digit: number) => {
    if (pin.length >= 4 || isPinError) return;
    
    const newPin = pin + digit.toString();
    setPin(newPin);

    if (newPin.length === 4) {
      if (newPin === adminPin) {
        setTimeout(() => {
          setViewMode(ViewMode.ADMIN);
          setPin('');
        }, 200);
      } else {
        setIsPinError(true);
        setTimeout(() => {
          setPin('');
          setIsPinError(false);
        }, 800);
      }
    }
  };

  const handleDeletePin = () => {
    setPin(prev => prev.slice(0, -1));
    setIsPinError(false);
  };

  const handleExitAdmin = () => {
    const docEl = document.documentElement;
    if (docEl.requestFullscreen) {
      docEl.requestFullscreen().catch((err) => {
        console.warn("Fullscreen request failed", err);
      });
    }
    setViewMode(ViewMode.SCREENSAVER);
  };

  const handleExitFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch((err) => {
        console.warn("Exit fullscreen failed", err);
      });
    }
  };

  // Date Formatters
  const timeString = currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const dateString = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(currentTime);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#FDFBF7] text-stone-800 selection:bg-amber-100">
      
      {viewMode === ViewMode.SCREENSAVER && (
        <div 
          onClick={() => setViewMode(ViewMode.CLIENT)}
          className="w-full h-full relative cursor-pointer overflow-hidden bg-stone-900 flex flex-col"
        >
          {/* Background Slideshow (FILTERED BY TIME) */}
          {slideshowProducts.length > 0 ? slideshowProducts.map((product, index) => (
            <div
              key={product.id}
              className={`absolute inset-0 bg-cover bg-center transition-all duration-[2000ms] ease-in-out ${index === currentBgIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`}
              style={{ backgroundImage: `url(${product.image})` }}
            />
          )) : (
            <div 
               className="absolute inset-0 bg-cover bg-center opacity-60"
               style={{ backgroundImage: "url('https://picsum.photos/1080/1920?grayscale&blur=2')" }}
            />
          )}

          {/* Dark Overlay with Blur at bottom */}
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/60 via-stone-900/20 to-stone-900/90 backdrop-blur-[2px]" />

          {/* Content Container */}
          <div className="relative z-10 w-full h-full flex flex-col p-8 md:p-12 text-white">
            
            {/* TOP: Time & Date */}
            <div className="flex-none flex justify-between items-start">
               <div>
                  <h1 className="text-3xl md:text-4xl serif italic tracking-wide text-amber-50">Maison Dorée</h1>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/60 mt-1">Artisan Boulanger</p>
               </div>
               <div className="text-right">
                   <div className="text-6xl md:text-7xl leading-none font-serif text-white/95 drop-shadow-lg font-light">
                     {timeString}
                   </div>
                   <div className="text-xl text-amber-100/80 font-serif italic mt-1">
                     {dateString}
                   </div>
               </div>
            </div>

            {/* MIDDLE: Product Card "Suggestion" */}
            <div className="flex-1 flex flex-col justify-center items-center">
              {currentProduct && (
                <div key={currentProduct.id} className="relative w-full max-w-4xl bg-stone-900/40 backdrop-blur-md border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl animate-in fade-in zoom-in duration-1000">
                   
                   {/* Context Title (Badge) */}
                   <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-amber-600 text-white px-8 py-3 rounded-full shadow-lg border-2 border-stone-800/50">
                      <span className="uppercase tracking-[0.2em] font-bold text-sm">{screensaverConfig.title}</span>
                   </div>

                   <div className="flex flex-col items-center text-center mt-4">
                      {/* Subtitle */}
                      <p className="text-amber-200 serif italic text-2xl mb-4">{screensaverConfig.subTitle}</p>

                      {/* Product Name */}
                      <h2 className="text-5xl md:text-7xl serif text-white drop-shadow-xl mb-6 leading-tight">
                        {currentProduct.name}
                      </h2>
                      
                      {/* Description (Short) */}
                      <div className="w-24 h-1 bg-white/20 rounded-full mb-6"></div>
                      <p className="text-lg md:text-xl text-stone-200 font-light max-w-2xl leading-relaxed mb-8 line-clamp-2">
                        {currentProduct.description}
                      </p>

                      {/* Price Tag */}
                      <div className="flex items-center gap-4">
                         <div className="bg-white text-stone-900 px-6 py-2 rounded-lg font-serif font-bold text-4xl shadow-lg">
                            {currentProduct.price.toFixed(2)}€
                         </div>
                      </div>
                   </div>
                </div>
              )}
            </div>

            {/* BOTTOM: CTA */}
            <div className="flex-none pt-8 flex flex-col items-center justify-end animate-pulse">
               <div className="flex items-center space-x-3 bg-white/10 px-8 py-4 rounded-full backdrop-blur-sm border border-white/20">
                  <span className="text-xl uppercase tracking-[0.2em] text-white font-medium">Toucher pour voir les produits</span>
                  <ChevronRight className="w-6 h-6 text-amber-400" />
               </div>
            </div>
          </div>
          
          {/* Admin Access Button */}
          <button 
             onClick={(e) => {
               e.stopPropagation();
               setViewMode(ViewMode.LOGIN);
             }}
             className="absolute bottom-8 right-8 z-50 p-6 text-white/10 hover:text-white/40 transition-colors rounded-full"
             aria-label="Administration"
           >
             <LockKeyhole className="w-6 h-6" />
           </button>
        </div>
      )}

      {viewMode === ViewMode.CLIENT && (
        <ClientView 
          products={products} 
          categories={categories}
          savoirFaireContent={savoirFaireContent}
          onAdminRequest={() => setViewMode(ViewMode.LOGIN)}
          onScreensaverRequest={() => setViewMode(ViewMode.SCREENSAVER)}
        />
      )}

      {viewMode === ViewMode.LOGIN && (
        <div className="fixed inset-0 z-50 bg-stone-900/95 flex items-center justify-center p-4">
          <div className="bg-[#FDFBF7] p-10 rounded-lg shadow-2xl max-w-lg w-full text-center border border-amber-700/20">
            <LockKeyhole className="w-12 h-12 mx-auto text-amber-800 mb-4" />
            <h2 className="text-2xl serif mb-6 text-stone-800">Code PIN requis</h2>
            
            {/* PIN Display */}
            <div className="flex justify-center gap-4 mb-8 h-8">
              {[0, 1, 2, 3].map((idx) => (
                <div 
                  key={idx} 
                  className={`w-4 h-4 rounded-full transition-all duration-300 ${
                    idx < pin.length 
                      ? isPinError ? 'bg-red-500 scale-125' : 'bg-amber-700' 
                      : 'bg-stone-300'
                  }`}
                />
              ))}
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-4 mb-8 max-w-[280px] mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button 
                  key={num}
                  onClick={() => handlePinInput(num)}
                  className="w-20 h-20 rounded-full bg-stone-200 text-3xl font-serif text-stone-700 active:bg-amber-600 active:text-white transition-all shadow-sm flex items-center justify-center"
                >
                  {num}
                </button>
              ))}
              <div className="w-20 h-20 flex items-center justify-center">
              </div>
              <button 
                onClick={() => handlePinInput(0)}
                className="w-20 h-20 rounded-full bg-stone-200 text-3xl font-serif text-stone-700 active:bg-amber-600 active:text-white transition-all shadow-sm flex items-center justify-center"
              >
                0
              </button>
              <button 
                onClick={handleDeletePin}
                className="w-20 h-20 rounded-full text-stone-400 active:text-red-500 transition-colors flex items-center justify-center"
              >
                 <Delete className="w-8 h-8" />
              </button>
            </div>

            <button onClick={() => setViewMode(ViewMode.SCREENSAVER)} className="text-stone-500 hover:text-stone-800 underline text-lg mt-2 p-4">Annuler</button>
          </div>
        </div>
      )}

      {viewMode === ViewMode.ADMIN && (
        <AdminView 
          products={products} 
          categories={categories}
          savoirFaireContent={savoirFaireContent}
          onUpdate={handleProductUpdate}
          onAdd={handleProductAdd}
          onDelete={handleProductDelete}
          onCategoryAdd={handleCategoryAdd}
          onCategoryUpdate={handleCategoryUpdate}
          onCategoryDelete={handleCategoryDelete}
          onSavoirFaireUpdate={handleSavoirFaireUpdate}
          onUpdatePin={setAdminPin}
          onExit={handleExitAdmin}
          onQuitKiosk={handleExitFullscreen}
        />
      )}
    </div>
  );
}