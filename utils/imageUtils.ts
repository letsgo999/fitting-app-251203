
export const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // The result includes the data URL prefix (e.g., "data:image/png;base64,"), 
            // which we need to strip out for the API call.
            const base64 = result.split(',')[1];
            if (base64) {
              resolve({ base64, mimeType: file.type });
            } else {
              reject(new Error("Failed to read base64 string from file."));
            }
        };
        reader.onerror = error => reject(error);
    });
};

export const resizeImage = (base64Str: string, targetWidth: number, targetHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = `data:image/png;base64,${base64Str}`;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }
      
      // Calculate aspect ratios
      const srcRatio = img.width / img.height;
      const targetRatio = targetWidth / targetHeight;

      let drawWidth, drawHeight, offsetX, offsetY;

      // Draw image with 'cover' behavior to fill the target dimensions
      if (srcRatio > targetRatio) {
        // Source is wider than target: crop width
        drawHeight = targetHeight;
        drawWidth = img.width * (targetHeight / img.height);
        offsetX = (targetWidth - drawWidth) / 2;
        offsetY = 0;
      } else {
        // Source is taller than target: crop height
        drawWidth = targetWidth;
        drawHeight = img.height * (targetWidth / img.width);
        offsetX = 0;
        offsetY = (targetHeight - drawHeight) / 2;
      }

      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      
      const result = canvas.toDataURL('image/png');
      resolve(result.split(',')[1]);
    };
    img.onerror = (error) => reject(error);
  });
};
