/** Substitui as ações de login do servidor: nesta versão não há login, e "Sair" volta para o site. */
export async function sair() {
  window.location.hash = "#inicio";
}

export async function entrar(): Promise<{ erro?: string }> {
  return {};
}
