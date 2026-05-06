const htmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

export function textOrFallback(value, fallback = 'Não informado') {
  const normalizedValue = typeof value === 'string' ? value.trim() : value;
  return escapeHtml(normalizedValue || fallback);
}

export function safeGithubUrl(value) {
  if (typeof value !== 'string') return '#';

  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '#';
  } catch {
    return '#';
  }
}
