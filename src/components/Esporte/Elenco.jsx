import { useEffect, useState } from "react";
import { carregarAtletas } from "../../services/atletas";
import { normalizar } from "../../data/busca";

// fotos e links só da wikimedia/wikipedia (a api já recusa outros; aqui é a segunda trava)
const FOTO_PERMITIDA = /^https:\/\/(commons|upload)\.wikimedia\.org\//;
const LINK_PERMITIDO = /^https:\/\/(pt\.wikipedia\.org|en\.wikipedia\.org|www\.wikidata\.org)\//;

function Foto({ atleta }) {
  const [falhou, setFalhou] = useState(false);
  const foto = FOTO_PERMITIDA.test(atleta.FOTO ?? "") && !falhou ? atleta.FOTO : null;
  return foto ? (
    <img
      src={foto}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFalhou(true)}
      className="h-full w-full object-cover object-top"
    />
  ) : (
    <span className="grid h-full w-full place-items-center text-4xl text-slate-500">
      <i className="bi bi-person" aria-hidden="true" />
    </span>
  );
}

// elenco do time da casa na categoria escolhida (atletas sem categoria aparecem em todas)
export default function Elenco({ casa, categoria, titulo, SecaoTitulo }) {
  const [atletas, setAtletas] = useState([]);

  useEffect(() => {
    let ativo = true;
    carregarAtletas()
      .then((lista) => ativo && setAtletas(lista))
      .catch(() => ativo && setAtletas([])); // sem atletas, a seção só não aparece
    return () => {
      ativo = false;
    };
  }, []);

  const elenco = atletas
    .filter((a) => normalizar(a.EQUIPE) === normalizar(casa))
    .filter((a) => !a.CÓDIGO_CATEGORIA || a.CÓDIGO_CATEGORIA === categoria)
    .sort((a, b) => (a.NÚMERO ?? 100) - (b.NÚMERO ?? 100) || a.NOME.localeCompare(b.NOME));

  if (!elenco.length) return null;

  return (
    <section id="elenco" aria-labelledby="esp-elenco" className="scroll-mt-28">
      <SecaoTitulo id="esp-elenco">{titulo}</SecaoTitulo>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {elenco.map((a) => {
          const link = LINK_PERMITIDO.test(a.LINK ?? "") ? a.LINK : null;
          const conteudo = (
            <>
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5">
                <Foto atleta={a} />
                {a.NÚMERO !== null && (
                  <span className="absolute left-2 top-2 grid min-w-8 h-8 place-items-center rounded-lg bg-slate-950/80 px-1.5 font-black text-lg leading-none text-white">
                    {a.NÚMERO}
                  </span>
                )}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-extrabold leading-tight tracking-wide">
                <span className="min-w-0 break-words">{a.APELIDO || a.NOME}</span>
                {link && <i className="bi bi-box-arrow-up-right shrink-0 text-[0.65rem] text-slate-400" aria-hidden="true" />}
              </p>
              <p className="mt-1 text-[0.6875rem] font-semibold tracking-wider text-slate-400">
                {[a.POSIÇÃO, a.APELIDO ? a.NOME : null].filter(Boolean).join(" · ") || "ATLETA"}
              </p>
            </>
          );
          return (
            <li key={a.ID_ATLETA} className="min-w-0 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
              {link ? (
                <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`${a.NOME}: abrir na wikipedia`} className="block hover:opacity-90">
                  {conteudo}
                </a>
              ) : (
                conteudo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
