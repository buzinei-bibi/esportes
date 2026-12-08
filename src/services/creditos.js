// crédito das fotos da wikimedia commons (autor e licença), como as licenças pedem.
// pergunta ao commons uma vez por foto e guarda na memória enquanto a pessoa está no site.

const COMMONS = "https://commons.wikimedia.org/w/api.php";
const guardados = new Map();

// "https://commons.wikimedia.org/wiki/Special:FilePath/Calderano%20em%202021.jpg?width=400" → "Calderano em 2021.jpg"
export function arquivoDaFoto(url) {
  const achou = /\/Special:FilePath\/([^?#]+)/.exec(url ?? "");
  if (!achou) return null;
  try {
    return decodeURIComponent(achou[1]).replace(/_/g, " ");
  } catch {
    return null;
  }
}

// página da foto no commons (onde estão o autor e a licença completos)
export const paginaDaFoto = (arquivo) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(arquivo.replace(/ /g, "_"))}`;

// o autor vem em html (às vezes com link): fica só o texto
function soTexto(html) {
  if (!html) return "";
  const texto = new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
  return texto.replace(/\s+/g, " ").trim().slice(0, 60);
}

const licencaLegivel = (nome) => (/^public domain$/i.test(nome ?? "") ? "DOMÍNIO PÚBLICO" : (nome ?? "").trim());

// { "arquivo.jpg": { autor, licenca } } das fotos pedidas (as que já vieram antes não são pedidas de novo)
export async function carregarCreditos(arquivos) {
  const faltam = [...new Set(arquivos.filter(Boolean))].filter((a) => !guardados.has(a)).slice(0, 50);
  if (faltam.length) {
    const parametros = new URLSearchParams({
      action: "query",
      format: "json",
      origin: "*",
      prop: "imageinfo",
      iiprop: "extmetadata",
      iiextmetadatafilter: "Artist|LicenseShortName",
      titles: faltam.map((a) => `File:${a}`).join("|"),
    });
    const resposta = await fetch(`${COMMONS}?${parametros}`);
    if (!resposta.ok) throw new Error("commons indisponível");
    const { query = {} } = await resposta.json();

    // o commons pode devolver o nome um pouco diferente (ex.: _ vira espaço): volta para o nome pedido
    const pedido = Object.fromEntries((query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const pagina of Object.values(query.pages ?? {})) {
      const titulo = pedido[pagina.title] ?? pagina.title ?? "";
      const arquivo = titulo.replace(/^File:/, "");
      const dados = pagina.imageinfo?.[0]?.extmetadata ?? {};
      guardados.set(arquivo, { autor: soTexto(dados.Artist?.value), licenca: licencaLegivel(dados.LicenseShortName?.value) });
    }
    // o que não veio (foto apagada no commons): marca para não pedir de novo
    for (const a of faltam) if (!guardados.has(a)) guardados.set(a, { autor: "", licenca: "" });
  }
  return Object.fromEntries(arquivos.filter((a) => guardados.has(a)).map((a) => [a, guardados.get(a)]));
}
