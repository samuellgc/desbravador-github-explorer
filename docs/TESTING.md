# Testes

Este projeto usa Vitest para validar regras críticas sem depender da API real do GitHub durante a execução dos testes.

## Comandos

```bash
npm test
npm run test:watch
npm run build
```

## Cobertura atual

- Segurança: escape de HTML, fallback de textos e validação de URLs externas do GitHub.
- Erros: mensagens para falha de rede, recurso inexistente, rate limit e instabilidade da API.
- API de repositórios: escolha correta entre Search API e endpoint de repositórios do usuário, paginação de 10 itens e limite de 1.000 resultados navegáveis da Search API.

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em `push` para `main` e em todo `pull_request`.

Etapas executadas:

1. Instala dependências com `npm ci`.
2. Executa testes com `npm test`.
3. Gera build de produção com `npm run build`.
