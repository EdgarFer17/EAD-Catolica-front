import { useState } from 'react'
import { pedir } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, partesDoEndereco } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function CursoEditar() {
  const [curso, setCurso] = useState(null)
  const [trilhas, setTrilhas] = useState([])
  const [pediu, setPediu] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [trilhaId, setTrilhaId] = useState(0)
  const [salvando, setSalvando] = useState(false)

  const cursoId = Number(partesDoEndereco()[1])

  async function carregar() {
    try {
      setTrilhas(await pedir('GET', '/trilha/'))
      const dados = await pedir('GET', '/curso/' + cursoId)
      setNome(dados.nome)
      if (dados.descricao) {
        setDescricao(dados.descricao)
      }
      setTrilhaId(dados.trilha_id)
      setCurso(dados)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  if (!pediu) {
    setPediu(true)
    carregar()
  }

  if (curso === null) {
    return <Carregando />
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (nome.trim() === '') {
      mostrarAviso('Dê um nome ao curso.', 'erro')
      return
    }

    setSalvando(true)
    try {
      await pedir('PUT', '/curso/' + cursoId, { nome: nome.trim(), descricao: descricao.trim(), trilha_id: trilhaId })
      guardarAviso('Curso atualizado.')
      irPara('/cursos/' + cursoId)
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

  return (
    <div className="pagina pagina-estreita">
      <button className="voltar" onClick={function () { irPara('/cursos/' + cursoId) }}>← {curso.nome}</button>
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">Editar curso</p>
          <h1 className="titulo-grande">{curso.nome}</h1>
        </div>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <fieldset>
          <legend>Informações</legend>
          <label className="campo">
            <span>Nome do curso</span>
            <input value={nome} onChange={function (e) { setNome(e.target.value) }} />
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
          <button type="button" className="botao botao-linha" onClick={function () { irPara('/cursos/' + cursoId) }}>Cancelar</button>
          <button className="botao botao-cheio" disabled={salvando}>
            {girando}
            Salvar curso
          </button>
        </div>
      </form>
    </div>
  )
}
