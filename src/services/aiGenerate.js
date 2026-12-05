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
  return data.text || '';
}
