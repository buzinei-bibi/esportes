import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../../components/Button/Button";
import { api } from "../../services/api";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { normalizar } from "../../data/busca";
import { ESPORTES, srcSetDaFoto } from "../../data/jogos";
import "./News.css";

// uma fileira por esporte, na ordem do banner da home (mesmas cores dos títulos da home)
const FILEIRAS = [
  { esporte: "handebol", id: "handebol", cor: "#3b82f6" },
  { esporte: "vôlei", id: "volei", cor: "#38bdf8" },
  { esporte: "tênis de mesa", id: "tenis-de-mesa", cor: "#818cf8" },
];

// transforma a diferença de tempo em texto tipo "há 2 min", "há 3 h", "agora"
function formatarTempo(data, agora) {
  const diffMs = agora - data;
  const diffSeg = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSeg / 60);
  const diffHoras = Math.floor(diffMin / 60);
  const diffDias = Math.floor(diffHoras / 24);

  if (diffSeg < 60) return "agora";
  if (diffMin < 60) return `há ${diffMin} min`;
  if (diffHoras < 24) return `há ${diffHoras} ${diffHoras === 1 ? "hora" : "horas"}`;
  return `há ${diffDias} ${diffDias === 1 ? "dia" : "dias"}`;
}

// fileira que rola para o lado, com setas para quem usa mouse
function Fileira({ fileira, lista, agora }) {
  const secaoRef = useRef(null);
  const trilhoRef = useRef(null);
  const [inicio, setInicio] = useState(true);
  const [fim, setFim] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const esporte = ESPORTES.find((e) => e.id === fileira.id);

  function atualizarSetas() {
    const t = trilhoRef.current;
    if (!t) return;
    setInicio(t.scrollLeft <= 4);
    setFim(t.scrollLeft + t.clientWidth >= t.scrollWidth - 4);
  }

  useEffect(() => {
    atualizarSetas();
    window.addEventListener("resize", atualizarSetas);
    return () => window.removeEventListener("resize", atualizarSetas);
  }, [lista.length]);

  // os cards entram em sequência quando a fileira aparece na tela
  useEffect(() => {
    const secao = secaoRef.current;
    if (!secao || !("IntersectionObserver" in window)) {
      setVisivel(true);
      return;
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observador.observe(secao);
    return () => observador.disconnect();
  }, []);

  function rolar(direcao) {
    const t = trilhoRef.current;
    t?.scrollBy({ left: direcao * t.clientWidth * 0.9, behavior: "smooth" });
  }

  return (
    <section
      ref={secaoRef}
      id={`noticias-${fileira.id}`}
      aria-labelledby={`nt-${fileira.id}`}
      style={{ "--nt-accent": fileira.cor }}
      className={`nt-conteudo nt-fileira mt-12 sm:mt-14 ${visivel ? "is-visivel" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 id={`nt-${fileira.id}`} className="nt-fileira-titulo">
          {esporte.nome}
        </h2>
        <div className="flex items-center gap-3">
          <Link to={esporte.rota} className="nt-link-esporte">
            VER PÁGINA DO ESPORTE <span aria-hidden="true">→</span>
          </Link>
          <div className="hidden sm:flex gap-2">
            <button type="button" onClick={() => rolar(-1)} disabled={inicio} aria-label={`Notícias anteriores de ${fileira.esporte}`} className="nt-seta">
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => rolar(1)} disabled={fim} aria-label={`Mais notícias de ${fileira.esporte}`} className="nt-seta">
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <ul ref={trilhoRef} onScroll={atualizarSetas} className="nt-trilho">
        {lista.map((noticia, i) => (
          <li key={noticia.id} className="flex nt-item" style={{ "--i": i }}>
            <a
              href={noticia.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${noticia.título} (abre em nova aba)`}
              className="nt-card w-full"
            >
              <div className="nt-foto">
                <img
                  src={`${esporte.foto}-640.webp`}
                  srcSet={srcSetDaFoto(esporte.foto)}
                  sizes="300px"
                  alt=""
                  loading="lazy"
                  className={esporte.foco}
                />
              </div>
              <div className="nt-card-corpo">
                <h3 className="nt-card-titulo">{noticia.título}</h3>
                <p className="nt-card-rodape">
                  <span>TAUBATÉ • {formatarTempo(noticia.publicadoEm, agora)}</span>
                  <span aria-hidden="true" className="nt-ver-mais">
                    VER MAIS <span className="nt-ver-mais-seta">→</span>
                  </span>
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function News() {
  const [filtro, setFiltro] = useState("todos");
  // notícias vindas da api (antes ficavam fixas aqui no arquivo)
  const [noticias, setNoticias] = useState([]);
  const [erro, setErro] = useState("");
  const [agora, setAgora] = useState(new Date());
  // ?busca=... vem da pesquisa do header (digitada ou por voz)
  const [params] = useSearchParams();
  const busca = params.get("busca") || "";
  const termo = normalizar(busca);
  const encontradas = termo
    ? noticias.filter((n) => normalizar(`${n.esporte} ${n.título} ${n.resumo}`).includes(termo))
    : noticias;
  const fileiras = FILEIRAS.filter((f) => filtro === "todos" || f.id === filtro);

  useEffect(() => {
    api("/notícias/")
      .then((resposta) =>
        setNoticias(
          resposta.data.map((n) => ({
            id: n["ID_NOTÍCIA"],
            // "vôlei", "handebol", "tênis de mesa" (igual ao esporte de cada fileira)
            esporte: n.ESPORTE,
            título: n["TÍTULO"],
            resumo: n.RESUMO ?? "",
            link: n.LINK,
            publicadoEm: new Date(n.PUBLICADO_EM),
          }))
        )
      )
      .catch((e) => setErro(e.message));
  }, []);

  useEffect(() => {
    // atualiza o "tempo atrás" a cada 30 segundos, como um feed ao vivo
    const intervalo = setInterval(() => {
      setAgora(new Date());
    }, 30000);

    return () => clearInterval(intervalo);
  }, []);

  return (
    <>
      <div className="nt uppercase pb-16 sm:pb-20">
        {/* topo: faixa que varre a tela na chegada, título, subtítulo e filtros */}
        <section className="nt-topo pt-10 sm:pt-14 pb-2">
          <div className="nt-varre" aria-hidden="true" />
          <div className="nt-conteudo">
            <div>
              <h1 className="nt-titulo" aria-label="Notícias">
                {"NOTÍCIAS".split("").map((letra, i) => (
                  <span key={i} aria-hidden="true" className={`nt-letra ${i >= 4 ? "nt-letra-cor" : ""}`} style={{ "--i": i }}>
                    {letra}
                  </span>
                ))}
              </h1>
              <p className="nt-sub">ACOMPANHE AS PRINCIPAIS NOVIDADES DOS ESPORTES DE TAUBATÉ.</p>

              {/* filtros por esporte */}
              <div className="nt-filtros" role="group" aria-label="Filtrar notícias por esporte">
                {[{ id: "todos", nome: "TODOS", cor: "#2563eb" }, ...FILEIRAS.map((f) => ({ id: f.id, nome: ESPORTES.find((e) => e.id === f.id).nome, cor: f.cor }))].map((opcao) => (
                  <button
                    key={opcao.id}
                    type="button"
                    aria-pressed={filtro === opcao.id}
                    onClick={() => setFiltro(opcao.id)}
                    style={{ "--nt-accent": opcao.cor }}
                    className="nt-filtro"
                  >
                    {opcao.nome}
                  </button>
                ))}
              </div>

              {/* resultado da busca */}
              {busca && (
                <p role="status" className="mt-5 text-sm text-blue-200 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {encontradas.length > 0
                    ? `${encontradas.length} ${encontradas.length === 1 ? "notícia encontrada" : "notícias encontradas"} para "${busca}"`
                    : `nenhuma notícia encontrada para "${busca}"`}
                  <Link to="/News" className="underline underline-offset-4 hover:text-white">
                    ver todas
                  </Link>
                </p>
              )}
            </div>
          </div>
        </section>

        {erro && (
          <p role="alert" className="nt-conteudo text-center text-sm text-amber-300">NÃO FOI POSSÍVEL CARREGAR AS NOTÍCIAS: {erro.toUpperCase()}</p>
        )}

        {/* uma fileira para cada esporte */}
        {fileiras.map((fileira) => {
          const lista = encontradas.filter((n) => n.esporte === fileira.esporte);
          if (lista.length === 0) return null;
          return <Fileira key={fileira.id} fileira={fileira} lista={lista} agora={agora} />;
        })}
      </div>

      {/* BOTÃO DE ACESSIBILIDADE */}
      <Button espacoFinal={false} />
    </>
  );
}

export default News;
