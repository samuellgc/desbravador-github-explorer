import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './styles.css';

import { initRouter } from './router.js';
import { renderHomePage } from './views/home.js';
import { renderUserPage } from './views/user.js';
import { renderRepositoryPage } from './views/repository.js';
import { renderNotFoundPage } from './views/notFound.js';

const app = document.querySelector('#app');

initRouter({
  app,
  routes: [
    {
      regex: /^\/$/,
      render: () => renderHomePage(app),
    },
    {
      regex: /^\/users\/([^/]+)\/?$/,
      render: ([username]) => renderUserPage(app, decodeURIComponent(username)),
    },
    {
      regex: /^\/repos\/([^/]+)\/([^/]+)\/?$/,
      render: ([owner, repository]) =>
        renderRepositoryPage(
          app,
          decodeURIComponent(owner),
          decodeURIComponent(repository),
        ),
    },
  ],
  notFound: () => renderNotFoundPage(app),
});
