const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i;
const HEIC_EXT_REGEX = /\.(heic|heif)$/i;

export function isHeicFile(file) {
  if (!file) return false;
  const type = String(file.type || '').toLowerCase();
  if (type.includes('heic') || type.includes('heif')) return true;
  return HEIC_EXT_REGEX.test(String(file.name || ''));
}

export function isSupportedImageFile(file) {
  if (!file) return false;
  if (String(file.type || '').startsWith('image/')) return true;
  if (isHeicFile(file)) return true;
  return IMAGE_EXT_REGEX.test(String(file.name || ''));
}

export function formatFileSize(bytes = 0) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${Math.round(num / 1024)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca file gambar. Pastikan file tidak rusak.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob || null);
      },
      mimeType,
      quality
    );
  });
}

function renderToCanvas(img, width, height, fillWhite = false) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (fillWhite) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Mengonversi gambar (termasuk HEIC/HEIF dari iPhone) ke WebP (fallback JPG)
 * dan mengompresnya otomatis agar ukurannya <= maxSizeMB (default 1 MB).
 */
export async function optimizeImageFile(
  file,
  { maxSizeMB = 1, maxDimension = 1920, preferWebp = true } = {}
) {
  if (!isSupportedImageFile(file)) {
    throw new Error(
      'Format file tidak didukung. Gunakan JPG, PNG, WebP, BMP, atau HEIC (iPhone).'
    );
  }

  const maxBytes = Math.round(maxSizeMB * 1024 * 1024);
  const originalSize = file.size || 0;
  let sourceBlob = file;
  let convertedFromHeic = false;

  // 1. Konversi HEIC/HEIF (iPhone) terlebih dahulu secara dinamis
  if (isHeicFile(file)) {
    try {
      const { default: heic2any } = await import('heic2any');
      const converted = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.92,
      });
      sourceBlob = Array.isArray(converted) ? converted[0] : converted;
      convertedFromHeic = true;
    } catch {
      throw new Error(
        'Gagal mengonversi file HEIC. Pastikan file HEIC valid atau coba ulangi.'
      );
    }
  }

  const img = await loadImageFromBlob(sourceBlob);
  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (Math.max(targetWidth, targetHeight) > maxDimension) {
    const scale = maxDimension / Math.max(targetWidth, targetHeight);
    targetWidth = Math.round(targetWidth * scale);
    targetHeight = Math.round(targetHeight * scale);
  }

  // 2. Uji dukungan WebP di browser, fallback ke JPEG jika tidak didukung
  let mimeType = preferWebp ? 'image/webp' : 'image/jpeg';
  let canvas = renderToCanvas(img, targetWidth, targetHeight, mimeType === 'image/jpeg');
  let bestBlob = await canvasToBlob(canvas, mimeType, 0.88);

  if (preferWebp && (!bestBlob || bestBlob.type !== 'image/webp')) {
    mimeType = 'image/jpeg';
    canvas = renderToCanvas(img, targetWidth, targetHeight, true);
    bestBlob = await canvasToBlob(canvas, mimeType, 0.88);
  }

  if (!bestBlob) {
    throw new Error('Gagal memproses gambar di browser.');
  }

  // 3. Turunkan kualitas bertahap jika ukuran masih > 1 MB
  const qualitySteps = [0.82, 0.74, 0.66, 0.58, 0.5, 0.42];
  for (const quality of qualitySteps) {
    if (bestBlob.size <= maxBytes) break;
    const candidate = await canvasToBlob(canvas, mimeType, quality);
    if (candidate && candidate.size < bestBlob.size) {
      bestBlob = candidate;
    }
  }

  // 4. Jika masih > 1 MB (foto sangat detail/besar), perkecil dimensi bertahap
  let resizeAttempts = 0;
  while (
    bestBlob.size > maxBytes &&
    Math.max(targetWidth, targetHeight) > 640 &&
    resizeAttempts < 5
  ) {
    resizeAttempts += 1;
    targetWidth = Math.max(480, Math.round(targetWidth * 0.8));
    targetHeight = Math.max(480, Math.round(targetHeight * 0.8));
    canvas = renderToCanvas(img, targetWidth, targetHeight, mimeType === 'image/jpeg');
    const candidate = await canvasToBlob(canvas, mimeType, 0.72);
    if (candidate) {
      bestBlob = candidate;
    }
    if (bestBlob.size > maxBytes) {
      const tighter = await canvasToBlob(canvas, mimeType, 0.52);
      if (tighter && tighter.size < bestBlob.size) {
        bestBlob = tighter;
      }
    }
  }

  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';
  const baseName = String(file.name || 'image')
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'image';

  const optimizedFile = new File([bestBlob], `${baseName}.${ext}`, {
    type: mimeType,
    lastModified: Date.now(),
  });

  return {
    file: optimizedFile,
    originalSize,
    optimizedSize: optimizedFile.size,
    format: ext.toUpperCase(),
    convertedFromHeic,
    width: targetWidth,
    height: targetHeight,
  };
}
