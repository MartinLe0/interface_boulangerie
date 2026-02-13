import React, { useState } from 'react';
import { Product, Category, CategoryId, SavoirFaireContent } from '../types';
import { X, Plus, Edit2, Trash2, Save, Image as ImageIcon, Layers, MonitorPlay, Lock, Minimize, UploadCloud, FileText } from 'lucide-react';

interface AdminViewProps {
  products: Product[];
  categories: Category[];
  savoirFaireContent: SavoirFaireContent;
  onUpdate: (product: Product) => void;
  onAdd: (product: Product) => void;
  onDelete: (id: string) => void;
  onCategoryAdd: (category: Category) => void;
  onCategoryUpdate: (category: Category) => void;
  onCategoryDelete: (id: string) => void;
  onSavoirFaireUpdate: (content: SavoirFaireContent) => void;
  onUpdatePin: (newPin: string) => void;
  onExit: () => void;
  onQuitKiosk: () => void;
}

const AdminView: React.FC<AdminViewProps> = ({ 
  products, 
  categories,
  savoirFaireContent, 
  onUpdate, 
  onAdd, 
  onDelete, 
  onCategoryAdd,
  onCategoryUpdate,
  onCategoryDelete,
  onSavoirFaireUpdate,
  onUpdatePin,
  onExit,
  onQuitKiosk
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<CategoryId | 'all'>('all');

  // Category Management State
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);

  // Savoir Faire Management State
  const [isEditingSavoirFaire, setIsEditingSavoirFaire] = useState(false);
  const [tempSavoirFaire, setTempSavoirFaire] = useState<SavoirFaireContent | null>(null);

  // PIN Management State
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [newPinValue, setNewPinValue] = useState('');

  // Form State for Product
  const [formData, setFormData] = useState<Partial<Product>>({});
  
  // Drag State
  const [isDragging, setIsDragging] = useState(false);

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({ ...product });
  };

  const startAdd = () => {
    setEditingId('new');
    setFormData({
      id: Date.now().toString(),
      categoryId: categories.filter(c => c.id !== 'savoir-faire')[0]?.id || '',
      name: '',
      price: 0,
      description: '',
      image: '', // Empty by default
      allergens: []
    });
  };

  const saveProduct = () => {
    if (!formData.name || !formData.price || !formData.categoryId) return;
    
    const productToSave = formData as Product;
    if (editingId === 'new') {
      onAdd(productToSave);
    } else {
      onUpdate(productToSave);
    }
    setEditingId(null);
  };

  const filtered = products.filter(p => filterCategory === 'all' || p.categoryId === filterCategory);
  
  // Filter out savoir-faire from product category list for management
  const productCategories = categories.filter(c => c.id !== 'savoir-faire');

  // --- Category Modal Handlers ---
  const startEditCategory = (cat: Category) => {
    setEditingCategory({ ...cat });
  };

  const startAddCategory = () => {
    setEditingCategory({
      id: '', // Will be generated or set by label
      label: '',
      image: '' // Empty by default
    });
  };

  const saveCategory = () => {
    if (!editingCategory?.label) return;

    if (!editingCategory.id) {
       // Create new ID from label
       const newId = editingCategory.label.toLowerCase().replace(/[^a-z0-9]/g, '-');
       // Check for duplicate ID
       if (categories.some(c => c.id === newId)) {
         alert("Une catégorie avec ce nom existe déjà.");
         return;
       }
       onCategoryAdd({ ...editingCategory, id: newId } as Category);
    } else {
       onCategoryUpdate(editingCategory as Category);
    }
    setEditingCategory(null);
  };

  const startEditSavoirFaire = () => {
    setTempSavoirFaire({ ...savoirFaireContent });
    setIsEditingSavoirFaire(true);
  };

  const saveSavoirFaire = () => {
    if (tempSavoirFaire) {
      onSavoirFaireUpdate(tempSavoirFaire);
      setIsEditingSavoirFaire(false);
    }
  };

  const handleSavePin = () => {
    if (newPinValue.length !== 4 || isNaN(Number(newPinValue))) {
      alert("Le code PIN doit être composé de 4 chiffres.");
      return;
    }
    onUpdatePin(newPinValue);
    setNewPinValue('');
    setIsChangingPin(false);
    alert("Code PIN modifié avec succès.");
  };

  // --- File Handling (Drag & Drop) ---
  const handleFileDrop = (
    e: React.DragEvent<HTMLDivElement>, 
    onImageSet: (base64: string) => void
  ) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageSet(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <div className="flex flex-col h-full bg-stone-100">
      {/* Admin Header */}
      <header className="bg-stone-900 text-stone-100 px-8 py-6 flex justify-between items-center shadow-md z-20">
        <div className="flex items-center space-x-6">
          <h2 className="text-2xl serif font-bold tracking-wide">Maison Dorée <span className="text-stone-500 font-sans font-normal text-lg ml-3">| Administration</span></h2>
        </div>
        <div className="flex items-center space-x-4">
            <button 
              onClick={onQuitKiosk}
              className="flex items-center text-lg text-stone-400 hover:text-white px-4 py-2 rounded-md transition-colors border border-stone-800 hover:border-stone-600"
              title="Quitter le mode plein écran"
            >
              <Minimize className="w-6 h-6 mr-2" />
              Fenêtré
            </button>
            <button 
              onClick={onExit}
              className="flex items-center text-lg bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-md transition-colors shadow-sm active:transform active:scale-95 border border-amber-500"
            >
              <MonitorPlay className="w-6 h-6 mr-3" />
              Mode Kiosque
            </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Filter Sidebar */}
        <aside className="w-80 bg-white border-r border-stone-200 overflow-y-auto flex flex-col">
          <div className="p-6 flex-1">
            <h3 className="text-stone-400 text-sm uppercase tracking-wider font-bold mb-6">Filtrer par catégorie</h3>
            <button 
              onClick={() => setFilterCategory('all')}
              className={`w-full text-left px-6 py-4 rounded-md mb-2 text-lg transition-colors ${filterCategory === 'all' ? 'bg-amber-100 text-amber-900 font-bold' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              Tous les produits
            </button>
            {productCategories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`w-full text-left px-6 py-4 rounded-md mb-2 text-lg transition-colors ${filterCategory === cat.id ? 'bg-amber-100 text-amber-900 font-bold' : 'text-stone-600 hover:bg-stone-50'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          
          <div className="p-6 border-t border-stone-100 space-y-4">
            <h3 className="text-stone-400 text-sm uppercase tracking-wider font-bold mb-2">Actions</h3>
             <button 
              onClick={() => setIsManagingCategories(true)}
              className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 py-4 rounded-md shadow-sm flex items-center justify-center transition-colors text-lg font-medium border border-stone-300"
            >
              <Layers className="w-6 h-6 mr-3" />
              Gérer Catégories
            </button>
            
            <button 
              onClick={startEditSavoirFaire}
              className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 py-4 rounded-md shadow-sm flex items-center justify-center transition-colors text-lg font-medium border border-stone-300"
            >
              <FileText className="w-6 h-6 mr-3" />
              Page Savoir-Faire
            </button>

            <button 
              onClick={startAdd}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white py-4 rounded-md shadow-sm flex items-center justify-center transition-colors text-lg font-bold"
            >
              <Plus className="w-6 h-6 mr-3" />
              Nouveau Produit
            </button>

            <button 
              onClick={() => setIsChangingPin(true)}
              className="w-full bg-stone-800 hover:bg-stone-900 text-stone-300 py-4 rounded-md shadow-sm flex items-center justify-center transition-colors text-lg font-medium mt-6"
            >
              <Lock className="w-5 h-5 mr-3" />
              Sécurité (PIN)
            </button>
          </div>
        </aside>

        {/* Main List */}
        <main className="flex-1 overflow-y-auto p-10 relative">
          
          <div className="grid grid-cols-1 gap-6">
            {filtered.map(product => (
              <div key={product.id} className="bg-white p-6 rounded-lg border flex items-center justify-between shadow-sm border-l-8 border-l-stone-300">
                <div className="flex items-center space-x-8 flex-1">
                   {product.image ? (
                     <div className="w-24 h-24 bg-stone-200 rounded-md overflow-hidden flex-shrink-0 shadow-inner">
                       <img src={product.image} alt="" className="w-full h-full object-cover" />
                     </div>
                   ) : (
                     <div className="w-24 h-24 bg-stone-100 rounded-md flex-shrink-0 border border-stone-200 flex items-center justify-center text-stone-300">
                        <ImageIcon className="w-8 h-8" />
                     </div>
                   )}
                   <div>
                     <h4 className="font-bold text-2xl text-stone-800 font-serif mb-1">{product.name}</h4>
                     <p className="text-lg text-stone-500">{product.price.toFixed(2)} € • {categories.find(c => c.id === product.categoryId)?.label || product.categoryId}</p>
                   </div>
                </div>
                
                <div className="flex items-center space-x-4">
                   <button 
                     onClick={() => startEdit(product)}
                     className="p-4 rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100 transition-transform active:scale-90"
                   >
                     <Edit2 className="w-8 h-8" />
                   </button>
                   <button 
                     onClick={() => {
                        if(confirm('Supprimer ce produit ?')) onDelete(product.id);
                     }}
                     className="p-4 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-transform active:scale-90"
                   >
                     <Trash2 className="w-8 h-8" />
                   </button>
                </div>
              </div>
            ))}
            
            {filtered.length === 0 && (
                <div className="text-center py-20 text-stone-400">
                    <p className="text-xl">Aucun produit trouvé dans cette catégorie.</p>
                </div>
            )}
          </div>
        </main>
      </div>

      {/* Product Edit/Add Modal */}
      {editingId && (
        <div className="fixed inset-0 z-50 bg-stone-900/80 flex items-center justify-center p-6 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="px-10 py-8 border-b border-stone-100 flex justify-between items-center bg-[#FDFBF7]">
                 <h3 className="text-3xl serif text-amber-900">{editingId === 'new' ? 'Création d\'un produit' : 'Modification du produit'}</h3>
                 <button onClick={() => setEditingId(null)} className="text-stone-400 hover:text-stone-600 p-2"><X className="w-8 h-8" /></button>
              </div>
              
              <div className="p-10 overflow-y-auto">
                 <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                      <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Nom du produit</label>
                      <input 
                        type="text" 
                        value={formData.name || ''}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none font-serif text-xl"
                        placeholder="Ex: Tarte aux Fraises"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Catégorie</label>
                      <select 
                        value={formData.categoryId || ''}
                        onChange={(e) => setFormData({...formData, categoryId: e.target.value as CategoryId})}
                        className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none text-xl bg-white"
                      >
                         {productCategories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                      <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Prix (€)</label>
                      <input 
                        type="number" 
                        step="0.05"
                        value={formData.price || 0}
                        onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                        className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none text-xl"
                      />
                    </div>
                    
                    {/* Drag & Drop Image Input for Product */}
                    <div>
                       <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Image (URL ou Glisser-Déposer)</label>
                       <div 
                          className={`relative border-2 border-dashed rounded-md p-1 transition-colors ${isDragging ? 'border-amber-500 bg-amber-50' : 'border-stone-300 bg-stone-50'}`}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleFileDrop(e, (base64) => setFormData({...formData, image: base64}))}
                       >
                         <div className="flex">
                            <input 
                              type="text" 
                              value={formData.image || ''}
                              onChange={(e) => setFormData({...formData, image: e.target.value})}
                              className="flex-1 border-none bg-transparent p-3 focus:ring-0 outline-none text-lg text-stone-600 z-10"
                              placeholder="Glisser une image ici ou coller une URL"
                            />
                            <div className="p-3 text-stone-400">
                               <UploadCloud className="w-6 h-6" />
                            </div>
                         </div>
                         {/* Image Preview Helper */}
                         {formData.image && (
                           <div className="absolute top-full mt-2 right-0 w-20 h-20 rounded-md shadow-lg border border-stone-200 overflow-hidden bg-white z-20">
                             <img src={formData.image} className="w-full h-full object-cover" alt="Aperçu" />
                           </div>
                         )}
                       </div>
                    </div>
                 </div>

                 <div className="mb-8">
                    <div className="flex justify-between items-end mb-2">
                      <label className="block text-sm font-bold uppercase text-stone-500">Description</label>
                    </div>
                    <textarea 
                       value={formData.description || ''}
                       onChange={(e) => setFormData({...formData, description: e.target.value})}
                       className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none h-32 text-lg leading-relaxed"
                       placeholder="Description du produit..."
                    ></textarea>
                 </div>

                 <div>
                    <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Allergènes (séparés par virgule)</label>
                    <input 
                        type="text" 
                        value={formData.allergens ? formData.allergens.join(', ') : ''}
                        onChange={(e) => setFormData({...formData, allergens: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                        className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none text-lg"
                        placeholder="Ex: Gluten, Lait, Fruits à coque"
                      />
                 </div>
              </div>

              <div className="p-8 border-t border-stone-100 bg-stone-50 flex justify-end space-x-4">
                 <button 
                   onClick={() => setEditingId(null)}
                   className="px-8 py-3 rounded-lg text-stone-600 hover:bg-stone-200 transition-colors text-lg font-medium"
                 >
                   Annuler
                 </button>
                 <button 
                   onClick={saveProduct}
                   className="px-8 py-3 rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors flex items-center shadow-md text-lg font-medium"
                 >
                   <Save className="w-5 h-5 mr-2" />
                   Enregistrer
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isManagingCategories && (
         <div className="fixed inset-0 z-50 bg-stone-900/80 flex items-center justify-center p-6 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]">
              <div className="px-10 py-6 border-b border-stone-100 flex justify-between items-center bg-[#FDFBF7]">
                 <h3 className="text-2xl serif text-amber-900">Gestion des Catégories</h3>
                 <button onClick={() => setIsManagingCategories(false)} className="text-stone-400 hover:text-stone-600 p-2"><X className="w-8 h-8" /></button>
              </div>

              <div className="p-0 flex-1 overflow-y-auto">
                
                {/* Mode: List Categories */}
                {!editingCategory && (
                  <div className="p-8">
                     <button 
                        onClick={startAddCategory}
                        className="w-full bg-amber-100 text-amber-800 hover:bg-amber-200 py-3 rounded-md border border-amber-200 mb-6 font-medium flex items-center justify-center"
                      >
                        <Plus className="w-5 h-5 mr-2" />
                        Ajouter une catégorie
                      </button>

                     <div className="space-y-3">
                        {productCategories.map(cat => (
                          <div key={cat.id} className="flex items-center justify-between p-4 bg-stone-50 rounded-lg border border-stone-200">
                             <div className="flex items-center">
                               {cat.image ? (
                                 <img src={cat.image} className="w-12 h-12 object-cover rounded-md mr-4" alt="" />
                               ) : (
                                 <div className="w-12 h-12 bg-stone-100 rounded-md mr-4 border border-stone-200 flex items-center justify-center">
                                   <ImageIcon className="w-5 h-5 text-stone-300" />
                                 </div>
                               )}
                               <div>
                                 <div className="font-bold text-lg text-stone-800">{cat.label}</div>
                                 <div className="text-xs text-stone-400 font-mono">ID: {cat.id}</div>
                               </div>
                             </div>
                             <div className="flex space-x-2">
                                <button onClick={() => startEditCategory(cat)} className="p-2 text-stone-500 hover:text-amber-600 bg-white border border-stone-200 rounded-md">
                                  <Edit2 className="w-5 h-5" />
                                </button>
                                <button onClick={() => {
                                  if(confirm('Supprimer cette catégorie ?')) onCategoryDelete(cat.id);
                                }} className="p-2 text-stone-500 hover:text-red-600 bg-white border border-stone-200 rounded-md">
                                  <Trash2 className="w-5 h-5" />
                                </button>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                )}

                {/* Mode: Edit/Add Category */}
                {editingCategory && (
                  <div className="p-8">
                      <div className="mb-6">
                        <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Nom de la catégorie</label>
                        <input 
                          type="text" 
                          value={editingCategory.label || ''}
                          onChange={(e) => setEditingCategory({...editingCategory, label: e.target.value})}
                          className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none font-serif text-xl"
                          placeholder="Ex: Snacking"
                        />
                      </div>
                      
                      {/* Drag & Drop Image Input for Category */}
                      <div className="mb-6">
                         <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Image (URL ou Glisser-Déposer)</label>
                         <div 
                            className={`relative border-2 border-dashed rounded-md p-1 transition-colors ${isDragging ? 'border-amber-500 bg-amber-50' : 'border-stone-300 bg-stone-50'}`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleFileDrop(e, (base64) => setEditingCategory({...editingCategory, image: base64}))}
                         >
                           <div className="flex">
                              <input 
                                type="text" 
                                value={editingCategory.image || ''}
                                onChange={(e) => setEditingCategory({...editingCategory, image: e.target.value})}
                                className="w-full border-none bg-transparent p-3 focus:ring-0 outline-none text-lg text-stone-600 z-10"
                                placeholder="Laissez vide pour aucune image"
                              />
                              <div className="p-3 text-stone-400">
                                 <UploadCloud className="w-6 h-6" />
                              </div>
                           </div>
                           {/* Preview for Category */}
                           {editingCategory.image && (
                             <div className="mt-2 w-full h-32 rounded-md shadow-sm border border-stone-200 overflow-hidden bg-white">
                               <img src={editingCategory.image} className="w-full h-full object-cover" alt="Aperçu" />
                             </div>
                           )}
                         </div>
                      </div>
                      
                      <div className="flex justify-end space-x-3 mt-8">
                         <button onClick={() => setEditingCategory(null)} className="px-6 py-3 rounded-md text-stone-600 hover:bg-stone-100">
                           Retour
                         </button>
                         <button onClick={saveCategory} className="px-6 py-3 rounded-md bg-amber-600 text-white hover:bg-amber-700 shadow-sm">
                           {editingCategory.id ? 'Mettre à jour' : 'Créer'}
                         </button>
                      </div>
                  </div>
                )}

              </div>
           </div>
         </div>
      )}

      {/* Savoir Faire Editing Modal */}
      {isEditingSavoirFaire && tempSavoirFaire && (
        <div className="fixed inset-0 z-50 bg-stone-900/90 flex items-center justify-center p-6 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="px-10 py-6 border-b border-stone-100 flex justify-between items-center bg-[#FDFBF7]">
                 <h3 className="text-2xl serif text-amber-900">Édition Page Savoir-Faire</h3>
                 <button onClick={() => setIsEditingSavoirFaire(false)} className="text-stone-400 hover:text-stone-600 p-2"><X className="w-8 h-8" /></button>
              </div>

              <div className="p-10 overflow-y-auto">
                 {/* Hero Section */}
                 <div className="mb-10">
                    <h4 className="text-lg font-bold text-stone-700 mb-4 border-b border-stone-200 pb-2">En-tête (Hero)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div>
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Titre Principal</label>
                          <input 
                            type="text" 
                            value={tempSavoirFaire.heroTitle}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, heroTitle: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3"
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Image En-tête (URL)</label>
                          <input 
                            type="text" 
                            value={tempSavoirFaire.heroImage}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, heroImage: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3"
                          />
                       </div>
                       <div className="col-span-2">
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Sous-titre</label>
                          <textarea 
                            value={tempSavoirFaire.heroSubtitle}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, heroSubtitle: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3 h-20"
                          />
                       </div>
                    </div>
                 </div>

                 {/* Values Section */}
                 <div className="mb-10">
                    <h4 className="text-lg font-bold text-stone-700 mb-4 border-b border-stone-200 pb-2">Les 3 Valeurs Clés</h4>
                    <div className="grid grid-cols-1 gap-6">
                       {tempSavoirFaire.values.map((val, idx) => (
                          <div key={idx} className="bg-stone-50 p-4 rounded-lg border border-stone-200">
                             <div className="flex gap-4 mb-2">
                                <div className="flex-1">
                                   <label className="block text-xs font-bold uppercase text-stone-400 mb-1">Titre Valeur {idx + 1}</label>
                                   <input 
                                     type="text" 
                                     value={val.title}
                                     onChange={(e) => {
                                        const newValues = [...tempSavoirFaire.values];
                                        newValues[idx] = { ...newValues[idx], title: e.target.value };
                                        setTempSavoirFaire({...tempSavoirFaire, values: newValues as any});
                                     }}
                                     className="w-full border border-stone-300 rounded-md p-2"
                                   />
                                </div>
                             </div>
                             <div>
                                <label className="block text-xs font-bold uppercase text-stone-400 mb-1">Description</label>
                                <textarea 
                                   value={val.description}
                                   onChange={(e) => {
                                      const newValues = [...tempSavoirFaire.values];
                                      newValues[idx] = { ...newValues[idx], description: e.target.value };
                                      setTempSavoirFaire({...tempSavoirFaire, values: newValues as any});
                                   }}
                                   className="w-full border border-stone-300 rounded-md p-2 h-16"
                                />
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>

                 {/* Story Section */}
                 <div className="mb-6">
                    <h4 className="text-lg font-bold text-stone-700 mb-4 border-b border-stone-200 pb-2">Notre Histoire</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="col-span-2">
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Titre Histoire</label>
                          <input 
                            type="text" 
                            value={tempSavoirFaire.storyTitle}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, storyTitle: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3"
                          />
                       </div>
                       <div className="col-span-2">
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Texte Histoire</label>
                          <textarea 
                            value={tempSavoirFaire.storyText}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, storyText: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3 h-32"
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Badge / Récompense (Optionnel)</label>
                          <input 
                            type="text" 
                            value={tempSavoirFaire.storyBadge || ''}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, storyBadge: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3"
                            placeholder="Ex: Meilleure Baguette 2023"
                          />
                       </div>
                       <div>
                          <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Image Histoire (URL)</label>
                          <input 
                            type="text" 
                            value={tempSavoirFaire.storyImage}
                            onChange={(e) => setTempSavoirFaire({...tempSavoirFaire, storyImage: e.target.value})}
                            className="w-full border border-stone-300 rounded-md p-3"
                          />
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-8 border-t border-stone-100 bg-stone-50 flex justify-end space-x-4">
                 <button 
                   onClick={() => setIsEditingSavoirFaire(false)}
                   className="px-8 py-3 rounded-lg text-stone-600 hover:bg-stone-200 transition-colors text-lg font-medium"
                 >
                   Annuler
                 </button>
                 <button 
                   onClick={saveSavoirFaire}
                   className="px-8 py-3 rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors flex items-center shadow-md text-lg font-medium"
                 >
                   <Save className="w-5 h-5 mr-2" />
                   Enregistrer
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Change PIN Modal */}
      {isChangingPin && (
        <div className="fixed inset-0 z-50 bg-stone-900/80 flex items-center justify-center p-6 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
              <div className="px-8 py-6 border-b border-stone-100 flex justify-between items-center bg-[#FDFBF7]">
                 <h3 className="text-xl serif text-amber-900">Modifier le code PIN</h3>
                 <button onClick={() => setIsChangingPin(false)} className="text-stone-400 hover:text-stone-600 p-1"><X className="w-6 h-6" /></button>
              </div>
              
              <div className="p-8">
                  <div className="mb-6">
                    <label className="block text-sm font-bold uppercase text-stone-500 mb-2">Nouveau Code PIN</label>
                    <input 
                      type="text" 
                      maxLength={4}
                      value={newPinValue}
                      onChange={(e) => setNewPinValue(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full border border-stone-300 rounded-md p-4 focus:ring-2 focus:ring-amber-500 outline-none text-center text-4xl tracking-[0.5em] font-serif"
                      placeholder="0000"
                    />
                    <p className="text-sm text-stone-400 mt-2 text-center">4 chiffres requis</p>
                  </div>

                  <div className="flex space-x-3">
                    <button 
                      onClick={() => setIsChangingPin(false)}
                      className="flex-1 py-3 rounded-md text-stone-600 hover:bg-stone-100 font-medium"
                    >
                      Annuler
                    </button>
                    <button 
                      onClick={handleSavePin}
                      className="flex-1 py-3 rounded-md bg-stone-800 text-white hover:bg-stone-900 font-medium shadow-sm"
                    >
                      Enregistrer
                    </button>
                  </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminView;