import { useSyncExternalStore } from "react";
import { api } from "./api";

// conta de torcedor (login opcional, só para salvar os favoritos).
// o token do login fica no localStorage e vai no cabeçalho Authorization de cada pedido da conta.
// o login vale 30 dias e se renova a cada uso (quem cuida disso é a api).
const CHAVE = "esportes:conta";
const EVENTO = "esportes:conta";

let token = lerToken();
let estado = { carregando: Boolean(token), torcedor: null };

function lerToken() {
  try {
    const t = localStorage.getItem(CHAVE);
    return t && /^[a-f0-9]{64}$/.test(t) ? t : null;
  } catch {
    return null;
  }
}

function mudar(novo) {
  estado = { ...estado, ...novo };
  window.dispatchEvent(new Event(EVENTO));
}

function guardarLogin(dados) {
  token = dados.token;
  try {
    localStorage.setItem(CHAVE, token);
  } catch {
    // navegador sem localStorage: o login dura até fechar a página
  }
  mudar({ carregando: false, torcedor: dados.torcedor });
  return dados.torcedor;
}

function esquecerLogin() {
  token = null;
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // nada a fazer
  }
  mudar({ carregando: false, torcedor: null });
}

// pedido para /torcedores/?acao=...; sem login válido (401) o site sai da conta sozinho
export async function pedidoDaConta(acao, { metodo = "POST", corpo, extra = "" } = {}) {
  try {
    return await api(`/torcedores/?acao=${acao}${extra}`, {
      method: metodo,
      body: corpo,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch (erro) {
    if (erro.status === 401 && token && !["entrar", "confirmar", "nova-senha"].includes(acao)) esquecerLogin();
    throw erro;
  }
}

// ao abrir o site: confere se o login guardado ainda vale
export async function iniciarConta() {
  if (!token) return mudar({ carregando: false });
  try {
    const { data } = await pedidoDaConta("perfil", { metodo: "GET" });
    mudar({ carregando: false, torcedor: data });
  } catch (erro) {
    // sem internet: continua com o token (tenta de novo depois); login inválido já saiu
    mudar({ carregando: false });
    if (erro.status && erro.status !== 401) console.warn("conta:", erro.message);
  }
}

export const estaLogado = () => Boolean(token && estado.torcedor);

export async function entrar(email, senha) {
  const { data } = await pedidoDaConta("entrar", { corpo: { email, senha } });
  return guardarLogin(data);
}

export async function cadastrar({ nome, email, senha, website }) {
  const { message } = await pedidoDaConta("cadastrar", { corpo: { nome, email, senha, website: website || undefined } });
  return message;
}

export async function confirmarEmail(codigo) {
  const { data } = await pedidoDaConta("confirmar", { corpo: { codigo } });
  return guardarLogin(data);
}

export async function reenviarConfirmacao(email) {
  const { message } = await pedidoDaConta("reenviar", { corpo: { email } });
  return message;
}

export async function esqueciSenha(email) {
  const { message } = await pedidoDaConta("esqueci", { corpo: { email } });
  return message;
}

export async function criarNovaSenha(codigo, senha) {
  const { data } = await pedidoDaConta("nova-senha", { corpo: { codigo, senha } });
  return guardarLogin(data);
}

export async function sair() {
  try {
    await pedidoDaConta("sair");
  } catch {
    // mesmo sem falar com a api, sai deste aparelho
  }
  esquecerLogin();
}

// nome, avatar e/ou senha ({ senhaAtual, senhaNova })
export async function atualizarPerfil(campos) {
  const { data } = await pedidoDaConta("perfil", { metodo: "PUT", corpo: campos });
  mudar({ torcedor: data });
  return data;
}

export async function enviarFoto(arquivo) {
  const foto = await reduzirFoto(arquivo);
  const { data } = await pedidoDaConta("foto", { corpo: { foto } });
  mudar({ torcedor: data });
  return data;
}

export async function removerFoto() {
  const { data } = await pedidoDaConta("foto", { metodo: "DELETE" });
  mudar({ torcedor: data });
  return data;
}

export async function excluirConta(senha) {
  const { message } = await pedidoDaConta("perfil", { metodo: "DELETE", corpo: { senha } });
  esquecerLogin();
  return message;
}

// recorta a foto no meio (quadrada) e diminui para 320 × 320 em jpg, antes de enviar
// (a api aceita no máximo 400 KB; assim a foto fica com uns 20 a 40 KB)
async function reduzirFoto(arquivo) {
  if (!arquivo || !arquivo.type?.startsWith("image/")) throw new Error("escolha um arquivo de imagem (jpg, png ou webp)");
  if (arquivo.size > 15 * 1024 * 1024) throw new Error("foto muito grande: escolha uma de até 15 mb");

  const endereco = URL.createObjectURL(arquivo);
  try {
    const imagem = await new Promise((pronto, falhou) => {
      const img = new Image();
      img.onload = () => pronto(img);
      img.onerror = () => falhou(new Error("não deu para abrir esta imagem. tente uma foto jpg ou png"));
      img.src = endereco;
    });
    const lado = Math.min(imagem.naturalWidth, imagem.naturalHeight);
    const tamanho = Math.min(320, lado);
    const tela = document.createElement("canvas");
    tela.width = tela.height = tamanho;
    const ctx = tela.getContext("2d");
    ctx.fillStyle = "#0b1533"; // fundo para pngs transparentes
    ctx.fillRect(0, 0, tamanho, tamanho);
    ctx.drawImage(imagem, (imagem.naturalWidth - lado) / 2, (imagem.naturalHeight - lado) / 2, lado, lado, 0, 0, tamanho, tamanho);
    return tela.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(endereco);
  }
}

// só deixa voltar para endereços do próprio site (nunca para outro site)
export function destinoSeguro(caminho, padrao = "/Conta") {
  return typeof caminho === "string" && caminho.startsWith("/") && !caminho.startsWith("//") ? caminho : padrao;
}

// regras de senha forte (as mesmas que a api confere)
export function regrasDaSenha(senha) {
  return [
    { texto: "8 OU MAIS CARACTERES", ok: [...senha].length >= 8 },
    { texto: "LETRA MAIÚSCULA", ok: /\p{Lu}/u.test(senha) },
    { texto: "LETRA MINÚSCULA", ok: /\p{Ll}/u.test(senha) },
    { texto: "NÚMERO", ok: /\d/.test(senha) },
    { texto: "SÍMBOLO (! @ # $ % & * ?)", ok: /[^\p{L}\d\s]/u.test(senha) },
    { texto: "SEM ESPAÇOS", ok: senha.length > 0 && !/\s/.test(senha) },
  ];
}

export const senhaForte = (senha) => regrasDaSenha(senha).every((r) => r.ok);

function assinar(avisar) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}

export function assinarConta(avisar) {
  return assinar(avisar);
}

export const lerConta = () => estado;

// { carregando, torcedor }  (torcedor = null quando não está logado)
export default function useConta() {
  return useSyncExternalStore(assinar, lerConta, lerConta);
}
