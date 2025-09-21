import { GoogleGenAI, Modality, Part } from "@google/genai";
import type { ImageState } from '../types';

// This is a placeholder for the API key, which should be handled by the environment.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd want to show a friendly error to the user.
  // For this example, we'll throw an error to make it clear during development.
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Define four distinct prompts for generating different product placements with varied emotions and poses.
const variationPrompts = [
  "Create a photo where the person is wearing the product, looking happy and cheerful.",
  "Create a photo where the person is holding the product with a thoughtful and serene expression.",
  "Create a photo where the person is presenting the product to the camera with a confident and professional pose.",
  "Create a photo where the person is interacting with the product in a dynamic and energetic pose, looking surprised and excited."
];

/**
 * Generates a single composite image using the Gemini API.
 * @param modelImage The photo of the model.
 * @param productImage The product photo.
 * @param prompt The specific instruction for the AI.
 * @returns A base64 string of the generated image.
 */
async function generateSingleComposite(
  modelImage: ImageState,
  productImage: ImageState,
  prompt: string
): Promise<string> {
  const modelImagePart: Part = {
    inlineData: { mimeType: modelImage.mimeType, data: modelImage.base64 },
  };
  const productImagePart: Part = {
    inlineData: { mimeType: productImage.mimeType, data: productImage.base64 },
  };

  // Add the crucial instruction to every prompt.
  const fullPrompt = `${prompt}. CRITICAL RULE: The person's face is a protected zone. You MUST preserve their unique facial features, identity, and expression exactly as they are in the original photo. Do not cover, obscure, or alter their face in any way. Also, do not change the person's original clothing unless the prompt specifically asks to (e.g., 'wearing the product'). If the person is holding or presenting the product, their original clothing must be fully preserved. You are only allowed to change the background and the person's pose/emotion.`;
  const textPart: Part = { text: fullPrompt };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: [modelImagePart, productImagePart, textPart],
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  // Find the image part in the response candidates
  for (const candidate of response.candidates) {
    for (const part of candidate.content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return part.inlineData.data; // Return the base64 string of the generated image
      }
    }
  }

  // If no image is found, throw an error.
  throw new Error("AI did not return an image for the prompt: " + prompt);
}

/**
 * Generates four image compositions based on provided images and an optional custom prompt.
 * It will always generate four variations, either from default prompts or by augmenting a custom one.
 * @param modelImage The photo of the model.
 * @param productImage The product photo.
 * @param customPrompt An optional user-defined prompt.
 * @returns A promise that resolves to an array of four base64 image strings.
 */
export const generateCompositeImages = async (
  modelImage: ImageState,
  productImage: ImageState,
  customPrompt?: string,
): Promise<string[]> => {
  let promptsToGenerate: string[];

  if (customPrompt && customPrompt.trim() !== '') {
    // If a custom prompt is provided, create 4 variations from it.
    const basePrompt = customPrompt.trim();
    promptsToGenerate = [
      `${basePrompt}, with a happy and cheerful mood.`,
      `${basePrompt}, with a thoughtful and serene mood.`,
      `${basePrompt}, with a confident and professional pose.`,
      `${basePrompt}, with a dynamic and energetic pose.`
    ];
  } else {
    // Default behavior: use the pre-defined variation prompts.
    promptsToGenerate = variationPrompts;
  }

  // Create an array of promises for the four generations.
  const generationPromises = promptsToGenerate.map(prompt =>
    generateSingleComposite(modelImage, productImage, prompt)
  );

  // Await all promises to resolve in parallel for better performance
  const results = await Promise.all(generationPromises);
  return results;
};