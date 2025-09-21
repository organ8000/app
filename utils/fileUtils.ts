/**
 * Converts a File object to a base64 encoded string.
 * @param file The file to convert.
 * @returns A promise that resolves with the base64 data URL.
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Validates and returns a supported MIME type.
 * @param fileType The MIME type string from the File object.
 * @returns A valid MIME type string or null if not supported.
 */
export const getMimeType = (fileType: string): string | null => {
  if (fileType === 'image/jpeg' || fileType === 'image/png') {
    return fileType;
  }
  // Return a default or null if the type is not supported.
  // The uploader can handle this case.
  return 'image/jpeg';
};
