import { useState } from 'react'
import { pedir, salvarUsuario } from '../api.js'
import { irPara } from '../utilidades.js'
import LadoEntrada from '../components/LadoEntrada.jsx'

export default function Entrar() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')

    if (email.trim() === '' || senha === '') {
      setErro('Preencha e-mail e senha.')
      return
    }

    setEnviando(true)
    try {
      const resposta = await pedir('POST', '/login', { email: email.trim(), senha: senha })
      salvarUsuario(resposta)
      irPara('/')
    } catch (falha) {
      setErro(falha.message)
      setEnviando(false)
    }
  }

  let tipoSenha = 'password'
  let textoVerSenha = 'mostrar'
  if (verSenha) {
    tipoSenha = 'text'
    textoVerSenha = 'ocultar'
  }

  let mensagemErro = null
  if (erro !== '') {
    mensagemErro = <p className="erro-form" key={erro}>{erro}</p>
  }

  let girando = null
  if (enviando) {
    girando = <span className="girando"></span>
  }

  return (
    <div className="entrada">
      <LadoEntrada />

      <section className="entrada-form-lado">
        <form className="cartao-form" onSubmit={enviar} noValidate>
          <div className="abas">
            <button type="button" className="aba ativa">Entrar</button>
            <button type="button" className="aba" onClick={function () { irPara('/criar-conta') }}>Criar conta</button>
            <span className="aba-indicador"></span>
          </div>

          <div className="form-cabeca">
            <h2>Que bom te ver.</h2>
            <p>Entre com o e-mail cadastrado na faculdade.</p>
          </div>

          <label className="campo">
            <span>E-mail</span>
            <input type="email" value={email} onChange={function (e) { setEmail(e.target.value) }} placeholder="voce@email.com" />
          </label>

          <label className="campo">
            <span>Senha</span>
            <div className="campo-senha">
              <input type={tipoSenha} value={senha} onChange={function (e) { setSenha(e.target.value) }} placeholder="••••••••" />
              <button type="button" className="ver-senha" onClick={function () { setVerSenha(!verSenha) }}>
                {textoVerSenha}
              </button>
            </div>
          </label>

          {mensagemErro}

          <button className="botao botao-cheio botao-largo" disabled={enviando}>
            {girando}
            Entrar na plataforma
            <span className="seta">→</span>
          </button>
        </form>
      </section>
    </div>
  )
}
