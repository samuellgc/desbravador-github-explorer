# Segurança

A aplicação consome apenas dados públicos da API do GitHub e não usa token no front-end.

## Medidas implementadas

- Dados textuais vindos da API são escapados antes de entrar em templates HTML.
- Links externos para repositórios e perfis aceitam somente URLs `https://github.com`.
- Links externos com `target="_blank"` usam `rel="noopener noreferrer"`.
- Parâmetros enviados para endpoints de usuário e repositório são codificados com `encodeURIComponent`.
- As chamadas HTTP usam `timeout` para evitar requisições penduradas indefinidamente.
- Erros comuns da API, como 404, 5xx e rate limit, recebem mensagens controladas.

## Limites conhecidos

- A aplicação é client-side; qualquer token inserido no código ficaria visível no navegador.
- A Search API do GitHub limita a navegação aos primeiros 1.000 resultados por consulta.
- Em produção, recomenda-se configurar Content Security Policy no provedor de hospedagem.

Exemplo de política para deploy estático:

```txt
default-src 'self';
connect-src 'self' https://api.github.com;
img-src 'self' https://avatars.githubusercontent.com;
script-src 'self';
style-src 'self' 'unsafe-inline';
base-uri 'self';
form-action 'self';
```
