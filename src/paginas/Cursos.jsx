import { useState } from 'react'
import { pedir, lerUsuarioSalvo } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, inscricaoDoCurso, nomeDaTrilha, nomesDosProfessores, doisDigitos } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function Cursos() {
  const [cursos, setCursos] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [trilhas, setTrilhas] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)
  const [busca, setBusca] = useState('')
  const [trilhaEscolhida, setTrilhaEscolhida] = useState(0)

  const usuario = lerUsuarioSalvo()
  const professor = usuario.perfil === 'professor'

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

  async function inscrever(curso) {
    try {
      const resposta = await pedir('POST', '/inscricao/', { curso_id: curso.id })
      guardarAviso(resposta.mensagem)
      irPara('/cursos')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  async function excluir(curso) {
    if (!window.confirm('Excluir o curso "' + curso.nome + '"? Essa ação não pode ser desfeita.')) {
      return
    }
    try {
      const resposta = await pedir('DELETE', '/curso/' + curso.id)
      guardarAviso(resposta.mensagem)
      irPara('/cursos')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  const termo = busca.trim().toLowerCase()
  const visiveis = []
  for (let i = 0; i < cursos.length; i++) {
    let passa = true
    if (termo !== '' && cursos[i].nome.toLowerCase().indexOf(termo) === -1) {
      passa = false
    }
    if (trilhaEscolhida !== 0 && cursos[i].trilha_id !== trilhaEscolhida) {
      passa = false
    }
    if (passa) {
      visiveis.push(cursos[i])
    }
  }

  let classeTodas = 'chip'
  if (trilhaEscolhida === 0) {
    classeTodas = 'chip ativo'
  }
  const chips = []
  for (let i = 0; i < trilhas.length; i++) {
    const trilha = trilhas[i]
    let classe = 'chip'
    if (trilhaEscolhida === trilha.id) {
      classe = 'chip ativo'
    }
    chips.push(
      <button key={trilha.id} className={classe} onClick={function () { setTrilhaEscolhida(trilha.id) }}>
        {trilha.nome}
      </button>
    )
  }

  const cartoes = []
  for (let i = 0; i < visiveis.length; i++) {
    const curso = visiveis[i]
    const endereco = '/cursos/' + curso.id
    const inscricao = inscricaoDoCurso(inscricoes, curso.id)

    let acoes = null
    if (professor) {
      acoes = (
        <div className="cartao-acoes">
          <button className="botao botao-pequeno" onClick={function () { irPara(endereco) }}>Aulas</button>
          <button className="botao botao-pequeno botao-linha" onClick={function () { irPara(endereco + '/editar') }}>Editar</button>
          <button className="botao-texto perigo" onClick={function () { excluir(curso) }}>Excluir</button>
        </div>
      )
    } else if (inscricao !== null) {
      acoes = (
        <div className="cartao-acoes">
          <button className="botao botao-pequeno" onClick={function () { irPara(endereco) }}>Assistir aulas</button>
        </div>
      )
    } else {
      acoes = (
        <div className="cartao-acoes">
          <button className="botao botao-pequeno botao-linha" onClick={function () { inscrever(curso) }}>Inscrever-se</button>
          <button className="botao-texto" onClick={function () { irPara(endereco) }}>Detalhes</button>
        </div>
      )
    }

    let trilha = null
    const nomeTrilha = nomeDaTrilha(trilhas, curso.trilha_id)
    if (nomeTrilha !== '') {
      trilha = <span className="capa-trilha">{nomeTrilha}</span>
    }

    let selo = null
    if (!professor && inscricao !== null) {
      selo = <span className="selo-inscrito">Inscrito</span>
    }

    let descricao = 'Curso sem descrição.'
    if (curso.descricao) {
      descricao = curso.descricao
    }

    cartoes.push(
      <article className="cartao-curso" key={curso.id} style={{ '--i': i }}>
        <button className={'capa capa-' + (curso.id % 6)} onClick={function () { irPara(endereco) }}>
          <span className="capa-numero">{doisDigitos(curso.id)}</span>
          {trilha}
          {selo}
        </button>
        <div className="cartao-corpo">
          <h3>{curso.nome}</h3>
          <p className="cartao-descricao">{descricao}</p>
          <p className="cartao-prof">{nomesDosProfessores(curso)}</p>
          {acoes}
        </div>
      </article>
    )
  }

  let sobrelinha = 'Catálogo'
  let titulo = 'Cursos da sua graduação'
  let botaoNovo = null
  if (professor) {
    sobrelinha = 'Área do professor'
    titulo = 'Meus cursos'
    botaoNovo = <button className="botao botao-cheio" onClick={function () { irPara('/cursos/novo') }}>Novo curso <span className="seta">+</span></button>
  }

  let botaoLimpar = null
  if (busca !== '') {
    botaoLimpar = <button className="limpar" onClick={function () { setBusca('') }}>limpar</button>
  }

  let contagem = visiveis.length + ' cursos encontrados'
  if (visiveis.length === 1) {
    contagem = '1 curso encontrado'
  }

  let lista = null
  if (visiveis.length === 0) {
    let botaoCriar = null
    if (professor) {
      botaoCriar = <button className="botao botao-linha" onClick={function () { irPara('/cursos/novo') }}>Criar curso</button>
    }
    lista = (
      <div className="vazio">
        <p>Nenhum curso por aqui.</p>
        {botaoCriar}
      </div>
    )
  } else {
    lista = <div className="grade-cursos">{cartoes}</div>
  }

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">{sobrelinha}</p>
          <h1 className="titulo-grande">{titulo}</h1>
        </div>
        {botaoNovo}
      </header>

      <div className="filtros">
        <label className="busca">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input value={busca} onChange={function (e) { setBusca(e.target.value) }} placeholder="Buscar pelo nome do curso" />
          {botaoLimpar}
        </label>
        <div className="chips">
          <button className={classeTodas} onClick={function () { setTrilhaEscolhida(0) }}>Todas</button>
          {chips}
        </div>
      </div>

      <p className="contagem">{contagem}</p>
      {lista}
    </div>
  )
}
