// busca na api os dados das páginas de esporte (jogos, resultados, tabelas e confrontos)
// e coloca no DADOS de cada arquivo de src/data, antes do site aparecer.
// assim a home, a busca e as páginas de esporte continuam lendo src/data como antes,
// só que agora os dados vêm do banco.
import { api } from "./api";
import * as handebol from "../data/handebol";
import * as volei from "../data/volei";
import * as tenisDeMesa from "../data/tenisDeMesa";

const MODALIDADES = [
  { slug: "handebol", módulo: handebol },
  { slug: "vôlei", módulo: volei },
  { slug: "tênis-de-mesa", módulo: tenisDeMesa },
];

// resultados=4 → os 4 últimos resultados · próximos=2 → os 2 próximos jogos (o calendário vem completo)
export async function carregarDados() {
  const respostas = await Promise.all(
    MODALIDADES.map(({ slug }) => api(`/esportes/?modalidade=${encodeURIComponent(slug)}&resultados=4&próximos=2`))
  );

  respostas.forEach((resposta, i) => {
    const { DADOS, CATEGORIAS } = MODALIDADES[i].módulo;
    Object.assign(DADOS, resposta.data.dados);

    // categoria que existe no front mas ainda não tem nada no banco: fica vazia em vez de quebrar a página
    for (const categoria of CATEGORIAS) {
      DADOS[categoria.id] ??= {
        competiçõesDisputadas: [],
        resultados: [],
        próximosJogos: [],
        classificação: {},
        calendário: [],
        confrontos: [],
      };
    }
  });
}
