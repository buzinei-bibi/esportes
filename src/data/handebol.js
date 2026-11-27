// dados do Handebol (usados na página do esporte e na home)

export const CATEGORIAS = [
  {
    id: "masc",
    label: "MASCULINO",
    curto: "MASC.",
    genero: "mars",
    gradient: "from-sky-500 to-blue-600",
    ring: "ring-sky-400/50",
    text: "text-sky-300",
    glow: "shadow-sky-500/30",
  },
  {
    id: "sub18f",
    label: "SUB-18 FEMININO",
    curto: "SUB-18 F.",
    genero: "venus",
    gradient: "from-rose-500 to-pink-600",
    ring: "ring-rose-400/50",
    text: "text-rose-300",
    glow: "shadow-rose-500/30",
  },
];

export const TIME_CASA = "HANDEBOL TAUBATÉ";

// redes oficiais do time (conferidas em nov/2026); deixe vazio o que não existir
export const REDES = {
  facebook: "https://www.facebook.com/handeboltaubateoficial",
  instagram: "https://www.instagram.com/handeboltaubate/",
  youtube: "https://www.youtube.com/@handeboltaubate",
};

// jogos, resultados, tabelas e confrontos vêm da api (projeto esportes-back-end).
// o src/services/dados.js preenche este objeto antes do site aparecer.
export const DADOS = {};
