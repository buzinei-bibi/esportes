// escudos dos adversários em svg, guardados em public/escudos/ (os mesmos do dashboard).
// para adicionar um escudo: coloque o .svg em public/escudos/ e acrescente uma linha
// aqui com o nome da equipe (como está cadastrado na api) e o nome do arquivo.
// os times de taubaté usam os escudos de src/components/Escudos.
//
// ec-pinheiros.svg: escudo real (wikimedia commons, domínio público).
// metodista-sao-bernardo.svg: símbolo real da Universidade Metodista, redesenhado em svg simples.
// os demais são ILUSTRATIVOS (não oficiais).
// as categorias sub-18 usam o escudo do clube principal.
const ARQUIVOS = {
  "APV PINDA": "apv-pinda.svg",
  "APV PINDA HANDEBOL FEM.": "apv-pinda-handebol-fem.svg",
  "ARARAQUARA HANDEBOL": "araraquara-handebol.svg",
  "ASSIS TM": "assis-tm.svg",
  "AVAÍ JUNDIAÍ HANDEBOL": "avai-jundiai-handebol.svg",
  "AVAÍ JUNDIAÍ VÔLEI": "avai-jundiai-volei.svg",
  "BAURU HANDEBOL": "bauru-handebol.svg",
  "BLUMENAU HANDEBOL": "blumenau-handebol.svg",
  "BRAGANÇA HANDEBOL": "braganca-handebol.svg",
  "CARAGUÁ SUB-18 FEM. HANDEBOL": "handebol-litoral-caragua.svg",
  "CASCAVEL HANDEBOL": "cascavel-handebol.svg",
  "CRUZEIRO VÔLEI SP": "cruzeiro-volei-sp.svg",
  "EC PINHEIROS": "ec-pinheiros.svg",
  "FARROUPILHA HANDEBOL": "farroupilha-handebol.svg",
  "FRANCA HANDEBOL": "franca-handebol.svg",
  "GUARÁ HANDEBOL CLUBE FEM.": "guara-handebol-clube-fem.svg",
  "GUARÁ HANDEBOL SUB-18 FEM.": "guara-handebol-clube-fem.svg",
  "GUARULHOS HANDEBOL": "guarulhos-handebol.svg",
  "HANDEBOL LITORAL CARAGUÁ": "handebol-litoral-caragua.svg",
  "ITU MESA TÊNIS": "itu-mesa-tenis.svg",
  "JACAREÍ HANDEBOL FEM.": "jacarei-handebol-fem.svg",
  "JACAREÍ SUB-18 FEM. HANDEBOL": "jacarei-handebol-fem.svg",
  "JUNDIAÍ HANDEBOL": "jundiai-handebol.svg",
  "JUNDIAÍ SUB-18 FEM. HANDEBOL": "jundiai-handebol.svg",
  "JUNDIAÍ TM": "jundiai-tm.svg",
  "LIMEIRA HANDEBOL": "limeira-handebol.svg",
  "LORENA VÔLEI CLUBE": "lorena-volei-clube.svg",
  "MARÍLIA HANDEBOL": "marilia-handebol.svg",
  "METODISTA SÃO BERNARDO": "metodista-sao-bernardo.svg",
  "MOGI MIRIM TM": "mogi-mirim-tm.svg",
  "OSASCO HANDEBOL": "osasco-handebol.svg",
  "PINDA HANDEBOL SUB-18 FEM.": "pindamonhangaba-handebol.svg",
  "PINDAMONHANGABA HANDEBOL": "pindamonhangaba-handebol.svg",
  "PINDAMONHANGABA VÔLEI": "pindamonhangaba-volei.svg",
  "PIRACICABA HANDEBOL": "piracicaba-handebol.svg",
  "PIRACICABA TM": "piracicaba-tm.svg",
  "RIBEIRÃO PRETO HANDEBOL": "ribeirao-preto-handebol.svg",
  "RIBEIRÃO PRETO TM": "ribeirao-preto-tm.svg",
  "SANTOS HANDEBOL": "santos-handebol.svg",
  "SÃO CAETANO HANDEBOL": "sao-caetano-handebol.svg",
  "SÃO JOSÉ DOS CAMPOS HANDEBOL": "sao-jose-dos-campos-handebol.svg",
  "SÃO JOSÉ DOS CAMPOS VÔLEI": "sao-jose-dos-campos-volei.svg",
  "SÃO JOSÉ SUB-18 FEM. HANDEBOL": "sao-jose-dos-campos-handebol.svg",
  "SÃO VICENTE HANDEBOL": "sao-vicente-handebol.svg",
  "SESC RS HANDEBOL": "sesc-rs-handebol.svg",
  "SOROCABA HANDEBOL": "sorocaba-handebol.svg",
  "SOROCABA SUB-18 FEM. HANDEBOL": "sorocaba-handebol.svg",
  "SOROCABA TM": "sorocaba-tm.svg",
  "SUZANO HANDEBOL": "suzano-handebol.svg",
  "TABOÃO HANDEBOL": "taboao-handebol.svg",
  "UBATUBA SUB-18 FEM. HANDEBOL": "ubatuba-sub-18-fem-handebol.svg",
  "VÔLEI CARAGUATATUBA": "volei-caraguatatuba.svg",
  "VÔLEI LITORAL CARAGUÁ": "volei-litoral-caragua.svg",
  "VÔLEI SÃO SEBASTIÃO FEM.": "volei-sao-sebastiao-fem.svg",

  // nomes que a api usa e o dashboard não tinha: usam o escudo do clube principal
  "CARAGUÁ SUB-18 FEM. REGIONAL": "handebol-litoral-caragua.svg",
  "GUARÁ SUB-18 FEM. REGIONAL": "guara-handebol-clube-fem.svg",
  "JACAREÍ SUB-18 FEM. REGIONAL": "jacarei-handebol-fem.svg",
  "PINDA SUB-18 FEM. REGIONAL": "pindamonhangaba-handebol.svg",
  "SÃO JOSÉ SUB-18 FEM. REGIONAL": "sao-jose-dos-campos-handebol.svg",
  "SÃO JOSÉ DOS CAMPOS SUB-18 FEM.": "sao-jose-dos-campos-handebol.svg",
  "UBATUBA SUB-18 FEM. REGIONAL": "ubatuba-sub-18-fem-handebol.svg",
  "SÃO JOSÉ DOS CAMPOS": "sao-jose-dos-campos-volei.svg", // aparece no vôlei
};

// sem acento, minúsculo e sem espaços sobrando: "Mogi  Mirim TM" acha "MOGI MIRIM TM"
const normalizar = (t) =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const POR_NOME = Object.fromEntries(
  Object.entries(ARQUIVOS).map(([nome, arquivo]) => [normalizar(nome), `${import.meta.env.BASE_URL}escudos/${arquivo}`])
);

// caminho do svg da equipe, ou null se ainda não tiver
export function escudoDaEquipe(nome) {
  return POR_NOME[normalizar(nome)] ?? null;
}
