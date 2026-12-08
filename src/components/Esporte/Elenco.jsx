import { useEffect, useState } from "react";
import { carregarAtletas } from "../../services/atletas";
import { arquivoDaFoto, carregarCreditos, paginaDaFoto } from "../../services/creditos";
import { normalizar } from "../../data/busca";

// fotos e links só da wikimedia/wikipedia (a api já recusa outros; aqui é a segunda trava)
const FOTO_PERMITIDA = /^https:\/\/(commons|upload)\.wikimedia\.org\//;
const LINK_PERMITIDO = /^https:\/\/(pt\.wikipedia\.org|en\.wikipedia\.org|www\.wikidata\.org)\//;

const fotoDe = (atleta) => (FOTO_PERMITIDA.test(atleta.FOTO ?? "") ? atleta.FOTO : null);

function Foto({ foto }) {
  const [falhou, setFalhou] = useState(false);
  return foto && !falhou ? (
    <img src={foto} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFalhou(true)} className="h-full w-full object-cover object-top" />
  ) : (
    <span className="grid h-full w-full place-items-center text-4xl text-slate-500">
      <i className="bi bi-person" aria-hidden="true" />
    </span>
  );
}

// "FOTO: BRENO BARROS · CC BY 3.0 BR" com link para a página da foto (as licenças pedem o crédito).
// enquanto o autor não chega (ou se o commons não responder), mostra "FOTO: WIKIMEDIA COMMONS".
function Credito({ foto, credito }) {
  const arquivo = arquivoDaFoto(foto);
  if (!arquivo) return null;
  const autor = credito?.autor || "WIKIMEDIA COMMONS";
  const texto = [autor, credito?.licenca].filter(Boolean).join(" · ");
  return (
    // até 2 linhas (no celular o card é estreito e a licença não pode sumir)
    <p className="mt-1.5 line-clamp-2 break-words text-[0.5625rem] font-semibold leading-snug tracking-wider text-slate-500" title={`FOTO: ${texto}`}>
      FOTO:{" "}
      <a href={paginaDaFoto(arquivo)} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-white hover:underline">
        {texto}
      </a>
    </p>
  );
}

// elenco do time da casa na categoria escolhida (atletas sem categoria aparecem em todas)
export default function Elenco({ casa, categoria, titulo, SecaoTitulo }) {
  const [atletas, setAtletas] = useState([]);
  const [creditos, setCreditos] = useState({});

  useEffect(() => {
    let ativo = true;
    carregarAtletas()
      .then((lista) => {
        if (!ativo) return;
        setAtletas(lista);
        // autor e licença de todas as fotos de uma vez (sem crédito, fica o "WIKIMEDIA COMMONS")
        const arquivos = lista.map((a) => arquivoDaFoto(fotoDe(a))).filter(Boolean);
        if (arquivos.length) {
          carregarCreditos(arquivos)
            .then((c) => ativo && setCreditos(c))
            .catch(() => {});
        }
      })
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
          const foto = fotoDe(a);
          const nome = a.APELIDO || a.NOME;
          return (
            <li key={a.ID_ATLETA} className="min-w-0 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5">
                <Foto foto={foto} />
                {a.NÚMERO !== null && (
                  <span className="absolute left-2 top-2 grid min-w-8 h-8 place-items-center rounded-lg bg-slate-950/80 px-1.5 font-black text-lg leading-none text-white">
                    {a.NÚMERO}
                  </span>
                )}
              </div>
              {foto && <Credito foto={foto} credito={creditos[arquivoDaFoto(foto)]} />}

              {/* o nome leva à página do atleta (o crédito da foto tem o link dele, por isso o card não é um link só) */}
              <p className="mt-2 text-sm font-extrabold leading-tight tracking-wide">
                {link ? (
                  <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`${a.NOME}: abre em outra aba`} className="inline-flex items-center gap-1.5 hover:text-blue-300">
                    <span className="min-w-0 break-words">{nome}</span>
                    <i className="bi bi-box-arrow-up-right shrink-0 text-[0.65rem] text-slate-400" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="break-words">{nome}</span>
                )}
              </p>
              <p className="mt-1 text-[0.6875rem] font-semibold tracking-wider text-slate-400">
                {[a.POSIÇÃO, a.APELIDO ? a.NOME : null].filter(Boolean).join(" · ") || "ATLETA"}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
