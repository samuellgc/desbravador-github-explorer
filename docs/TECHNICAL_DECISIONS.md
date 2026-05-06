# Decisões Técnicas

Este documento registra decisões relevantes do projeto e o motivo de cada escolha.

## Aplicação sem framework de UI

O desafio recomenda evitar frameworks como Vue e Angular. A aplicação foi construída com JavaScript moderno, ES Modules e Vite, mantendo React fora do projeto.

Impacto:

- Menor camada de abstração.
- Estrutura simples para avaliação.
- Mais responsabilidade sobre renderização e segurança dos templates.

## Vite como ferramenta de build

Vite foi escolhido para servir e empacotar a aplicação client-side.

Impacto:

- Ambiente de desenvolvimento rápido.
- Build otimizado.
- Suporte nativo a ES Modules.

## Axios para HTTP

Axios foi usado para consumir a API do GitHub, conforme preferência indicada no desafio.

Impacto:

- Cliente HTTP centralizado em `src/services/githubApi.js`.
- Timeout configurado para evitar requisições travadas.
- Tratamento de erros padronizado em `src/services/errors.js`.

## Roteamento com History API

As rotas são client-side e usam `window.history.pushState`.

Impacto:

- Atende ao requisito obrigatório de rotas.
- Evita dependência de bibliotecas de roteamento.
- Requer configuração de fallback no deploy, atendida por `public/_redirects`.

## Paginação por query params

A listagem usa query params para representar ordenação e página:

```txt
/users/octocat?sort=stars_desc&page=1
```

Impacto:

- Estado compartilhável por URL.
- Melhor suporte ao botão voltar do navegador.
- Recarregamento preserva a página e ordenação atuais.

## Search API para ordenação por estrelas

O endpoint `GET /users/{username}/repos` não ordena por estrelas. Para cumprir o requisito de ordenar inicialmente por popularidade sem carregar todos os repositórios, a ordenação por estrelas usa `GET /search/repositories`.

Impacto:

- Ordenação global por estrelas fica correta.
- A paginação continua buscando apenas 10 itens por requisição.
- A aplicação respeita o limite de 1.000 resultados navegáveis da Search API.

## Templates HTML com escape explícito

As views usam template strings e `innerHTML`. Para reduzir risco de XSS, dados vindos da API são escapados antes de entrar no HTML.

Impacto:

- Código segue simples e sem framework.
- Helpers de segurança são obrigatórios para qualquer dado externo.
- Testes cobrem as regras críticas de escape e validação de URL.

## Bootstrap para responsividade

Bootstrap 5 foi usado para grid, botões, formulários, cards e responsividade.

Impacto:

- Atende ao requisito de layout responsivo seguindo padrões Bootstrap.
- Reduz CSS customizado.
- Mantém visual consistente nos principais navegadores modernos.

## Vitest e GitHub Actions

Vitest cobre regras críticas de segurança, erros e integração com endpoints. GitHub Actions executa testes e build em pull requests e pushes para `main`.

Impacto:

- Aumenta confiança na entrega.
- Formaliza validação automatizada.
- Melhora avaliação de boas práticas.
