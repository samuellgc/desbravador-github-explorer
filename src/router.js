let currentApp = null;
let routeTable = [];
let notFoundRenderer = null;

/**
 * Inicializa o roteador client-side baseado na History API.
 */
export function initRouter({ app, routes, notFound }) {
  currentApp = app;
  routeTable = routes;
  notFoundRenderer = notFound;

  document.addEventListener('click', handleInternalLinkClick);
  window.addEventListener('popstate', resolveRoute);

  resolveRoute();
}

/**
 * Navega para uma rota interna sem recarregar a página.
 */
export function navigateTo(path) {
  const currentPath = `${window.location.pathname}${window.location.search}`;

  if (currentPath === path) {
    resolveRoute();
    return;
  }

  window.history.pushState({}, '', path);
  resolveRoute();
}

/**
 * Intercepta cliques em links internos marcados com data-link.
 */
function handleInternalLinkClick(event) {
  const link = event.target.closest('a[data-link]');

  if (!link || event.defaultPrevented) return;
  if (link.target === '_blank') return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const href = link.getAttribute('href');

  if (!href || href.startsWith('http') || href.startsWith('mailto:')) return;

  event.preventDefault();
  navigateTo(href);
}

/**
 * Resolve a rota atual e chama o renderer associado.
 */
function resolveRoute() {
  const path = window.location.pathname;
  const matchedRoute = routeTable.find((route) => route.regex.test(path));

  if (!matchedRoute) {
    notFoundRenderer?.();
    focusApp();
    return;
  }

  const matches = path.match(matchedRoute.regex);
  const params = matches ? matches.slice(1) : [];

  matchedRoute.render(params);
  focusApp();
}

/**
 * Reposiciona o foco no container principal após mudanças de rota.
 */
function focusApp() {
  window.scrollTo({ top: 0, behavior: 'auto' });
  currentApp?.focus({ preventScroll: true });
}
