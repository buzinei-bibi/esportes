// avatares prontos para o perfil do torcedor (no lugar da foto).
// a lista de chaves é a mesma que a api aceita (Torcedores::AVATARES).
// - desenho: ilustração do próprio site (cor de fundo + ícone)
// - foto: atleta brasileiro(a) com foto do wikimedia commons, sempre com autor e licença
//   (enquadramento: posicao = object-position da foto, zoom = quanto aproxima do rosto)
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/thumb";

export const AVATARES = [
  { chave: "escudo", nome: "ESCUDO DO TAUBATÉ ESPORTES", tipo: "desenho", fundo: "from-slate-900 to-blue-950" },
  { chave: "handebol", nome: "BOLA DE HANDEBOL", tipo: "desenho", fundo: "from-blue-500 to-blue-800" },
  { chave: "volei", nome: "BOLA DE VÔLEI", tipo: "desenho", fundo: "from-sky-400 to-cyan-700" },
  { chave: "tenis-de-mesa", nome: "RAQUETE DE TÊNIS DE MESA", tipo: "desenho", fundo: "from-red-500 to-red-800" },
  { chave: "trofeu", nome: "TROFÉU", tipo: "desenho", fundo: "from-amber-400 to-orange-600" },
  { chave: "torcida", nome: "TORCIDA", tipo: "desenho", fundo: "from-violet-500 to-indigo-800" },
  {
    chave: "hugo-calderano",
    nome: "HUGO CALDERANO",
    esporte: "TÊNIS DE MESA",
    tipo: "foto",
    foto: `${COMMONS}/0/03/Calderano_em_2021_%28cropped%29.jpg/330px-Calderano_em_2021_%28cropped%29.jpg`,
    posicao: "50% 28%",
    zoom: 1.15,
    autor: "Breno Barros",
    licenca: "CC BY 3.0 BR",
    pagina: "https://commons.wikimedia.org/wiki/File:Calderano_em_2021_(cropped).jpg",
  },
  {
    chave: "bruna-takahashi",
    nome: "BRUNA TAKAHASHI",
    esporte: "TÊNIS DE MESA",
    tipo: "foto",
    foto: `${COMMONS}/e/e1/Bruna_Takahashi_WTTC2016_3.jpeg/330px-Bruna_Takahashi_WTTC2016_3.jpeg`,
    posicao: "56% 22%",
    zoom: 1.9,
    autor: "Xiaoyu Tang",
    licenca: "CC BY-SA 2.0",
    pagina: "https://commons.wikimedia.org/wiki/File:Bruna_Takahashi_WTTC2016_3.jpeg",
  },
  {
    chave: "duda-amorim",
    nome: "DUDA AMORIM",
    esporte: "HANDEBOL",
    tipo: "foto",
    foto: `${COMMONS}/8/8b/Eduarda_Amorim_2015_%28cropped%29.jpg/330px-Eduarda_Amorim_2015_%28cropped%29.jpg`,
    posicao: "50% 25%",
    zoom: 1.1,
    autor: "Marcelo Camargo/Agência Brasil",
    licenca: "CC BY 3.0 BR",
    pagina: "https://commons.wikimedia.org/wiki/File:Eduarda_Amorim_2015_(cropped).jpg",
  },
];

export const avatarPorChave = (chave) => AVATARES.find((a) => a.chave === chave) ?? AVATARES[0];
