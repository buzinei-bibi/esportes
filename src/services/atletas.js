import { api } from "./api";

// atletas cadastrados no painel (só os que aparecem no site), uma vez só por visita.
// se der erro, tenta de novo na próxima vez que alguém pedir.
let atletas = null;

export function carregarAtletas() {
  atletas ??= api("/atletas/?ativo=1")
    .then((r) => r.data)
    .catch((erro) => {
      atletas = null;
      throw erro;
    });
  return atletas;
}
