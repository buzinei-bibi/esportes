import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Button from "../../components/Button/Button";
import "./Legal.css";

// layout comum das páginas de privacidade e termos:
// título, data da última atualização, resumo, índice e as seções (cada uma com id para o índice)
export default function PaginaLegal({ sobretitulo, titulo, destaque, atualizada, resumo, secoes }) {
  const { hash } = useLocation();

  // link de outra página para uma seção (ex.: /Privacidade#terceiros): rola até ela
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <article className="lg" aria-labelledby="lg-titulo">
        <p className="lg-eyebrow">{sobretitulo}</p>
        <h1 id="lg-titulo" className="lg-titulo">
          {titulo} <em>{destaque}</em>
        </h1>
        <p className="lg-data">última atualização: {atualizada}</p>

        <p className="lg-resumo">{resumo}</p>

        <nav aria-label="índice" className="lg-indice">
          {secoes.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.titulo}
            </a>
          ))}
        </nav>

        {secoes.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`}>
            <h2 id={`${s.id}-titulo`}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              {s.titulo}
            </h2>
            {s.conteudo}
          </section>
        ))}
      </article>

      <Button espacoFinal={false} />
    </>
  );
}
