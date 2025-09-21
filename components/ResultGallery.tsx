import React from 'react';
import { DownloadIcon, ImageIcon } from './Icons';

interface ResultGalleryProps {
  isLoading: boolean;
  images: string[];
  generationCount: number;
}

const SkeletonCard: React.FC = () => (
  <div className="relative aspect-square bg-gray-800 rounded-xl overflow-hidden animate-pulse">
    <div className="flex items-center justify-center h-full">
      <ImageIcon className="w-16 h-16 text-gray-700" />
    </div>
  </div>
);

const ImageCard: React.FC<{ src: string; index: number }> = ({ src, index }) => {
  const imageUrl = `data:image/png;base64,${src}`;
  return (
    <div className="relative group aspect-square bg-gray-800 rounded-xl overflow-hidden shadow-lg">
      <img src={imageUrl} alt={`Generated result ${index + 1}`} className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" />
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
        <a
          href={imageUrl}
          download={`composition-${index + 1}.png`}
          className="inline-flex items-center bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors transform hover:scale-110"
        >
          <DownloadIcon className="w-5 h-5 mr-2" />
          Download
        </a>
      </div>
    </div>
  );
};


export const ResultGallery: React.FC<ResultGalleryProps> = ({ isLoading, images, generationCount }) => {
  const hasResults = images.length > 0;

  if (!isLoading && !hasResults) {
    return (
      <div className="text-center py-10 border-2 border-dashed border-gray-700 rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-400">Your results will appear here</h3>
          <p className="text-gray-500">Upload your images and click "Generate" to start.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-center mb-6">Results</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading
          ? Array.from({ length: generationCount }).map((_, i) => <SkeletonCard key={i} />)
          : images.map((imgSrc, i) => <ImageCard key={i} src={imgSrc} index={i} />)}
      </div>
    </div>
  );
};