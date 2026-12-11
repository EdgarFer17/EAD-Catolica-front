import { irPara } from '../utilidades.js'

export default function NaoEncontrada() {
  return (
    <div className="pagina">
      <div className="vazio vazio-destaque">
        <h2>Página não encontrada.</h2>
        <p>O endereço digitado não existe na plataforma.</p>
        <button className="botao botao-cheio" onClick={function () { irPara('/') }}>Voltar ao início</button>
      </div>
    </div>
  )
}
