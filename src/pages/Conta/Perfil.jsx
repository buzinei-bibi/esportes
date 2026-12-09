import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button";
import useConta, { atualizarPerfil, excluirConta, senhaForte } from "../../services/conta";
import { Aviso, Campo, CampoSenha } from "./Campos";
import "./Conta.css";

// /Conta — nome, senha e excluir a conta (foto, avatar e sair ficam no menu da foto do topo)
export default function Perfil() {
  const { torcedor, carregando } = useConta();
  const local = useLocation();
  const navegar = useNavigate();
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

  return (
    <>
      {/* ordem: nome, senha e, por último, excluir. foto, avatar e sair ficam no menu da foto do topo */}
      <section className="cc cc-medio grid gap-4" aria-labelledby="cc-titulo">
        <h1 id="cc-titulo" className="sr-only">
          Sua conta
        </h1>
        {avisos.topo && <Aviso tipo={avisos.topo.tipo}>{avisos.topo.texto}</Aviso>}

        {/* nome */}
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

        {/* senha */}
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

        {/* excluir (sempre por último) */}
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
