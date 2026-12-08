import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { destinoDaBusca, normalizar } from "../../data/busca";
import { ESPORTES } from "../../data/jogos";
import { buscarNaApi, buscarNaWikidata, carregarTimesDaCasa } from "../../services/busca";
import useFavoritos, { alternarFavorito } from "../../hooks/useFavoritos";
import { Avatar, IconeEsporte } from "./Visual";

// filtros (chips) do topo; "tipos" diz quais itens cada um mostra
const FILTROS = [
  { id: "todos", rotulo: "TODOS", tipos: null },
  { id: "times", rotulo: "TIMES", tipos: ["TIME"] },
  { id: "jogadores", rotulo: "JOGADORES(AS)", tipos: ["JOGADOR"] },
  { id: "jogos", rotulo: "JOGOS", tipos: ["JOGO"] },
  { id: "campeonatos", rotulo: "CAMPEONATOS", tipos: ["CAMPEONATO"] },
  { id: "noticias", rotulo: "NOTÍCIAS", tipos: ["NOTÍCIA"] },
  { id: "esportes", rotulo: "ESPORTES", tipos: ["ESPORTE"] },
];

// ordem dos grupos em "TODOS" e quantos de cada aparecem (null = todos)
const ORDEM = [
  { tipo: "ESPORTE", maximo: null },
  { tipo: "TIME", maximo: null },
  { tipo: "JOGADOR", maximo: null },
  { tipo: "CAMPEONATO", maximo: null },
  { tipo: "JOGO", maximo: 6 },
  { tipo: "NOTÍCIA", maximo: 4 },
];

