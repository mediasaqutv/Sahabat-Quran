export function extractGoogleDriveFileId(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  if (!url) return null;

  // Format: https://drive.google.com/file/d/<FILE_ID>/view?...
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/i);
  if (fileMatch) return fileMatch[1];

  // Format: https://drive.google.com/open?id=<FILE_ID> atau uc?id=<FILE_ID> atau thumbnail?id=<FILE_ID>
  const queryMatch = url.match(
    /drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]{10,})/i
  );
  if (queryMatch) return queryMatch[1];

  // Format: https://lh3.googleusercontent.com/d/<FILE_ID>
  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]{10,})/i);
  if (lh3Match) return lh3Match[1];

  return null;
}

export function isGoogleDriveImageUrl(url = '') {
  return Boolean(extractGoogleDriveFileId(url));
}

function extractEmbeddedSrcIfPresent(raw = '') {
  const trimmed = String(raw || '').trim();
  if (/^<(?:iframe|img)\b/i.test(trimmed)) {
    const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
    if (srcMatch) return srcMatch[1].trim();
  }
  return trimmed;
}

function toBase64Url(str) {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary)
      .replace(/=+$/g, '')
      .replace(/\//g, '_')
      .replace(/\+/g, '-');
  } catch {
    return '';
  }
}

export function isOneDriveImageUrl(rawUrl = '') {
  const url = extractEmbeddedSrcIfPresent(rawUrl);
  return /^https?:\/\/(?:1drv\.ms|onedrive\.live\.com|api\.onedrive\.com)\//i.test(
    url
  );
}

function isDirectOneDriveEmbedImage(url = '') {
  // Format Embed baru OneDrive Personal: https://1drv.ms/i/c/<CID>/IQ...?width=...&height=...
  return /^https?:\/\/1drv\.ms\/i\/c\/[^/]+\/IQ[^/?#]+/i.test(url) ||
    (/^https?:\/\/1drv\.ms\/i\//i.test(url) && /[?&](?:width|height)=/i.test(url));
}

export function normalizeOneDriveUrl(rawUrl = '') {
  const url = extractEmbeddedSrcIfPresent(rawUrl);
  if (!isOneDriveImageUrl(url)) return '';

  // Sudah berupa URL direct image dari menu Embed baru OneDrive (1drv.ms/i/c/.../IQ...?width=...)
  if (isDirectOneDriveEmbedImage(url)) {
    return url;
  }

  // Sudah berupa URL direct API atau download
  if (/^https?:\/\/api\.onedrive\.com\/v1\.0\/shares\//i.test(url)) {
    return url;
  }
  if (/^https?:\/\/onedrive\.live\.com\/download\?/i.test(url)) {
    return url;
  }

  // Format Embed lama OneDrive: ubah /embed? menjadi /download?
  if (/^https?:\/\/onedrive\.live\.com\/embed\?/i.test(url)) {
    return url.replace(/\/embed\?/i, '/download?');
  }

  // Format share link biasa (1drv.ms/i/s!... atau onedrive.live.com/...) -> OneDrive Shares API
  const encoded = toBase64Url(url);
  if (encoded) {
    return `https://api.onedrive.com/v1.0/shares/u!${encoded}/root/content`;
  }

  return url;
}

export function getCloudImageFallbackUrl(rawUrl = '', { width = 1600 } = {}) {
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}=w${width}`;
  }

  const url = extractEmbeddedSrcIfPresent(rawUrl);
  if (isDirectOneDriveEmbedImage(url)) {
    const cleanShare = url.split('?')[0];
    const encoded = toBase64Url(cleanShare);
    if (encoded) {
      return `https://api.onedrive.com/v1.0/shares/u!${encoded}/root/content`;
    }
  }

  if (
    /^https?:\/\/api\.onedrive\.com\/v1\.0\/shares\/[^/]+\/root\/content$/i.test(
      url
    )
  ) {
    return url.replace(/\/root\/content$/i, '/root/thumbnails/0/large/content');
  }

  return '';
}

export function getGoogleDriveFallbackUrl(rawUrl = '', options = {}) {
  return getCloudImageFallbackUrl(rawUrl, options);
}

export function normalizeImageUrl(rawUrl = '', { width = 1600 } = {}) {
  const url = extractEmbeddedSrcIfPresent(rawUrl);
  if (!url) return '';

  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w${width}`;
  }

  if (isOneDriveImageUrl(url)) {
    return normalizeOneDriveUrl(url);
  }

  return url;
}

export function handleImageErrorWithDriveFallback(event, rawUrl) {
  const img = event?.currentTarget;
  if (!img) return;
  const fallback = getCloudImageFallbackUrl(rawUrl);
  if (fallback && img.dataset.cloudFallbackTried !== '1' && img.src !== fallback) {
    img.dataset.cloudFallbackTried = '1';
    img.src = fallback;
  }
}

export function getAlbumImages(item) {
  if (!item) return [];
  const list = [];
  if (item.image && String(item.image).trim()) {
    list.push(String(item.image).trim());
  }
  if (Array.isArray(item.images)) {
    for (const raw of item.images) {
      const cleaned = String(raw || '').trim();
      if (cleaned && !list.includes(cleaned)) {
        list.push(cleaned);
      }
    }
  }
  return list;
}
