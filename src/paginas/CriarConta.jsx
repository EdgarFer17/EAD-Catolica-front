import { useState } from 'react'
import { pedir } from '../api.js'
import { irPara, guardarAviso } from '../utilidades.js'
import LadoEntrada from '../components/LadoEntrada.jsx'

export default function CriarConta() {
  const [graduacoes, setGraduacoes] = useState([])
  const [pediu, setPediu] = useState(false)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [graduacaoId, setGraduacaoId] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  async function carregar() {
    try {
      const lista = await pedir('GET', '/graduacao/')
      setGraduacoes(lista)
    } catch (falha) {
      setErro('Não foi possível carregar as graduações.')
    }
  }

  if (!pediu) {
    setPediu(true)
    carregar()
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')

    if (nome.trim().length < 3) {
      setErro('Informe seu nome completo.')
      return
    }
    if (email.trim() === '' || senha === '') {
      setErro('Preencha e-mail e senha.')
      return
    }
    if (graduacaoId === '') {
      setErro('Escolha a sua graduação.')
      return
    }

    setEnviando(true)
    try {
      await pedir('POST', '/cadastro', {
        nome: nome.trim(),
        email: email.trim(),
        senha: senha,
        graduacao_id: Number(graduacaoId)
      })
      guardarAviso('Cadastro feito! Agora é só entrar.')
      irPara('/entrar')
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

  const opcoes = []
  for (let i = 0; i < graduacoes.length; i++) {
    opcoes.push(<option key={graduacoes[i].id} value={graduacoes[i].id}>{graduacoes[i].nome}</option>)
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
            <button type="button" className="aba" onClick={function () { irPara('/entrar') }}>Entrar</button>
            <button type="button" className="aba ativa">Criar conta</button>
            <span className="aba-indicador direita"></span>
          </div>

          <div className="form-cabeca">
            <h2>Comece sua jornada.</h2>
            <p>O cadastro é para alunos. Professores já recebem o acesso.</p>
          </div>

          <label className="campo">
            <span>Nome completo</span>
            <input value={nome} onChange={function (e) { setNome(e.target.value) }} placeholder="Maria das Graças" />
          </label>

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

          <label className="campo">
            <span>Graduação</span>
            <select value={graduacaoId} onChange={function (e) { setGraduacaoId(e.target.value) }}>
              <option value="">Selecione…</option>
              {opcoes}
            </select>
          </label>

          {mensagemErro}

          <button className="botao botao-cheio botao-largo" disabled={enviando}>
            {girando}
            Criar minha conta
            <span className="seta">→</span>
          </button>
        </form>
      </section>
    </div>
  )
}
