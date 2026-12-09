import { useState } from "react";
import { Link } from "react-router-dom";
import useFavoritos, { alternarFavorito, favoritosDoNavegador, limparFavoritos } from "../../hooks/useFavoritos";
import useConta from "../../services/conta";
import { linkExterno, rotaInterna } from "../../services/links";
import { Avatar, IconeEsporte } from "../../components/Busca/Visual";

// tipos na ordem em que aparecem nos filtros
const TIPOS = [
  { tipo: "TIME", rotulo: "TIMES" },
  { tipo: "JOGADOR", rotulo: "JOGADORES(AS)" },
  { tipo: "JOGO", rotulo: "JOGOS" },
  { tipo: "CAMPEONATO", rotulo: "CAMPEONATOS" },
  { tipo: "NOTÍCIA", rotulo: "NOTÍCIAS" },
  { tipo: "ESPORTE", rotulo: "ESPORTES" },
];

const TITULO = "font-['Barlow_Condensed',sans-serif] font-extrabold tracking-[0.04em]";

// abre a janela de busca do header (ela escuta este evento)
const abrirBusca = () => window.dispatchEvent(new Event("esportes:abrir-busca"));

function Cartao({ item }) {
  const conteudo = (
    <>
      <Avatar item={item} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-base font-bold tracking-wide">{item.nome}</span>
          {item.externo && <i className="bi bi-box-arrow-up-right shrink-0 text-[0.65rem] text-slate-400" aria-hidden="true" />}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wider text-slate-400">
          <span className="shrink-0 text-blue-300">{item.rotulo ?? item.tipo}</span>
          {item.modalidade && item.tipo !== "ESPORTE" && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex shrink-0 items-center gap-1">
                <IconeEsporte modalidade={item.modalidade} />
                {item.modalidade}
              </span>
            </>
          )}
        </span>
        {item.detalhe && <span className="mt-1 block truncate text-[0.6875rem] font-semibold tracking-wider text-slate-400">{item.detalhe}</span>}
      </span>
    </>
  );

  const classe = "flex min-w-0 flex-1 items-center gap-3 p-4 pr-0 text-left uppercase focus-visible:outline-none";

  return (
    <li className="group flex min-w-0 items-center rounded-2xl bg-white/[0.04] ring-1 ring-white/10 transition hover:bg-white/[0.08] hover:ring-blue-500/40 focus-within:ring-blue-400">
      {/* links que vêm do favorito guardado: só http(s) e páginas do próprio site */}
      {item.externo && linkExterno(item.link) ? (
        <a href={linkExterno(item.link)} target="_blank" rel="noopener noreferrer" className={classe} aria-label={`${item.nome}: abre em outra aba`}>
          {conteudo}
        </a>
      ) : (
        <Link to={rotaInterna(item.rota)} className={classe}>
          {conteudo}
        </Link>
      )}
      <button
        type="button"
        onClick={() => alternarFavorito(item)}
        aria-label={`Tirar ${item.nome} dos favoritos`}
        title="TIRAR DOS FAVORITOS"
        className="m-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg text-blue-400 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        <i className="bi bi-star-fill" aria-hidden="true" />
      </button>
    </li>
  );
}

