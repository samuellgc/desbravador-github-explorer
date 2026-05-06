/**
 * Opções de ordenação expostas no select da listagem de repositórios.
 *
 * As chaves são usadas também nos query params da rota `/users/:username`.
 */
export const SORT_OPTIONS = {
  stars_desc: 'Estrelas: maior para menor',
  stars_asc: 'Estrelas: menor para maior',
  name_asc: 'Nome: A-Z',
  name_desc: 'Nome: Z-A',
  updated_desc: 'Atualização: mais recentes',
};
