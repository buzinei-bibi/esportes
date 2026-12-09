// estatísticas de visitas com o goatcounter (sem cookies e sem guardar ip: não precisa de aviso de cookies).
// o endereço vem do .env (VITE_GOATCOUNTER_URL). vazio = nada é carregado nem contado.
const ENDERECO = import.meta.env.VITE_GOATCOUNTER_URL?.trim();

let carregando = null;

// carrega o script do goatcounter uma vez só
function carregar() {
  if (!ENDERECO) return null;
  if (!carregando) {
    // no_onload: o site é de página única, então quem conta cada troca de página é o contarVisita()
    window.goatcounter = { no_onload: true };
    carregando = new Promise((pronto) => {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://gc.zgo.at/count.js";
      script.dataset.goatcounter = ENDERECO;
      script.onload = pronto;
      script.onerror = pronto; // bloqueador de anúncios: o site segue normal, só não conta
      document.head.appendChild(script);
    });
  }
  return carregando;
}

// conta uma visita na página atual (/Handebol e /handebol contam como a mesma)
export function contarVisita(caminho) {
  carregar()?.then(() => {
    window.goatcounter?.count?.({ path: caminho.toLowerCase(), title: document.title });
  });
}
