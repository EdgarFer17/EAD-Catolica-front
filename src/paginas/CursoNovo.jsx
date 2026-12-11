import { useState } from 'react'
import { pedir } from '../api.js'
import { irPara, guardarAviso, mostrarAviso } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function CursoNovo() {
  const [trilhas, setTrilhas] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [trilhaId, setTrilhaId] = useState(0)
  const [salvando, setSalvando] = useState(false)

  async function carregar() {
    try {
      setTrilhas(await pedir('GET', '/trilha/'))
      setCarregou(true)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  if (!pediu) {
    setPediu(true)
    carregar()
  }

  if (!carregou) {
    return <Carregando />
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (nome.trim() === '') {
      mostrarAviso('Dê um nome ao curso.', 'erro')
      return
    }
    if (trilhaId === 0) {
      mostrarAviso('Escolha a trilha do curso.', 'erro')
      return
    }

    setSalvando(true)
    try {
      const resposta = await pedir('POST', '/curso/', { nome: nome.trim(), descricao: descricao.trim(), trilha_id: trilhaId })
      guardarAviso(resposta.mensagem)
      irPara('/cursos')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
      setSalvando(false)
    }
  }

  const opcoes = []
  for (let i = 0; i < trilhas.length; i++) {
    const trilha = trilhas[i]
    let classe = 'opcao'
    if (trilhaId === trilha.id) {
      classe = 'opcao marcada'
    }
    opcoes.push(
      <label key={trilha.id} className={classe}>
        <input type="radio" name="trilha" checked={trilhaId === trilha.id} onChange={function () { setTrilhaId(trilha.id) }} />
        <span className="opcao-bolinha"></span>
        <span>{trilha.nome}</span>
      </label>
    )
  }

  let girando = null
  if (salvando) {
    girando = <span className="girando"></span>
  }

  let conteudo = null
  if (trilhas.length === 0) {
    conteudo = (
      <div className="vazio">
        <p>Para criar um curso, primeiro crie uma trilha para as suas graduações.</p>
        <button className="botao botao-cheio" onClick={function () { irPara('/trilhas/nova') }}>Criar trilha</button>
      </div>
    )
  } else {
    conteudo = (
      <form className="formulario" onSubmit={salvar}>
        <fieldset>
          <legend>Informações</legend>
          <label className="campo">
            <span>Nome do curso</span>
            <input value={nome} onChange={function (e) { setNome(e.target.value) }} placeholder="Ex.: Introdução à Filosofia Medieval" />
          </label>
          <label className="campo">
            <span>Descrição</span>
            <textarea rows="4" value={descricao} onChange={function (e) { setDescricao(e.target.value) }} placeholder="O que o aluno vai aprender?"></textarea>
          </label>
        </fieldset>

        <fieldset>
          <legend>Trilha</legend>
          <div className="opcoes">{opcoes}</div>
        </fieldset>

        <div className="form-rodape">
          <button type="button" className="botao botao-linha" onClick={function () { irPara('/cursos') }}>Cancelar</button>
          <button className="botao botao-cheio" disabled={salvando}>
            {girando}
            Criar curso
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="pagina pagina-estreita">
      <button className="voltar" onClick={function () { irPara('/cursos') }}>← Meus cursos</button>
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">Novo curso</p>
          <h1 className="titulo-grande">O que você vai ensinar?</h1>
        </div>
      </header>
      {conteudo}
    </div>
  )
}
