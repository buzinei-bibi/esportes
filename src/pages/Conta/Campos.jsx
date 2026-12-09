import { useId, useState } from "react";
import { regrasDaSenha } from "../../services/conta";

// peças dos formulários da conta (mesmo visual em todas as telas)

export function Campo({ rotulo, ...props }) {
  const id = useId();
  return (
    <div className="cc-campo">
      <label htmlFor={id} className="cc-rotulo">
        {rotulo}
      </label>
      <div className="cc-entrada">
        <input id={id} {...props} />
      </div>
    </div>
  );
}

// senha com botão "mostrar" e, se forte=true, a lista das regras de senha forte acesa conforme digita
export function CampoSenha({ rotulo = "SENHA", valor, mudar, forte = false, autoComplete = "current-password", ...props }) {
  const id = useId();
  const [visivel, setVisivel] = useState(false);
  const regras = regrasDaSenha(valor);
  return (
    <div className="cc-campo">
      <label htmlFor={id} className="cc-rotulo">
        {rotulo}
      </label>
      <div className="cc-entrada">
        <input
          id={id}
          type={visivel ? "text" : "password"}
          value={valor}
          onChange={(e) => mudar(e.target.value)}
          autoComplete={autoComplete}
          aria-describedby={forte ? `${id}-regras` : undefined}
          // senha nova: no máximo 72 (o bcrypt da api só usa os primeiros 72 bytes)
          maxLength={forte ? 72 : 200}
          required
          {...props}
        />
        <button type="button" className="cc-olho" onClick={() => setVisivel((v) => !v)} aria-pressed={visivel}>
          {visivel ? "ESCONDER" : "MOSTRAR"}
        </button>
      </div>
      {forte && (
        <ul id={`${id}-regras`} className="cc-regras" aria-label="Regras da senha forte">
          {regras.map((r) => (
            <li key={r.texto} data-ok={r.ok}>
              <i className={`bi ${r.ok ? "bi-check-lg" : "bi-dot"}`} aria-hidden="true" />
              {r.texto}
              <span className="sr-only">{r.ok ? ": ok" : ": falta"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// aviso de sucesso, erro ou informação (lido pelo leitor de tela quando aparece)
export function Aviso({ tipo = "info", children }) {
  if (!children) return null;
  const icone = { ok: "bi-check-circle-fill", erro: "bi-exclamation-triangle-fill", info: "bi-info-circle-fill" }[tipo];
  return (
    <p className="cc-aviso" data-tipo={tipo} role={tipo === "erro" ? "alert" : "status"}>
      <i className={`bi ${icone}`} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
