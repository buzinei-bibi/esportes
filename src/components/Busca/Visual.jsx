import { EscudoHandebol, EscudoTenisDeMesa, EscudoVolei } from "../Escudos/Escudos";
import { escudoDaEquipe } from "../../data/escudos";
import { normalizar } from "../../data/busca";

// partes visuais de um item da busca e dos favoritos: escudo, foto ou ícone do esporte

const ESCUDO_DA_CASA = { HANDEBOL: EscudoHandebol, VÔLEI: EscudoVolei, "TÊNIS DE MESA": EscudoTenisDeMesa };

// ícone de cada esporte (os mesmos do menu do site)
export function IconeEsporte({ modalidade, className = "" }) {
  const nome = normalizar(modalidade);
  if (nome.includes("tenis")) {
    return (
      <svg className={`w-[1em] h-[1em] ${className}`} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M10.5 1a4.5 4.5 0 0 0-4.473 4.03 3.5 3.5 0 0 0-1.99 5.917L1.146 13.84a.5.5 0 1 0 .708.708l2.892-2.892a3.5 3.5 0 0 0 4.706-4.706A4.5 4.5 0 1 0 10.5 1Zm0 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM6.379 8.243a2.5 2.5 0 1 0 3.379 3.379 3.5 3.5 0 0 1-3.379-3.379Z" />
      </svg>
    );
  }
  const icone = nome.includes("handebol") ? "bi-dribbble" : nome.includes("volei") ? "bi-circle" : "bi-trophy";
  return <i className={`bi ${icone} ${className}`} aria-hidden="true" />;
}

// escudo de um time pelo nome (time da casa, svg dos adversários ou o ícone do esporte)
export function EscudoTime({ nome, modalidade, casa, imagem, tamanho = "w-10 h-10" }) {
  const DaCasa = casa ? ESCUDO_DA_CASA[modalidade] : null;
  if (DaCasa) return <DaCasa className={`${tamanho} object-contain`} titulo="" />;
  const src = imagem ?? escudoDaEquipe(nome);
  if (src) return <img src={src} alt="" loading="lazy" className={`${tamanho} object-contain`} />;
  return (
    <span className={`${tamanho} grid place-items-center rounded-full bg-white/5 text-slate-300 text-base`}>
      <IconeEsporte modalidade={modalidade} />
    </span>
  );
}

export function Avatar({ item }) {
  if (item.tipo === "TIME") return <EscudoTime {...item} />;

  if (item.tipo === "JOGO") {
    const casa = (nome) => /TAUBAT/i.test(nome ?? "");
    return (
      <span className="relative w-10 h-10 shrink-0">
        <span className="absolute left-0 top-0">
          <EscudoTime nome={item.mandante} modalidade={item.modalidade} casa={casa(item.mandante)} tamanho="w-6 h-6" />
        </span>
        <span className="absolute right-0 bottom-0">
          <EscudoTime nome={item.visitante} modalidade={item.modalidade} casa={casa(item.visitante)} tamanho="w-6 h-6" />
        </span>
      </span>
    );
  }

  if (item.imagem) {
    return (
      <img
        src={item.imagem}
        alt=""
        loading="lazy"
        className={`w-10 h-10 shrink-0 bg-white/10 ${item.tipo === "JOGADOR" ? "rounded-full object-cover object-top" : "rounded-lg object-cover"}`}
      />
    );
  }

  const icone = { ESPORTE: null, JOGADOR: "bi-person", CAMPEONATO: "bi-trophy", NOTÍCIA: "bi-newspaper" }[item.tipo];
  return (
    <span
      className={`w-10 h-10 shrink-0 grid place-items-center rounded-full text-lg ${
        item.tipo === "ESPORTE" ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300"
      }`}
    >
      {icone ? <i className={`bi ${icone}`} aria-hidden="true" /> : <IconeEsporte modalidade={item.modalidade} />}
    </span>
  );
}
