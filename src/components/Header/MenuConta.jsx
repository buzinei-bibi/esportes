import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Avatar from "../Avatar/Avatar";
import { AVATARES } from "../../data/avatares";
import useConta, { atualizarPerfil, enviarFoto, removerFoto, sair } from "../../services/conta";

// menu da conta: abre ao tocar na foto do topo (computador e celular).
// mostra com qual e-mail a pessoa entrou, a escolha da foto (avatares prontos ou foto própria),
// o atalho para nome e senha e o SAIR.
// outras partes do site podem abrir este menu com o evento "esportes:abrir-conta"
export default function MenuConta({ tamanho = "h-7 w-7", rotulo = false }) {
  const { torcedor } = useConta();
  // o menu guarda em qual página foi aberto: trocou de página, ele já está fechado
  const { pathname } = useLocation();
  const [abertoEm, setAbertoEm] = useState(null);
  const aberto = abertoEm === pathname;
  const setAberto = (valor) => setAbertoEm((atual) => ((typeof valor === "function" ? valor(atual === pathname) : valor) ? pathname : null));
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState(null);
  const caixa = useRef(null);
  const arquivo = useRef(null);
  const id = useId();
  const navegar = useNavigate();

  // fecha ao clicar fora e com Esc
  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => caixa.current && !caixa.current.contains(e.target) && setAbertoEm(null);
    const tecla = (e) => e.key === "Escape" && setAbertoEm(null);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);
  // ex.: botão "escolher foto" da tela de conta confirmada
  useEffect(() => {
    const abrir = () => setAbertoEm(pathname);
    window.addEventListener("esportes:abrir-conta", abrir);
    return () => window.removeEventListener("esportes:abrir-conta", abrir);
  }, [pathname]);

  if (!torcedor) return null;
  const usandoFoto = Boolean(torcedor.FOTO);

  async function fazer(acao, texto) {
    setOcupado(true);
    setAviso(null);
    try {
      await acao();
      if (texto) setAviso({ tipo: "ok", texto });
    } catch (erro) {
      setAviso({ tipo: "erro", texto: erro.message.toUpperCase() });
    } finally {
      setOcupado(false);
    }
  }

  const escolherArquivo = (e) => {
    const escolhido = e.target.files?.[0];
    e.target.value = "";
    if (escolhido) fazer(() => enviarFoto(escolhido), "FOTO SALVA!");
  };

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls={id}
        aria-label={`Sua conta (${torcedor.NOME})`}
        title="Sua conta"
        className="hover:text-blue-300 flex flex-col items-center gap-1"
      >
        <Avatar torcedor={torcedor} tamanho={tamanho} className={`ring-2 transition ${aberto ? "ring-blue-400" : "ring-blue-500/60"}`} />
        {rotulo && (
          <span className="hidden xl:block max-w-20 truncate text-[0.625rem] tracking-wider leading-none">{torcedor.NOME.split(" ")[0]}</span>
        )}
      </button>

      {aberto && (
        <div
          id={id}
          role="dialog"
          aria-label="Sua conta"
          className="absolute right-0 top-[calc(100%+10px)] z-60 w-[min(300px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-white/10 bg-slate-950/95 text-left normal-case shadow-2xl shadow-black/60 backdrop-blur"
        >
          {/* com quem está logado */}
          <div className="px-4 pt-4 pb-3">
            <p className="text-[0.625rem] font-semibold tracking-[0.16em] text-slate-400 uppercase">conectado como</p>
            <p className="mt-1 text-sm font-semibold text-white [overflow-wrap:anywhere]">{torcedor.EMAIL}</p>
          </div>

          {/* escolher foto */}
          <div className="border-t border-white/10 px-4 pt-3 pb-4">
            <p className="text-[0.625rem] font-semibold tracking-[0.16em] text-slate-400 uppercase">escolher foto</p>
            <div className="mt-3 grid grid-cols-4 gap-2.5" role="group" aria-label="Escolher foto">
              {/* a própria foto (enviar ou trocar) */}
              <button
                type="button"
                onClick={() => arquivo.current?.click()}
                disabled={ocupado}
                aria-pressed={usandoFoto}
                aria-label={usandoFoto ? "Trocar a sua foto" : "Enviar uma foto sua"}
                title={usandoFoto ? "Trocar a sua foto" : "Enviar uma foto sua"}
                className={`relative grid aspect-square place-items-center rounded-full transition ${
                  usandoFoto ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950" : "border border-dashed border-white/25 text-slate-300 hover:border-blue-400 hover:text-white"
                }`}
              >
                {usandoFoto ? (
                  <>
                    <Avatar torcedor={torcedor} tamanho="h-full w-full" />
                    <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-blue-600 text-[0.6rem] text-white">
                      <i className="bi bi-camera-fill" />
                    </span>
                  </>
                ) : (
                  <i className="bi bi-camera text-lg" aria-hidden="true" />
                )}
              </button>
              <input ref={arquivo} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={escolherArquivo} tabIndex={-1} aria-hidden="true" />

              {AVATARES.map((a) => {
                const escolhido = !usandoFoto && torcedor.AVATAR === a.chave;
                return (
                  <button
                    key={a.chave}
                    type="button"
                    onClick={() => fazer(() => atualizarPerfil({ avatar: a.chave }))}
                    disabled={ocupado}
                    aria-pressed={escolhido}
                    aria-label={a.nome}
                    // fotos de atletas: crédito ao passar o mouse (a lista completa fica nos termos de uso)
                    title={a.tipo === "foto" ? `${a.nome} · foto: ${a.autor} (${a.licenca})` : a.nome}
                    className={`rounded-full transition ${escolhido ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-950" : "hover:scale-105"}`}
                  >
                    <Avatar chave={a.chave} tamanho="h-full w-full aspect-square" />
                  </button>
                );
              })}
            </div>

            {usandoFoto && (
              <button type="button" onClick={() => fazer(removerFoto, "FOTO REMOVIDA.")} disabled={ocupado} className="mt-3 text-[0.65rem] font-semibold tracking-[0.12em] text-slate-400 uppercase underline underline-offset-2 hover:text-white">
                tirar a minha foto
              </button>
            )}
            {(ocupado || aviso) && (
              <p role="status" className={`mt-2 text-[0.65rem] font-semibold tracking-[0.1em] uppercase ${aviso?.tipo === "erro" ? "text-red-300" : "text-blue-300"}`}>
                {ocupado ? "salvando..." : aviso.texto}
              </p>
            )}
          </div>

          {/* nome e senha, sair */}
          <div className="border-t border-white/10 py-1.5">
            <Link to="/Conta" className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-white">
              <i className="bi bi-person-gear text-lg" aria-hidden="true" />
              Nome e senha
            </Link>
            <button
              type="button"
              onClick={() => sair().then(() => navegar("/", { replace: true }))}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5 hover:text-white"
            >
              <i className="bi bi-box-arrow-right text-lg" aria-hidden="true" />
              Sair
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
