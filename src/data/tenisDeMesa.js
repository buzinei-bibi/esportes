// dados do Tabletennis (usados na página do esporte e na home)

export const CATEGORIAS = [
  {
    id: "masc-adulto",
    label: "masculino",
    curto: "masc.",
    genero: "mars",
    gradient: "from-blue-600 to-slate-700",
    ring: "ring-blue-400/50",
    text: "text-blue-300",
    glow: "shadow-blue-500/30",
    competicoes: [
      "TMB ESTADUAL PAULISTA",
      "CAMPEONATO BRASILEIRO (TMB CHALLENGE PLUS)",
      "CAMPEONATO BRASILEIRO (TMB PLATINUM)",
      "JOGOS REGIONAIS",
      "JOGOS ABERTOS DO INTERIOR",
      "LIGA VALE PARAIBANA DE TÊNIS DE MESA",
    ],
  },
  {
    id: "fem-adulto",
    label: "feminino",
    curto: "fem.",
    genero: "venus",
    gradient: "from-pink-600 to-rose-700",
    ring: "ring-pink-400/50",
    text: "text-pink-300",
    glow: "shadow-pink-500/30",
    competicoes: [
      "TMB ESTADUAL PAULISTA",
      "CAMPEONATO BRASILEIRO (TMB CHALLENGE PLUS)",
      "CAMPEONATO BRASILEIRO (TMB PLATINUM)",
      "JOGOS REGIONAIS",
      "JOGOS ABERTOS DO INTERIOR",
      "LIGA VALE PARAIBANA DE TÊNIS DE MESA",
    ],
  },
];

export const TIME_CASA = "TÊNIS DE MESA TAUBATÉ";

// redes oficiais da equipe (AMETTA - Associação dos Mesatenistas de Taubaté).
// em nov/2026 não foram encontrados facebook, instagram nem youtube da associação;
// só o site antigo, que fica como link até existir uma rede social
export const REDES = {
  facebook: "",
  instagram: "",
  youtube: "",
  site: "https://rankingpingpong.webnode.page/",
};

// jogos, resultados, tabelas e confrontos vêm da api (projeto esportes-back-end).
// o src/services/dados.js preenche este objeto antes do site aparecer.
export const DADOS = {};
