// links que vêm de dados (favoritos guardados na conta, resultados da busca):
// só deixa passar endereço da internet (http/https) e página do próprio site.
// assim um "javascript:..." gravado num favorito nunca roda ao ser clicado.

export function linkExterno(endereco) {
  return typeof endereco === "string" && /^https?:\/\//i.test(endereco.trim()) ? endereco.trim() : null;
}

export function rotaInterna(caminho, padrao = "/") {
  return typeof caminho === "string" && caminho.startsWith("/") && !caminho.startsWith("//") && !caminho.includes("\\") ? caminho : padrao;
}
