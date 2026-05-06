import { errorTemplate } from '../components/feedback.js';

export function renderNotFoundPage(app) {
  app.innerHTML = errorTemplate({
    title: 'Página não encontrada',
    message: 'A rota solicitada não existe nesta aplicação.',
    actionHref: '/',
    actionLabel: 'Ir para a busca',
  });
}
