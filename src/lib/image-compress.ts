const MAX_SIZE_BYTES = 150 * 1024;
const MAX_DIMENSION = 1200;

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Resim okunamadi."));
    };

    image.src = url;
  });
}

async function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("WebP donusumu basarisiz."));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

function drawToCanvas(
  image: HTMLImageElement,
  width: number,
  height: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas olusturulamadi.");
  }

  context.drawImage(image, 0, 0, width, height);
  return canvas;
}

function fitDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }

  const ratio = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export async function compressImageToWebp(
  file: File,
  maxSizeBytes = MAX_SIZE_BYTES,
): Promise<Blob> {
  const image = await loadImageFromFile(file);
  let { width, height } = fitDimensions(
    image.naturalWidth,
    image.naturalHeight,
    MAX_DIMENSION,
  );

  let quality = 0.85;
  let canvas = drawToCanvas(image, width, height);
  let blob = await canvasToWebpBlob(canvas, quality);

  while (blob.size > maxSizeBytes && quality > 0.35) {
    quality -= 0.05;
    blob = await canvasToWebpBlob(canvas, quality);
  }

  while (blob.size > maxSizeBytes && width > 320) {
    width = Math.round(width * 0.85);
    height = Math.round(height * 0.85);
    canvas = drawToCanvas(image, width, height);
    blob = await canvasToWebpBlob(canvas, quality);
  }

  return blob;
}

/** Kategori afisleri: max 1920px, kalite 0.95 — agresif kucultme yok. */
export async function compressBannerImageToWebp(file: File): Promise<Blob> {
  const image = await loadImageFromFile(file);
  const maxWidth = 1920;
  let width = image.naturalWidth;
  let height = image.naturalHeight;

  if (width > maxWidth) {
    const ratio = maxWidth / width;
    width = maxWidth;
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = drawToCanvas(image, width, height);
  return canvasToWebpBlob(canvas, 0.95);
}
