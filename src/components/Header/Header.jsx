import { Link, NavLink } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import Busca from "../Busca/Busca";
import useFavoritos from "../../hooks/useFavoritos";
import useConta from "../../services/conta";
import MenuConta from "./MenuConta";
import {
  TbChevronDown,
  TbHome,
  TbMenu2,
  TbMessageCircle,
  TbNews,
  TbPingPong,
  TbPlayHandball,
  TbPlayVolleyball,
  TbSearch,
  TbStar,
  TbStarFilled,
  TbTrophy,
  TbUserCircle,
  TbX,
} from "react-icons/tb";

// ícones: Tabler Icons (react-icons/tb), todos com o mesmo traço, no celular e no computador.
// os 3 esportes ficam aqui uma vez só (menu ESPORTES do computador e do celular)
const ESPORTES_MENU = [
  { nome: "HANDEBOL", rota: "/Handebol", Icone: TbPlayHandball },
  { nome: "VÔLEI", rota: "/Volleyball", Icone: TbPlayVolleyball },
  { nome: "TÊNIS DE MESA", rota: "/Tabletennis", Icone: TbPingPong },
];

// links de texto do topo (no tablet viram só o ícone); o da página atual fica azul
const LINK_TOPO =
  "inline-flex items-center gap-1.5 h-10 px-2.5 xl:px-3 rounded-xl text-[0.78rem] xl:text-[0.82rem] tracking-[0.1em] transition hover:bg-white/5 hover:text-blue-300";
const linkAtivo = ({ isActive }) => `${LINK_TOPO} ${isActive ? "text-blue-300" : ""}`;

