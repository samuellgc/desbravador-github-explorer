import { afterEach, describe, expect, it, vi } from 'vitest';

import { getUserRepositories, githubApi, REPOSITORIES_PER_PAGE } from './githubApi.js';

describe('getUserRepositories', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('usa a Search API para ordenar globalmente por estrelas decrescentes', async () => {
    const getSpy = vi.spyOn(githubApi, 'get').mockResolvedValue({
      data: {
        total_count: 25,
        incomplete_results: false,
        items: [{ name: 'popular-repo' }],
      },
      headers: {},
    });

    const result = await getUserRepositories({
      username: 'octocat',
      sortBy: 'stars_desc',
      page: 2,
    });

    expect(getSpy).toHaveBeenCalledWith('/search/repositories', {
      params: {
        q: 'user:octocat fork:true',
        sort: 'stars',
        order: 'desc',
        per_page: REPOSITORIES_PER_PAGE,
        page: 2,
      },
    });
    expect(result).toMatchObject({
      repositories: [{ name: 'popular-repo' }],
      totalCount: 25,
      page: 2,
      perPage: REPOSITORIES_PER_PAGE,
      totalPages: 3,
      incompleteResults: false,
      limitedResults: false,
    });
  });

  it('usa o endpoint de repositórios do usuário para ordenação por nome', async () => {
    const getSpy = vi.spyOn(githubApi, 'get').mockResolvedValue({
      data: [{ name: 'z-repo' }],
      headers: {
        link: '<https://api.github.com/users/octocat/repos?page=3>; rel="last"',
      },
    });

    const result = await getUserRepositories({
      username: 'octocat',
      sortBy: 'name_desc',
      page: 3,
      totalCount: 25,
    });

    expect(getSpy).toHaveBeenCalledWith('/users/octocat/repos', {
      params: {
        type: 'owner',
        sort: 'full_name',
        direction: 'desc',
        per_page: REPOSITORIES_PER_PAGE,
        page: 3,
      },
    });
    expect(result).toMatchObject({
      repositories: [{ name: 'z-repo' }],
      totalCount: 25,
      totalPages: 3,
      limitedResults: false,
    });
  });

  it('normaliza página inválida e limita a paginação navegável da Search API', async () => {
    vi.spyOn(githubApi, 'get').mockResolvedValue({
      data: {
        total_count: 1200,
        incomplete_results: true,
        items: [],
      },
      headers: {},
    });

    const result = await getUserRepositories({
      username: 'octocat',
      sortBy: 'stars_asc',
      page: 'abc',
    });

    expect(result).toMatchObject({
      totalCount: 1200,
      page: 1,
      totalPages: 100,
      incompleteResults: true,
      limitedResults: true,
    });
  });
});
