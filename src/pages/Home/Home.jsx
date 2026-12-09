import Button from "../../components/Button/Button";
import HeroEsportes from "../../components/Home/HeroEsportes";
import SobreSite from "../../components/Home/SobreSite";
import ChamadaNewsletter from "../../components/Home/ChamadaNewsletter";

function Home() {
  return (
    <>
      {/* BANNER em tela cheia: uma modalidade por vez */}
      <HeroEsportes />

      {/* logo abaixo: o que é o portal e como usar */}
      <SobreSite />

      {/* a chamada principal do site: assinar a newsletter */}
      <ChamadaNewsletter />

      {/* BOTÃO DE ACESSIBILIDADE */}
      <Button espacoFinal={false} />
    </>
  );
}

export default Home;
