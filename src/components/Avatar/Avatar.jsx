import { useState } from "react";
import { avatarPorChave } from "../../data/avatares";

// desenhos dos avatares prontos (svg em 48 × 48, brancos sobre o fundo colorido)
const DESENHOS = {
  handebol: (
    <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="24" cy="24" r="14" fill="rgb(255 255 255 / .15)" />
      <polygon points="24,17 30,21 28,28 20,28 18,21" />
      <path d="M24 17 V10.5 M30 21 L36.5 18 M28 28 L32.5 34 M20 28 L15.5 34 M18 21 L11.5 18" />
    </g>
  ),
  volei: (
    <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <circle cx="24" cy="24" r="14" fill="rgb(255 255 255 / .15)" />
      <path d="M24 10 C 30 17, 30 27, 24 38" />
      <path d="M11.5 18 C 19 20, 28 19, 36 13" />
      <path d="M12 31 C 19 27, 29 28, 36.5 33" />
    </g>
  ),
  "tenis-de-mesa": (
    <g>
      <circle cx="21" cy="20" r="10.5" fill="currentColor" />
      <rect x="27.5" y="26.5" width="5" height="13" rx="2.5" transform="rotate(-45 30 33)" fill="rgb(255 255 255 / .75)" />
      <circle cx="35" cy="13" r="3.2" fill="#fef3c7" />
    </g>
  ),
  trofeu: (
    <g fill="currentColor">
      <path d="M16 11 H32 V19 C32 24 28.5 27.5 24 27.5 C19.5 27.5 16 24 16 19 Z" />
      <path d="M16 13 H11 V16 C11 19.5 13.5 21.5 16.5 21.5 M32 13 H37 V16 C37 19.5 34.5 21.5 31.5 21.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <rect x="22" y="27" width="4" height="6" />
      <rect x="17" y="33" width="14" height="4" rx="1.5" />
    </g>
  ),
  torcida: (
    <g fill="currentColor">
      <path d="M12 21 L31 13 V35 L12 27 Z" />
      <rect x="8" y="20.5" width="5" height="7" rx="1.5" />
      <path d="M15 27.5 L18 36 H22.5 L20 29" />
      <path d="M35 19 Q 38 24 35 29 M38.5 16 Q 43 24 38.5 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  ),
};

// avatar de um torcedor: a foto enviada, senão o avatar pronto escolhido (padrão: escudo do site)
//   <Avatar torcedor={torcedor} tamanho="h-10 w-10" />
//   <Avatar chave="volei" />  (só o avatar pronto, para a lista de escolha)
export default function Avatar({ torcedor, chave, tamanho = "h-10 w-10", className = "" }) {
  const [fotoFalhou, setFotoFalhou] = useState(null);
  const foto = !chave && torcedor?.FOTO && fotoFalhou !== torcedor.FOTO ? torcedor.FOTO : null;
  let avatar = avatarPorChave(chave ?? torcedor?.AVATAR);
  // foto do atleta não abriu (ex.: wikimedia fora do ar): mostra o escudo no lugar de um círculo vazio
  if (avatar.tipo === "foto" && fotoFalhou === avatar.foto) avatar = avatarPorChave("escudo");
  const base = `relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full ${tamanho} ${className}`;

  if (foto) {
    return (
      <span className={base}>
        <img src={foto} alt="" className="h-full w-full object-cover" onError={() => setFotoFalhou(foto)} />
      </span>
    );
  }

  if (avatar.tipo === "foto") {
    return (
      <span className={`${base} bg-slate-800`}>
        <img
          src={avatar.foto}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFotoFalhou(avatar.foto)}
          className="h-full w-full object-cover"
          style={{ objectPosition: avatar.posicao, transform: `scale(${avatar.zoom})`, transformOrigin: avatar.posicao }}
        />
      </span>
    );
  }

  if (avatar.chave === "escudo") {
    return (
      <span className={`${base} bg-linear-to-br ${avatar.fundo} ring-1 ring-white/10`}>
        <img src="/Imagens/logotipo-192.png" alt="" className="h-[82%] w-[82%] object-contain" />
      </span>
    );
  }

  return (
    <span className={`${base} bg-linear-to-br ${avatar.fundo} text-white`}>
      <svg viewBox="0 0 48 48" className="h-[70%] w-[70%]" aria-hidden="true">
        {DESENHOS[avatar.chave]}
      </svg>
    </span>
  );
}
