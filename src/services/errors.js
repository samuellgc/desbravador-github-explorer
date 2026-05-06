/**
 * Traduz erros da API do GitHub para mensagens amigáveis ao usuário.
 */
export function getGithubErrorMessage(error, resourceLabel = 'recurso') {
  if (!error.response) {
    return 'Não foi possível conectar à API do GitHub. Verifique sua conexão e tente novamente.';
  }

  const { status, headers, data } = error.response;

  if (status === 404) {
    return `Não encontramos esse ${resourceLabel}. Confira se o nome foi digitado corretamente.`;
  }

  if (status === 403 && headers?.['x-ratelimit-remaining'] === '0') {
    const resetTimestamp = Number(headers['x-ratelimit-reset']);
    const resetText = Number.isFinite(resetTimestamp)
      ? new Date(resetTimestamp * 1000).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'mais tarde';

    return `O limite de requisições não autenticadas da API do GitHub foi atingido. Tente novamente após ${resetText}.`;
  }

  if (status >= 500) {
    return 'A API do GitHub retornou uma instabilidade temporária. Tente novamente em alguns instantes.';
  }

  return data?.message
    ? `A API do GitHub respondeu com erro: ${data.message}.`
    : 'Ocorreu um erro inesperado ao consultar a API do GitHub.';
}
