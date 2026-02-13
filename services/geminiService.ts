import { GoogleGenAI } from "@google/genai";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
};

export const generateProductDescription = async (name: string, type: string, attributes: string): Promise<string> => {
    const ai = getClient();
    if (!ai) {
        console.warn("No API Key found for Gemini");
        return "Description automatique non disponible (Clé API manquante).";
    }

    try {
        const prompt = `
        Rédige une description courte (maximum 25 mots), appétissante, élégante et poétique pour une boulangerie haut de gamme.
        Produit : ${name}
        Catégorie : ${type}
        Caractéristiques/Ingrédients : ${attributes}
        
        Ton : Artisanal, chaleureux, premium. Pas de phrases génériques.
        Langue : Français.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                temperature: 0.8, // Slightly creative
            }
        });

        return response.text?.trim() || "Impossible de générer la description.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Erreur lors de la génération.";
    }
};