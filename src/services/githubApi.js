import axios from 'axios';

export const REPOSITORIES_PER_PAGE = 10;

const SEARCH_RESULTS_LIMIT = 1000;

const REPOSITORY_SORT_CONFIG = {
  stars_desc: {
    endpoint: 'search',
    sort: 'stars',
    order: 'desc',
  },
  stars_asc: {
    endpoint: 'search',
    sort: 'stars',
    order: 'asc',
  },
  name_asc: {
    endpoint: 'repositories',
    sort: 'full_name',
    direction: 'asc',
  },
  name_desc: {
    endpoint: 'repositories',
    sort: 'full_name',
    direction: 'desc',
  },
  updated_desc: {
    endpoint: 'repositories',
    sort: 'updated',
    direction: 'desc',
  },
};

export const githubApi = axios.create({
  baseURL: 'https://api.github.com',
  timeout: 12000,
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2026-03-10',
  },
});

/**
 * Busca os dados públicos de um usuário do GitHub.
 */
export async function getUser(username) {
  const response = await githubApi.get(`/users/${encodeURIComponent(username)}`);
  return response.data;
}

/**
 * Busca os detalhes públicos de um repositório.
 */
export async function getRepository(owner, repository) {
  const response = await githubApi.get(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
  );
  return response.data;
}

/**
 * Busca uma página de repositórios de um usuário já ordenada pela API adequada.
 *
 * Ordenações por estrelas usam a Search API, pois `/users/{username}/repos`
 * não oferece ordenação por popularidade. Ordenações por nome e atualização
 * usam o endpoint de repositórios do usuário.
 */
export async function getUserRepositories({
  username,
  sortBy = 'stars_desc',
  page = 1,
  totalCount,
}) {
  const normalizedPage = normalizePage(page);
  const sortConfig = REPOSITORY_SORT_CONFIG[sortBy] || REPOSITORY_SORT_CONFIG.stars_desc;

  if (sortConfig.endpoint === 'search') {
    return getUserRepositoriesFromSearch(username, sortConfig, normalizedPage);
  }

  return getUserRepositoriesFromList(username, sortConfig, normalizedPage, totalCount);
}

/**
 * Consulta a Search API para ordenações por estrelas.
 */
async function getUserRepositoriesFromSearch(username, sortConfig, page) {
  const response = await githubApi.get('/search/repositories', {
    params: {
      q: `user:${username} fork:true`,
      sort: sortConfig.sort,
      order: sortConfig.order,
      per_page: REPOSITORIES_PER_PAGE,
      page,
    },
  });

  const totalCount = Number(response.data?.total_count || 0);
  const searchableCount = Math.min(totalCount, SEARCH_RESULTS_LIMIT);

  return {
    repositories: response.data?.items || [],
    totalCount,
    page,
    perPage: REPOSITORIES_PER_PAGE,
    totalPages: getTotalPages(searchableCount),
    incompleteResults: Boolean(response.data?.incomplete_results),
    limitedResults: totalCount > SEARCH_RESULTS_LIMIT,
  };
}

/**
 * Consulta o endpoint de repositórios do usuário para ordenações suportadas nativamente.
 */
async function getUserRepositoriesFromList(username, sortConfig, page, totalCount) {
  const response = await githubApi.get(`/users/${encodeURIComponent(username)}/repos`, {
    params: {
      type: 'owner',
      sort: sortConfig.sort,
      direction: sortConfig.direction,
      per_page: REPOSITORIES_PER_PAGE,
      page,
    },
  });

  const repositories = response.data || [];
  const normalizedTotalCount = Number(totalCount || 0);
  const headerTotalPages = getLastPageFromLinkHeader(response.headers?.link);
  const totalPages = headerTotalPages || getTotalPages(normalizedTotalCount || repositories.length);

  return {
    repositories,
    totalCount: normalizedTotalCount,
    page,
    perPage: REPOSITORIES_PER_PAGE,
    totalPages,
    incompleteResults: false,
    limitedResults: false,
  };
}

/**
 * Normaliza uma página recebida da URL ou da UI.
 */
function normalizePage(page) {
  const parsedPage = Number.parseInt(page, 10);
  return Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
}

/**
 * Calcula o total de páginas para o tamanho fixo da listagem.
 */
function getTotalPages(totalCount) {
  return Math.ceil(totalCount / REPOSITORIES_PER_PAGE);
}

/**
 * Extrai a última página do header Link enviado pela API do GitHub.
 */
function getLastPageFromLinkHeader(linkHeader) {
  if (!linkHeader) return 0;

  const lastPageLink = linkHeader
    .split(',')
    .map((link) => link.trim())
    .find((link) => link.includes('rel="last"'));

  if (!lastPageLink) return 0;

  const pageMatch = lastPageLink.match(/[?&]page=(\d+)/);
  return pageMatch ? Number(pageMatch[1]) : 0;
}
