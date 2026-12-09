import { Link } from "react-router-dom";
import Armadilha from "../Armadilha/Armadilha";
import useNewsletter from "../../hooks/useNewsletter";
import "./ChamadaNewsletter.css";

// a chamada principal do site: assinar a newsletter (grátis)
export default function ChamadaNewsletter() {
  const { inscrever, enviando, aviso } = useNewsletter();

  return (
    <section className="cn uppercase" aria-labelledby="cn-titulo">
      <div className="cn-caixa">
        <div className="cn-texto">
          <p className="cn-sobretitulo">newsletter grátis</p>
          <h2 id="cn-titulo" className="cn-titulo">
            não perca <em>nenhum jogo</em>
          </h2>
          <p className="cn-descricao">
            jogos da semana, resultados e notícias do handebol, do vôlei e do tênis de mesa de taubaté, direto no seu
            e-mail.
          </p>
        </div>

        <div>
          <form onSubmit={inscrever} className="cn-form">
            <Armadilha />
            <label htmlFor="cn-email" className="sr-only">
              Seu e-mail
            </label>
            <input id="cn-email" type="email" name="email" required placeholder="SEU E-MAIL" autoComplete="email" />
            <button type="submit" disabled={enviando}>
              {enviando ? "ENVIANDO..." : "QUERO RECEBER"}
              <i className="bi bi-arrow-right" aria-hidden="true"></i>
            </button>
          </form>
          <p className="cn-nota">
            sem spam. dá para sair quando quiser.{" "}
            <Link to="/Privacidade">veja a privacidade</Link>.
          </p>
          {aviso && (
            <p role="status" className="cn-aviso">
              {aviso}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
