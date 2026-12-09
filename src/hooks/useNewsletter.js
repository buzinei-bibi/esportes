import { useState } from "react";
import { api } from "../services/api";

// inscrição na newsletter pela api, usada pelo rodapé e pela chamada da home.
// o formulário precisa ter um campo "email" e o <Armadilha /> (campo contra robôs)
export default function useNewsletter() {
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function inscrever(e) {
    e.preventDefault();
    const formulário = e.currentTarget;
    const dados = new FormData(formulário);

    setEnviando(true);
    try {
      const resposta = await api("/newsletter/", {
        method: "POST",
        body: { email: dados.get("email"), website: dados.get("website") || undefined },
      });
      setAviso(resposta.message.toUpperCase());
      formulário.reset();
    } catch (erro) {
      setAviso(erro.message.toUpperCase());
    } finally {
      setEnviando(false);
    }
  }

  return { inscrever, enviando, aviso };
}
