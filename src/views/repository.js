import { getRepository } from '../services/githubApi.js';
import { getGithubErrorMessage } from '../services/errors.js';
import { errorTemplate, loadingTemplate } from '../components/feedback.js';
import { formatDate, formatNumber } from '../utils/format.js';
import { escapeHtml, safeGithubUrl, textOrFallback } from '../utils/security.js';

/**
 * Renderiza a página de detalhes de um repositório.
 */
export async function renderRepositoryPage(app, owner, repositoryName) {
  app.innerHTML = loadingTemplate(`Buscando detalhes de ${owner}/${repositoryName}...`);

  try {
    const repository = await getRepository(owner, repositoryName);
    app.innerHTML = repositoryPageTemplate(repository);
  } catch (error) {
    app.innerHTML = errorTemplate({
      title: 'Não foi possível carregar o repositório',
      message: getGithubErrorMessage(error, 'repositório'),
      actionHref: `/users/${encodeURIComponent(owner)}`,
      actionLabel: `Voltar para ${owner}`,
    });
  }
}

/**
 * Monta o template HTML da página de detalhes de repositório.
 */
function repositoryPageTemplate(repository) {
  const owner = repository.owner?.login || '';
  const repositoryUrl = safeGithubUrl(repository.html_url);
  const ownerRoute = `/users/${encodeURIComponent(owner)}`;

  return `
    <div class="mb-4">
      <a href="${escapeHtml(ownerRoute)}" class="btn btn-outline-secondary" data-link>
        ← Voltar para repositórios de ${escapeHtml(owner)}
      </a>
    </div>

    <article class="card border-0 shadow-sm repo-detail-card">
      <div class="card-body p-4 p-md-5">
        <div class="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
          <div>
            <p class="text-secondary mb-1">${escapeHtml(repository.full_name)}</p>
            <h1 class="display-6 fw-bold text-break mb-0">${escapeHtml(repository.name)}</h1>
          </div>
          <a
            href="${escapeHtml(repositoryUrl)}"
            class="btn btn-dark align-self-start"
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir no GitHub
          </a>
        </div>

        <p class="lead text-secondary mb-4">
          ${textOrFallback(repository.description, 'Sem descrição.')}
        </p>

        <div class="row g-3 mb-4">
          <div class="col-12 col-md-4">
            <div class="stat-card rounded-3 p-3 h-100">
              <span class="small text-secondary d-block">Estrelas</span>
              <strong class="fs-4">★ ${formatNumber(repository.stargazers_count)}</strong>
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="stat-card rounded-3 p-3 h-100">
              <span class="small text-secondary d-block">Linguagem</span>
              <strong class="fs-4 text-break">${textOrFallback(repository.language, 'Não informada')}</strong>
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="stat-card rounded-3 p-3 h-100">
              <span class="small text-secondary d-block">Atualizado em</span>
              <strong class="fs-4">${formatDate(repository.updated_at)}</strong>
            </div>
          </div>
        </div>

        <dl class="row mb-0">
          <dt class="col-sm-3">Nome</dt>
          <dd class="col-sm-9 text-break">${escapeHtml(repository.name)}</dd>

          <dt class="col-sm-3">Descrição</dt>
          <dd class="col-sm-9">${textOrFallback(repository.description, 'Sem descrição.')}</dd>

          <dt class="col-sm-3">Número de estrelas</dt>
          <dd class="col-sm-9">${formatNumber(repository.stargazers_count)}</dd>

          <dt class="col-sm-3">Linguagem</dt>
          <dd class="col-sm-9">${textOrFallback(repository.language, 'Não informada')}</dd>

          <dt class="col-sm-3">Link externo</dt>
          <dd class="col-sm-9 text-break">
            <a href="${escapeHtml(repositoryUrl)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(repositoryUrl)}
            </a>
          </dd>
        </dl>
      </div>
    </article>
  `;
}
