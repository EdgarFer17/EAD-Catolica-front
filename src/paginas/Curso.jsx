import { useState } from 'react'
import { pedir, baixarMaterial, lerUsuarioSalvo } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, partesDoEndereco, doisDigitos, inscricaoDoCurso, nomeDaTrilha, nomesDosProfessores } from '../utilidades.js'
import { montarMaterial, temArquivoLocal, NOMES_TIPO } from '../material.js'
import Carregando from '../components/Carregando.jsx'

export default function Curso() {
  const [curso, setCurso] = useState(null)
  const [aulas, setAulas] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [trilhas, setTrilhas] = useState([])
  const [pediu, setPediu] = useState(false)
  const [atual, setAtual] = useState(0)
  const [vistas, setVistas] = useState([])
  const [arquivo, setArquivo] = useState(null)

  const usuario = lerUsuarioSalvo()
  const professor = usuario.perfil === 'professor'
  const cursoId = Number(partesDoEndereco()[1])

  async function carregar() {
    try {
      setInscricoes(await pedir('GET', '/inscricao/'))
      setTrilhas(await pedir('GET', '/trilha/'))

      const doCurso = []
      const todas = await pedir('GET', '/conteudo/')
      for (let i = 0; i < todas.length; i++) {
        if (todas[i].curso_id === cursoId) {
          doCurso.push(todas[i])
        }
      }

      for (let i = 0; i < doCurso.length; i++) {
        for (let j = 0; j < doCurso.length - 1 - i; j++) {
          if (doCurso[j].ordem > doCurso[j + 1].ordem) {
            const troca = doCurso[j]
            doCurso[j] = doCurso[j + 1]
            doCurso[j + 1] = troca
          }
        }
      }
      setAulas(doCurso)

      if (doCurso.length > 0) {
        setVistas([doCurso[0].id])
        carregarArquivo(doCurso[0])
      }

      setCurso(await pedir('GET', '/curso/' + cursoId))
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  async function carregarArquivo(aula) {
    if (!temArquivoLocal(aula)) {
      return
    }
    try {
      const endereco = await baixarMaterial(aula.id)
      setArquivo({ aulaId: aula.id, endereco: endereco })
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

  const inscricao = inscricaoDoCurso(inscricoes, curso.id)
  const podeVer = professor || inscricao !== null

  function foiVista(id) {
    for (let i = 0; i < vistas.length; i++) {
      if (vistas[i] === id) {
        return true
      }
    }
    return false
  }

  function escolher(posicao) {
    setAtual(posicao)

    if (arquivo === null || arquivo.aulaId !== aulas[posicao].id) {
      carregarArquivo(aulas[posicao])
    }

    if (!foiVista(aulas[posicao].id)) {
      const novas = []
      for (let i = 0; i < vistas.length; i++) {
        novas.push(vistas[i])
      }
      novas.push(aulas[posicao].id)
      setVistas(novas)
    }

    const leitor = document.getElementById('leitor')
    if (leitor) {
      leitor.scrollIntoView({ behavior: 'smooth' })
    }
  }

  async function excluirAula(aula) {
    if (!window.confirm('Excluir a aula "' + aula.nome + '"?')) {
      return
    }
    try {
      const resposta = await pedir('DELETE', '/conteudo/' + aula.id)
      guardarAviso(resposta.mensagem)
      irPara('/cursos/' + curso.id)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  async function inscrever() {
    try {
      const resposta = await pedir('POST', '/inscricao/', { curso_id: curso.id })
      guardarAviso(resposta.mensagem)
      irPara('/cursos/' + curso.id)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  async function cancelarInscricao() {
    if (!window.confirm('Cancelar sua inscrição em "' + curso.nome + '"?')) {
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

  function montarMidia(aula) {
    const material = montarMaterial(aula, arquivo)

    if (material.modo === 'carregando') {
      return <div className="midia-carregando"><span className="girando"></span> Carregando material…</div>
    }
    if (material.modo === 'youtube') {
      return (
        <div className="midia-video">
          <iframe src={material.endereco} title={aula.nome} allowFullScreen></iframe>
        </div>
      )
    }
    if (material.modo === 'video') {
      return <div className="midia-video"><video src={material.endereco} controls></video></div>
    }
    if (material.modo === 'audio') {
      return (
        <div className="midia-audio">
          <div className="ondas"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <audio src={material.endereco} controls></audio>
        </div>
      )
    }
    if (material.modo === 'imagem') {
      return <figure className="midia-imagem"><img src={material.endereco} alt={aula.nome} /></figure>
    }
    if (material.modo === 'link' || material.modo === 'arquivo') {
      return (
        <a className="midia-link" href={material.endereco} target="_blank" rel="noreferrer">
          <span>Abrir material da aula</span>
          <small>{aula.url}</small>
          <b>↗</b>
        </a>
      )
    }
    if (material.modo === 'invalido') {
      return <p className="erro-form">O endereço do material desta aula é inválido.</p>
    }
    return null
  }

  function montarTexto(aula) {
    if (!aula.texto) {
      return null
    }
    const paragrafos = []
    const linhas = aula.texto.split('\n')
    for (let i = 0; i < linhas.length; i++) {
      if (linhas[i].trim() !== '') {
        paragrafos.push(<p key={i}>{linhas[i]}</p>)
      }
    }
    return <div className="texto-aula">{paragrafos}</div>
  }

  let trilha = nomeDaTrilha(trilhas, curso.trilha_id)
  if (trilha === '') {
    trilha = 'Curso'
  }

  let palavraAulas = 'aulas'
  if (aulas.length === 1) {
    palavraAulas = 'aula'
  }

  let textoVoltar = '← Meus estudos'
  let destinoVoltar = '/meus-cursos'
  let botoesProfessor = null
  if (professor) {
    textoVoltar = '← Meus cursos'
    destinoVoltar = '/cursos'
    botoesProfessor = (
      <div className="curso-cabeca-botoes">
        <button className="botao botao-ouro" onClick={function () { irPara('/cursos/' + curso.id + '/aulas/nova') }}>Nova aula +</button>
        <button className="botao-texto claro" onClick={function () { irPara('/cursos/' + curso.id + '/editar') }}>Editar curso</button>
      </div>
    )
  }

  let corpo = null

  if (!podeVer) {
    corpo = (
      <div className="vazio vazio-destaque">
        <h2>As aulas ficam liberadas após a inscrição.</h2>
        <p>Inscreva-se gratuitamente e comece agora mesmo.</p>
        <button className="botao botao-cheio" onClick={inscrever}>Quero me inscrever <span className="seta">→</span></button>
      </div>
    )
  } else if (aulas.length === 0) {
    let texto = 'O professor ainda não publicou aulas neste curso.'
    let botao = null
    if (professor) {
      texto = 'Este curso ainda não tem aulas.'
      botao = <button className="botao botao-cheio" onClick={function () { irPara('/cursos/' + curso.id + '/aulas/nova') }}>Publicar primeira aula</button>
    }
    corpo = (
      <div className="vazio">
        <p>{texto}</p>
        {botao}
      </div>
    )
  } else {
    const aula = aulas[atual]

    let resumo = null
    if (aula.descricao) {
      resumo = <p className="lead">{aula.descricao}</p>
    }

    const itens = []
    for (let i = 0; i < aulas.length; i++) {
      const item = aulas[i]
      let classe = 'indice-item'
      if (i === atual) {
        classe = classe + ' ativo'
      }
      if (foiVista(item.id)) {
        classe = classe + ' visto'
      }

      let acoes = null
      if (professor) {
        acoes = (
          <div className="indice-acoes">
            <button onClick={function () { irPara('/cursos/' + curso.id + '/aulas/' + item.id + '/editar') }}>editar</button>
            <button className="perigo" onClick={function () { excluirAula(item) }}>excluir</button>
          </div>
        )
      }

      itens.push(
        <li key={item.id} className={classe} style={{ '--i': i }}>
          <button onClick={function () { escolher(i) }}>
            <span className="indice-num">{doisDigitos(i + 1)}</span>
            <span className="indice-nome">
              {item.nome}
              <small>{NOMES_TIPO[item.tipo]}</small>
            </span>
          </button>
          {acoes}
        </li>
      )
    }

    const porcentagem = Math.round((vistas.length / aulas.length) * 100)
    let textoProgresso = null
    let barraProgresso = null
    if (!professor) {
      textoProgresso = <span>{porcentagem}% visto</span>
      barraProgresso = <div className="progresso"><span style={{ width: porcentagem + '%' }}></span></div>
    }

    corpo = (
      <div className="sala" id="leitor">
        <section className="leitor" key={aula.id}>
          <div className="leitor-topo">
            <span className="etiqueta">{NOMES_TIPO[aula.tipo]}</span>
            <span className="leitor-pos">Aula {doisDigitos(atual + 1)} de {doisDigitos(aulas.length)}</span>
          </div>
          <h2>{aula.nome}</h2>
          {resumo}
          <div className="material">
            {montarMidia(aula)}
            {montarTexto(aula)}
          </div>
          <div className="leitor-navegar">
            <button className="botao botao-linha" disabled={atual === 0} onClick={function () { escolher(atual - 1) }}>← Anterior</button>
            <button className="botao botao-cheio" disabled={atual >= aulas.length - 1} onClick={function () { escolher(atual + 1) }}>Próxima →</button>
          </div>
        </section>

        <aside className="indice">
          <div className="indice-cabeca">
            <h3>Conteúdo</h3>
            {textoProgresso}
          </div>
          {barraProgresso}
          <ol>{itens}</ol>
        </aside>
      </div>
    )
  }

  let rodape = null
  if (!professor && inscricao !== null) {
    rodape = (
      <p className="nota-rodape">
        Precisa sair deste curso? <button className="botao-texto perigo" onClick={cancelarInscricao}>Cancelar inscrição</button>
      </p>
    )
  }

  return (
    <div className="pagina">
      <button className="voltar" onClick={function () { irPara(destinoVoltar) }}>{textoVoltar}</button>

      <header className={'curso-cabeca capa-' + (curso.id % 6)}>
        <div className="curso-cabeca-texto">
          <p className="sobrelinha">{trilha}</p>
          <h1>{curso.nome}</h1>
          <p>{curso.descricao}</p>
          <p className="curso-prof">Com {nomesDosProfessores(curso)}</p>
        </div>
        <div className="curso-cabeca-lado">
          <strong>{doisDigitos(aulas.length)}</strong>
          <span>{palavraAulas}</span>
          {botoesProfessor}
        </div>
      </header>

      {corpo}
      {rodape}
    </div>
  )
}
