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

export function normalizeImageUrl(rawUrl = '', { width = 1600 } = {}) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';

  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w${width}`;
  }

  return url;
}

export function getGoogleDriveFallbackUrl(rawUrl = '', { width = 1600 } = {}) {
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (!driveId) return '';
  return `https://lh3.googleusercontent.com/d/${driveId}=w${width}`;
}

export function handleImageErrorWithDriveFallback(event, rawUrl) {
  const img = event?.currentTarget;
  if (!img) return;
  const fallback = getGoogleDriveFallbackUrl(rawUrl);
  if (fallback && img.dataset.driveFallbackTried !== '1' && img.src !== fallback) {
    img.dataset.driveFallbackTried = '1';
    img.src = fallback;
  }
}
