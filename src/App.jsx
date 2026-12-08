import { Routes, Route, useLocation } from "react-router-dom";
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

function App() {
  const { pathname } = useLocation();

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

          <Route
            path="*"
            element={
              <div className="flex items-center justify-center h-screen">
                <h1 className="text-3xl font-bold text-white">
                  404 - página não encontrada
                </h1>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
