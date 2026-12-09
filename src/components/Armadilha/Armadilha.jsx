// campo "pote de mel" contra robôs: fica fora da tela, ninguém vê nem chega nele pelo teclado.
// robôs preenchem todos os campos; se este vier preenchido, a api finge que deu certo e não grava nada.
export default function Armadilha() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        não preencha este campo
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
