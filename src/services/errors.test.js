import { describe, expect, it } from 'vitest';

import { getGithubErrorMessage } from './errors.js';

describe('getGithubErrorMessage', () => {
  it('retorna mensagem clara para erro de rede', () => {
    expect(getGithubErrorMessage(new Error('Network Error'))).toContain(
      'Não foi possível conectar',
    );
  });

  it('retorna mensagem contextual para 404', () => {
    const message = getGithubErrorMessage({ response: { status: 404 } }, 'usuário');

    expect(message).toContain('Não encontramos esse usuário');
  });

  it('identifica limite de requisições não autenticadas', () => {
    const message = getGithubErrorMessage({
      response: {
        status: 403,
        headers: {
          'x-ratelimit-remaining': '0',
          'x-ratelimit-reset': '1767225600',
        },
      },
    });

    expect(message).toContain('limite de requisições');
  });

  it('retorna mensagem para instabilidade da API', () => {
    const message = getGithubErrorMessage({ response: { status: 500 } });

    expect(message).toContain('instabilidade temporária');
  });
});
