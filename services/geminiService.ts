
import { GoogleGenAI } from "@google/genai";
import { resizeImage } from '../utils/imageUtils';

interface ImageData {
  base64: string;
  mimeType: string;
}

// Helper to safely access process.env without crashing in browsers where process is undefined
const getSystemApiKey = (): string | undefined => {
  try {
    // Priority 1: Vite standard
    // @ts-ignore
    if (import.meta && import.meta.env && import.meta.env.VITE_API_KEY) {
      // @ts-ignore
      return import.meta.env.VITE_API_KEY;
    }
    
    // Priority 2: Fallback to process.env (Legacy/Other)
    if (process.env.VITE_API_KEY) return process.env.VITE_API_KEY;
    if (process.env.API_KEY) return process.env.API_KEY;

    return undefined;
  } catch (e) {
    return undefined;
  }
};

const getAiClient = () => {
  const apiKey = getSystemApiKey();
  if (!apiKey) {
    throw new Error("API Key is missing. Please set the VITE_API_KEY environment variable in your deployment settings.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates virtual try-on images.
 * Iterates through a list of prompts (combinations of background + accessory text).
 * If an accessoryImage is provided, it is included in the input parts.
 */
export const generateVirtualTryOnImage = async (
  modelImage: ImageData,
  clothingImage: ImageData,
  accessoryImage: ImageData | null,
  prompts: string[]
): Promise<string[]> => {
  
  try {
    const ai = getAiClient();
    // Generate images in parallel based on prompt scenarios
    const promises = prompts.map(async (fullPrompt) => {
        const parts: any[] = [
            { inlineData: { data: modelImage.base64, mimeType: modelImage.mimeType } },
            { inlineData: { data: clothingImage.base64, mimeType: clothingImage.mimeType } }
        ];

        // Add accessory image if available
        if (accessoryImage) {
             parts.push({ inlineData: { data: accessoryImage.base64, mimeType: accessoryImage.mimeType } });
        }

        // Add the prompt text
        parts.push({ text: fullPrompt });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts },
            config: {
                imageConfig: {
                    aspectRatio: "4:3", 
                }
            }
        });

        const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        return part?.inlineData?.data || null;
    });

    const results = await Promise.all(promises);
    const validResults = results.filter((img): img is string => img !== null);

    // Resize to exactly 900x600 pixels (3:2 aspect ratio)
    const resizedResults = await Promise.all(
        validResults.map(base64 => resizeImage(base64, 900, 600))
    );

    return resizedResults;
  } catch (error) {
    console.error("Error generating try-on images:", error);
    throw error;
  }
};

/**
 * Generates a single AI model image.
 */
export const generateAiModelImage = async (): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: "Full body studio photography of a professional fashion model, Korean female, diverse appearance, neutral expression, standing straight against a simple light grey background. High resolution, 4k, photorealistic." }]
      },
      config: { imageConfig: { aspectRatio: "3:4" } }
    });
    return extractImage(response);
  } catch (error) {
    console.error("Error generating model image:", error);
    throw error;
  }
};

/**
 * Generates a single AI clothing image.
 */
export const generateAiClothingImage = async (): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: "Product photography of a stylish fashion item (dress, top, or coat), laid flat or on a mannequin, clean white background, high quality, detailed fabric texture." }]
      },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    return extractImage(response);
  } catch (error) {
    console.error("Error generating clothing image:", error);
    throw error;
  }
};

/**
 * Generates a single AI accessory image.
 */
export const generateAiAccessoryImage = async (): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: "Product photography of a fashion accessory (handbag, scarf, or jewelry), clean white background, luxury style, high detailed." }]
      },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    return extractImage(response);
  } catch (error) {
    console.error("Error generating accessory image:", error);
    throw error;
  }
};

const extractImage = (response: any): string => {
    const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
    if (part?.inlineData?.data) {
      return part.inlineData.data;
    }
    throw new Error("Failed to generate image.");
}
