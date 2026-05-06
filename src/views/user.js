import { getUser, getUserRepositories } from '../services/githubApi.js';
import { getGithubErrorMessage } from '../services/errors.js';
import { errorTemplate, loadingTemplate, emptyStateTemplate } from '../components/feedback.js';
import { formatDate, formatNumber } from '../utils/format.js';
import { escapeHtml, safeGithubUrl, textOrFallback } from '../utils/security.js';
import { SORT_OPTIONS } from '../utils/repositories.js';

const DEFAULT_SORT = 'stars_desc';

/**
 * Renderiza a página de detalhes do usuário e sua listagem paginada de repositórios.
 */
export async function renderUserPage(app, username) {
  app.innerHTML = loadingTemplate(`Buscando dados de ${username}...`);

  try {
    const user = await getUser(username);
    const initialState = getRepositoryQueryState();

    replaceRouteIfNeeded(username, initialState);
    app.innerHTML = userPageTemplate(user, user.public_repos, initialState.sortBy);

    const sortSelect = app.querySelector('#sortRepositories');
    const repositoryList = app.querySelector('#repositoryList');
    const repositoryPagination = app.querySelector('#repositoryPagination');
    let currentRequestId = 0;

    /**
     * Carrega somente a área de repositórios, mantendo o card do usuário renderizado.
     */
    async function loadRepositories(state, { updateUrl = false } = {}) {
      const queryState = normalizeRepositoryQueryState(state);
      const requestId = ++currentRequestId;

      if (updateUrl) {
        window.history.pushState({}, '', createUserRoute(username, queryState));
      }

      sortSelect.value = queryState.sortBy;
      repositoryPagination.innerHTML = '';
      repositoryList.innerHTML = `
        <div class="col-12">
          ${loadingTemplate('Buscando repositórios...')}
        </div>
      `;

      try {
        const result = await getUserRepositories({
          username,
          sortBy: queryState.sortBy,
          page: queryState.page,
          totalCount: user.public_repos,
        });

        if (requestId !== currentRequestId) return;

        const totalPages = Math.max(result.totalPages, 1);

        if (queryState.page > totalPages) {
          const lastAvailableState = { ...queryState, page: totalPages };
          window.history.replaceState({}, '', createUserRoute(username, lastAvailableState));
          await loadRepositories(lastAvailableState);
          return;
        }

        renderRepositoryList(repositoryList, result.repositories);
        renderPagination(repositoryPagination, result, queryState, (nextPage) => {
          loadRepositories({ ...queryState, page: nextPage }, { updateUrl: true });
        });
      } catch (error) {
        if (requestId !== currentRequestId) return;

        repositoryPagination.innerHTML = '';
        repositoryList.innerHTML = `
          <div class="col-12">
            ${errorTemplate({
              title: 'Não foi possível carregar os repositórios',
              message: getGithubErrorMessage(error, 'repositório'),
              actionHref: createUserRoute(username, queryState),
              actionLabel: 'Tentar novamente',
            })}
          </div>
        `;
      }
    }

    sortSelect.addEventListener('change', () => {
      loadRepositories({ sortBy: sortSelect.value, page: 1 }, { updateUrl: true });
    });

    await loadRepositories(initialState);
  } catch (error) {
    app.innerHTML = errorTemplate({
      title: 'Não foi possível carregar o usuário',
      message: getGithubErrorMessage(error, 'usuário'),
      actionHref: '/',
      actionLabel: 'Fazer nova busca',
    });
  }
}

/**
 * Monta o template HTML da página de usuário.
 */
function userPageTemplate(user, repositoryCount, selectedSort) {
  const displayName = user.name || user.login;
  const githubUrl = safeGithubUrl(user.html_url);

  return `
    <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-4">
      <a href="/" class="btn btn-outline-secondary" data-link>← Nova busca</a>
      <a href="${escapeHtml(githubUrl)}" class="btn btn-outline-dark" target="_blank" rel="noopener noreferrer">
        Abrir perfil no GitHub
      </a>
    </div>

    <section class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <div class="row g-4 align-items-center">
          <div class="col-12 col-md-auto text-center">
            <img
              src="${escapeHtml(user.avatar_url)}"
              alt="Avatar de ${escapeHtml(user.login)}"
              class="rounded-circle avatar shadow-sm"
              width="144"
              height="144"
            />
          </div>
          <div class="col-12 col-md">
            <p class="text-secondary mb-1">@${escapeHtml(user.login)}</p>
            <h1 class="h2 fw-bold mb-2">${escapeHtml(displayName)}</h1>
            <p class="text-secondary mb-3">${textOrFallback(user.bio, 'Bio não informada')}</p>

            <div class="row g-3 user-stats">
              <div class="col-6 col-md-3">
                <span class="d-block fw-bold">${formatNumber(user.followers)}</span>
                <span class="small text-secondary">Seguidores</span>
              </div>
              <div class="col-6 col-md-3">
                <span class="d-block fw-bold">${formatNumber(user.following)}</span>
                <span class="small text-secondary">Seguindo</span>
              </div>
              <div class="col-12 col-md-3">
                <span class="d-block fw-bold text-break">${textOrFallback(user.email)}</span>
                <span class="small text-secondary">E-mail</span>
              </div>
              <div class="col-12 col-md-3">
                <span class="d-block fw-bold">${formatNumber(repositoryCount)}</span>
                <span class="small text-secondary">Repositórios</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="repositoriesTitle">
      <div class="d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between mb-3">
        <div>
          <h2 id="repositoriesTitle" class="h4 mb-1">Repositórios</h2>
          <p class="text-secondary mb-0">Ordenação inicial por número decrescente de estrelas.</p>
        </div>

        <div class="sort-control">
          <label for="sortRepositories" class="form-label small text-secondary mb-1">Ordenar por</label>
          <select id="sortRepositories" class="form-select">
            ${Object.entries(SORT_OPTIONS)
              .map(
                ([value, label]) =>
                  `<option value="${escapeHtml(value)}" ${
                    value === selectedSort ? 'selected' : ''
                  }>${escapeHtml(label)}</option>`,
              )
              .join('')}
          </select>
        </div>
      </div>

      <div id="repositoryList" class="row g-3"></div>
      <div id="repositoryPagination" class="mt-4"></div>
    </section>
  `;
}

