const htmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
};

/**
 * Escapa caracteres que poderiam alterar a estrutura do HTML.
 */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

/**
 * Retorna um texto escapado ou um fallback quando o valor está vazio.
 */
export function textOrFallback(value, fallback = 'Não informado') {
  const normalizedValue = typeof value === 'string' ? value.trim() : value;
  return escapeHtml(normalizedValue || fallback);
}

/**
 * Restringe links externos para URLs HTTPS do domínio oficial do GitHub.
 */
export function safeGithubUrl(value) {
  if (typeof value !== 'string') return '#';

  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '#';
  } catch {
    return '#';
  }
}
