export async function requestAutoGenerate({
  fieldType = 'short_description',
  label = '',
  currentValue = '',
  context = '',
}) {
  const res = await fetch('/api/ai-generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fieldType,
      label,
      currentValue,
      context,
    }),
  });

  if (!res.ok) {
    throw new Error('Gagal membuat teks otomatis.');
  }

  const data = await res.json();
  return {
    text: data.text || '',
    source: data.source || 'template',
  };
}

export async function checkGeminiStatus(runLiveTest = false) {
  try {
    const res = await fetch(
      runLiveTest ? '/api/ai-generate?test=1' : '/api/ai-generate'
    );
    if (!res.ok) {
      return {
        configured: false,
        connected: false,
        message: 'Endpoint /api/ai-generate belum aktif.',
      };
    }
    return await res.json();
  } catch {
    return {
      configured: false,
      connected: false,
      message: 'Tidak dapat memeriksa status Gemini API.',
    };
  }
}
