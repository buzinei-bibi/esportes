import { useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import Button from "./components/Button/Button";
import Home from "./pages/Home/Home";
import Contato from "./pages/Contato/Contato";
import News from "./pages/News/News";
import Handebol from "./pages/Handebol/Handebol";
import Volleyball from "./pages/Volleyball/Volleyball";
import Tabletennis from "./pages/Tabletennis/Tabletennis";
import Redes from "./pages/Redes/Redes";
import Favoritos from "./pages/Favoritos/Favoritos";
import Privacidade from "./pages/Legal/Privacidade";
import Termos from "./pages/Legal/Termos";
import { aplicarPagina } from "./data/paginas";
import { contarVisita } from "./services/analytics";

function App() {
  const { pathname } = useLocation();

  // título da aba e descrição de cada página (lista em src/data/paginas.js)
  useEffect(() => {
    aplicarPagina(pathname);
    contarVisita(pathname);
  }, [pathname]);

  // página de links das redes: abre como um site à parte, sem header nem rodapé
  if (pathname.toLowerCase().startsWith("/redes")) return <Redes />;

  return (
    <div className="min-h-screen w-full flex flex-col bg-linear-to-r from-slate-950 via-blue-950 to-slate-900">
      <Header
        title="LOGOTIPO"
        navigationLinks={[
          { name: "HOME", link: "/" },
          { name: "CONTATO", link: "/Contato" },
          { name: "FAVORITOS", link: "/Favoritos" },
          { name: "NEWS", link: "/News" },
        ]}
      />

      <main className="flex-1 w-full bg-linear-to-r from-slate-950 via-blue-950 to-slate-900 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/Contato" element={<Contato />} />
          <Route path="/News" element={<News />} />
          <Route path="/Favoritos" element={<Favoritos />} />
          <Route path="/Button" element={<Button />} />
          <Route path="/Handebol" element={<Handebol />} />
          <Route path="/Volleyball" element={<Volleyball />} />
          <Route path="/Tabletennis" element={<Tabletennis />} />
          <Route path="/Privacidade" element={<Privacidade />} />
          <Route path="/Termos" element={<Termos />} />

          <Route path="*" element={<NaoEncontrada />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

// página 404: aparece em qualquer endereço que não existe
function NaoEncontrada() {
  return (
    <section className="flex flex-col items-center justify-center gap-6 min-h-[70vh] px-4 text-center text-white uppercase">
      <p className="text-7xl sm:text-8xl font-extrabold text-blue-400" aria-hidden="true">404</p>
      <h1 className="text-2xl sm:text-3xl font-bold">página não encontrada</h1>
      <p className="max-w-md text-slate-300">
        o endereço pode ter mudado ou estar escrito errado. escolha um dos caminhos abaixo.
      </p>
      <nav aria-label="páginas do site" className="flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 font-semibold transition">
          voltar para a home
        </Link>
        {[
          ["handebol", "/Handebol"],
          ["vôlei", "/Volleyball"],
          ["tênis de mesa", "/Tabletennis"],
          ["notícias", "/News"],
        ].map(([nome, link]) => (
          <Link key={link} to={link} className="rounded-xl border border-white/20 hover:border-blue-400 px-5 py-3 transition">
            {nome}
          </Link>
        ))}
      </nav>
    </section>
  );
}

export default App;
