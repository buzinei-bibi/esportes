import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import Button from "../../components/Button/Button";
import Armadilha from "../../components/Armadilha/Armadilha";
import useConta, { cadastrar, destinoSeguro, entrar, esqueciSenha, reenviarConfirmacao, senhaForte } from "../../services/conta";
import { Aviso, Campo, CampoSenha } from "./Campos";
import "./Conta.css";

// /Entrar — entrar, criar conta e "esqueci minha senha" na mesma tela.
// ?modo=criar abre direto em "criar conta"; ?motivo=favorito explica por que pedimos o login;
// ?voltar=/Handebol leva de volta para onde a pessoa estava
export default function Entrar() {
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const { torcedor, carregando } = useConta();
  const [modo, setModo] = useState(["criar", "esqueci"].includes(params.get("modo")) ? params.get("modo") : "entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [aceite, setAceite] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null); // { tipo, texto }
  const [naoConfirmado, setNaoConfirmado] = useState(false);
  const voltar = destinoSeguro(params.get("voltar"));
  const motivoFavorito = params.get("motivo") === "favorito";

  // já está logado: vai para o destino
  if (!carregando && torcedor && !enviando) return <Navigate to={voltar} replace />;

  function trocar(novo) {
    setModo(novo);
    setAviso(null);
    setNaoConfirmado(false);
  }

  async function executar(acao) {
    setEnviando(true);
    setAviso(null);
    try {
      await acao();
    } catch (erro) {
      setAviso({ tipo: "erro", texto: erro.message.toUpperCase() });
      if (erro.status === 403) setNaoConfirmado(true);
    } finally {
      setEnviando(false);
    }
  }

  function enviar(e) {
    e.preventDefault();
    if (modo === "entrar") {
      executar(async () => {
        await entrar(email, senha);
        navegar(voltar, { replace: true });
      });
    } else if (modo === "criar") {
      if (!senhaForte(senha)) return setAviso({ tipo: "erro", texto: "A SENHA AINDA NÃO É FORTE: VEJA O QUE FALTA EMBAIXO DO CAMPO." });
      if (senha !== confirmar) return setAviso({ tipo: "erro", texto: "AS DUAS SENHAS ESTÃO DIFERENTES." });
      const website = new FormData(e.currentTarget).get("website");
      executar(async () => {
        const mensagem = await cadastrar({ nome, email, senha, website });
        setAviso({ tipo: "ok", texto: mensagem.toUpperCase() });
        setSenha("");
        setConfirmar("");
      });
    } else {
      executar(async () => setAviso({ tipo: "ok", texto: (await esqueciSenha(email)).toUpperCase() }));
    }
  }

  const reenviar = () =>
    executar(async () => {
      setNaoConfirmado(false);
      setAviso({ tipo: "ok", texto: (await reenviarConfirmacao(email)).toUpperCase() });
    });

  return (
    <>
      <section className="cc" aria-labelledby="cc-titulo">
        <p className="cc-eyebrow">SUA CONTA</p>
        <h1 id="cc-titulo" className="cc-titulo">
          {modo === "criar" ? (
            <>
              CRIAR <em>CONTA</em>
            </>
          ) : modo === "esqueci" ? (
            <>
              ESQUECI A <em>SENHA</em>
            </>
          ) : (
            <>
              ENTRAR NA <em>CONTA</em>
            </>
          )}
        </h1>
        <p className="cc-texto">
          {modo === "esqueci"
            ? "DIGITE O E-MAIL DA SUA CONTA. VAMOS MANDAR UM LINK PARA VOCÊ CRIAR UMA SENHA NOVA."
            : "A CONTA É GRÁTIS E OPCIONAL: SERVE PARA SALVAR OS SEUS TIMES, CAMPEONATOS E ATLETAS FAVORITOS E VER TODOS EM QUALQUER APARELHO."}
        </p>

        {motivoFavorito && modo !== "esqueci" && (
          <div className="mt-5">
            <Aviso>ENTRE OU CRIE UMA CONTA PARA FAVORITAR. O ITEM QUE VOCÊ TOCOU JÁ VAI ESTAR NOS FAVORITOS QUANDO VOCÊ ENTRAR.</Aviso>
          </div>
        )}

        <div className="cc-card mt-6">
          {modo !== "esqueci" && (
            <div className="cc-abas" role="tablist" aria-label="Entrar ou criar conta">
              <button type="button" role="tab" aria-selected={modo === "entrar"} onClick={() => trocar("entrar")}>
                ENTRAR
              </button>
              <button type="button" role="tab" aria-selected={modo === "criar"} onClick={() => trocar("criar")}>
                CRIAR CONTA
              </button>
            </div>
          )}

          <form className="cc-form relative" onSubmit={enviar} noValidate={false}>
            {modo === "criar" && (
              <>
                <Armadilha />
                <Campo rotulo="NOME" value={nome} onChange={(e) => setNome(e.target.value)} required minLength={2} maxLength={60} autoComplete="name" placeholder="COMO QUER SER CHAMADO(A)" />
              </>
            )}
            <Campo rotulo="E-MAIL" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={150} autoComplete="email" placeholder="SEU E-MAIL" />

            {modo === "entrar" && <CampoSenha valor={senha} mudar={setSenha} />}
            {modo === "criar" && (
              <>
                <CampoSenha valor={senha} mudar={setSenha} forte autoComplete="new-password" />
                <CampoSenha rotulo="REPITA A SENHA" valor={confirmar} mudar={setConfirmar} autoComplete="new-password" aria-invalid={confirmar !== "" && confirmar !== senha} />
                <label className="cc-check">
                  <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} required />
                  <span>
                    LI E CONCORDO COM OS <Link to="/Termos">TERMOS DE USO</Link> E A <Link to="/Privacidade">POLÍTICA DE PRIVACIDADE</Link>.
                  </span>
                </label>
              </>
            )}

            <Aviso tipo={aviso?.tipo}>{aviso?.texto}</Aviso>
            {naoConfirmado && (
              <button type="button" className="cc-botao-fraco" onClick={reenviar} disabled={enviando}>
                <i className="bi bi-envelope-arrow-up" aria-hidden="true" />
                MANDAR O LINK DE CONFIRMAÇÃO DE NOVO
              </button>
            )}

            <button type="submit" className="cc-botao" disabled={enviando}>
              {enviando ? "AGUARDE..." : modo === "criar" ? "CRIAR CONTA" : modo === "esqueci" ? "MANDAR O LINK" : "ENTRAR"}
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap justify-between gap-3">
              {modo === "entrar" && (
                <button type="button" className="cc-link" onClick={() => trocar("esqueci")}>
                  ESQUECI MINHA SENHA
                </button>
              )}
              {modo === "esqueci" && (
                <button type="button" className="cc-link" onClick={() => trocar("entrar")}>
                  VOLTAR PARA ENTRAR
                </button>
              )}
              {modo === "criar" && (
                <button type="button" className="cc-link" onClick={() => trocar("entrar")}>
                  JÁ TENHO CONTA
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
      <Button espacoFinal={false} />
    </>
  );
}
