import { useSyncExternalStore } from "react";

// favoritos do site (estrela da busca e página FAVORITOS).
// ficam só no navegador da pessoa (localStorage), sem login e sem ir para a api.
// a busca e a página usam este mesmo hook, então favoritar num lugar já aparece no outro
// (e em outras abas abertas do site, pelo evento "storage").
const CHAVE = "esportes:favoritos";
const EVENTO = "esportes:favoritos";
const MAXIMO = 60;

let texto = null;
let lista = [];

function ler() {
  let atual;
  try {
    atual = localStorage.getItem(CHAVE) ?? "[]";
  } catch {
    // navegador sem localStorage: usa o que está na memória
    return lista;
  }
  // só cria uma lista nova quando o conteúdo muda (o react compara pela referência)
  if (atual !== texto) {
    texto = atual;
    try {
      const dados = JSON.parse(atual);
      lista = Array.isArray(dados) ? dados.filter((f) => f && f.chave && f.nome) : [];
    } catch {
      lista = [];
    }
  }
  return lista;
}

function gravar(nova) {
  lista = nova;
  try {
    texto = JSON.stringify(nova);
    localStorage.setItem(CHAVE, texto);
  } catch {
    // sem localStorage: os favoritos duram até fechar a página
  }
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar) {
  const quandoOutraAba = (e) => e.key === CHAVE && avisar();
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", quandoOutraAba);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", quandoOutraAba);
  };
}

export function ehFavorito(favoritos, chave) {
  return favoritos.some((f) => f.chave === chave);
}

// liga/desliga a estrela de um item (guarda o item sem o título de seção da lista da busca)
export function alternarFavorito(item) {
  const atual = ler();
  if (ehFavorito(atual, item.chave)) {
    gravar(atual.filter((f) => f.chave !== item.chave));
    return false;
  }
  const dados = { ...item };
  delete dados.secao;
  gravar([dados, ...atual].slice(0, MAXIMO));
  return true;
}

export function limparFavoritos() {
  gravar([]);
}

export default function useFavoritos() {
  return useSyncExternalStore(assinar, ler, () => []);
}
