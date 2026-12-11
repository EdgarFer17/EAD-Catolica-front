import { useState } from 'react'
import { pedir, lerUsuarioSalvo, salvarUsuario } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, iniciais } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function Perfil() {
  const [perfil, setPerfil] = useState(null)
  const [pediu, setPediu] = useState(false)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [sobre, setSobre] = useState('')
  const [formacoes, setFormacoes] = useState('')
  const [salvando, setSalvando] = useState(false)

  const usuario = lerUsuarioSalvo()
  const professor = usuario.perfil === 'professor'

  let caminho = '/aluno/' + usuario.id
  if (professor) {
    caminho = '/professor/' + usuario.id
  }

  async function carregar() {
    try {
      const dados = await pedir('GET', caminho)
      setNome(dados.nome)
      setEmail(dados.email)
      if (dados.sobre) {
        setSobre(dados.sobre)
      }
      if (dados.formacoes) {
        setFormacoes(dados.formacoes)
      }
      setPerfil(dados)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  if (!pediu) {
    setPediu(true)
    carregar()
  }

  if (perfil === null) {
    return <Carregando />
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (nome.trim() === '' || email.trim() === '') {
      mostrarAviso('Nome e e-mail são obrigatórios.', 'erro')
      return
    }

    const corpo = { nome: nome.trim(), email: email.trim() }
    if (senha !== '') {
      corpo.senha = senha
    }
    if (professor) {
      corpo.sobre = sobre
      corpo.formacoes = formacoes
    }

    setSalvando(true)
    try {
      await pedir('PUT', caminho, corpo)
      salvarUsuario({ id: usuario.id, nome: nome.trim(), perfil: usuario.perfil })
      guardarAviso('Perfil atualizado.')
      irPara('/perfil')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
      setSalvando(false)
    }
  }

  let cargo = 'Aluno'
  let graduacoesTexto = perfil.graduacao
  if (professor) {
    cargo = 'Professor'
    graduacoesTexto = ''
    for (let i = 0; i < perfil.graduacoes.length; i++) {
      if (i > 0) {
        graduacoesTexto = graduacoesTexto + ' · '
      }
      graduacoesTexto = graduacoesTexto + perfil.graduacoes[i].nome
    }
  }

  let campoGraduacao = null
  let blocoApresentacao = null
  if (professor) {
    blocoApresentacao = (
      <fieldset>
        <legend>Apresentação</legend>
        <label className="campo">
          <span>Sobre você</span>
          <textarea rows="4" value={sobre} onChange={function (e) { setSobre(e.target.value) }} placeholder="Conte um pouco sobre sua trajetória"></textarea>
        </label>
        <label className="campo">
          <span>Formações</span>
          <input value={formacoes} onChange={function (e) { setFormacoes(e.target.value) }} placeholder="Ex.: Mestrado em Educação" />
        </label>
      </fieldset>
    )
  } else {
    campoGraduacao = (
      <label className="campo">
        <span>Graduação</span>
        <input value={perfil.graduacao} disabled />
        <small className="dica">A graduação é definida no cadastro e não pode ser alterada.</small>
      </label>
    )
  }

  let girando = null
  if (salvando) {
    girando = <span className="girando"></span>
  }

  return (
    <div className="pagina pagina-estreita">
      <header className="perfil-cabeca">
        <span className="avatar enorme">{iniciais(perfil.nome)}</span>
        <div>
          <p className="sobrelinha">{cargo}</p>
          <h1 className="titulo-grande">{perfil.nome}</h1>
          <p className="lead">{graduacoesTexto}</p>
        </div>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <fieldset>
          <legend>Dados pessoais</legend>
          <div className="duas-colunas">
            <label className="campo">
              <span>Nome</span>
              <input value={nome} onChange={function (e) { setNome(e.target.value) }} />
            </label>
            <label className="campo">
              <span>E-mail</span>
              <input type="email" value={email} onChange={function (e) { setEmail(e.target.value) }} />
            </label>
          </div>
          {campoGraduacao}
        </fieldset>

        {blocoApresentacao}

        <fieldset>
          <legend>Segurança</legend>
          <label className="campo">
            <span>Nova senha</span>
            <input type="password" value={senha} onChange={function (e) { setSenha(e.target.value) }} placeholder="Deixe em branco para manter a atual" />
          </label>
        </fieldset>

        <div className="form-rodape">
          <button className="botao botao-cheio" disabled={salvando}>
            {girando}
            Salvar alterações
          </button>
        </div>
      </form>
    </div>
  )
}
