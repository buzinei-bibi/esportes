import { Link } from "react-router-dom";
import PaginaLegal from "./PaginaLegal";
import { EMAIL_CONTATO } from "../../data/contato";

const Email = () => <a href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>;

// política de privacidade (lgpd — lei 13.709/2018).
// ao mudar algo no que o site coleta, atualize esta página e a data.
const SECOES = [
  {
    id: "quem-somos",
    titulo: "quem cuida dos seus dados",
    conteudo: (
      <>
        <p>
          O <strong>Taubaté Esportes</strong> é um portal sem fins lucrativos, feito como projeto do curso de
          front-end, para divulgar o handebol, o vôlei e o tênis de mesa de Taubaté. A responsável pelo site é
          quem decide como os dados são usados (a “controladora”, nas palavras da LGPD).
        </p>
        <p>
          Para qualquer assunto sobre os seus dados, escreva para <Email />. Esse e-mail também faz o papel de
          canal com a encarregada pelo tratamento de dados.
        </p>
      </>
    ),
  },
  {
    id: "o-que-coletamos",
    titulo: "o que coletamos e para quê",
    conteudo: (
      <>
        <p>
          Para ler o site você <strong>não precisa de cadastro</strong>. Só coletamos dados quando você mesmo envia:
        </p>
        <h3>Conta de torcedor (opcional)</h3>
        <ul>
          <li>
            <strong>O que:</strong> nome, e-mail, senha (guardada embaralhada, nunca em texto), a foto de perfil se você
            enviar uma (ou o avatar pronto que escolher) e os itens que você favoritar.
          </li>
          <li>
            <strong>Para quê:</strong> entrar na conta, salvar os seus favoritos e mostrar a sua foto ou avatar para você.
            Mandamos e-mails só para confirmar o seu e-mail e para criar uma senha nova quando você pedir.
          </li>
          <li>
            <strong>Base legal:</strong> o serviço que você pediu ao criar a conta (art. 7º, V da LGPD).
          </li>
          <li>
            <strong>Quem vê:</strong> só você. A foto e o nome não aparecem para outras pessoas no site.
          </li>
        </ul>
        <h3>Formulário de contato</h3>
        <ul>
          <li>
            <strong>O que:</strong> nome, e-mail, telefone (opcional), assunto e a mensagem.
          </li>
          <li>
            <strong>Para quê:</strong> ler e responder a sua mensagem. Os administradores do site recebem uma cópia
            por e-mail e você recebe uma confirmação.
          </li>
          <li>
            <strong>Base legal:</strong> o seu consentimento, dado ao enviar o formulário (art. 7º, I da LGPD).
          </li>
        </ul>
        <h3>Newsletter</h3>
        <ul>
          <li>
            <strong>O que:</strong> o seu e-mail.
          </li>
          <li>
            <strong>Para quê:</strong> mandar notícias dos esportes de Taubaté. Nada além disso.
          </li>
          <li>
            <strong>Base legal:</strong> o seu consentimento. Todo e-mail da newsletter tem um link para sair da lista na
            hora (ou peça pelo <Email />).
          </li>
        </ul>
        <h3>Dados técnicos</h3>
        <ul>
          <li>
            Para barrar robôs e abusos, o servidor conta quantos envios de formulário, buscas e tentativas de login
            vêm do mesmo endereço IP. O IP é guardado <strong>embaralhado (como um código)</strong>, nunca em texto,
            e a contagem só vale por no máximo 1 hora.
          </li>
          <li>
            As empresas que hospedam o site e a API registram, como qualquer servidor, o IP e o endereço das
            páginas pedidas, para segurança e funcionamento.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "estatisticas",
    titulo: "estatísticas de visitas",
    conteudo: (
      <>
        <p>
          Para saber quais páginas são mais lidas usamos o <strong>GoatCounter</strong>, um contador de visitas que{" "}
          <strong>não usa cookies</strong>, não guarda o seu IP e não segue você por outros sites. Ele registra só
          informações gerais: a página visitada, de onde você veio, o tipo de navegador e de aparelho, o tamanho da
          tela e o país aproximado.
        </p>
        <p>
          Por isso o site não mostra aviso de cookies: <strong>não usamos cookies</strong> de rastreamento nem de
          publicidade.
        </p>
      </>
    ),
  },
  {
    id: "no-seu-navegador",
    titulo: "o que fica no seu navegador",
    conteudo: (
      <p>
        As suas escolhas do <strong>menu de acessibilidade</strong> ficam guardadas só no seu navegador
        (armazenamento local) e não são enviadas para nós. Se você entrar na conta, o navegador também guarda o
        <strong> código do login</strong>, para você não precisar entrar de novo a cada visita; ele é apagado quando você
        clica em “sair”. Nada disso é cookie de rastreamento, e você pode apagar tudo limpando os dados do site no
        navegador.
      </p>
    ),
  },
  {
    id: "terceiros",
    titulo: "serviços de terceiros",
    conteudo: (
      <>
        <p>Algumas partes do site são carregadas de outras empresas, que podem receber o seu IP ao serem usadas:</p>
        <ul>
          <li>
            <strong>Render</strong> — hospeda as páginas do site.
          </li>
          <li>
            <strong>Hospedagem g1a</strong> — hospeda a API e o banco de dados onde ficam as contas, as fotos de perfil,
            os favoritos, as mensagens de contato e os e-mails da newsletter, e envia os e-mails do site.
          </li>
          <li>
            <strong>Google Fonts</strong> — entrega as fontes do site.
          </li>
          <li>
            <strong>Google Maps</strong> — o mapa da página de contato <strong>só é carregado se você clicar</strong>{" "}
            em “mostrar mapa”. Antes disso, nada é enviado ao Google.
          </li>
          <li>
            <strong>VLibras</strong> (governo federal) — tradução do conteúdo para Libras.
          </li>
          <li>
            <strong>Wikidata e Wikimedia Commons</strong> — a busca de jogadores(as) envia o texto digitado para a
            Wikidata, e as fotos de atletas (inclusive as dos avatares prontos) vêm do Wikimedia Commons, sempre com
            autor e licença.
          </li>
          <li>
            <strong>GoatCounter</strong> — estatísticas de visitas, como explicado acima.
          </li>
        </ul>
        <p>
          Os links para Instagram, Facebook, YouTube e sites das equipes levam para fora do Taubaté Esportes; lá
          valem as regras de privacidade de cada um.
        </p>
      </>
    ),
  },
  {
    id: "compartilhamento",
    titulo: "com quem compartilhamos",
    conteudo: (
      <p>
        <strong>Não vendemos, não alugamos e não repassamos</strong> os seus dados para ninguém. Eles só são vistos
        pelos administradores do site e passam pelos serviços listados acima, que são necessários para o site
        funcionar. Só entregaríamos dados a uma autoridade se a lei obrigasse.
      </p>
    ),
  },
  {
    id: "por-quanto-tempo",
    titulo: "por quanto tempo guardamos",
    conteudo: (
      <ul>
        <li>
          <strong>Conta, foto e favoritos:</strong> enquanto a conta existir. Ao excluir a conta (no seu perfil), tudo é
          apagado na hora. Uma foto trocada ou removida é apagada do servidor.
        </li>
        <li>
          <strong>Login:</strong> vale 30 dias sem usar o site; depois disso é preciso entrar de novo.
        </li>
        <li>
          <strong>Cadastro não confirmado:</strong> o link de confirmação vale 48 horas; o de criar senha nova, 30 minutos.
        </li>
        <li>
          <strong>Mensagens de contato:</strong> até serem respondidas e apagadas pelo painel, ou antes, se você
          pedir.
        </li>
        <li>
          <strong>E-mail da newsletter:</strong> enquanto você estiver inscrito. Ao pedir para sair, ele é apagado.
        </li>
        <li>
          <strong>Contadores anti-robô:</strong> valem por no máximo 1 hora e guardam só o código embaralhado,
          nunca o IP.
        </li>
      </ul>
    ),
  },
  {
    id: "seus-direitos",
    titulo: "seus direitos",
    conteudo: (
      <>
        <p>Pela LGPD (art. 18), você pode pedir a qualquer momento, sem custo:</p>
        <ul>
          <li>a confirmação de que temos dados seus e uma cópia deles;</li>
          <li>a correção de dados errados ou desatualizados;</li>
          <li>a exclusão dos seus dados;</li>
          <li>a retirada do consentimento (por exemplo, sair da newsletter);</li>
          <li>a informação sobre com quem os dados foram compartilhados;</li>
          <li>a portabilidade dos dados para outro serviço.</li>
        </ul>
        <p>
          Quem tem conta pode trocar o nome, a foto e a senha e <strong>excluir a conta</strong> direto na página{" "}
          <Link to="/Conta">sua conta</Link>. Para o resto, basta escrever para <Email />. Respondemos em até{" "}
          <strong>15 dias</strong>. Se achar que o seu pedido não
          foi atendido, você também pode procurar a{" "}
          <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer">
            ANPD
          </a>{" "}
          (Autoridade Nacional de Proteção de Dados).
        </p>
      </>
    ),
  },
  {
    id: "seguranca",
    titulo: "como protegemos",
    conteudo: (
      <ul>
        <li>todo o site e a API funcionam só por conexão segura (https);</li>
        <li>só os administradores, com login e senha, veem as mensagens e a lista da newsletter;</li>
        <li>todas as senhas (de torcedores e administradores) são guardadas embaralhadas (hash), nunca em texto;</li>
        <li>a conta só funciona depois de confirmar o e-mail, e a senha precisa ser forte;</li>
        <li>há limite de tentativas de login e de envios de formulário contra robôs.</li>
      </ul>
    ),
  },
  {
    id: "criancas",
    titulo: "crianças e adolescentes",
    conteudo: (
      <p>
        O site pode ser lido por qualquer idade. Menores de 18 anos devem usar o formulário de contato e a
        newsletter com o conhecimento de um responsável.
      </p>
    ),
  },
  {
    id: "mudancas",
    titulo: "mudanças nesta política",
    conteudo: (
      <p>
        Se mudarmos o que coletamos ou como usamos, esta página é atualizada e a data no topo muda. Veja também os{" "}
        <Link to="/Termos">termos de uso</Link>.
      </p>
    ),
  },
];

export default function Privacidade() {
  return (
    <PaginaLegal
      sobretitulo="lgpd"
      titulo="política de"
      destaque="privacidade"
      atualizada="09/12/2026"
      resumo="Em resumo: você lê o site sem cadastro e sem cookies. Só guardamos o que você mesmo envia (a conta opcional, o contato e a newsletter), só para salvar seus favoritos, responder e mandar notícias, e nunca repassamos para ninguém. A conta pode ser excluída quando quiser, no seu perfil."
      secoes={SECOES}
    />
  );
}