/**
 * Renderiza a grade de repositórios ou o estado vazio.
 */
function renderRepositoryList(container, repositories) {
  if (!repositories.length) {
    container.innerHTML = `
      <div class="col-12">
        ${emptyStateTemplate({
          title: 'Nenhum repositório público encontrado',
          message: 'Esse usuário não possui repositórios públicos próprios disponíveis pela API.',
        })}
      </div>
    `;
    return;
  }

  container.innerHTML = repositories.map(repositoryCardTemplate).join('');
}

/**
 * Monta o card de um repositório na listagem.
 */
function repositoryCardTemplate(repository) {
  const route = `/repos/${encodeURIComponent(repository.owner.login)}/${encodeURIComponent(
    repository.name,
  )}`;

  return `
    <div class="col-12 col-md-6 col-xl-4">
      <article class="card h-100 border-0 shadow-sm repo-card">
        <div class="card-body d-flex flex-column p-4">
          <div class="d-flex justify-content-between gap-3 align-items-start mb-2">
            <h3 class="h5 mb-0 text-break">
              <a href="${escapeHtml(route)}" class="stretched-link text-decoration-none" data-link>
                ${escapeHtml(repository.name)}
              </a>
            </h3>
            <span class="badge text-bg-warning flex-shrink-0" title="Estrelas">
              ★ ${formatNumber(repository.stargazers_count)}
            </span>
          </div>

          <p class="text-secondary flex-grow-1 mb-3">
            ${textOrFallback(repository.description, 'Sem descrição.')}
          </p>

          <div class="d-flex flex-wrap gap-2 small text-secondary position-relative z-1">
            <span class="badge text-bg-light border">${textOrFallback(repository.language, 'Linguagem não informada')}</span>
            <span>Atualizado em ${formatDate(repository.updated_at)}</span>
          </div>
        </div>
      </article>
    </div>
  `;
}

/**
 * Renderiza os controles de paginação da listagem.
 */
function renderPagination(container, result, queryState, onPageChange) {
  if (!result.repositories.length) {
    container.innerHTML = '';
    return;
  }

  const totalPages = Math.max(result.totalPages, 1);
  const firstItem = (queryState.page - 1) * result.perPage + 1;
  const lastItem = Math.min(queryState.page * result.perPage, result.totalCount);
  const hasPreviousPage = queryState.page > 1;
  const hasNextPage = queryState.page < totalPages;
  const resultNote = result.limitedResults
    ? ' (primeiros 1.000 navegáveis pela API)'
    : result.incompleteResults
      ? ' (resultado parcial)'
      : '';

  container.innerHTML = `
    <nav
      class="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3"
      aria-label="Paginação de repositórios"
    >
      <p class="small text-secondary mb-0">
        Exibindo ${formatNumber(firstItem)}-${formatNumber(lastItem)} de ${formatNumber(
          result.totalCount,
        )} repositórios${resultNote}
      </p>

      <div class="d-flex align-items-center gap-2">
        <button
          class="btn btn-outline-primary"
          type="button"
          data-page="${queryState.page - 1}"
          ${hasPreviousPage ? '' : 'disabled'}
        >
          Anterior
        </button>
        <span class="small text-secondary text-nowrap">
          Página ${formatNumber(queryState.page)} de ${formatNumber(totalPages)}
        </span>
        <button
          class="btn btn-outline-primary"
          type="button"
          data-page="${queryState.page + 1}"
          ${hasNextPage ? '' : 'disabled'}
        >
          Próxima
        </button>
      </div>
    </nav>
  `;

  container.querySelectorAll('button[data-page]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextPage = Number(button.dataset.page);
      if (Number.isFinite(nextPage)) onPageChange(nextPage);
    });
  });
}

/**
 * Lê os query params da URL e converte para estado da listagem.
 */
function getRepositoryQueryState() {
  const params = new URLSearchParams(window.location.search);

  return normalizeRepositoryQueryState({
    sortBy: params.get('sort'),
    page: params.get('page'),
  });
}

/**
 * Valida a ordenação e a página usadas na listagem de repositórios.
 */
function normalizeRepositoryQueryState({ sortBy, page }) {
  const parsedPage = Number.parseInt(page, 10);

  return {
    sortBy: Object.prototype.hasOwnProperty.call(SORT_OPTIONS, sortBy) ? sortBy : DEFAULT_SORT,
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
  };
}

/**
 * Cria a URL canônica da página de usuário com estado de ordenação e paginação.
 */
function createUserRoute(username, { sortBy, page }) {
  const params = new URLSearchParams({
    sort: sortBy,
    page: String(page),
  });

  return `/users/${encodeURIComponent(username)}?${params.toString()}`;
}

/**
 * Substitui a URL atual pela versão canônica quando query params estão ausentes ou inválidos.
 */
function replaceRouteIfNeeded(username, queryState) {
  const normalizedRoute = createUserRoute(username, queryState);
  const currentRoute = `${window.location.pathname}${window.location.search}`;

  if (currentRoute !== normalizedRoute) {
    window.history.replaceState({}, '', normalizedRoute);
  }
}
