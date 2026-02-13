import React, { useState, useRef, useEffect } from 'react';
import { Product, Category, CategoryId, SavoirFaireContent } from '../types';
import { ChevronLeft, Info, Power, Wheat, Award, Heart, Clock } from 'lucide-react';

interface ClientViewProps {
  products: Product[];
  categories: Category[];
  savoirFaireContent: SavoirFaireContent;
  onAdminRequest: () => void;
  onScreensaverRequest: () => void;
}

const ClientView: React.FC<ClientViewProps> = ({ 
  products, 
  categories, 
  savoirFaireContent, 
  onAdminRequest, 
  onScreensaverRequest 
}) => {
  // Initialize with null to show Category Tiles first
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Secret trigger logic (Long press on logo)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTouchStart = () => {
    timerRef.current = setTimeout(() => {
      onAdminRequest();
    }, 3000); // 3 seconds long press
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  // Scroll to top when category changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeCategory]);

  const filteredProducts = activeCategory 
    ? products.filter(p => p.categoryId === activeCategory)
    : [];

  const activeCategoryLabel = categories.find(c => c.id === activeCategory)?.label;

  // --- RENDER HELPERS ---

  const renderSavoirFaireView = () => (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl mb-16 h-[50vh] md:h-[60vh]">
        <img 
          src={savoirFaireContent.heroImage}
          alt={savoirFaireContent.heroTitle}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/90 via-stone-900/40 to-transparent flex flex-col justify-end p-12 md:p-20">
          <h2 className="text-5xl md:text-7xl serif text-white mb-4 italic">{savoirFaireContent.heroTitle}</h2>
          <p className="text-stone-200 text-xl md:text-2xl font-light max-w-2xl">
            {savoirFaireContent.heroSubtitle}
          </p>
        </div>
      </div>

      {/* Values Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-20 px-4">
        {savoirFaireContent.values.map((value, idx) => (
          <div key={idx} className="bg-white p-10 rounded-2xl shadow-sm border border-stone-100 text-center">
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-700">
              {idx === 0 ? <Wheat className="w-8 h-8" /> : idx === 1 ? <Clock className="w-8 h-8" /> : <Heart className="w-8 h-8" />}
            </div>
            <h3 className="text-2xl serif font-bold text-stone-800 mb-4">{value.title}</h3>
            <p className="text-stone-600 leading-relaxed">
              {value.description}
            </p>
          </div>
        ))}
      </div>

      {/* Story Section */}
      <div className="flex flex-col md:flex-row items-center gap-12 bg-stone-900 text-white p-12 md:p-16 rounded-3xl shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="flex-1 z-10">
          <h3 className="text-amber-500 uppercase tracking-widest text-sm font-bold mb-3">Notre Histoire</h3>
          <h2 className="text-4xl serif mb-6 leading-tight">{savoirFaireContent.storyTitle}</h2>
          <p className="text-stone-300 text-lg leading-relaxed mb-6">
            {savoirFaireContent.storyText}
          </p>
          {savoirFaireContent.storyBadge && (
            <div className="flex items-center space-x-2 text-amber-200 italic font-serif text-lg">
              <Award className="w-5 h-5" />
              <span>{savoirFaireContent.storyBadge}</span>
            </div>
          )}
        </div>
        
        <div className="flex-1 w-full h-80 relative z-10">
           <img 
             src={savoirFaireContent.storyImage}
             className="w-full h-full object-cover rounded-xl border border-white/10 shadow-lg transform rotate-2 hover:rotate-0 transition-transform duration-500"
             alt="Notre histoire"
           />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#FDFBF7]">
      {/* Header */}
      <header className="flex-none px-10 py-6 flex justify-between items-center bg-white shadow-sm z-20 border-b border-stone-100 relative">
        <div 
          className="select-none cursor-pointer flex flex-col"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleTouchStart}
          onMouseUp={handleTouchEnd}
        >
          <h1 className="text-4xl md:text-5xl serif italic text-amber-900 drop-shadow-sm">Maison Dorée</h1>
          <p className="text-xs md:text-sm text-stone-500 uppercase tracking-[0.25em] mt-1 font-medium ml-1">Savoir-faire artisanal</p>
        </div>

        {/* Dynamic Header Content */}
        <div className="flex-1 flex justify-end items-center">
            {activeCategory ? (
               <button 
                 onClick={() => setActiveCategory(null)}
                 className="flex items-center px-6 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-full transition-colors group"
               >
                 <ChevronLeft className="w-5 h-5 mr-1 group-hover:-translate-x-1 transition-transform" />
                 <span className="uppercase tracking-widest text-sm font-bold">Retour au menu</span>
               </button>
            ) : (
              <span className="text-stone-400 text-xl italic serif hidden md:block">
                Bienvenue, choisissez votre envie
              </span>
            )}
        </div>
      </header>

      {/* Main Content Area */}
      <main 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto bg-[#FDFBF7] p-8 md:p-12 relative"
      >
        {!activeCategory ? (
          /* --- CATEGORY TILES VIEW --- */
          <div className="max-w-7xl mx-auto h-full flex flex-col justify-center min-h-[60vh]">
            <h2 className="text-4xl serif text-stone-800 mb-10 text-center">Notre Carte</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 px-4 md:px-0">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`group relative w-full overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 ease-out border border-stone-200 bg-stone-800 ${cat.id === 'savoir-faire' ? 'h-64 md:h-56 col-span-1 md:col-span-2' : 'h-80 md:h-[28rem]'}`}
                >
                  {/* Background Image (Conditional) */}
                  {cat.image && (
                    <div className="absolute inset-0 bg-stone-200">
                      <img 
                        src={cat.image} 
                        alt={cat.label}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                      />
                    </div>
                  )}
                  
                  {/* Overlay Gradient */}
                  <div className={`absolute inset-0 transition-opacity duration-300 ${cat.id === 'savoir-faire' ? 'bg-amber-900/60 group-hover:bg-amber-900/40' : 'bg-gradient-to-t from-black/80 via-black/20 to-transparent'}`} />

                  {/* Text Content */}
                  <div className="absolute inset-0 flex flex-col justify-end p-10 text-left">
                    {cat.id === 'savoir-faire' && (
                       <div className="absolute top-8 right-8 bg-white/20 backdrop-blur-sm p-3 rounded-full">
                          <Award className="w-8 h-8 text-white" />
                       </div>
                    )}
                    <h3 className={`serif text-white italic drop-shadow-md transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ${cat.id === 'savoir-faire' ? 'text-4xl md:text-5xl' : 'text-5xl md:text-6xl'}`}>
                      {cat.label}
                    </h3>
                    <div className="w-20 h-1.5 bg-amber-500 mt-6 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 delay-75 transform translate-y-4 group-hover:translate-y-0" />
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-16 text-center">
               <p className="text-stone-400 italic serif">Touchez une catégorie pour découvrir nos produits</p>
            </div>
          </div>
        ) : activeCategory === 'savoir-faire' ? (
           /* --- SAVOIR FAIRE CUSTOM VIEW --- */
           renderSavoirFaireView()
        ) : (
          /* --- PRODUCT LIST VIEW --- */
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-baseline border-b-2 border-stone-200/60 mb-12 pb-6">
              <h2 className="text-6xl serif text-stone-800">
                {activeCategoryLabel}
              </h2>
              <span className="ml-6 text-xl text-stone-400 font-light italic">
                 {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-10">
              {filteredProducts.map((product) => (
                <div 
                  key={product.id} 
                  className="bg-white group rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col border border-stone-100/50"
                >
                  {product.image && (
                    <div className="relative h-72 overflow-hidden bg-stone-100">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md px-5 py-2 shadow-lg rounded-md border border-stone-100">
                        <span className="serif text-2xl text-stone-900 font-semibold">{product.price.toFixed(2)}€</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="p-8 flex flex-col flex-1">
                    <div className="mb-4 flex justify-between items-start">
                      <h3 className="text-2xl serif text-stone-900 leading-tight font-medium mb-2">{product.name}</h3>
                      
                      {/* Price displayed here if no image */}
                      {!product.image && (
                         <span className="serif text-2xl text-amber-700 font-semibold ml-4 whitespace-nowrap">{product.price.toFixed(2)}€</span>
                      )}
                    </div>
                    
                    <p className="text-stone-600 font-light text-lg leading-relaxed mb-6 flex-1 line-clamp-4">
                      {product.description}
                    </p>
                    
                    {product.allergens && product.allergens.length > 0 && (
                      <div className="pt-6 border-t border-stone-100 mt-auto">
                        <div className="flex items-start text-xs text-stone-500 uppercase tracking-wide">
                          <Info className="w-4 h-4 mr-2 mt-0.5 text-stone-400 shrink-0" />
                          <span className="font-medium">Allergènes : {product.allergens.join(', ')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-40 text-stone-400 italic serif text-3xl">
                Aucun produit dans cette catégorie pour le moment.
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer: Quick Actions */}
      <footer className="flex-none p-4 flex justify-center items-center bg-[#FDFBF7]">
          <button 
            onClick={onScreensaverRequest}
            className="flex items-center space-x-2 text-stone-400 hover:text-stone-600 transition-colors px-6 py-2 rounded-full hover:bg-stone-100"
          >
            <Power className="w-5 h-5" />
            <span className="uppercase text-sm tracking-widest font-bold">Terminer</span>
          </button>
      </footer>
    </div>
  );
};

export default ClientView;