// página FAVORITOS: o que a pessoa marcou com a estrela na busca
export default function Favoritos() {
  const favoritos = useFavoritos();
  const { torcedor, carregando } = useConta();
  const [filtro, setFiltro] = useState("TODOS");
  // favoritos do tempo em que ficavam só no navegador: vão para a conta no primeiro login
  const doNavegador = torcedor ? 0 : favoritosDoNavegador().length;

  const tipos = TIPOS.filter((t) => favoritos.some((f) => f.tipo === t.tipo));
  // filtro escolhido sumiu (tirou o último daquele tipo): volta para TODOS
  const ativo = filtro === "TODOS" || tipos.some((t) => t.tipo === filtro) ? filtro : "TODOS";
  const lista = ativo === "TODOS" ? favoritos : favoritos.filter((f) => f.tipo === ativo);

  function limpar() {
    if (window.confirm("Tirar todos os favoritos da sua conta?")) limparFavoritos();
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 pb-16 sm:pb-20 text-white uppercase">
      {/* topo */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-[0.625rem] sm:text-xs font-semibold tracking-[0.22em] text-blue-300">
            <span aria-hidden="true" className="h-px w-6 bg-blue-400" />
            {torcedor ? "SALVOS NA SUA CONTA" : "COM A SUA CONTA GRÁTIS"}
          </p>
          <h1 className={`mt-2 text-5xl sm:text-7xl leading-none ${TITULO}`}>
            FAVOR<span className="text-blue-500">ITOS</span>
          </h1>
          <p className="mt-3 max-w-xl text-xs sm:text-sm text-slate-400">
            TIMES, ATLETAS, JOGOS E CAMPEONATOS QUE VOCÊ MARCOU COM <i className="bi bi-star-fill text-blue-400" aria-label="estrela" /> NA BUSCA.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={abrirBusca}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 h-11 text-xs font-bold tracking-wider hover:bg-blue-500 transition-colors"
          >
            <i className="bi bi-search" aria-hidden="true" />
            ADICIONAR
          </button>
          {favoritos.length > 0 && (
            <button
              type="button"
              onClick={limpar}
              className="flex items-center gap-2 rounded-xl bg-white/5 px-4 h-11 text-xs font-bold tracking-wider text-slate-300 ring-1 ring-white/10 hover:bg-white/10 hover:text-white transition-colors"
            >
              <i className="bi bi-trash3" aria-hidden="true" />
              LIMPAR
            </button>
          )}
        </div>
      </div>

      {!torcedor && !carregando ? (
        // sem login: os favoritos ficam na conta
        <div className="mt-10 rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue-600/15 text-3xl text-blue-400">
            <i className="bi bi-person-circle" aria-hidden="true" />
          </span>
          <h2 className={`mt-5 text-2xl sm:text-3xl ${TITULO}`}>ENTRE PARA SALVAR OS SEUS FAVORITOS</h2>
          <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-slate-400">
            COM A CONTA GRÁTIS, OS TIMES, ATLETAS, JOGOS E CAMPEONATOS QUE VOCÊ FAVORITAR APARECEM EM QUALQUER APARELHO.
          </p>
          {doNavegador > 0 && (
            <p className="mx-auto mt-3 max-w-md text-xs font-semibold tracking-wider text-blue-300">
              VOCÊ TEM {doNavegador} {doNavegador === 1 ? "FAVORITO SALVO" : "FAVORITOS SALVOS"} NESTE NAVEGADOR: {doNavegador === 1 ? "ELE VAI" : "ELES VÃO"} PARA A SUA CONTA QUANDO VOCÊ ENTRAR.
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link to="/Entrar?voltar=/Favoritos" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 h-11 text-xs font-bold tracking-wider hover:bg-blue-500 transition-colors">
              <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
              ENTRAR
            </Link>
            <Link to="/Entrar?modo=criar&voltar=/Favoritos" className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-5 h-11 text-xs font-bold tracking-wider text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition-colors">
              <i className="bi bi-person-plus" aria-hidden="true" />
              CRIAR CONTA
            </Link>
          </div>
        </div>
      ) : favoritos.length === 0 ? (
        // nada salvo ainda
        <div className="mt-10 rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue-600/15 text-3xl text-blue-400">
            <i className="bi bi-star" aria-hidden="true" />
          </span>
          <h2 className={`mt-5 text-2xl sm:text-3xl ${TITULO}`}>VOCÊ AINDA NÃO TEM FAVORITOS</h2>
          <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-slate-400">
            PESQUISE UM TIME, UM(A) ATLETA OU UM JOGO E TOQUE NA ESTRELA PARA GUARDAR AQUI.
          </p>
          <button
            type="button"
            onClick={abrirBusca}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 h-11 text-xs font-bold tracking-wider hover:bg-blue-500 transition-colors"
          >
            <i className="bi bi-search" aria-hidden="true" />
            PESQUISAR
          </button>
        </div>
      ) : (
        <>
          {/* filtros por tipo (só os que têm favoritos) */}
          {tipos.length > 1 && (
            <div className="mt-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filtrar favoritos">
              {[{ tipo: "TODOS", rotulo: "TODOS" }, ...tipos].map((t) => {
                const escolhido = ativo === t.tipo;
                const total = t.tipo === "TODOS" ? favoritos.length : favoritos.filter((f) => f.tipo === t.tipo).length;
                return (
                  <button
                    key={t.tipo}
                    type="button"
                    aria-pressed={escolhido}
                    onClick={() => setFiltro(t.tipo)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors ${
                      escolhido ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {t.rotulo}
                    <span className={escolhido ? "text-blue-100" : "text-slate-400"}>{total}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* grid-cols-1 = minmax(0, 1fr): sem isso, nome comprido estica o cartão para fora da tela no celular */}
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((item) => (
              <Cartao key={item.chave} item={item} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
