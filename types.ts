export enum ViewMode {
  SCREENSAVER = 'SCREENSAVER',
  CLIENT = 'CLIENT',
  LOGIN = 'LOGIN',
  ADMIN = 'ADMIN'
}

export type CategoryId = string;

export interface Category {
  id: CategoryId;
  label: string;
  image?: string;
}

export interface Product {
  id: string;
  categoryId: CategoryId;
  name: string;
  price: number;
  description: string;
  image: string; // URL
  allergens?: string[];
}

export interface SavoirFaireValue {
  title: string;
  description: string;
}

export interface SavoirFaireContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  values: [SavoirFaireValue, SavoirFaireValue, SavoirFaireValue]; // Always 3 values
  storyTitle: string;
  storyText: string;
  storyImage: string;
  storyBadge: string;
}