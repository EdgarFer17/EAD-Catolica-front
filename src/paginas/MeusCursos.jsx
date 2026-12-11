import { useState } from 'react'
import { pedir } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, doisDigitos, nomeDaTrilha, nomesDosProfessores } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function MeusCursos() {
  const [cursos, setCursos] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [trilhas, setTrilhas] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)

  async function carregar() {
    try {
      setCursos(await pedir('GET', '/curso/'))
      setInscricoes(await pedir('GET', '/inscricao/'))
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

  async function cancelar(inscricao, curso) {
    if (!window.confirm('Cancelar a inscrição em "' + curso.nome + '"?')) {
      return
    }
    try {
      const resposta = await pedir('DELETE', '/inscricao/' + inscricao.id)
      guardarAviso(resposta.mensagem)
      irPara('/meus-cursos')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  const linhas = []
  for (let i = 0; i < inscricoes.length; i++) {
    for (let j = 0; j < cursos.length; j++) {
      if (cursos[j].id === inscricoes[i].curso_id) {
        const inscricao = inscricoes[i]
        const curso = cursos[j]
        let trilha = nomeDaTrilha(trilhas, curso.trilha_id)
        if (trilha === '') {
          trilha = 'Sem trilha'
        }
        linhas.push(
          <li key={inscricao.id} className="linha" style={{ '--i': linhas.length }}>
            <span className="linha-numero">{doisDigitos(linhas.length + 1)}</span>
            <div className="linha-info">
              <span className="etiqueta">{trilha}</span>
              <h3>{curso.nome}</h3>
              <p>{nomesDosProfessores(curso)}</p>
            </div>
            <div className="linha-acoes">
              <button className="botao botao-pequeno" onClick={function () { irPara('/cursos/' + curso.id) }}>
                Assistir <span className="seta">→</span>
              </button>
              <button className="botao-texto perigo" onClick={function () { cancelar(inscricao, curso) }}>Cancelar inscrição</button>
            </div>
          </li>
        )
      }
    }
  }

  let conteudo = null
  if (linhas.length === 0) {
    conteudo = (
      <div className="vazio">
        <p>Você ainda não se inscreveu em nenhum curso.</p>
        <button className="botao botao-cheio" onClick={function () { irPara('/cursos') }}>Escolher um curso</button>
      </div>
    )
  } else {
    conteudo = <ol className="lista-linhas">{linhas}</ol>
  }

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">Meus estudos</p>
          <h1 className="titulo-grande">Cursos em que você está inscrito</h1>
        </div>
        <button className="botao botao-linha" onClick={function () { irPara('/cursos') }}>Ver catálogo</button>
      </header>
      {conteudo}
    </div>
  )
}
