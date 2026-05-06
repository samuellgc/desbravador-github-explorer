# Padrões e Boas Práticas

Este documento descreve as convenções usadas no projeto para manter o código simples, previsível e fácil de avaliar.

## JavaScript

- Usar ES Modules em todos os arquivos.
- Usar `async/await` para chamadas assíncronas.
- Manter funções pequenas e orientadas a uma responsabilidade.
- Preferir funções puras em `utils/` para regras reutilizáveis.
- Concentrar integrações externas em `services/`.
- Documentar funções com JSDoc quando elas representam uma interface, regra de negócio ou helper compartilhado.

## Organização

- `views/` contém composição de tela e eventos de interface.
- `services/` contém chamadas HTTP e tratamento de erros externos.
- `utils/` contém formatação, segurança e constantes compartilhadas.
- `components/` contém templates reutilizáveis de feedback.
- `docs/` contém documentação técnica complementar.

## Segurança

- Nunca interpolar dados externos sem escape.
- Usar `escapeHtml` ou `textOrFallback` para textos vindos da API.
- Usar `safeGithubUrl` para links externos do GitHub.
- Manter `rel="noopener noreferrer"` em links com `target="_blank"`.
- Não incluir tokens pessoais no front-end.

## Performance

- Buscar repositórios com paginação de 10 itens por página.
- Evitar carregar todos os repositórios de uma vez.
- Manter o card do usuário renderizado ao trocar página ou ordenação.
- Atualizar somente a área da listagem durante paginação.

## Testes

- Testes unitários devem cobrir regras que podem quebrar requisitos do desafio.
- Chamadas para a API do GitHub devem ser mockadas nos testes.
- O build precisa passar junto com os testes antes de entrega.

## Documentação

- O README deve explicar instalação, execução, build, testes, rotas, APIs e deploy.
- Decisões técnicas com impacto no comportamento devem ficar documentadas em `docs/TECHNICAL_DECISIONS.md`.
- Mudanças de segurança devem ser refletidas em `docs/SECURITY.md`.