// janela de busca: abre por cima do site, filtra enquanto digita
export default function Busca({ aberto, fechar }) {
  const navigate = useNavigate();
  const campoRef = useRef(null);
  const listaRef = useRef(null);
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [timesDaCasa, setTimesDaCasa] = useState([]);
  // resultados do nosso banco e da wikidata, cada um com o termo a que pertence
  const [local, setLocal] = useState({ termo: "", itens: [], erro: "" });
  const [externos, setExternos] = useState({ termo: "", itens: [], carregando: false, erro: false });
  const [ativo, setAtivo] = useState(0);
  const favoritos = useFavoritos();

  // ao abrir: foca o campo, trava a rolagem do site e busca os times da casa (sugestões)
  useEffect(() => {
    if (!aberto) return;
    campoRef.current?.focus();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    carregarTimesDaCasa()
      .then(setTimesDaCasa)
      .catch(() => setTimesDaCasa([]));
    return () => {
      document.body.style.overflow = antes;
    };
  }, [aberto]);

  // espera a pessoa parar de digitar e pede à api, ao mesmo tempo:
  // - parte=banco: times, jogos, campeonatos e notícias (rápido, aparece primeiro);
  // - parte=jogadores: wikidata pela api; se a api não conseguir, busca direto na wikidata.
  // ao digitar de novo, os pedidos anteriores são cancelados.
  useEffect(() => {
    const termo = texto.trim();
    if (!aberto || !termo) return;
    const controle = new AbortController();
    const cancelado = (e) => e.name === "AbortError" && controle.signal.aborted;
    let relogio;

    const espera = setTimeout(() => {
      buscarNaApi(termo, "banco", controle.signal)
        .then(({ itens }) => setLocal({ termo, itens, erro: "" }))
        .catch((e) => !cancelado(e) && setLocal({ termo, itens: [], erro: e.message }));

      if (termo.length < 2) return;
      setExternos((e) => ({ ...e, carregando: true, erro: false }));
      // a api tem 6 segundos para trazer os jogadores; depois disso, o site tenta direto na wikidata
      const limite = new AbortController();
      relogio = setTimeout(() => limite.abort(), 6000);
      const juntos = AbortSignal.any ? AbortSignal.any([controle.signal, limite.signal]) : controle.signal;
      buscarNaApi(termo, "jogadores", juntos)
        .then((r) => (r.jogadores === "ok" ? r.itens : buscarNaWikidata(termo, controle.signal)))
        .catch((e) => {
          if (cancelado(e)) throw e;
          return buscarNaWikidata(termo, controle.signal);
        })
        .then((itens) => setExternos({ termo, itens, carregando: false, erro: false }))
        .catch((e) => !cancelado(e) && setExternos({ termo, itens: [], carregando: false, erro: true }))
        .finally(() => clearTimeout(relogio));
    }, 250);

    return () => {
      clearTimeout(espera);
      clearTimeout(relogio);
      controle.abort();
    };
  }, [texto, aberto]);

  const termo = texto.trim();
  const temTermo = termo.length > 0;
  const localPronto = local.termo === termo;

  // todos os resultados (banco + wikidata), só os que são da busca atual
  const resultados = useMemo(() => {
    if (!temTermo) return [];
    const doSite = localPronto ? local.itens : [];
    const deFora = externos.termo === termo ? externos.itens : [];
    // clube da wikidata com o mesmo nome de um time nosso não aparece duas vezes
    const nomes = new Set(doSite.map((i) => normalizar(i.nome)));
    return [...doSite, ...deFora.filter((i) => !nomes.has(normalizar(i.nome)))];
  }, [local, localPronto, termo, temTermo, externos]);

  const contagem = useMemo(() => {
    const c = {};
    for (const f of FILTROS) c[f.id] = f.tipos ? resultados.filter((r) => f.tipos.includes(r.tipo)).length : resultados.length;
    return c;
  }, [resultados]);

  // o que aparece na lista: com texto, os resultados filtrados; sem texto, favoritos e sugestões
  const lista = useMemo(() => {
    if (!temTermo) {
      const sugestoes = [
        ...ESPORTES.map((e) => ({ chave: `esporte-${e.id}`, tipo: "ESPORTE", nome: e.nome, modalidade: e.nome, detalhe: "JOGOS, RESULTADOS E CLASSIFICAÇÃO", rota: e.rota })),
        ...timesDaCasa.map((t) => ({
          chave: `time-${t.ID_EQUIPE}`,
          tipo: "TIME",
          nome: t.NOME,
          modalidade: t.MODALIDADE,
          detalhe: "TIME DA CASA",
          casa: true,
          rota: ESPORTES.find((e) => normalizar(e.nome) === normalizar(t.MODALIDADE))?.rota,
        })),
      ];
      const favoritas = new Set(favoritos.map((f) => f.chave));
      return [
        ...favoritos.map((f, i) => ({ ...f, secao: i === 0 ? "FAVORITOS" : null })),
        ...sugestoes.filter((s) => !favoritas.has(s.chave)).map((s, i) => ({ ...s, secao: i === 0 ? "SUGESTÕES" : null })),
      ];
    }
    const { tipos } = FILTROS.find((f) => f.id === filtro);
    if (tipos) return resultados.filter((r) => tipos.includes(r.tipo));
    return ORDEM.flatMap(({ tipo, maximo }) => {
      const grupo = resultados.filter((r) => r.tipo === tipo);
      return maximo ? grupo.slice(0, maximo) : grupo;
    });
  }, [temTermo, filtro, resultados, favoritos, timesDaCasa]);

  // mantém o item ativo visível ao usar as setas
  useEffect(() => {
    listaRef.current?.querySelector(`[data-indice="${ativo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [ativo]);

  function sair() {
    setTexto("");
    setFiltro("todos");
    fechar();
  }

  function abrir(item) {
    if (item.externo) {
      if (item.link) window.open(item.link, "_blank", "noopener,noreferrer");
    } else if (item.rota) {
      navigate(item.rota);
    }
    sair();
  }

  // setas e enter: só no campo de texto (o esc vale na janela toda, ver o onKeyDown do dialog)
  function teclas(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((a) => Math.min(a + 1, lista.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (lista[ativo]) abrir(lista[ativo]);
      else if (termo) {
        // nada na lista: usa a busca antiga (leva para a página que mais combina)
        const destino = destinoDaBusca(termo);
        if (destino) navigate(destino);
        sair();
      }
    }
  }

  if (!aberto) return null;

  const carregandoJogadores = temTermo && termo.length >= 2 && (externos.carregando || externos.termo !== termo);
  const vazio = temTermo && localPronto && !local.erro && !carregandoJogadores && lista.length === 0;

  // portal: a janela vai direto no <body>, fora do header (o z-50 dele prenderia a janela embaixo dos
  // botões de acessibilidade, que cobririam as estrelas no celular)
  return createPortal(
    <div
      className="fixed inset-0 z-[9995] text-white uppercase"
      role="dialog"
      aria-modal="true"
      aria-label="Busca do site"
      onKeyDown={(e) => {
        // esc fecha mesmo com o foco numa estrela ou num filtro
        if (e.key === "Escape") {
          e.preventDefault();
          sair();
        }
      }}
    >
      {/* fundo escuro: clicar fora fecha */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={sair} />

      <div className="relative mx-auto flex h-full w-full max-w-2xl flex-col overflow-hidden bg-slate-950 md:mt-4 md:h-auto md:max-h-[calc(100dvh-2rem)] md:rounded-2xl md:border md:border-white/10 md:shadow-2xl">
        {/* campo */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 h-16 shrink-0">
          <i className="bi bi-search text-xl text-blue-300" aria-hidden="true" />
          <input
            ref={campoRef}
            type="search"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setAtivo(0); // a lista mudou: volta para o primeiro resultado
            }}
            onKeyDown={teclas}
            placeholder="TIMES, ATLETAS, JOGOS..."
            aria-label="Pesquisar times, jogadores, jogos, campeonatos e notícias"
            autoComplete="off"
            spellCheck={false}
            maxLength={80}
            className="min-w-0 flex-1 bg-transparent text-base sm:text-lg font-semibold tracking-wide outline-none placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={sair} aria-label="Fechar a busca" title="Fechar (Esc)" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-2xl text-slate-300 hover:bg-white/10 hover:text-white">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        {/* filtros */}
        {temTermo && (
          <div className="flex gap-2 overflow-x-auto border-b border-white/10 px-4 py-3 shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filtrar resultados">
            {FILTROS.map((f) => {
              const escolhido = filtro === f.id;
              const esperando = f.id === "jogadores" && carregandoJogadores;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={escolhido}
                  onClick={() => {
                    setFiltro(f.id);
                    setAtivo(0);
                    campoRef.current?.focus();
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors ${
                    escolhido ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {f.rotulo}
                  {esperando ? (
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" aria-label="carregando" />
                  ) : (
                    <span className={escolhido ? "text-blue-100" : "text-slate-500"}>{contagem[f.id]}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* resultados */}
        <div ref={listaRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:max-h-[60dvh]">
          <p className="sr-only" aria-live="polite">
            {temTermo ? `${lista.length} resultados` : ""}
          </p>

          {temTermo && localPronto && local.erro && (
            <p className="px-4 py-3 text-xs font-semibold tracking-wider text-red-300">NÃO FOI POSSÍVEL BUSCAR OS TIMES E JOGOS. {local.erro}</p>
          )}

          <ul className="py-2">
            {lista.map((item, i) => {
              const favorito = favoritos.some((f) => f.chave === item.chave);
              return (
                <li key={item.chave} data-indice={i}>
                  {item.secao && <p className="px-4 pb-1 pt-3 text-[0.6875rem] font-bold tracking-[0.2em] text-blue-300">{item.secao}</p>}
                  <div
                    onMouseMove={() => setAtivo(i)}
                    className={`group flex items-center gap-3 px-4 py-2.5 transition-colors ${i === ativo ? "bg-white/[0.07]" : ""}`}
                  >
                    {/* uppercase aqui também: o navegador não passa o text-transform para dentro de <button> */}
                    <button type="button" onClick={() => abrir(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left uppercase focus-visible:outline-none">
                      <Avatar item={item} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[0.9375rem] font-bold tracking-wide">{item.nome}</span>
                          {item.externo && <i className="bi bi-box-arrow-up-right shrink-0 text-[0.65rem] text-slate-500" aria-label="abre a wikipedia" />}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wider text-slate-400">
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
                          {item.detalhe && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{item.detalhe}</span>
                            </>
                          )}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => alternarFavorito(item)}
                      aria-pressed={favorito}
                      aria-label={favorito ? `Tirar ${item.nome} dos favoritos` : `Favoritar ${item.nome}`}
                      title={favorito ? "TIRAR DOS FAVORITOS" : "FAVORITAR"}
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-blue-400 ${
                        favorito ? "text-blue-400" : "text-slate-500 hover:text-white"
                      }`}
                    >
                      <i className={`bi ${favorito ? "bi-star-fill" : "bi-star"}`} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {temTermo && !localPronto && <p className="px-4 py-6 text-center text-xs font-semibold tracking-wider text-slate-400">PROCURANDO...</p>}
          {carregandoJogadores && filtro === "jogadores" && lista.length === 0 && (
            <p className="px-4 py-6 text-center text-xs font-semibold tracking-wider text-slate-400">PROCURANDO JOGADORES(AS)...</p>
          )}
          {vazio && (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-bold tracking-wider">NADA ENCONTRADO PARA "{termo}"</p>
              <p className="mt-1 text-xs font-semibold tracking-wider text-slate-400">TENTE O NOME DE UM TIME, CIDADE, ATLETA OU CAMPEONATO.</p>
            </div>
          )}
          {externos.erro && externos.termo === termo && (
            <p className="px-4 pb-3 text-[0.6875rem] font-semibold tracking-wider text-slate-500">A BUSCA DE JOGADORES(AS) ESTÁ FORA DO AR AGORA.</p>
          )}
        </div>

        {/* rodapé: atalhos e fonte dos jogadores */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2.5 text-[0.625rem] font-semibold tracking-wider text-slate-500 shrink-0">
          <span className="hidden sm:block">↑ ↓ PARA ESCOLHER · ENTER PARA ABRIR · ESC PARA FECHAR</span>
          <span>
            JOGADORES(AS) VIA{" "}
            <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer" className="text-slate-400 underline hover:text-white">
              WIKIDATA
            </a>
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
