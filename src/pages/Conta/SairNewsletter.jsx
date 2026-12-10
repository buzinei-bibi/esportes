import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TbAlertTriangle, TbCheck, TbCircleCheckFilled, TbMailOff } from "react-icons/tb";
import Button from "../../components/Button/Button";
import { api } from "../../services/api";
import { Aviso } from "./Campos";
import "./Conta.css";

// /sair#codigo — link "sair da newsletter" que vai em todo e-mail.
// (os e-mails antigos usam /newsletter/sair#codigo=...: os dois jeitos funcionam)
// pede um clique para confirmar (programas que abrem links de e-mail sozinhos não tiram ninguém da lista).
// o código é o que diz de quem é a inscrição, mas ninguém precisa vê-lo: assim que a página abre, ele sai
// da barra de endereço (fica só /sair) e é guardado nesta aba, para continuar valendo se a página recarregar
const GUARDADO = "sair-da-newsletter";

function codigoDoLink() {
  const hash = window.location.hash.slice(1);
  const doLink = new URLSearchParams(hash).get("codigo") ?? (/^[a-f0-9]{32,64}$/i.test(hash) ? hash : "");
  try {
    if (doLink) {
      sessionStorage.setItem(GUARDADO, doLink);
      window.history.replaceState(null, "", "/sair");
      return doLink;
    }
    return sessionStorage.getItem(GUARDADO) ?? "";
  } catch {
    return doLink;
  }
}

function esquecerCodigo() {
  try {
    sessionStorage.removeItem(GUARDADO);
  } catch {
    // sem armazenamento: não tem o que apagar
  }
}

export default function SairNewsletter() {
  const [codigo] = useState(codigoDoLink);
  const [saiu, setSaiu] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const titulo = useRef(null);

  // depois de sair, o leitor de tela anuncia o novo título
  useEffect(() => {
    if (saiu) titulo.current?.focus();
  }, [saiu]);

  async function sair() {
    setEnviando(true);
    setErro("");
    try {
      await api("/newsletter/sair.php", { method: "POST", body: { codigo } });
      setSaiu(true);
      esquecerCodigo();
    } catch (e) {
      setErro(e.message.toUpperCase());
    } finally {
      setEnviando(false);
    }
  }

  // três situações: confirmar a saída, saída feita, link sem código
  const tela = saiu ? "ok" : codigo ? "pedido" : "incompleto";

  return (
    <>
      <section className="cc" aria-labelledby="cc-titulo">
        <p className="cc-eyebrow">NEWSLETTER</p>
        <h1 id="cc-titulo" ref={titulo} tabIndex={-1} className="cc-titulo outline-none">
          {tela === "ok" ? (
            <>
              VOCÊ <em>SAIU</em> DA LISTA
            </>
          ) : tela === "incompleto" ? (
            <>
              LINK <em>INCOMPLETO</em>
            </>
          ) : (
            <>
              SAIR DA <em>NEWSLETTER</em>
            </>
          )}
        </h1>

        <div className="cc-card cc-sair mt-6">
          {tela === "pedido" && (
            <>
              <span className="cc-sair-icone" aria-hidden="true">
                <TbMailOff />
              </span>
              <div>
                <h2 className="cc-card-titulo">QUER MESMO PARAR DE RECEBER?</h2>
                <ul className="cc-sair-lista">
                  <li>
                    <TbCheck aria-hidden="true" />O SEU E-MAIL SAI DA LISTA NA HORA.
                  </li>
                  <li>
                    <TbCheck aria-hidden="true" />
                    AS NOTÍCIAS DO HANDEBOL, DO VÔLEI E DO TÊNIS DE MESA PARAM DE CHEGAR.
                  </li>
                  <li>
                    <TbCheck aria-hidden="true" />
                    DÁ PARA VOLTAR QUANDO QUISER, NO RODAPÉ DO SITE.
                  </li>
                </ul>
              </div>
              <Aviso tipo="erro">{erro}</Aviso>
              <div className="cc-sair-acoes">
                <button type="button" className="cc-botao" onClick={sair} disabled={enviando}>
                  {enviando ? "SAINDO..." : "SIM, QUERO SAIR"}
                </button>
                <Link to="/" className="cc-botao-fraco">
                  CONTINUAR RECEBENDO
                </Link>
              </div>
            </>
          )}

          {tela === "ok" && (
            <>
              <span className="cc-sair-icone" data-tom="ok" aria-hidden="true">
                <TbCircleCheckFilled />
              </span>
              <div role="status">
                <h2 className="cc-card-titulo">PRONTO, TUDO CERTO</h2>
                <p className="cc-card-texto">
                  VOCÊ NÃO VAI RECEBER MAIS E-MAILS DA NEWSLETTER DO TAUBATÉ ESPORTES. MUDOU DE IDEIA? É SÓ SE INSCREVER DE
                  NOVO NO RODAPÉ DO SITE.
                </p>
              </div>
              <div className="cc-sair-acoes">
                <Link to="/" className="cc-botao">
                  VOLTAR PARA O SITE
                </Link>
              </div>
            </>
          )}

          {tela === "incompleto" && (
            <>
              <span className="cc-sair-icone" data-tom="alerta" aria-hidden="true">
                <TbAlertTriangle />
              </span>
              <div>
                <h2 className="cc-card-titulo">NÃO ACHAMOS O CÓDIGO DO LINK</h2>
                <p className="cc-card-texto">
                  ABRA DE NOVO O E-MAIL DA NEWSLETTER E CLIQUE EM “SAIR DA NEWSLETTER”, NO FIM DELE. SE NÃO DER CERTO, FALE
                  COM A GENTE QUE NÓS TIRAMOS O SEU E-MAIL DA LISTA.
                </p>
              </div>
              <div className="cc-sair-acoes">
                <Link to="/Contato" className="cc-botao">
                  FALAR COM A GENTE
                </Link>
                <Link to="/" className="cc-botao-fraco">
                  VOLTAR PARA O SITE
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
      <Button espacoFinal={false} />
    </>
  );
}
