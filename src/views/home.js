import { navigateTo } from '../router.js';

/**
 * Renderiza a página inicial com o formulário de busca por usuário do GitHub.
 */
export function renderHomePage(app) {
  app.innerHTML = `
    <section class="row justify-content-center">
      <div class="col-12 col-lg-9 col-xl-8">
        <div class="card border-0 shadow-sm search-card mx-auto">
          <div class="card-body p-4 p-md-5">
            <h1 class="display-6 fw-bold mb-3">Encontre os repositórios mais populares de um usuário do GitHub</h1>
            <p class="lead text-secondary mb-4">
              Busque um usuário, veja seus detalhes públicos e navegue pelos repositórios ordenados por estrelas.
            </p>

            <form id="searchForm" class="row g-2" novalidate>
              <div class="col-12 col-md">
                <label for="username" class="form-label visually-hidden">Usuário do GitHub</label>
                <input
                  id="username"
                  name="username"
                  class="form-control form-control-lg"
                  type="text"
                  placeholder="Ex.: octocat"
                  autocomplete="off"
                  required
                  minlength="1"
                  aria-describedby="usernameHelp"
                />
                <div id="usernameHelp" class="form-text">
                  Digite somente o login do usuário, sem @.
                </div>
              </div>
              <div class="col-12 col-md-auto">
                <button class="btn btn-primary btn-lg w-100" type="submit">
                  Buscar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

  const form = app.querySelector('#searchForm');
  const input = app.querySelector('#username');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const username = input.value.trim().replace(/^@/, '');

    if (!username) {
      input.classList.add('is-invalid');
      input.focus();
      return;
    }

    navigateTo(`/users/${encodeURIComponent(username)}`);
  });

  input.focus();
}
