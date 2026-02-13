import { Category, Product, SavoirFaireContent } from './types';

export const CATEGORIES: Category[] = [
  { id: 'boulangerie', label: 'Pains', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop' },
  { id: 'viennoiserie', label: 'Viennoiseries', image: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?q=80&w=600&auto=format&fit=crop' },
  { id: 'patisserie', label: 'Pâtisseries', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600&auto=format&fit=crop' },
  { id: 'traiteur', label: 'Sandwichs', image: 'https://images.unsplash.com/photo-1592415499556-74fc74c2e0a4?q=80&w=600&auto=format&fit=crop' },
  { id: 'invendu', label: 'Invendus', image: 'https://images.unsplash.com/photo-1567115334469-825dd81c5a93?q=80&w=600&auto=format&fit=crop' },
  { id: 'terroir', label: 'Produits du Terroir', image: 'https://images.unsplash.com/photo-1599577762694-8a192d192c73?q=80&w=600&auto=format&fit=crop' },
  { id: 'savoir-faire', label: 'Notre Savoir-Faire', image: 'https://images.unsplash.com/photo-1556910103-1c02745a30bf?q=80&w=600&auto=format&fit=crop' },
];

export const INITIAL_PRODUCTS: Product[] = [];

export const INITIAL_SAVOIR_FAIRE: SavoirFaireContent = {
  heroTitle: "L'Art de la Panification",
  heroSubtitle: "Depuis 1985, Maison Dorée perpétue les gestes ancestraux pour vous offrir une expérience gustative unique.",
  heroImage: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=2000&auto=format&fit=crop",
  values: [
    {
      title: "Ingrédients Nobles",
      description: "Farines certifiées Label Rouge, beurre AOP Charentes-Poitou, et œufs de plein air. Nous sélectionnons nos producteurs avec la plus grande rigueur."
    },
    {
      title: "Le Temps du Goût",
      description: "Nos pains bénéficient d'une fermentation lente de 24 à 48 heures sur levain naturel, garantissant des arômes complexes et une meilleure digestion."
    },
    {
      title: "Passion & Partage",
      description: "Chaque jour, nos artisans boulangers et pâtissiers mettent tout leur cœur à l'ouvrage pour créer des produits qui rassemblent."
    }
  ],
  storyTitle: "De la farine au fournil, une histoire de famille.",
  storyText: "Tout a commencé avec une simple conviction : le bon pain ne ment pas. Trois générations plus tard, nous continuons de pétrir, façonner et cuire avec la même exigence.",
  storyImage: "https://images.unsplash.com/photo-1606756810263-8aa72c676d33?q=80&w=800&auto=format&fit=crop",
  storyBadge: "Meilleure Baguette Tradition 2023"
};