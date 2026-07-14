import imageCompression from "browser-image-compression";

/**
 * Compresses and converts an image to a standardized format (WebP).
 * This function should be run on the CLIENT SIDE before uploading
 * to save bandwidth and storage space.
 *
 * @param file - The original File object from the file input
 * @returns A new compressed File object (in WebP format)
 */
export async function optimizeImage(file: File): Promise<File> {
  const options = {
    maxSizeMB: 0.5,           // Maximum file size (500 KB)
    maxWidthOrHeight: 1200,   // Maximum width/height to avoid giant resolutions
    useWebWorker: true,       // Use multithreading for faster compression
    fileType: "image/webp",   // Always convert to WebP for best compression
    initialQuality: 0.85,     // 85% quality looks identical but saves a ton of space
  };

  try {
    // 1. Compress the image
    const compressedBlob = await imageCompression(file, options);
    
    // 2. The output is a Blob, we convert it back to a File object
    // We also change the extension in the filename to .webp
    const originalName = file.name.split(".")[0];
    const newName = `${originalName}-${Date.now()}.webp`;
    
    return new File([compressedBlob], newName, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.error("Error compressing image:", error);
    // Fallback: return the original file if compression somehow fails
    return file;
  }
}
