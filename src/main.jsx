import ReactDOM from 'react-dom/client';
import 'bootstrap-icons/font/bootstrap-icons.css'
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import Aviso from './components/Aviso/Aviso';
import { carregarDados } from './services/dados';
import './index.css'

const raiz = ReactDOM.createRoot(document.getElementById('root'));

raiz.render(<Aviso />);

// o site só aparece depois que os jogos, resultados e tabelas chegam da api
carregarDados()
  .then(() => {
    raiz.render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );
  })
  .catch((erro) => raiz.render(<Aviso erro={erro.message} />));
