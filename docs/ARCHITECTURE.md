# Arquitetura e Organização

O projeto é uma aplicação client-side criada com Vite, JavaScript moderno, Axios e Bootstrap. A aplicação não usa framework de UI; as telas são renderizadas por funções que escrevem templates HTML no elemento raiz.

## Objetivo do sistema

Permitir que uma pessoa busque um usuário do GitHub, visualize os dados públicos do perfil, navegue por uma lista paginada de repositórios e abra uma tela com os detalhes de um repositório específico.

## Estrutura de pastas

```txt
.github/
  workflows/       Pipeline de integração contínua
docs/              Documentação técnica do projeto
public/            Arquivos públicos copiados para o build
src/
  components/      Templates reutilizáveis de feedback visual
  services/        Integrações externas e tradução de erros
  utils/           Funções puras de formatação, segurança e constantes
  views/           Telas renderizadas pelas rotas
  main.js          Ponto de entrada da aplicação
  router.js        Roteamento client-side com History API
```

## Fluxo principal

1. A rota `/` renderiza o formulário de busca.
2. Ao buscar um login, a aplicação navega para `/users/:username`.
3. A página de usuário busca `GET /users/{username}` e renderiza o card do perfil.
4. A listagem de repositórios lê os query params `sort` e `page`.
5. A aplicação carrega apenas a página atual de repositórios.
6. Ao clicar em um repositório, a aplicação navega para `/repos/:owner/:repository`.
7. A página de detalhes consulta `GET /repos/{owner}/{repository}`.

## Estado da interface

O estado navegável da listagem fica na URL:

```txt
/users/octocat?sort=stars_desc&page=1
```

Essa escolha permite recarregar, compartilhar e voltar no histórico do navegador mantendo a mesma ordenação e página.

## Rotas

| Rota | Responsabilidade |
| --- | --- |
| `/` | Busca inicial por usuário |
| `/users/:username?sort=:sort&page=:page` | Perfil do usuário e listagem paginada |
| `/repos/:owner/:repository` | Detalhes do repositório |

## Integrações externas

Todas as chamadas HTTP são concentradas em `src/services/githubApi.js`.

| Caso de uso | Endpoint |
| --- | --- |
| Detalhes do usuário | `GET /users/{username}` |
| Repositórios por nome/atualização | `GET /users/{username}/repos` |
| Repositórios por estrelas | `GET /search/repositories` |
| Detalhes do repositório | `GET /repos/{owner}/{repository}` |

## Renderização

As views geram HTML por template string. Como essa abordagem exige cuidado com dados externos, todos os textos vindos da API passam por helpers de segurança antes da interpolação.
