import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import Busca from "../Busca/Busca";
import useFavoritos from "../../hooks/useFavoritos";
import useConta from "../../services/conta";
import Avatar from "../Avatar/Avatar";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sportsOpen, setSportsOpen] = useState(false);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const topoRef = useRef(null);

  // atalhos para abrir a busca: "/" ou ctrl+k (fora de campos de texto)
  useEffect(() => {
    function atalho(e) {
      const digitando = e.target.closest?.("input, textarea, select, [contenteditable='true']");
      if ((e.key === "/" && !digitando) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        setBuscaAberta(true);
      }
    }
    // outras partes do site também abrem a busca (ex.: botão PESQUISAR da página de favoritos)
    const abrir = () => setBuscaAberta(true);
    // estrela tocada sem login: fecha a busca (o site vai para "entrar ou criar conta")
    const fechar = () => setBuscaAberta(false);
    window.addEventListener("keydown", atalho);
    window.addEventListener("esportes:abrir-busca", abrir);
    window.addEventListener("esportes:pedir-login", fechar);
    return () => {
      window.removeEventListener("keydown", atalho);
      window.removeEventListener("esportes:abrir-busca", abrir);
      window.removeEventListener("esportes:pedir-login", fechar);
    };
  }, []);

  // quantos favoritos a pessoa tem (bolinha no ícone da estrela)
  const favoritos = useFavoritos().length;
  // conta do torcedor (login opcional): mostra a foto/avatar ou "ENTRAR"
  const { torcedor } = useConta();
  const primeiroNome = torcedor?.NOME.split(" ")[0] ?? "";

  // guarda a altura do header em --altura-header (o banner da home ocupa o resto da tela)
  useEffect(() => {
    const topo = topoRef.current;
    if (!topo) return;
    const medir = () =>
      document.documentElement.style.setProperty("--altura-header", `${topo.offsetHeight}px`);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(topo);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={topoRef} className="sticky top-0 z-50 text-white uppercase bg-linear-to-r from-slate-950 via-blue-950 to-slate-900">
      <header className="w-full flex flex-col">
        {/* barra principal */}
        <div className="w-full px-3 sm:px-4 md:px-6 lg:px-10 py-3 grid grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 md:gap-4 lg:gap-8">
          {/* coluna esquerda: menu (mobile) + logo (desktop) */}
          <div className="flex items-center gap-3 justify-self-start min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="shrink-0 text-white text-2xl sm:text-3xl md:hidden"
            >
              {menuOpen ? (
                <i className="bi bi-arrow-right-circle"></i>
              ) : (
                <i className="bi bi-list"></i>
              )}
            </button>

            {/* logo no desktop (lado esquerdo) */}
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="hidden md:block shrink-0"
            >
              <img
                src="/Imagens/logotipo-192.png"
                alt="Taubaté Esportes: página inicial"
                className="w-10 md:w-11 lg:w-12 h-auto object-contain"
              />
            </Link>
          </div>
          {/* coluna central: pesquisa (no celular ocupa o espaço entre o menu e logo + conta; a partir do tablet fica no meio da tela) */}
          <div className="justify-self-stretch md:justify-self-center flex justify-center min-w-0">
            {/* parece o campo de antes, mas abre a janela de busca */}
            <button
              type="button"
              onClick={() => setBuscaAberta(true)}
              aria-haspopup="dialog"
              aria-label="Pesquisar times, jogadores, jogos, campeonatos e notícias"
              className="flex items-center bg-black border border-white/10 lg:border-blue-500/50 focus-within:border-blue-400 lg:shadow-[0_0_0_4px_rgb(59_130_246/0.12),0_10px_30px_-10px_rgb(37_99_235/0.5)] lg:focus-within:shadow-[0_0_0_4px_rgb(59_130_246/0.25),0_10px_30px_-10px_rgb(37_99_235/0.6)] rounded-xl md:rounded-2xl px-3 md:px-4 h-10 md:h-12 lg:h-14 w-full max-w-60 sm:max-w-72 md:max-w-none md:w-[clamp(16rem,40vw,28rem)] lg:w-120 xl:w-136 2xl:w-152 min-w-0 transition-[border-color,box-shadow] duration-200">
              <i className="bi bi-search text-white/80 lg:text-blue-300 mr-2 md:mr-3 shrink-0 text-sm md:text-lg"></i>
              {/* MOBILE: só até 767px */}
              <span className="block md:hidden text-white/80 text-xs w-full min-w-0 uppercase text-center pr-5.5 truncate">pesquise</span>

              {/* TABLET: 768px até 1023px */}
              <span className="hidden md:block lg:hidden text-white/80 text-sm w-full min-w-0 uppercase text-center pr-7.5 truncate">pesquise aqui</span>

              {/* DESKTOP: 1024px+ — frase completa em destaque */}
              <span className="hidden lg:block text-white/90 font-semibold tracking-wide text-[0.8125rem] xl:text-sm w-full min-w-0 uppercase text-center pr-7.5 truncate">
                pesquise times, jogadores, jogos...
              </span>
            </button>
            <Busca aberto={buscaAberta} fechar={() => setBuscaAberta(false)} />
          </div>

          {/* coluna direita: logo e conta (mobile) + ícones desktop */}
          <div className="justify-self-end shrink-0 flex items-center gap-2 sm:gap-3 md:gap-0">
            {/* logo no mobile (lado oposto ao menu) */}
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="block md:hidden shrink-0"
            >
              <img
                src="/Imagens/logotipo-192.png"
                alt="Taubaté Esportes: página inicial"
                className="w-9 sm:w-10 h-auto object-contain"
              />
            </Link>

            {/* conta no mobile: ao lado do logo (foto/avatar de quem entrou, ou o ícone de entrar) */}
            <Link
              to={torcedor ? "/Conta" : "/Entrar"}
              onClick={() => setMenuOpen(false)}
              aria-label={torcedor ? `Sua conta (${torcedor.NOME})` : "Entrar ou criar conta"}
              className="md:hidden shrink-0 grid place-items-center h-9 w-9 sm:h-10 sm:w-10 rounded-full hover:text-blue-300"
            >
              {torcedor ? (
                <Avatar torcedor={torcedor} tamanho="h-8 w-8 sm:h-9 sm:w-9" className="ring-2 ring-blue-500/60" />
              ) : (
                <i className="bi bi-person-circle text-[1.75rem] sm:text-3xl leading-none"></i>
              )}
            </Link>

            <nav className="hidden md:flex items-center gap-4 xl:gap-6 font-semibold shrink-0">
              <Link
                to="/"
                aria-label="Home"
                title="Home"
                className="hover:text-blue-300 flex flex-col items-center gap-1"
              >
                <i className="bi bi-house text-lg xl:text-xl"></i>
                <span className="hidden xl:block text-[0.625rem] tracking-wider leading-none">HOME</span>
              </Link>

              {/* ESPORTES (dropdown) */}
              <div
                className="relative"
                onMouseEnter={() => setSportsOpen(true)}
                onMouseLeave={() => setSportsOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setSportsOpen((prev) => !prev)}
                  aria-label="Esportes"
                  aria-expanded={sportsOpen}
                  title="Esportes"
                  className="hover:text-blue-300 flex flex-col items-center gap-1"
                >
                  <span className="flex items-center gap-1">
                    <i className="bi bi-trophy text-lg xl:text-xl"></i>
                    <i
                      className={`bi bi-chevron-down text-xs transition-transform duration-200 ${
                        sportsOpen ? "rotate-180" : ""
                      }`}
                    ></i>
                  </span>
                  <span className="hidden xl:block text-[0.625rem] tracking-wider leading-none">ESPORTES</span>
                </button>

                <div
                  className={`absolute right-0 top-full pt-3 w-52 transition-all duration-200 ${
                    sportsOpen
                      ? "opacity-100 visible translate-y-0"
                      : "opacity-0 invisible -translate-y-2"
                  }`}
                >
                  <div className="flex flex-col bg-linear-to-br from-slate-950 via-blue-950 to-slate-900 rounded-xl shadow-2xl overflow-hidden border border-white/10">
                    <Link
                      to="/Handebol"
                      onClick={() => setSportsOpen(false)}
                      className="px-4 py-3 hover:bg-blue-900/50 flex items-center gap-3 text-sm"
                    >
                      <i className="bi bi-dribbble text-lg"></i>
                      HANDEBOL
                    </Link>
                    <Link
                      to="/Tabletennis"
                      onClick={() => setSportsOpen(false)}
                      className="px-4 py-3 hover:bg-blue-900/50 flex items-center gap-3 text-sm"
                    >
                      <svg
                        className="w-4.5 h-4.5"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M10.5 1a4.5 4.5 0 0 0-4.473 4.03 3.5 3.5 0 0 0-1.99 5.917L1.146 13.84a.5.5 0 1 0 .708.708l2.892-2.892a3.5 3.5 0 0 0 4.706-4.706A4.5 4.5 0 1 0 10.5 1Zm0 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM6.379 8.243a2.5 2.5 0 1 0 3.379 3.379 3.5 3.5 0 0 1-3.379-3.379Z" />
                      </svg>
                      TÊNIS DE MESA
                    </Link>
                    <Link
                      to="/Volleyball"
                      onClick={() => setSportsOpen(false)}
                      className="px-4 py-3 hover:bg-blue-900/50 flex items-center gap-3 text-sm"
                    >
                      <i className="bi bi-circle text-lg"></i>
                      VÔLEI
                    </Link>
                  </div>
                </div>
              </div>

              <Link
                to="/News"
                aria-label="Notícias"
                title="Notícias"
                className="hover:text-blue-300 flex flex-col items-center gap-1"
              >
                <i className="bi bi-newspaper text-lg xl:text-xl"></i>
                <span className="hidden xl:block text-[0.625rem] tracking-wider leading-none">NOTÍCIAS</span>
              </Link>

              <Link
                to="/Favoritos"
                aria-label={favoritos ? `Favoritos (${favoritos})` : "Favoritos"}
                title="Favoritos"
                className="hover:text-blue-300 flex flex-col items-center gap-1"
              >
                <span className="relative">
                  <i className={`bi ${favoritos ? "bi-star-fill" : "bi-star"} text-lg xl:text-xl`}></i>
                  {favoritos > 0 && (
                    <span aria-hidden="true" className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 grid place-items-center rounded-full bg-blue-600 text-[0.5625rem] font-bold leading-none">
                      {favoritos > 99 ? "99+" : favoritos}
                    </span>
                  )}
                </span>
                <span className="hidden xl:block text-[0.625rem] tracking-wider leading-none">FAVORITOS</span>
              </Link>

              <Link
                to="/Contato"
                aria-label="Contatos"
                title="Contatos"
                className="hover:text-blue-300 flex flex-col items-center gap-1"
              >
                <i className="bi bi-chat-dots text-lg xl:text-xl"></i>
                <span className="hidden xl:block text-[0.625rem] tracking-wider leading-none">CONTATOS</span>
              </Link>

              <Link
                to={torcedor ? "/Conta" : "/Entrar"}
                aria-label={torcedor ? `Sua conta (${torcedor.NOME})` : "Entrar ou criar conta"}
                title={torcedor ? "Sua conta" : "Entrar"}
                className="hover:text-blue-300 flex flex-col items-center gap-1"
              >
                {torcedor ? (
                  <Avatar torcedor={torcedor} tamanho="h-7 w-7 xl:h-7 xl:w-7" className="ring-2 ring-blue-500/60" />
                ) : (
                  <i className="bi bi-person-circle text-lg xl:text-xl"></i>
                )}
                <span className="hidden xl:block max-w-20 truncate text-[0.625rem] tracking-wider leading-none">
                  {torcedor ? primeiroNome : "ENTRAR"}
                </span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* overlay (apenas mobile) */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* menu lateral (apenas mobile) */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-linear-to-br from-slate-950 via-blue-950 to-slate-900 z-50 pt-24 px-6 transition-transform duration-300 md:hidden shadow-2xl overflow-y-auto ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={() => setMenuOpen(false)}
          className="absolute top-6 right-10 text-white text-3xl"
        >
          <i className="bi bi-arrow-right-circle"></i>
        </button>

        <nav className="flex flex-col gap-6 text-lg font-bold pb-10">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <i className="bi bi-house text-2xl"></i>
            HOME
          </Link>

          <Link
            to="/News"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <i className="bi bi-newspaper text-2xl"></i>
            NOTÍCIAS
          </Link>

          <Link
            to="/Contato"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <i className="bi bi-chat-dots text-2xl"></i>
            CONTATOS
          </Link>

          <Link
            to="/Favoritos"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <i className={`bi ${favoritos ? "bi-star-fill" : "bi-star"} text-2xl`}></i>
            FAVORITOS
            {favoritos > 0 && <span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-xs">{favoritos}</span>}
          </Link>


          <Link
            to="/Handebol"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <i className="bi bi-dribbble text-2xl"></i>
            HANDEBOL
          </Link>

          <Link
            to="/Volleyball"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <i className="bi bi-circle text-2xl"></i>
            VÔLEI
          </Link>

          <Link
            to="/Tabletennis"
            onClick={() => setMenuOpen(false)}
            className="hover:text-blue-300 flex items-center gap-3"
          >
            <svg
              className="w-6 h-6"
              viewBox="0 0 16 16"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M10.5 1a4.5 4.5 0 0 0-4.473 4.03 3.5 3.5 0 0 0-1.99 5.917L1.146 13.84a.5.5 0 1 0 .708.708l2.892-2.892a3.5 3.5 0 0 0 4.706-4.706A4.5 4.5 0 1 0 10.5 1Zm0 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM6.379 8.243a2.5 2.5 0 1 0 3.379 3.379 3.5 3.5 0 0 1-3.379-3.379Z" />
            </svg>
            TÊNIS DE MESA
          </Link>
        </nav>
      </div>
    </div>
  );
}
