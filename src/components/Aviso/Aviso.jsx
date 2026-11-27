// tela mostrada enquanto os dados chegam da api (ou se ela estiver fora do ar)
export default function Aviso({ erro }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-6 text-center uppercase text-white bg-linear-to-r from-slate-950 via-blue-950 to-slate-900">
      {erro ? (
        <div className="max-w-md">
          <i className="bi bi-exclamation-triangle-fill text-3xl text-amber-300" aria-hidden="true"></i>
          <p className="mt-3 font-bold">NÃO FOI POSSÍVEL CARREGAR OS DADOS DO SITE</p>
          <p className="mt-2 text-xs text-slate-400">{erro.toUpperCase()}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-bold transition"
          >
            TENTAR DE NOVO
          </button>
        </div>
      ) : (
        <p role="status" className="text-sm font-bold tracking-widest text-slate-300 animate-pulse">CARREGANDO...</p>
      )}
    </div>
  );
}
