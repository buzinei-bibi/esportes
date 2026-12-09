import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import { criarNovaSenha, senhaForte } from "../../services/conta";
import { Aviso, CampoSenha } from "./Campos";
import "./Conta.css";

// /conta/nova-senha#codigo=... — link do e-mail "esqueci minha senha"
export default function NovaSenha() {
  const navegar = useNavigate();
  const [codigo] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get("codigo") ?? "");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);

  async function enviar(e) {
    e.preventDefault();
    if (!senhaForte(senha)) return setAviso({ tipo: "erro", texto: "A SENHA AINDA NÃO É FORTE: VEJA O QUE FALTA EMBAIXO DO CAMPO." });
    if (senha !== confirmar) return setAviso({ tipo: "erro", texto: "AS DUAS SENHAS ESTÃO DIFERENTES." });
    setEnviando(true);
    setAviso(null);
    try {
      await criarNovaSenha(codigo, senha);
      window.history.replaceState(null, "", window.location.pathname);
      navegar("/Conta", { replace: true, state: { aviso: "SENHA NOVA SALVA! VOCÊ JÁ ENTROU (E SAIU DOS OUTROS APARELHOS)." } });
    } catch (erro) {
      setAviso({ tipo: "erro", texto: erro.message.toUpperCase() });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <section className="cc" aria-labelledby="cc-titulo">
        <p className="cc-eyebrow">SUA CONTA</p>
        <h1 id="cc-titulo" className="cc-titulo">
          SENHA <em>NOVA</em>
        </h1>
        <p className="cc-texto">ESCOLHA UMA SENHA FORTE. DEPOIS DE SALVAR, VOCÊ JÁ ENTRA NA CONTA.</p>

        {!codigo ? (
          <div className="mt-6 grid gap-4">
            <Aviso tipo="erro">LINK INCOMPLETO: ABRA O LINK INTEIRO QUE VEIO NO E-MAIL OU PEÇA OUTRO.</Aviso>
            <Link to="/Entrar?modo=esqueci" className="cc-botao">
              PEDIR OUTRO LINK
            </Link>
          </div>
        ) : (
          <form className="cc-form cc-card mt-6!" onSubmit={enviar}>
            <CampoSenha rotulo="SENHA NOVA" valor={senha} mudar={setSenha} forte autoComplete="new-password" />
            <CampoSenha rotulo="REPITA A SENHA NOVA" valor={confirmar} mudar={setConfirmar} autoComplete="new-password" aria-invalid={confirmar !== "" && confirmar !== senha} />
            <Aviso tipo={aviso?.tipo}>{aviso?.texto}</Aviso>
            <button type="submit" className="cc-botao" disabled={enviando}>
              {enviando ? "AGUARDE..." : "SALVAR SENHA NOVA"}
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
            {aviso?.tipo === "erro" && /LINK/.test(aviso.texto) && (
              <Link to="/Entrar?modo=esqueci" className="cc-link">
                PEDIR OUTRO LINK
              </Link>
            )}
          </form>
        )}
      </section>
      <Button espacoFinal={false} />
    </>
  );
}