// itens do menu do celular (o da página atual fica azul, com fundo)
const ITEM_CELULAR = "flex items-center gap-3 h-12 px-3 rounded-xl transition hover:bg-white/5 hover:text-blue-300";
const itemCelular = ({ isActive }) => `${ITEM_CELULAR} ${isActive ? "bg-blue-600/15 text-blue-300" : ""}`;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sportsOpen, setSportsOpen] = useState(false);
  // submenu ESPORTES do menu do celular
  const [esportesCelular, setEsportesCelular] = useState(false);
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
        <div className="w-full px-3 sm:px-4 md:px-6 lg:px-10 py-3 grid grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-4 lg:gap-8">
          {/* coluna esquerda: menu (mobile) + logo (desktop) */}
          <div className="flex items-center gap-3 justify-self-start min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Fechar o menu" : "Abrir o menu"}
              aria-expanded={menuOpen}
              className="shrink-0 grid place-items-center h-10 w-10 -ml-1.5 rounded-xl text-white md:hidden hover:bg-white/5"
            >
              {menuOpen ? <TbX className="size-7" aria-hidden="true" /> : <TbMenu2 className="size-7" aria-hidden="true" />}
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
              className="flex items-center bg-black border border-white/10 lg:border-blue-500/50 focus-within:border-blue-400 lg:shadow-[0_0_0_4px_rgb(59_130_246/0.12),0_10px_30px_-10px_rgb(37_99_235/0.5)] lg:focus-within:shadow-[0_0_0_4px_rgb(59_130_246/0.25),0_10px_30px_-10px_rgb(37_99_235/0.6)] rounded-xl md:rounded-2xl px-3 md:px-4 h-10 md:h-12 lg:h-14 w-full max-w-44 sm:max-w-64 md:max-w-none md:w-[clamp(15rem,36vw,26rem)] lg:w-[clamp(17rem,30vw,30rem)] xl:w-[clamp(26rem,33vw,36rem)] 2xl:w-152 min-w-0 transition-[border-color,box-shadow] duration-200">
              <TbSearch className="text-white/80 lg:text-blue-300 mr-2 md:mr-3 shrink-0 size-4 md:size-5" aria-hidden="true" />
              {/* MOBILE: só até 767px */}
              <span className="block md:hidden text-white/80 text-xs w-full min-w-0 uppercase text-center pr-5.5 truncate">pesquise</span>

              {/* TABLET e notebook pequeno: 768px até 1279px (a busca fica mais estreita por causa do menu) */}
              <span className="hidden md:block xl:hidden text-white/80 lg:text-white/90 lg:font-semibold lg:tracking-wide text-sm w-full min-w-0 uppercase text-center pr-7.5 truncate">pesquise aqui</span>

              {/* DESKTOP: 1280px+ — frase completa em destaque */}
              <span className="hidden xl:block text-white/90 font-semibold tracking-wide text-sm w-full min-w-0 uppercase text-center pr-7.5 truncate">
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

            {/* conta no mobile: ao lado do logo. logado: a foto abre o menu da conta; sem login: ícone de entrar */}
            {torcedor ? (
              <div className="md:hidden shrink-0">
                <MenuConta tamanho="h-8 w-8 sm:h-9 sm:w-9" />
              </div>
            ) : (
              <Link
                to="/Entrar"
                onClick={() => setMenuOpen(false)}
                aria-label="Entrar ou criar conta"
                className="md:hidden shrink-0 grid place-items-center h-9 w-9 sm:h-10 sm:w-10 rounded-full hover:text-blue-300"
              >
                <TbUserCircle className="size-8 sm:size-9" aria-hidden="true" />
              </Link>
            )}

            {/* navegação do computador/tablet:
                - ESPORTES, NOTÍCIAS e CONTATO: só o ícone no tablet, só o texto a partir do notebook (lg)
                - depois de um traço: a estrela dos favoritos (com o número) e a conta (foto ou ENTRAR)
                - sem HOME: o logo já leva para a página inicial */}
            <nav aria-label="Principal" className="hidden md:flex items-center gap-1 xl:gap-2 font-semibold shrink-0">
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
                  className={LINK_TOPO}
                >
                  <TbTrophy className="size-5 lg:hidden" aria-hidden="true" />
                  <span className="hidden lg:inline">ESPORTES</span>
                  <TbChevronDown
                    aria-hidden="true"
                    className={`size-3.5 transition-transform duration-200 ${sportsOpen ? "rotate-180" : ""}`}
                  />
                </button>

                <div
                  className={`absolute left-0 top-full pt-3 w-52 transition-all duration-200 ${
                    sportsOpen
                      ? "opacity-100 visible translate-y-0"
                      : "opacity-0 invisible -translate-y-2"
                  }`}
                >
                  <div className="flex flex-col bg-linear-to-br from-slate-950 via-blue-950 to-slate-900 rounded-xl shadow-2xl overflow-hidden border border-white/10">
                    {ESPORTES_MENU.map(({ nome, rota, Icone }) => (
                      <Link
                        key={rota}
                        to={rota}
                        onClick={() => setSportsOpen(false)}
                        className="px-4 py-3 hover:bg-blue-900/50 flex items-center gap-3 text-sm"
                      >
                        <Icone className="size-5 shrink-0 text-blue-300" aria-hidden="true" />
                        {nome}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <NavLink to="/News" aria-label="Notícias" title="Notícias" className={linkAtivo}>
                <TbNews className="size-5 lg:hidden" aria-hidden="true" />
                <span className="hidden lg:inline">NOTÍCIAS</span>
              </NavLink>

              <NavLink to="/Contato" aria-label="Contato" title="Contato" className={linkAtivo}>
                <TbMessageCircle className="size-5 lg:hidden" aria-hidden="true" />
                <span className="hidden lg:inline">CONTATO</span>
              </NavLink>

              <span aria-hidden="true" className="mx-1.5 xl:mx-2.5 h-6 w-px bg-white/15"></span>

              {/* favoritos: estrela com o número */}
              <NavLink
                to="/Favoritos"
                aria-label={favoritos ? `Favoritos (${favoritos})` : "Favoritos"}
                title="Favoritos"
                className={({ isActive }) => `relative grid place-items-center h-10 w-10 rounded-full transition hover:bg-white/5 hover:text-blue-300 ${isActive ? "text-blue-300" : ""}`}
              >
                {favoritos ? <TbStarFilled className="size-5" aria-hidden="true" /> : <TbStar className="size-5" aria-hidden="true" />}
                {favoritos > 0 && (
                  <span aria-hidden="true" className="absolute top-0.5 right-0 min-w-4 h-4 px-1 grid place-items-center rounded-full bg-blue-600 text-[0.5625rem] font-bold leading-none">
                    {favoritos > 99 ? "99+" : favoritos}
                  </span>
                )}
              </NavLink>

              {/* conta: a foto abre o menu; sem login, o botão ENTRAR (só o ícone no tablet) */}
              {torcedor ? (
                <div className="ml-1">
                  <MenuConta tamanho="h-9 w-9" />
                </div>
              ) : (
                <Link
                  to="/Entrar"
                  aria-label="Entrar ou criar conta"
                  title="Entrar"
                  className="ml-1 inline-flex items-center gap-2 h-10 px-2.5 lg:px-4 rounded-xl border border-blue-500/60 text-[0.78rem] tracking-[0.1em] transition hover:bg-blue-600 hover:border-blue-600"
                >
                  <TbUserCircle className="size-5" aria-hidden="true" />
                  <span className="hidden lg:inline">ENTRAR</span>
                </Link>
              )}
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

      {/* menu lateral (apenas mobile): HOME, ESPORTES (abre os 3), NOTÍCIAS, CONTATOS e FAVORITOS */}
      <div
        className={`fixed top-0 left-0 h-full w-72 max-w-[85vw] bg-linear-to-br from-slate-950 via-blue-950 to-slate-900 z-50 pt-6 px-4 transition-transform duration-300 md:hidden shadow-2xl overflow-y-auto ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-between px-2 pb-6">
          <Link to="/" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
            <img src="/Imagens/logotipo-192.png" alt="Taubaté Esportes: página inicial" className="w-11 h-auto object-contain" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fechar o menu"
            tabIndex={menuOpen ? 0 : -1}
            className="grid place-items-center h-10 w-10 rounded-xl text-white hover:bg-white/5"
          >
            <TbX className="size-7" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Menu" className="flex flex-col gap-1 pb-10 text-[0.95rem] font-bold tracking-[0.06em]">
          <NavLink to="/" end onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className={itemCelular}>
            <TbHome className="size-6 shrink-0" aria-hidden="true" />
            HOME
          </NavLink>

          {/* ESPORTES: abre e fecha os 3 esportes */}
          <button
            type="button"
            onClick={() => setEsportesCelular((aberto) => !aberto)}
            aria-expanded={esportesCelular}
            tabIndex={menuOpen ? 0 : -1}
            className={`${ITEM_CELULAR} w-full text-left`}
          >
            <TbTrophy className="size-6 shrink-0" aria-hidden="true" />
            ESPORTES
            <TbChevronDown
              aria-hidden="true"
              className={`ml-auto size-5 transition-transform duration-200 ${esportesCelular ? "rotate-180" : ""}`}
            />
          </button>
          {esportesCelular && (
            <div className="ml-6 mb-1 flex flex-col gap-1 border-l border-white/10 pl-3">
              {ESPORTES_MENU.map(({ nome, rota, Icone }) => (
                <NavLink key={rota} to={rota} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className={itemCelular}>
                  <Icone className="size-5 shrink-0 text-blue-300" aria-hidden="true" />
                  <span className="text-[0.85rem]">{nome}</span>
                </NavLink>
              ))}
            </div>
          )}

          <NavLink to="/News" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className={itemCelular}>
            <TbNews className="size-6 shrink-0" aria-hidden="true" />
            NOTÍCIAS
          </NavLink>

          <NavLink to="/Contato" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className={itemCelular}>
            <TbMessageCircle className="size-6 shrink-0" aria-hidden="true" />
            CONTATOS
          </NavLink>

          <NavLink to="/Favoritos" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className={itemCelular}>
            {favoritos ? <TbStarFilled className="size-6 shrink-0" aria-hidden="true" /> : <TbStar className="size-6 shrink-0" aria-hidden="true" />}
            FAVORITOS
            {favoritos > 0 && <span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-xs">{favoritos}</span>}
          </NavLink>
        </nav>
      </div>
    </div>
  );
}
