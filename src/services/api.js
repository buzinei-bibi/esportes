// todos os pedidos para a api do back-end passam por aqui
// o endereço da api fica no arquivo .env (VITE_API_URL)
const API = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

// api("/esportes/?modalidade=handebol")
// api("/contatos/", { method: "POST", body: { nome, email, telefone, assunto, mensagem } })
export async function api(caminho, { body, headers, ...opções } = {}) {
  let resposta;
  try {
    resposta = await fetch(`${API}${caminho}`, {
      ...opções,
      headers: { "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (erro) {
    // pedido cancelado de propósito (ex.: a pessoa continuou digitando na busca): não é erro de conexão
    if (erro.name === "AbortError") throw erro;
    throw new Error("não foi possível falar com o servidor. confira se a api está rodando", { cause: erro });
  }

  let json;
  try {
    json = await resposta.json();
  } catch {
    throw Object.assign(new Error("o servidor respondeu algo que não é json"), { status: resposta.status });
  }

  // a api sempre responde { status: "success" | "error", message, data }
  // o erro leva junto o código http (ex.: 401 sem login, 403 e-mail ainda não confirmado)
  if (!resposta.ok || json.status !== "success") {
    throw Object.assign(new Error(json.message ?? "erro ao falar com o servidor"), { status: resposta.status });
  }

  return json;
}
