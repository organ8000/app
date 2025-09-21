
import React, { useState, useCallback } from 'react';
import { fileToBase64, getMimeType } from '../utils/fileUtils';
import type { ImageState } from '../types';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  id: string;
  label: string;
  onImageUpload: (image: ImageState) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageUpload }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 12 * 1024 * 1024) { // 12MB limit
        alert('File is too large. Please select an image smaller than 12MB.');
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        setPreview(base64);
        setFileName(file.name);
        onImageUpload({
          base64: base64.split(',')[1],
          mimeType: getMimeType(file.type) || 'image/jpeg',
        });
      } catch (error) {
        console.error("Error converting file to base64", error);
        alert("Could not process the file. Please try another image.");
      }
    }
  }, [onImageUpload]);

  return (
    <div className="bg-gray-800/50 border-2 border-dashed border-gray-600 rounded-2xl p-6 text-center transition-colors duration-300 hover:border-purple-500">
      <h2 className="text-xl font-semibold mb-4 text-gray-300">{label}</h2>
      <div className="relative h-64 w-full bg-gray-900/50 rounded-lg flex items-center justify-center overflow-hidden">
        {preview ? (
          <img src={preview} alt="Preview" className="h-full w-full object-contain" />
        ) : (
          <div className="flex flex-col items-center text-gray-500">
            <UploadIcon className="w-12 h-12 mb-2" />
            <span>Click to upload or drag & drop</span>
            <span className="text-xs mt-1">PNG, JPG up to 12MB</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <label htmlFor={id} className="cursor-pointer bg-gray-700 text-gray-200 font-semibold px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors">
          Choose File
        </label>
        <input id={id} type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleFileChange} />
        {fileName && <p className="text-gray-400 text-sm mt-3 truncate">{fileName}</p>}
      </div>
    </div>
  );
};
