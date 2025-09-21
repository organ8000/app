import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultGallery } from './components/ResultGallery';
import { generateCompositeImages } from './services/geminiService';
import { SparklesIcon, AlertIcon, ShieldCheckIcon } from './components/Icons';
import type { ImageState } from './types';

const App: React.FC = () => {
  const [modelImage, setModelImage] = useState<ImageState | null>(null);
  const [productImage, setProductImage] = useState<ImageState | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generationCount = 4; // Always generate 4 versions

  const handleGenerate = useCallback(async () => {
    if (!modelImage || !productImage) {
      setError('Please upload a model photo and a product photo.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedImages([]);

    try {
      const results = await generateCompositeImages(modelImage, productImage, customPrompt);
      setGeneratedImages(results);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate images. The AI may be busy or an error occurred: ${errorMessage}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [modelImage, productImage, customPrompt]);

  const canGenerate = modelImage && productImage && !isLoading;
  const buttonText = `Generate 4 Versions`;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI Product Placement
          </h1>
          <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
            Upload a model and a product. Our AI will generate 4 versions with different poses and emotions, while <strong>always keeping the model's face and clothing unchanged</strong>.
          </p>
        </header>

        <main>
          <div className="flex items-center justify-center gap-3 bg-green-900/50 border border-green-700 text-green-300 px-4 py-2 rounded-lg max-w-md mx-auto mb-8">
            <ShieldCheckIcon className="w-6 h-6 flex-shrink-0" />
            <p className="font-semibold text-sm">Preservation Guarantee: The model's face and clothing will not be altered.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 max-w-4xl mx-auto">
            <ImageUploader
              id="model-image"
              label="1. Upload Model Photo"
              onImageUpload={setModelImage}
            />
            <ImageUploader
              id="product-image"
              label="2. Upload Product"
              onImageUpload={setProductImage}
            />
          </div>

          <div className="max-w-3xl mx-auto mb-8">
            <label htmlFor="custom-prompt" className="block text-xl font-semibold mb-3 text-gray-300 text-center">
              3. (Optional) Add Your Own Prompt
            </label>
            <textarea
              id="custom-prompt"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g., A photo of the person wearing the product as a scarf..."
              className="w-full p-4 bg-gray-800/50 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 resize-none"
              rows={3}
            />
          </div>

          <div className="text-center mb-8">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className={`inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white rounded-lg transition-all duration-300 ease-in-out
                ${canGenerate
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transform hover:scale-105 shadow-lg'
                  : 'bg-gray-700 cursor-not-allowed'
                }`}
              aria-label={isLoading ? 'Generating images' : `Generate 4 versions of the composite image`}
            >
              <SparklesIcon className="w-6 h-6 mr-3" />
              {isLoading ? 'Generating...' : buttonText}
            </button>
          </div>
          
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative mb-8 max-w-3xl mx-auto flex items-center" role="alert">
              <AlertIcon className="w-5 h-5 mr-3"/>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <ResultGallery isLoading={isLoading} images={generatedImages} generationCount={generationCount} />
        </main>
      </div>
       <footer className="w-full max-w-6xl mt-12 text-center text-gray-500 text-sm">
        <p>Powered by React, Tailwind CSS, and Google Gemini. Images are not stored.</p>
      </footer>
    </div>
  );
};

export default App;