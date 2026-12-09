import { useSyncExternalStore } from "react";
import { assinarConta, estaLogado, lerConta, pedidoDaConta } from "../services/conta";

// favoritos do site (estrela da busca e página FAVORITOS).
// ficam na conta do torcedor (api), então aparecem em qualquer aparelho.
// sem login, a estrela leva para "entrar ou criar conta" e o item tocado fica guardado:
// assim que a pessoa entra, ele já vira favorito.
// favoritos antigos, do tempo em que ficavam só no navegador, vão para a conta no primeiro login.
const ANTIGOS = "esportes:favoritos";
const PENDENTE = "esportes:favorito-pendente";
const EVENTO = "esportes:favoritos";

let lista = [];
let donoDaLista = null; // id do torcedor dono da lista carregada

function avisar(nova) {
  lista = nova;
  window.dispatchEvent(new Event(EVENTO));
}

function lerJson(onde, chave) {
  try {
    const dados = JSON.parse(onde.getItem(chave) ?? "null");
    return dados;
  } catch {
    return null;
  }
}

function apagar(onde, chave) {
  try {
    onde.removeItem(chave);
  } catch {
    // nada a fazer
  }
}

// favoritos que estão só neste navegador (antes do login existir)
export function favoritosDoNavegador() {
  const dados = lerJson(localStorage, ANTIGOS);
  return Array.isArray(dados) ? dados.filter((f) => f && f.chave && f.nome) : [];
}

// login mudou: carrega a lista da conta (e manda para ela o que estava no navegador)
async function sincronizar() {
  const { torcedor } = lerConta();
  if (!torcedor) {
    donoDaLista = null;
    if (lista.length) avisar([]);
    return;
  }
  if (donoDaLista === torcedor.ID_TORCEDOR) return;
  donoDaLista = torcedor.ID_TORCEDOR;

  try {
    const pendente = lerJson(sessionStorage, PENDENTE);
    const juntar = [...(pendente?.chave ? [pendente] : []), ...favoritosDoNavegador()];
    const { data } = juntar.length
      ? await pedidoDaConta("favoritos", { corpo: { itens: juntar } })
      : await pedidoDaConta("favoritos", { metodo: "GET" });
    apagar(sessionStorage, PENDENTE);
    apagar(localStorage, ANTIGOS);
    avisar(data);
  } catch (erro) {
    donoDaLista = null; // tenta de novo na próxima mudança
    console.warn("favoritos:", erro.message);
  }
}

if (typeof window !== "undefined") {
  assinarConta(sincronizar);
  sincronizar();
}

function assinar(avisarReact) {
  window.addEventListener(EVENTO, avisarReact);
  return () => window.removeEventListener(EVENTO, avisarReact);
}

export function ehFavorito(favoritos, chave) {
  return favoritos.some((f) => f.chave === chave);
}

// liga/desliga a estrela de um item. sem login: guarda o item e pede para entrar
export function alternarFavorito(item) {
  const dados = { ...item };
  delete dados.secao;

  if (!estaLogado()) {
    try {
      sessionStorage.setItem(PENDENTE, JSON.stringify(dados));
    } catch {
      // sem sessionStorage: só pede o login
    }
    window.dispatchEvent(new CustomEvent("esportes:pedir-login", { detail: { motivo: "favorito" } }));
    return false;
  }

  const antes = lista;
  const tinha = ehFavorito(antes, dados.chave);
  // muda na tela na hora; se a api recusar, volta como estava
  avisar(tinha ? antes.filter((f) => f.chave !== dados.chave) : [dados, ...antes]);
  const pedido = tinha
    ? pedidoDaConta("favoritos", { metodo: "DELETE", extra: `&chave=${encodeURIComponent(dados.chave)}` })
    : pedidoDaConta("favoritos", { corpo: dados });
  pedido
    .then(({ data }) => avisar(data))
    .catch((erro) => {
      avisar(antes);
      window.alert(erro.message);
    });
  return !tinha;
}

export async function limparFavoritos() {
  const antes = lista;
  avisar([]);
  try {
    const { data } = await pedidoDaConta("favoritos", { metodo: "DELETE", extra: "&todos=1" });
    avisar(data);
  } catch (erro) {
    avisar(antes);
    window.alert(erro.message);
  }
}

export default function useFavoritos() {
  return useSyncExternalStore(assinar, () => lista, () => lista);
}
