
import { GoogleGenAI } from "@google/genai";

export const enhancePhoto = async (base64Image: string): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: 'image/jpeg',
            },
          },
          {
            text: `Actúa como un editor de fotografía profesional. Esta foto fue tomada en un concierto nocturno con poca iluminación. 
            Genera una nueva versión de esta imagen optimizada para proyección en pantalla gigante:
            1. Mejora drásticamente la exposición y el brillo para que las caras de la pareja sean claramente visibles.
            2. Reduce el ruido digital típico de fotos nocturnas.
            3. Aumenta la nitidez y el contraste.
            4. Mantén un estilo romántico, cálido y de 'lujo silencioso'.
            Devuelve únicamente la imagen procesada.`
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Error al mejorar la foto:", error);
    return null;
  }
};
