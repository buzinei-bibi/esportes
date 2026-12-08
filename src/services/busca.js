// busca do site (a janela que abre ao clicar em "pesquise"). tudo vem do endpoint /busca/ da api:
// - parte=banco → times, jogos, campeonatos e notícias do nosso banco;
// - parte=jogadores → jogadores(as) e clubes da wikidata (a api busca e guarda por algumas horas).
// se a api não conseguir falar com a wikidata, o site busca direto nela (buscarNaWikidata, abaixo).
import { api } from "./api";
import { normalizar } from "../data/busca";
import { ESPORTES } from "../data/jogos";

// nome da modalidade na api → página do esporte no site
const ESPORTE_POR_NOME = Object.fromEntries(ESPORTES.map((e) => [normalizar(e.nome), e]));
export const esporteDe = (modalidade) => ESPORTE_POR_NOME[normalizar(modalidade)] ?? null;

// ---------- nossa api (/busca/ no esportes-back-end) ----------

// sugestões da busca vazia: os 3 times de taubaté (uma vez só; se der erro, tenta de novo depois)
let timesDaCasa = null;
export function carregarTimesDaCasa() {
  timesDaCasa ??= api("/equipes/?casa=1")
    .then((r) => r.data)
    .catch((erro) => {
      timesDaCasa = null;
      throw erro;
    });
  return timesDaCasa;
}

// links e fotos de fora só podem ser destes endereços (a api já faz isso; aqui é a segunda trava)
const LINK_PERMITIDO = /^https:\/\/(pt\.wikipedia\.org|en\.wikipedia\.org|www\.wikidata\.org)\//;
const FOTO_PERMITIDA = /^https:\/\/commons\.wikimedia\.org\//;

// item da api (NOME, TIPO...) → item da lista da busca (nome, tipo, rota...)
function paraLista(r) {
  const externo = Boolean(r.EXTERNO);
  const imagem = r.IMAGEM && (externo ? FOTO_PERMITIDA.test(r.IMAGEM) : true) ? r.IMAGEM : null;
  return {
    chave: r.CHAVE,
    tipo: r.TIPO,
    rotulo: r.RÓTULO,
    nome: r.NOME,
    modalidade: r.MODALIDADE,
    detalhe: r.DETALHE,
    casa: Boolean(r.CASA),
    mandante: r.MANDANTE,
    visitante: r.VISITANTE,
    imagem,
    externo,
    link: externo && LINK_PERMITIDO.test(r.LINK ?? "") ? r.LINK : null,
    rota: r.TIPO === "NOTÍCIA" ? `/News?busca=${encodeURIComponent(r.NOME)}` : esporteDe(r.MODALIDADE)?.rota,
  };
}

// parte: "banco" (times, jogos, campeonatos, notícias) ou "jogadores" (wikidata, pela api)
// devolve { jogadores: "ok" | "indisponível" | "desligado", itens: [...] }
export async function buscarNaApi(texto, parte, signal) {
  const r = await api(`/busca/?${new URLSearchParams({ q: texto.trim(), parte })}`, { signal });
  return { jogadores: r.data.JOGADORES, itens: r.data.RESULTADOS.map(paraLista).filter((i) => !i.externo || i.link) };
}

// ---------- wikidata direto do navegador (só quando a api não consegue) ----------

const WIKIDATA = "https://www.wikidata.org/w/api.php";

// códigos da wikidata de cada esporte:
//   profissões (P106) dos atletas e esporte (P641) dos clubes
const ESPORTES_WIKIDATA = [
  { nome: "HANDEBOL", profissoes: ["Q13365117"], esporte: "Q8418" },
  { nome: "VÔLEI", profissoes: ["Q15117302", "Q17361156"], esporte: "Q1734" },
  { nome: "TÊNIS DE MESA", profissoes: ["Q13382519"], esporte: "Q3930" },
];

// filtro da busca: só itens com uma dessas profissões ou desses esportes
const FILTRO_WIKIDATA =
  "haswbstatement:" +
  ESPORTES_WIKIDATA.flatMap((e) => [...e.profissoes.map((p) => `P106=${p}`), `P641=${e.esporte}`]).join("|");

