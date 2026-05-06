import { escapeHtml } from '../utils/security.js';

/**
 * Gera o HTML reutilizável para estados de carregamento.
 */
export function loadingTemplate(message = 'Carregando...') {
  return `
    <section class="d-flex justify-content-center align-items-center py-5" aria-live="polite">
      <div class="text-center">
        <div class="spinner-border" role="status" aria-hidden="true"></div>
        <p class="mt-3 mb-0 text-secondary">${escapeHtml(message)}</p>
      </div>
    </section>
  `;
}

/**
 * Gera o HTML reutilizável para estados de erro.
 */
export function errorTemplate({ title = 'Ops!', message, actionHref = '/', actionLabel = 'Voltar' }) {
  return `
    <section class="card border-danger-subtle shadow-sm mx-auto feedback-card">
      <div class="card-body text-center p-4">
        <h1 class="h4 text-danger">${escapeHtml(title)}</h1>
        <p class="text-secondary">${escapeHtml(message)}</p>
        <a href="${escapeHtml(actionHref)}" class="btn btn-primary" data-link>
          ${escapeHtml(actionLabel)}
        </a>
      </div>
    </section>
  `;
}

/**
 * Gera o HTML reutilizável para estados vazios.
 */
export function emptyStateTemplate({ title, message }) {
  return `
    <section class="card border-0 shadow-sm">
      <div class="card-body text-center p-4">
        <h2 class="h5">${escapeHtml(title)}</h2>
        <p class="mb-0 text-secondary">${escapeHtml(message)}</p>
      </div>
    </section>
  `;
}
