import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button/Button";
import { confirmarEmail } from "../../services/conta";
import { Aviso } from "./Campos";
import "./Conta.css";

// /conta/confirmar#codigo=... — link do e-mail de confirmação: ativa a conta e já entra
export default function ConfirmarEmail() {
  const [estado, setEstado] = useState({ tipo: "info", texto: "CONFIRMANDO O SEU E-MAIL..." });
  const [nome, setNome] = useState("");
  const jaPediu = useRef(false);

  useEffect(() => {
    // o código vem depois do "#" (não aparece nos registros do servidor do site)
    const codigo = new URLSearchParams(window.location.hash.slice(1)).get("codigo") ?? "";
    // o react pode rodar o efeito duas vezes no modo de desenvolvimento: o código só vale uma vez
    if (jaPediu.current) return;
    jaPediu.current = true;
    confirmarEmail(codigo)
      .then((torcedor) => {
        setNome(torcedor.NOME);
        setEstado({ tipo: "ok", texto: "E-MAIL CONFIRMADO! A SUA CONTA ESTÁ ATIVA E VOCÊ JÁ ENTROU." });
        window.history.replaceState(null, "", window.location.pathname);
      })
      .catch((erro) => setEstado({ tipo: "erro", texto: erro.message.toUpperCase() }));
  }, []);

  return (
    <>
      <section className="cc" aria-labelledby="cc-titulo">
        <p className="cc-eyebrow">SUA CONTA</p>
        <h1 id="cc-titulo" className="cc-titulo">
          {nome ? (
            <>
              BEM-VINDO(A), <em>{nome}</em>
            </>
          ) : (
            <>
              CONFIRMAR <em>E-MAIL</em>
            </>
          )}
        </h1>
        <div className="mt-6">
          <Aviso tipo={estado.tipo}>{estado.texto}</Aviso>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {estado.tipo === "ok" && (
            <>
              <button type="button" className="cc-botao" onClick={() => window.dispatchEvent(new Event("esportes:abrir-conta"))}>
                ESCOLHER FOTO
                <i className="bi bi-person-circle" aria-hidden="true" />
              </button>
              <Link to="/Favoritos" className="cc-botao-fraco">
                <i className="bi bi-star" aria-hidden="true" />
                VER FAVORITOS
              </Link>
            </>
          )}
          {estado.tipo === "erro" && (
            <Link to="/Entrar" className="cc-botao">
              IR PARA ENTRAR
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>
      <Button espacoFinal={false} />
    </>
  );
}
