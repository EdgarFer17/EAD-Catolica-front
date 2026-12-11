import { useState } from 'react'
import { pedir } from '../api.js'
import { mostrarAviso, iniciais } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function Alunos() {
  const [alunos, setAlunos] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [cursos, setCursos] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)
  const [busca, setBusca] = useState('')
  const [cursoEscolhido, setCursoEscolhido] = useState(0)

  async function carregar() {
    try {
      setAlunos(await pedir('GET', '/aluno/'))
      setInscricoes(await pedir('GET', '/inscricao/'))
      setCursos(await pedir('GET', '/curso/'))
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

  function cursosDoAluno(alunoId) {
    const lista = []
    for (let i = 0; i < inscricoes.length; i++) {
      if (inscricoes[i].aluno_id === alunoId) {
        for (let j = 0; j < cursos.length; j++) {
          if (cursos[j].id === inscricoes[i].curso_id) {
            lista.push(cursos[j])
          }
        }
      }
    }
    return lista
  }

  let classeTodos = 'chip'
  if (cursoEscolhido === 0) {
    classeTodos = 'chip ativo'
  }
  const chips = []
  for (let i = 0; i < cursos.length; i++) {
    const curso = cursos[i]
    let classe = 'chip'
    if (cursoEscolhido === curso.id) {
      classe = 'chip ativo'
    }
    chips.push(
      <button key={curso.id} className={classe} onClick={function () { setCursoEscolhido(curso.id) }}>{curso.nome}</button>
    )
  }

  const termo = busca.trim().toLowerCase()
  const linhas = []
  for (let i = 0; i < alunos.length; i++) {
    const aluno = alunos[i]
    const seusCursos = cursosDoAluno(aluno.id)

    let passa = true
    if (termo !== '') {
      const achouNome = aluno.nome.toLowerCase().indexOf(termo) !== -1
      const achouEmail = aluno.email.toLowerCase().indexOf(termo) !== -1
      if (!achouNome && !achouEmail) {
        passa = false
      }
    }
    if (cursoEscolhido !== 0) {
      let estaNoCurso = false
      for (let j = 0; j < seusCursos.length; j++) {
        if (seusCursos[j].id === cursoEscolhido) {
          estaNoCurso = true
        }
      }
      if (!estaNoCurso) {
        passa = false
      }
    }

    if (passa) {
      const etiquetas = []
      for (let j = 0; j < seusCursos.length; j++) {
        etiquetas.push(<span className="etiqueta" key={seusCursos[j].id}>{seusCursos[j].nome}</span>)
      }
      linhas.push(
        <div className="tabela-linha" key={aluno.id} style={{ '--i': linhas.length }}>
          <div className="pessoa">
            <span className="avatar pequeno">{iniciais(aluno.nome)}</span>
            <div>
              <b>{aluno.nome}</b>
              <small>{aluno.email}</small>
            </div>
          </div>
          <span className="tabela-grad">{aluno.graduacao}</span>
          <div className="etiquetas">{etiquetas}</div>
        </div>
      )
    }
  }

  let contagem = linhas.length + ' alunos'
  if (linhas.length === 1) {
    contagem = '1 aluno'
  }

  let tabela = null
  if (linhas.length === 0) {
    tabela = <div className="vazio"><p>Nenhum aluno encontrado.</p></div>
  } else {
    tabela = (
      <div className="tabela">
        <div className="tabela-cabeca">
          <span>Aluno</span>
          <span>Graduação</span>
          <span>Cursos</span>
        </div>
        {linhas}
      </div>
    )
  }

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">Turmas</p>
          <h1 className="titulo-grande">Alunos inscritos nos seus cursos</h1>
        </div>
      </header>

      <div className="filtros">
        <label className="busca">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input value={busca} onChange={function (e) { setBusca(e.target.value) }} placeholder="Buscar por nome ou e-mail" />
        </label>
        <div className="chips">
          <button className={classeTodos} onClick={function () { setCursoEscolhido(0) }}>Todos os cursos</button>
          {chips}
        </div>
      </div>

      <p className="contagem">{contagem}</p>
      {tabela}
    </div>
  )
}
