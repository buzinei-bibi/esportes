// dados do Volleyball (usados na página do esporte e na home)

export const CATEGORIAS = [
  {
    id: "sub19m",
    label: "sub-19 masculino",
    curto: "sub-19 masc.",
    genero: "mars",
    gradient: "from-blue-600 to-indigo-800",
    ring: "ring-blue-400/50",
    text: "text-blue-300",
    glow: "shadow-blue-500/30",
    competicoes: [
      "campeonato estadual sub-19 fpv",
      "torneio de transição sub-19",
      "copa vale do paraíba sub-19",
    ],
  },
  {
    id: "sub17f",
    label: "sub-17 feminino",
    curto: "sub-17 fem.",
    genero: "venus",
    gradient: "from-purple-500 to-fuchsia-700",
    ring: "ring-purple-400/50",
    text: "text-purple-300",
    glow: "shadow-purple-500/30",
    competicoes: [
      "campeonato estadual sub-17 fpv",
      "jogos abertos do interior fem.",
      "copa vale do paraíba sub-17 fem.",
    ],
  },
];

export const TIME_CASA = "VÔLEI TAUBATÉ";

// redes oficiais do time (conferidas em nov/2026); deixe vazio o que não existir
// youtube: há um canal "Vôlei Taubaté" (@voleitaubate) com 4 vídeos, mas não deu para confirmar que é oficial
export const REDES = {
  facebook: "https://www.facebook.com/voleitaubate",
  instagram: "https://www.instagram.com/voleitaubate/",
  youtube: "",
};

// jogos, resultados, tabelas e confrontos vêm da api (projeto esportes-back-end).
// o src/services/dados.js preenche este objeto antes do site aparecer.
export const DADOS = {};