const valoresDe = (entidade, propriedade) =>
  (entidade.claims?.[propriedade] ?? []).map((c) => c.mainsnak?.datavalue?.value).filter(Boolean);

const idsDe = (entidade, propriedade) => valoresDe(entidade, propriedade).map((v) => v.id);

const modalidadeDe = (entidade) => {
  const profissoes = idsDe(entidade, "P106");
  const esportes = idsDe(entidade, "P641");
  return ESPORTES_WIKIDATA.find((e) => e.profissoes.some((p) => profissoes.includes(p)) || esportes.includes(e.esporte))?.nome ?? null;
};

async function wikidata(parametros, signal) {
  const url = `${WIKIDATA}?${new URLSearchParams({ format: "json", origin: "*", ...parametros })}`;
  const resposta = await fetch(url, { signal });
  if (!resposta.ok) throw new Error("wikidata indisponível");
  return resposta.json();
}

// mesma busca de novo (apagou e digitou outra vez) não vai para a wikidata
const memoria = new Map();

// jogadores(as) e clubes de handebol, vôlei e tênis de mesa com esse nome
export async function buscarNaWikidata(texto, signal) {
  // só letras, números, espaço, ponto e hífen (os outros símbolos mudam a busca da wikidata)
  const termo = texto.replace(/[^\p{L}\p{N}\s.-]/gu, " ").replace(/\s+/g, " ").trim();
  if (termo.length < 2) return [];
  const chave = normalizar(termo);
  if (memoria.has(chave)) return memoria.get(chave);

  // busca em nomes e apelidos; o * no fim acha enquanto a pessoa ainda digita ("calder" → calderano)
  const { query } = await wikidata(
    { action: "query", list: "search", srsearch: `${termo}* ${FILTRO_WIKIDATA}`, srlimit: "15", srprop: "" },
    signal
  );
  const ids = (query?.search ?? []).map((r) => r.title);
  if (!ids.length) {
    memoria.set(chave, []);
    return [];
  }

  // nome, descrição, foto, se é pessoa, gênero, país e link da wikipedia
  const { entities = {} } = await wikidata(
    {
      action: "wbgetentities",
      ids: ids.join("|"),
      props: "labels|descriptions|claims|sitelinks",
      languages: "pt|pt-br|en",
      languagefallback: "1",
      sitefilter: "ptwiki|enwiki",
    },
    signal
  );

  const itens = ids
    .map((id, posicao) => {
      const e = entities[id];
      const modalidade = e && modalidadeDe(e);
      if (!modalidade) return null;
      const texto = (campo) => e[campo]?.pt?.value ?? e[campo]?.["pt-br"]?.value ?? e[campo]?.en?.value ?? "";
      const pessoa = idsDe(e, "P31").includes("Q5");
      const mulher = idsDe(e, "P21").some((g) => g === "Q6581072" || g === "Q1052281");
      const brasileiro = idsDe(e, "P27").includes("Q155") || idsDe(e, "P17").includes("Q155");
      const foto = valoresDe(e, "P18")[0] ?? valoresDe(e, "P154")[0]; // P154 = logotipo do clube
      const wiki = e.sitelinks?.ptwiki ?? e.sitelinks?.enwiki;
      const idioma = wiki?.site === "enwiki" ? "en" : "pt";
      return {
        // brasileiros(as) primeiro, mantendo a ordem de relevância da wikidata
        ordem: (brasileiro ? 0 : 100) + posicao,
        chave: `wikidata-${id}`,
        tipo: pessoa ? "JOGADOR" : "TIME",
        rotulo: pessoa ? (mulher ? "JOGADORA" : "JOGADOR") : "CLUBE",
        nome: texto("labels") || id,
        modalidade,
        detalhe: texto("descriptions"),
        imagem: typeof foto === "string" ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(foto)}?width=96` : null,
        link: wiki ? `https://${idioma}.wikipedia.org/wiki/${encodeURIComponent(wiki.title.replace(/ /g, "_"))}` : `https://www.wikidata.org/wiki/${id}`,
        externo: true,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.ordem - b.ordem)
    .map((item) => {
      const limpo = { ...item };
      delete limpo.ordem;
      return limpo;
    });

  memoria.set(chave, itens);
  return itens;
}
