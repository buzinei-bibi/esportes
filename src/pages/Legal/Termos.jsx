import { Link } from "react-router-dom";
import PaginaLegal from "./PaginaLegal";
import { EMAIL_CONTATO } from "../../data/contato";
import { AVATARES } from "../../data/avatares";

const Email = () => <a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>;

// termos de uso do site. ao mudar algo, atualize a data.
const SECOES = [
  {
    id: "sobre",
    titulo: "sobre o site",
    conteudo: (
      <p>
        O <strong>Taubaté Esportes</strong> é um portal informativo e sem fins lucrativos, feito como projeto do
        curso de front-end, para dar espaço ao handebol, ao vôlei e ao tênis de mesa de Taubaté. Ao usar o site você
        concorda com estes termos e com a <Link to="/Privacidade">política de privacidade</Link>.
      </p>
    ),
  },
  {
    id: "informacoes",
    titulo: "as informações do site",
    conteudo: (
      <>
        <p>
          Fazemos o possível para manter jogos, resultados, tabelas e notícias certos e em dia, mas{" "}
          <strong>datas, horários e locais podem mudar</strong> e erros podem acontecer. Antes de ir a um jogo,
          confira com a equipe ou com a federação responsável.
        </p>
        <p>
          Viu algo errado? Avise pela <Link to="/Contato">página de contato</Link> que corrigimos.
        </p>
      </>
    ),
  },
  {
    id: "marcas-e-fotos",
    titulo: "equipes, escudos e fotos",
    conteudo: (
      <>
        <p>
          O Taubaté Esportes <strong>não é ligado oficialmente</strong> a nenhuma equipe, federação, confederação ou à
          prefeitura. Nomes e escudos aparecem só para identificar as equipes; alguns escudos são ilustrações feitas
          para o site.
        </p>
        <p>
          As fotos de atletas vêm do <strong>Wikimedia Commons</strong> e aparecem com o nome do autor e a licença.
          Se você é dono de alguma imagem ou marca e quer que ela seja retirada, escreva para <Email />.
        </p>
        <p>Fotos dos avatares que o torcedor pode escolher no perfil:</p>
        <ul>
          {AVATARES.filter((a) => a.tipo === "foto").map((a) => (
            <li key={a.chave}>
              <strong>{a.nome}</strong> — foto de {a.autor},{" "}
              <a href={a.pagina} target="_blank" rel="noopener noreferrer">
                {a.licenca}
              </a>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    id: "uso-permitido",
    titulo: "o que pode e o que não pode",
    conteudo: (
      <>
        <p>Você pode ler, compartilhar os links e usar o site à vontade para uso pessoal. Não é permitido:</p>
        <ul>
          <li>usar os formulários para mandar propaganda, correntes, ofensas ou conteúdo ilegal;</li>
          <li>usar robôs para enviar formulários ou baixar o site em massa;</li>
          <li>tentar invadir, derrubar ou atrapalhar o site, a API ou o painel;</li>
          <li>se passar por outra pessoa ao enviar mensagens.</li>
        </ul>
        <p>Mensagens que desrespeitem essas regras podem ser apagadas sem resposta.</p>
      </>
    ),
  },
  {
    id: "conta",
    titulo: "conta de torcedor",
    conteudo: (
      <>
        <p>
          A conta é grátis e opcional: serve para salvar os seus favoritos. Ao criar uma conta, você se compromete a:
        </p>
        <ul>
          <li>usar um e-mail que é seu e guardar a sua senha só para você;</li>
          <li>não usar nome ou foto ofensivos, de outra pessoa sem permissão ou com propaganda;</li>
          <li>ter uma conta por pessoa.</li>
        </ul>
        <p>
          Contas que desrespeitem essas regras podem ser excluídas. Você pode excluir a sua conta quando quiser, na
          página <Link to="/Conta">sua conta</Link>.
        </p>
      </>
    ),
  },
  {
    id: "links-externos",
    titulo: "links para outros sites",
    conteudo: (
      <p>
        O site tem links para redes sociais, sites das equipes, mapas e outras páginas. Não controlamos o conteúdo
        delas e não respondemos por ele.
      </p>
    ),
  },
  {
    id: "direitos",
    titulo: "direitos sobre o conteúdo",
    conteudo: (
      <p>
        Os textos, o visual e as animações do site são do Taubaté Esportes. Você pode citar e compartilhar dando o
        crédito e o link; para outros usos, peça antes pelo <Email />. As imagens de terceiros seguem as licenças de
        cada autor.
      </p>
    ),
  },
  {
    id: "disponibilidade",
    titulo: "disponibilidade",
    conteudo: (
      <p>
        O site pode sair do ar por alguns momentos para manutenção ou por problemas da hospedagem, e partes dele
        podem mudar ou deixar de existir sem aviso.
      </p>
    ),
  },
  {
    id: "mudancas",
    titulo: "mudanças e lei aplicável",
    conteudo: (
      <p>
        Estes termos podem ser atualizados; a data no topo mostra a versão em vigor. Eles seguem as leis do Brasil.
        Dúvidas? Escreva para <Email />.
      </p>
    ),
  },
];

export default function Termos() {
  return (
    <PaginaLegal
      sobretitulo="regras do site"
      titulo="termos de"
      destaque="uso"
      atualizada="09/12/2026"
      resumo="Em resumo: o Taubaté Esportes é um portal informativo e gratuito, sem ligação oficial com as equipes. As informações podem mudar, então confira antes de ir aos jogos. Use os formulários com respeito e sem robôs."
      secoes={SECOES}
    />
  );
}
