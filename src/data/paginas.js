// título da aba e descrição (para o google) de cada página do site.
// a chave é o caminho em minúsculas; o que não estiver aqui usa a página "404".
const SITE = "taubaté esportes";

export const PAGINAS = {
  "/": {
    titulo: `${SITE} · handebol, vôlei e tênis de mesa de taubaté`,
    descricao:
      "jogos, resultados, classificação e notícias do handebol, do vôlei e do tênis de mesa de taubaté: as modalidades que quase não aparecem na mídia local.",
  },
  "/handebol": {
    titulo: `handebol · ${SITE}`,
    descricao: "próximos jogos, resultados, calendário, confrontos, classificação e elenco do handebol de taubaté.",
  },
  "/volleyball": {
    titulo: `vôlei · ${SITE}`,
    descricao: "próximos jogos, resultados, calendário, confrontos, classificação e elenco do vôlei de taubaté.",
  },
  "/tabletennis": {
    titulo: `tênis de mesa · ${SITE}`,
    descricao: "próximos jogos, resultados, calendário, confrontos, classificação e elenco do tênis de mesa de taubaté.",
  },
  "/news": {
    titulo: `notícias · ${SITE}`,
    descricao: "as últimas notícias do handebol, do vôlei e do tênis de mesa de taubaté.",
  },
  "/contato": {
    titulo: `contato · ${SITE}`,
    descricao: "fale com o taubaté esportes: telefone, e-mail, endereço e formulário de contato.",
  },
  "/favoritos": {
    titulo: `favoritos · ${SITE}`,
    descricao: "os times, campeonatos e atletas que você salvou no taubaté esportes.",
  },
  "/privacidade": {
    titulo: `política de privacidade · ${SITE}`,
    descricao: "quais dados o taubaté esportes coleta, para quê, por quanto tempo e como pedir para ver, corrigir ou apagar.",
  },
  "/termos": {
    titulo: `termos de uso · ${SITE}`,
    descricao: "as regras de uso do taubaté esportes, portal informativo e gratuito dos esportes de taubaté.",
  },
  "/entrar": {
    titulo: `entrar ou criar conta · ${SITE}`,
    descricao: "entre ou crie a sua conta grátis no taubaté esportes para salvar os seus times, campeonatos e atletas favoritos.",
  },
  "/conta": {
    titulo: `sua conta · ${SITE}`,
    descricao: "a sua conta no taubaté esportes: foto, avatar, senha e favoritos.",
  },
  "/conta/confirmar": {
    titulo: `confirmar e-mail · ${SITE}`,
    descricao: "confirmação do e-mail da conta no taubaté esportes.",
  },
  "/conta/nova-senha": {
    titulo: `senha nova · ${SITE}`,
    descricao: "crie uma senha nova para a sua conta no taubaté esportes.",
  },
  "/sair": {
    titulo: `sair da newsletter · ${SITE}`,
    descricao: "pare de receber a newsletter do taubaté esportes.",
  },
  "/newsletter/sair": {
    titulo: `sair da newsletter · ${SITE}`,
    descricao: "pare de receber a newsletter do taubaté esportes.",
  },
  "/redes": {
    titulo: `redes das equipes · ${SITE}`,
    descricao: "instagram, facebook e sites oficiais das equipes de handebol, vôlei e tênis de mesa de taubaté.",
  },
  404: {
    titulo: `página não encontrada · ${SITE}`,
    descricao: "esta página não existe no taubaté esportes.",
  },
};

// troca o título da aba e a descrição da página atual
export function aplicarPagina(caminho) {
  const chave = caminho.toLowerCase().replace(/\/+$/, "") || "/";
  const pagina = PAGINAS[chave] ?? PAGINAS[404];
  document.title = pagina.titulo;
  document.querySelector('meta[name="description"]')?.setAttribute("content", pagina.descricao);
}
