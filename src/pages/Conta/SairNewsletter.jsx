import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button/Button";
import { api } from "../../services/api";
import { Aviso } from "./Campos";
import "./Conta.css";

// /newsletter/sair#codigo=... — link "sair da newsletter" que vai em todo e-mail.
// pede um clique para confirmar (programas que abrem links de e-mail sozinhos não tiram ninguém da lista)
export default function SairNewsletter() {
  const [codigo] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get("codigo") ?? "");
  const [estado, setEstado] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function sair() {
    setEnviando(true);
    try {
      const { message } = await api("/newsletter/sair.php", { method: "POST", body: { codigo } });
      setEstado({ tipo: "ok", texto: message.toUpperCase() });
      window.history.replaceState(null, "", window.location.pathname);
    } catch (erro) {
      setEstado({ tipo: "erro", texto: erro.message.toUpperCase() });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <section className="cc" aria-labelledby="cc-titulo">
        <p className="cc-eyebrow">NEWSLETTER</p>
        <h1 id="cc-titulo" className="cc-titulo">
          SAIR DA <em>NEWSLETTER</em>
        </h1>
        <p className="cc-texto">
          AO CONFIRMAR, O SEU E-MAIL É APAGADO DA LISTA E VOCÊ NÃO RECEBE MAIS AS NOTÍCIAS DO TAUBATÉ ESPORTES. DÁ PARA SE
          INSCREVER DE NOVO QUANDO QUISER, NO RODAPÉ DO SITE.
        </p>
        <div className="mt-6 grid gap-4">
          {!codigo && !estado && <Aviso tipo="erro">LINK INCOMPLETO: ABRA O LINK INTEIRO QUE VEIO NO E-MAIL.</Aviso>}
          <Aviso tipo={estado?.tipo}>{estado?.texto}</Aviso>
          {estado?.tipo === "ok" ? (
            <Link to="/" className="cc-botao-fraco">
              VOLTAR PARA O SITE
            </Link>
          ) : (
            codigo && (
              <button type="button" className="cc-botao" onClick={sair} disabled={enviando}>
                {enviando ? "AGUARDE..." : "CONFIRMAR: SAIR DA NEWSLETTER"}
              </button>
            )
          )}
        </div>
      </section>
      <Button espacoFinal={false} />
    </>
  );
}
