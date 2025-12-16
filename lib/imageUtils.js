/**
 * Image processing utilities for plant disease detection
 */

/**
 * Compress and resize image for optimal analysis
 * @param {File} file - The image file
 * @param {Object} options - Compression options
 * @returns {Promise<{base64: string, mimeType: string}>}
 */
export async function processImageForAnalysis(file, options = {}) {
  const {
    maxWidth = 1024,
    maxHeight = 1024,
    quality = 0.85,
  } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        // Create canvas and draw resized image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to base64
        const mimeType = 'image/jpeg';
        const base64Full = canvas.toDataURL(mimeType, quality);
        const base64 = base64Full.split(',')[1]; // Remove data URL prefix

        resolve({ base64, mimeType });
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload image to Cloudinary
 * @param {string} base64 - Base64 encoded image
 * @param {string} mimeType - MIME type of the image
 * @returns {Promise<{url: string, publicId: string}>}
 */
export async function uploadToCloudinary(base64, mimeType = 'image/jpeg') {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    console.warn('Cloudinary not configured, skipping upload');
    return { url: '', publicId: '' };
  }

  const formData = new FormData();
  formData.append('file', `data:${mimeType};base64,${base64}`);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', 'plant-disease-detector');

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: 'POST', body: formData }
    );

    if (!response.ok) {
      throw new Error('Cloudinary upload failed');
    }

    const data = await response.json();
    return { url: data.secure_url, publicId: data.public_id };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return { url: '', publicId: '' };
  }
}

/**
 * Validate that file is an image
 * @param {File} file 
 * @returns {boolean}
 */
export function isValidImageFile(file) {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  return validTypes.includes(file.type);
}

/**
 * Get file size in MB
 * @param {File} file 
 * @returns {number}
 */
export function getFileSizeMB(file) {
  return file.size / (1024 * 1024);
}
