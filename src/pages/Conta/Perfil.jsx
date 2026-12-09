import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import Avatar from "../../components/Avatar/Avatar";
import { AVATARES } from "../../data/avatares";
import useFavoritos from "../../hooks/useFavoritos";
import useConta, { atualizarPerfil, enviarFoto, excluirConta, removerFoto, sair, senhaForte } from "../../services/conta";
import { Aviso, Campo, CampoSenha } from "./Campos";
import "./Conta.css";

// /Conta — perfil do torcedor: foto ou avatar, nome, senha, favoritos, sair e excluir a conta
export default function Perfil() {
  const { torcedor, carregando } = useConta();
  const favoritos = useFavoritos();
  const local = useLocation();
  const navegar = useNavigate();
  const arquivo = useRef(null);
  const [avisos, setAvisos] = useState({ topo: local.state?.aviso ? { tipo: "ok", texto: local.state.aviso } : null });
  const [ocupado, setOcupado] = useState(null);
  const [nome, setNome] = useState(null);
  const [senhas, setSenhas] = useState({ atual: "", nova: "", repetir: "" });
  const [senhaExcluir, setSenhaExcluir] = useState("");

  if (carregando) return <section className="cc" aria-busy="true" />;
  if (!torcedor) return <Navigate to="/Entrar?voltar=/Conta" replace />;

  const avisar = (onde, tipo, texto) => setAvisos((a) => ({ ...a, [onde]: texto ? { tipo, texto } : null }));

  // roda uma ação da conta mostrando o resultado no aviso daquela parte da tela
  async function fazer(onde, acao, sucesso) {
    setOcupado(onde);
    avisar(onde, null, null);
    try {
      await acao();
      if (sucesso) avisar(onde, "ok", sucesso);
    } catch (erro) {
      avisar(onde, "erro", erro.message.toUpperCase());
    } finally {
      setOcupado(null);
    }
  }

  const escolherFoto = (e) => {
    const escolhido = e.target.files?.[0];
    e.target.value = "";
    if (escolhido) fazer("foto", () => enviarFoto(escolhido), "FOTO SALVA!");
  };

  const salvarNome = (e) => {
    e.preventDefault();
    fazer("nome", () => atualizarPerfil({ nome: nome ?? torcedor.NOME }), "NOME SALVO!").then(() => setNome(null));
  };

  const salvarSenha = (e) => {
    e.preventDefault();
    if (!senhaForte(senhas.nova)) return avisar("senha", "erro", "A SENHA NOVA AINDA NÃO É FORTE: VEJA O QUE FALTA EMBAIXO DO CAMPO.");
    if (senhas.nova !== senhas.repetir) return avisar("senha", "erro", "AS DUAS SENHAS NOVAS ESTÃO DIFERENTES.");
    fazer(
      "senha",
      async () => {
        await atualizarPerfil({ senhaAtual: senhas.atual, senhaNova: senhas.nova });
        setSenhas({ atual: "", nova: "", repetir: "" });
      },
      "SENHA TROCADA! OS OUTROS APARELHOS SAÍRAM DA CONTA; ESTE CONTINUA."
    );
  };

  const excluir = (e) => {
    e.preventDefault();
    if (!window.confirm("Excluir a sua conta e todos os seus favoritos? Isso não tem volta.")) return;
    fazer("excluir", async () => {
      await excluirConta(senhaExcluir);
      navegar("/", { replace: true });
    });
  };

  const usandoFoto = Boolean(torcedor.FOTO);

  return (
    <>
      <section className="cc cc-largo" aria-labelledby="cc-titulo">
        {/* topo: quem está logado, favoritos e sair */}
        <div className="cc-card cc-topo">
          <Avatar torcedor={torcedor} tamanho="h-20 w-20 sm:h-24 sm:w-24" className="ring-4 ring-blue-500/40" />
          <div className="min-w-0 flex-1">
            <p className="cc-eyebrow">SUA CONTA</p>
            <h1 id="cc-titulo" className="cc-titulo cc-titulo-perfil">
              OLÁ, <em>{torcedor.NOME}</em>
            </h1>
            <p className="mt-1.5 text-xs tracking-wider text-slate-400 normal-case [overflow-wrap:anywhere]">{torcedor.EMAIL}</p>
          </div>
          <div className="cc-topo-acoes">
            <Link to="/Favoritos" className="cc-botao-fraco">
              <i className="bi bi-star-fill text-blue-400" aria-hidden="true" />
              {favoritos.length} {favoritos.length === 1 ? "FAVORITO" : "FAVORITOS"}
            </Link>
            <button type="button" className="cc-botao-fraco" onClick={() => sair().then(() => navegar("/", { replace: true }))}>
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
              SAIR
            </button>
          </div>
        </div>
        {avisos.topo && (
          <div className="mt-4">
            <Aviso tipo={avisos.topo.tipo}>{avisos.topo.texto}</Aviso>
          </div>
        )}

        <div className="cc-grade">
          {/* foto ou avatar */}
          <div className="cc-card cc-card-avatar">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="cc-card-titulo">FOTO OU AVATAR</h2>
                <p className="cc-card-texto">A FOTO É OPCIONAL. SE PREFERIR, ESCOLHA UM AVATAR PRONTO.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input ref={arquivo} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={escolherFoto} tabIndex={-1} aria-hidden="true" />
                <button type="button" className="cc-botao-fraco" onClick={() => arquivo.current?.click()} disabled={ocupado === "foto"}>
                  <i className="bi bi-camera" aria-hidden="true" />
                  {ocupado === "foto" ? "ENVIANDO..." : usandoFoto ? "TROCAR FOTO" : "ENVIAR FOTO"}
                </button>
                {usandoFoto && (
                  <button type="button" className="cc-botao-fraco" onClick={() => fazer("foto", removerFoto, "FOTO REMOVIDA.")} disabled={ocupado === "foto"} aria-label="Tirar a foto">
                    <i className="bi bi-x-lg" aria-hidden="true" />
                    <span className="hidden sm:inline">TIRAR</span>
                  </button>
                )}
              </div>
            </div>
            {avisos.foto && (
              <div className="mt-3">
                <Aviso tipo={avisos.foto.tipo}>{avisos.foto.texto}</Aviso>
              </div>
            )}

            <div className="cc-avatares" role="group" aria-label="Avatares prontos">
              {AVATARES.map((a) => (
                <button
                  key={a.chave}
                  type="button"
                  aria-pressed={!usandoFoto && torcedor.AVATAR === a.chave}
                  onClick={() => fazer("foto", () => atualizarPerfil({ avatar: a.chave }), `AVATAR ESCOLHIDO: ${a.nome}.`)}
                  disabled={ocupado === "foto"}
                  // fotos de atletas: o crédito (autor e licença) aparece ao passar o mouse; a lista completa fica nos termos de uso
                  title={a.tipo === "foto" ? `${a.nome} · foto: ${a.autor} (${a.licenca}), Wikimedia Commons` : a.nome}
                >
                  <Avatar chave={a.chave} tamanho="h-14 w-14 sm:h-16 sm:w-16" />
                  <span>{a.tipo === "foto" ? a.nome : a.nome.replace(/^(BOLA|RAQUETE) DE /, "").replace(/^ESCUDO DO TAUBATÉ ESPORTES$/, "ESCUDO")}</span>
                </button>
              ))}
            </div>
          </div>

          {/* nome e senha */}
          <div className="grid gap-4 content-start">
            <form className="cc-card" onSubmit={salvarNome}>
              <h2 className="cc-card-titulo">NOME</h2>
              <div className="mt-3 flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <Campo rotulo="COMO QUER SER CHAMADO(A)" value={nome ?? torcedor.NOME} onChange={(e) => setNome(e.target.value)} required minLength={2} maxLength={60} autoComplete="name" />
                </div>
                <button type="submit" className="cc-botao cc-botao-compacto" disabled={ocupado === "nome" || nome === null || nome === torcedor.NOME}>
                  SALVAR
                </button>
              </div>
              {avisos.nome && (
                <div className="mt-3">
                  <Aviso tipo={avisos.nome.tipo}>{avisos.nome.texto}</Aviso>
                </div>
              )}
            </form>

            <form className="cc-card" onSubmit={salvarSenha}>
              <h2 className="cc-card-titulo">TROCAR A SENHA</h2>
              <div className="cc-form mt-3!">
                <CampoSenha rotulo="SENHA ATUAL" valor={senhas.atual} mudar={(v) => setSenhas((s) => ({ ...s, atual: v }))} />
                <CampoSenha rotulo="SENHA NOVA" valor={senhas.nova} mudar={(v) => setSenhas((s) => ({ ...s, nova: v }))} forte autoComplete="new-password" />
                <CampoSenha
                  rotulo="REPITA A SENHA NOVA"
                  valor={senhas.repetir}
                  mudar={(v) => setSenhas((s) => ({ ...s, repetir: v }))}
                  autoComplete="new-password"
                  aria-invalid={senhas.repetir !== "" && senhas.repetir !== senhas.nova}
                />
                <Aviso tipo={avisos.senha?.tipo}>{avisos.senha?.texto}</Aviso>
                <button type="submit" className="cc-botao" disabled={ocupado === "senha"}>
                  {ocupado === "senha" ? "AGUARDE..." : "TROCAR SENHA"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* excluir */}
        <details className="cc-card cc-card-perigo">
          <summary>
            <i className="bi bi-trash3" aria-hidden="true" />
            EXCLUIR A MINHA CONTA
            <i className="bi bi-chevron-down ml-auto" aria-hidden="true" />
          </summary>
          <form className="cc-form" onSubmit={excluir}>
            <p className="cc-card-texto">APAGA A SUA CONTA, A FOTO E TODOS OS FAVORITOS. NÃO TEM COMO DESFAZER. DIGITE A SUA SENHA PARA CONFIRMAR.</p>
            <CampoSenha valor={senhaExcluir} mudar={setSenhaExcluir} />
            <Aviso tipo={avisos.excluir?.tipo}>{avisos.excluir?.texto}</Aviso>
            <button type="submit" className="cc-botao-fraco cc-perigo justify-self-start" disabled={ocupado === "excluir"}>
              <i className="bi bi-trash3" aria-hidden="true" />
              EXCLUIR CONTA
            </button>
          </form>
        </details>
      </section>
      <Button espacoFinal={false} />
    </>
  );
}
