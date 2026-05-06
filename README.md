# Desbravador GitHub Explorer

Aplicação client-side para consultar a API REST do GitHub, buscar um usuário, exibir seus dados públicos e listar seus repositórios ordenados por popularidade.

## Demo

[URL Demo](https://gentle-lebkuchen-76bf6b.netlify.app/)

## Tecnologias

- JavaScript moderno com ES Modules
- Vite
- Axios
- Bootstrap 5
- HTML5 e CSS3
- Rotas client-side com History API, sem framework de UI

## Requisitos atendidos

- [x] Buscar por um usuário do GitHub
- [x] Exibir seguidores, seguindo, avatar, e-mail e bio
- [x] Listar repositórios do usuário
- [x] Ordenar inicialmente por número decrescente de estrelas
- [x] Permitir alterar a ordenação da listagem
- [x] Paginar repositórios com 10 itens por página
- [x] Exibir página de detalhes do repositório
- [x] Incluir link externo para o repositório no GitHub
- [x] Usar rotas client-side
- [x] Layout responsivo com Bootstrap
- [x] Tratamento de erro para usuário/repositório inexistente e limite da API

## Rotas

| Rota                                      | Descrição                                               |
| ----------------------------------------- | ------------------------------------------------------- |
| `/`                                       | Tela inicial com busca de usuário                       |
| `/users/:username?sort=stars_desc&page=1` | Detalhes do usuário e listagem paginada de repositórios |
| `/repos/:owner/:repository`               | Detalhes de um repositório                              |

## APIs consumidas

```txt
GET https://api.github.com/users/{username}
GET https://api.github.com/users/{username}/repos
GET https://api.github.com/search/repositories
GET https://api.github.com/repos/{owner}/{repo}
```

## Como rodar localmente

Pré-requisito: Node.js 20.19+.

```bash
npm install
npm run dev
```

Depois, acesse o endereço exibido no terminal. Normalmente será:

```txt
http://localhost:5173
```

## Build de produção

```bash
npm run build
npm run preview
```

A pasta de saída será `dist/`.

## Deploy

O projeto inclui `netlify.toml` para garantir que o Netlify execute `npm run build` e publique a pasta `dist/`. Se o deploy publicar a raiz do projeto, a página aparece sem estilos e sem JavaScript carregado.

## Testes

```bash
npm test
npm run test:watch
```

Os testes usam Vitest e cobrem regras de segurança, tratamento de erros e paginação/seleção de endpoints da API do GitHub.

Mais detalhes em [`docs/TESTING.md`](docs/TESTING.md).

## Integração contínua

O projeto inclui GitHub Actions em `.github/workflows/ci.yml`.

O CI roda em pushes para `main` e em pull requests:

```txt
npm ci
npm test
npm run build
```

## Documentação do sistema

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): arquitetura, fluxo principal, rotas e organização de pastas.
- [`docs/CODE_STANDARDS.md`](docs/CODE_STANDARDS.md): padrões de código, boas práticas, segurança, performance e testes.
- [`docs/TECHNICAL_DECISIONS.md`](docs/TECHNICAL_DECISIONS.md): decisões técnicas e seus impactos.
- [`docs/SECURITY.md`](docs/SECURITY.md): medidas de segurança e limites conhecidos.
- [`docs/TESTING.md`](docs/TESTING.md): estratégia de testes e CI.

## Observações de segurança e performance

- A aplicação consulta apenas dados públicos do GitHub.
- Não coloque token pessoal do GitHub no front-end. Código client-side fica visível no navegador.
- A API REST do GitHub possui limite baixo para chamadas não autenticadas. A aplicação trata erro de rate limit, mas muitos testes em sequência podem atingir esse limite.
- Os textos recebidos da API são escapados antes de entrar no HTML para reduzir risco de XSS.
- Links externos são restringidos para URLs HTTPS do GitHub e usam `rel="noopener noreferrer"`.
- Os repositórios são buscados com paginação de 10 itens por requisição.
- A ordenação por estrelas usa a Search API do GitHub, porque o endpoint de repositórios do usuário não ordena por popularidade.
- A Search API retorna no máximo 1.000 resultados navegáveis por consulta; a aplicação limita a paginação a esse teto.

Mais detalhes em [`docs/SECURITY.md`](docs/SECURITY.md).

## Estrutura

```txt
.github/
  workflows/ci.yml  Pipeline de CI
docs/             Documentação técnica do sistema
public/           Arquivos estáticos para deploy
src/
  components/      Feedbacks visuais reutilizáveis
  services/        Cliente Axios e tratamento de erros
  utils/           Formatação, ordenação e segurança
  views/           Telas da aplicação
  main.js          Entrada da aplicação
  router.js        Rotas client-side
```
