import { useState } from 'react'
import { pedir, lerUsuarioSalvo } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, doisDigitos } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function Trilhas() {
  const [trilhas, setTrilhas] = useState([])
  const [cursos, setCursos] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)

  const usuario = lerUsuarioSalvo()
  const professor = usuario.perfil === 'professor'

  async function carregar() {
    try {
      setTrilhas(await pedir('GET', '/trilha/'))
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

  async function excluir(trilha) {
    if (!window.confirm('Excluir a trilha "' + trilha.nome + '"?')) {
      return
    }
    try {
      const resposta = await pedir('DELETE', '/trilha/' + trilha.id)
      guardarAviso(resposta.mensagem)
      irPara('/trilhas')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  const cartoes = []
  for (let i = 0; i < trilhas.length; i++) {
    const trilha = trilhas[i]

    const etiquetas = []
    for (let j = 0; j < trilha.graduacoes.length; j++) {
      etiquetas.push(<span className="etiqueta" key={trilha.graduacoes[j].id}>{trilha.graduacoes[j].nome}</span>)
    }

    const itens = []
    for (let j = 0; j < cursos.length; j++) {
      const curso = cursos[j]
      if (curso.trilha_id === trilha.id) {
        itens.push(
          <li key={curso.id}>
            <button onClick={function () { irPara('/cursos/' + curso.id) }}>
              <span>{curso.nome}</span>
              <b>→</b>
            </button>
          </li>
        )
      }
    }

    let listaCursos = null
    if (itens.length === 0) {
      listaCursos = <p className="trilha-vazia">Nenhum curso nesta trilha por enquanto.</p>
    } else {
      listaCursos = <ul className="trilha-cursos">{itens}</ul>
    }

    let acoes = null
    if (professor) {
      acoes = (
        <div className="trilha-acoes">
          <button className="botao-texto" onClick={function () { irPara('/trilhas/' + trilha.id + '/editar') }}>Editar</button>
          <button className="botao-texto perigo" onClick={function () { excluir(trilha) }}>Excluir</button>
        </div>
      )
    }

    cartoes.push(
      <article className="trilha" key={trilha.id} style={{ '--i': i }}>
        <div className="trilha-marca">
          <span>{doisDigitos(i + 1)}</span>
        </div>
        <div className="trilha-corpo">
          <div className="trilha-topo">
            <h2>{trilha.nome}</h2>
            {acoes}
          </div>
          <div className="etiquetas">{etiquetas}</div>
          {listaCursos}
        </div>
      </article>
    )
  }

  let botaoNova = null
  if (professor) {
    botaoNova = <button className="botao botao-cheio" onClick={function () { irPara('/trilhas/nova') }}>Nova trilha <span className="seta">+</span></button>
  }

  let conteudo = null
  if (trilhas.length === 0) {
    conteudo = <div className="vazio"><p>Nenhuma trilha cadastrada ainda.</p></div>
  } else {
    conteudo = <div className="trilhas">{cartoes}</div>
  }

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">Trilhas de aprendizagem</p>
          <h1 className="titulo-grande">Caminhos para estudar com ordem</h1>
          <p className="lead">Cada trilha reúne cursos de um mesmo tema, pensados para uma ou mais graduações.</p>
        </div>
        {botaoNova}
      </header>
      {conteudo}
    </div>
  )
}
