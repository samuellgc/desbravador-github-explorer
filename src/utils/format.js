const ptBrNumberFormatter = new Intl.NumberFormat('pt-BR');

/**
 * Formata números usando a localidade brasileira.
 */
export function formatNumber(value) {
  return ptBrNumberFormatter.format(Number(value || 0));
}

/**
 * Formata datas ISO retornadas pela API do GitHub.
 */
export function formatDate(value) {
  if (!value) return 'Não informada';

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}
