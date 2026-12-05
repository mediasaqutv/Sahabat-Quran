function formatDuration(totalSeconds) {
  const sec = Number(totalSeconds);
  if (!Number.isFinite(sec) || sec <= 0) return '';

  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = Math.floor(sec % 60);

  const pad = (n) => String(n).padStart(2, '0');
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

function parseIsoDurationToSeconds(iso = '') {
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!match) return 0;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

export function extractVideoId(input = '') {
  const trimmed = String(input).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const parsed = new URL(
      trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    );
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (parsed.hostname.includes('youtu.be') && segments[0]) {
      const id = segments[0].slice(0, 11);
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }

    const markerIdx = segments.findIndex((seg) =>
      ['live', 'embed', 'shorts', 'v'].includes(seg)
    );
    if (markerIdx !== -1 && segments[markerIdx + 1]) {
      const id = segments[markerIdx + 1].slice(0, 11);
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
  } catch {
    // fallback regex
  }

  const match = trimmed.match(
    /(?:v=|youtu\.be\/|\/live\/|\/embed\/|\/shorts\/)([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] || '';
}

export async function fetchYouTubeMetadata(rawInput) {
  const videoId = extractVideoId(rawInput);
  if (!videoId) {
    return { error: 'ID YouTube tidak valid', status: 400 };
  }

  let seconds = 0;
  let title = '';

  const watchRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    },
  });

  if (watchRes.ok) {
    const html = await watchRes.text();

    // 1. Cari lengthSeconds di ytInitialPlayerResponse
    const lengthMatch = html.match(/"lengthSeconds":"(\d+)"/);
    if (lengthMatch?.[1]) {
      seconds = Number(lengthMatch[1]);
    }

    // 2. Fallback: approxDurationMs
    if (!seconds) {
      const msMatch = html.match(/"approxDurationMs":"(\d+)"/);
      if (msMatch?.[1]) {
        seconds = Math.round(Number(msMatch[1]) / 1000);
      }
    }

    // 3. Fallback: meta itemprop="duration" (PT2H4M16S)
    if (!seconds) {
      const isoMatch = html.match(
        /itemprop="duration"\s+content="(PT[^"]+)"/i
      );
      if (isoMatch?.[1]) {
        seconds = parseIsoDurationToSeconds(isoMatch[1]);
      }
    }

    // Ambil judul dari meta og:title
    const ogTitleMatch = html.match(
      /<meta\s+property="og:title"\s+content="([^"]+)"/i
    );
    if (ogTitleMatch?.[1]) {
      title = ogTitleMatch[1]
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
    }
  }

  // Fallback judul via YouTube oEmbed resmi
  if (!title) {
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${videoId}`
        )}&format=json`
      );
      if (oembedRes.ok) {
        const oembed = await oembedRes.json();
        title = oembed.title || '';
      }
    } catch {
      // abaikan jika oEmbed gagal
    }
  }

  return {
    id: videoId,
    seconds,
    duration: formatDuration(seconds),
    title,
    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

export default async function handler(req, res) {
  const input = req.query?.url || req.query?.id || '';
  if (!input) {
    return res.status(400).json({ error: 'Parameter url atau id wajib diisi.' });
  }

  try {
    const meta = await fetchYouTubeMetadata(input);
    if (meta.error) {
      return res.status(meta.status || 400).json({ error: meta.error });
    }
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=86400, stale-while-revalidate=604800'
    );
    return res.status(200).json(meta);
  } catch (error) {
    return res.status(500).json({
      error: error?.message || 'Gagal mengambil metadata YouTube.',
    });
  }
}
