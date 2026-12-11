const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function getTodayDateValue() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseGalleryDateTs(dateStr = '') {
  const cleaned = String(dateStr || '').trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const ts = Date.UTC(year, month, day);
    return Number.isNaN(ts) ? null : ts;
  }
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? null : parsed;
}

export function formatGalleryDateId(dateStr = '') {
  const cleaned = String(dateStr || '').trim();
  if (!cleaned) return '';
  const match = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return cleaned;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11) return cleaned;
  return `${day} ${MONTHS_ID[monthIdx]} ${year}`;
}

export function sortGalleryPhotos(photos = [], sortMode = 'newest') {
  const indexed = photos.map((item, origIdx) => ({
    item,
    origIdx,
    ts: parseGalleryDateTs(item?.date),
  }));

  if (sortMode === 'newest') {
    indexed.sort((a, b) => {
      if (a.ts !== null && b.ts !== null) {
        return b.ts !== a.ts ? b.ts - a.ts : a.origIdx - b.origIdx;
      }
      if (a.ts !== null) return -1;
      if (b.ts !== null) return 1;
      return a.origIdx - b.origIdx;
    });
  } else if (sortMode === 'oldest') {
    indexed.sort((a, b) => {
      if (a.ts !== null && b.ts !== null) {
        return a.ts !== b.ts ? a.ts - b.ts : b.origIdx - a.origIdx;
      }
      if (a.ts !== null) return -1;
      if (b.ts !== null) return 1;
      return b.origIdx - a.origIdx;
    });
  } else if (sortMode === 'title-asc') {
    indexed.sort((a, b) =>
      String(a.item?.title || '').localeCompare(
        String(b.item?.title || ''),
        'id'
      )
    );
  } else if (sortMode === 'title-desc') {
    indexed.sort((a, b) =>
      String(b.item?.title || '').localeCompare(
        String(a.item?.title || ''),
        'id'
      )
    );
  } else if (sortMode === 'category-asc') {
    indexed.sort((a, b) => {
      const catCmp = String(a.item?.category || '').localeCompare(
        String(b.item?.category || ''),
        'id'
      );
      return catCmp !== 0
        ? catCmp
        : String(a.item?.title || '').localeCompare(
            String(b.item?.title || ''),
            'id'
          );
    });
  }

  return indexed.map((entry) => entry.item);
}
