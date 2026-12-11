import { useState } from 'react'
import { pedir, lerUsuarioSalvo } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, inscricaoDoCurso, nomeDaTrilha, nomesDosProfessores, doisDigitos } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
  'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']

export default function Inicio() {
  const [cursos, setCursos] = useState([])
  const [inscricoes, setInscricoes] = useState([])
  const [trilhas, setTrilhas] = useState([])
  const [alunos, setAlunos] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)

  const usuario = lerUsuarioSalvo()
  const professor = usuario.perfil === 'professor'

  async function carregar() {
    try {
      setCursos(await pedir('GET', '/curso/'))
      setInscricoes(await pedir('GET', '/inscricao/'))
      setTrilhas(await pedir('GET', '/trilha/'))
      if (professor) {
        setAlunos(await pedir('GET', '/aluno/'))
      }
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
      irPara('/')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  const hoje = new Date()
  let saudacao = 'Boa noite'
  if (hoje.getHours() < 12) {
    saudacao = 'Bom dia'
  } else if (hoje.getHours() < 18) {
    saudacao = 'Boa tarde'
  }
  const data = DIAS[hoje.getDay()] + ', ' + hoje.getDate() + ' de ' + MESES[hoje.getMonth()]
  const primeiroNome = usuario.nome.split(' ')[0]

  const meus = []
  const descobrir = []
  for (let i = 0; i < cursos.length; i++) {
    if (professor || inscricaoDoCurso(inscricoes, cursos[i].id) !== null) {
      meus.push(cursos[i])
    } else if (descobrir.length < 3) {
      descobrir.push(cursos[i])
    }
  }

  let texto = ''
  let numeros = []
  let tituloMeus = ''
  let botaoPrincipal = null
  let botaoSecundario = null
  let vazioTexto = ''
  let vazioBotao = ''
  let vazioDestino = ''
  let verTudo = ''
  let textoBotaoCartao = ''

  if (professor) {
    texto = 'Aqui está um resumo das suas turmas. Publique aulas, organize trilhas e acompanhe quem está estudando com você.'
    numeros = [
      { valor: cursos.length, rotulo: 'cursos publicados' },
      { valor: trilhas.length, rotulo: 'trilhas nas suas graduações' },
      { valor: alunos.length, rotulo: 'alunos acompanhando' },
      { valor: inscricoes.length, rotulo: 'inscrições recebidas' }
    ]
    tituloMeus = 'Seus cursos'
    botaoPrincipal = <button className="botao botao-cheio" onClick={function () { irPara('/cursos/novo') }}>Criar curso <span className="seta">→</span></button>
    botaoSecundario = <button className="botao botao-linha" onClick={function () { irPara('/trilhas/nova') }}>Nova trilha</button>
    vazioTexto = 'Você ainda não criou nenhum curso.'
    vazioBotao = 'Criar o primeiro curso'
    vazioDestino = '/cursos/novo'
    verTudo = '/cursos'
    textoBotaoCartao = 'Gerenciar aulas'
  } else {
    texto = 'Retome seus estudos de onde parou ou descubra um curso novo na sua graduação.'
    numeros = [
      { valor: inscricoes.length, rotulo: 'cursos em andamento' },
      { valor: cursos.length, rotulo: 'cursos na sua graduação' },
      { valor: trilhas.length, rotulo: 'trilhas disponíveis' }
    ]
    tituloMeus = 'Continue estudando'
    botaoPrincipal = <button className="botao botao-cheio" onClick={function () { irPara('/cursos') }}>Explorar catálogo <span className="seta">→</span></button>
    botaoSecundario = <button className="botao botao-linha" onClick={function () { irPara('/meus-cursos') }}>Meus estudos</button>
    vazioTexto = 'Você ainda não está inscrito em nenhum curso.'
    vazioBotao = 'Ver o catálogo'
    vazioDestino = '/cursos'
    verTudo = '/meus-cursos'
    textoBotaoCartao = 'Assistir aulas'
  }

  const blocosNumeros = []
  for (let i = 0; i < numeros.length; i++) {
    blocosNumeros.push(
      <div className="numero" key={numeros[i].rotulo} style={{ '--i': i }}>
        <strong>{numeros[i].valor}</strong>
        <span>{numeros[i].rotulo}</span>
      </div>
    )
  }

  let listaMeus = null
  if (meus.length === 0) {
    listaMeus = (
      <div className="vazio">
        <p>{vazioTexto}</p>
        <button className="botao botao-linha" onClick={function () { irPara(vazioDestino) }}>{vazioBotao}</button>
      </div>
    )
  } else {
    const cartoes = []
    for (let i = 0; i < meus.length; i++) {
      const curso = meus[i]
      const endereco = '/cursos/' + curso.id

      let trilha = null
      const nomeTrilha = nomeDaTrilha(trilhas, curso.trilha_id)
      if (nomeTrilha !== '') {
        trilha = <span className="capa-trilha">{nomeTrilha}</span>
      }

      let selo = null
      if (!professor) {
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
            <div className="cartao-acoes">
              <button className="botao botao-pequeno" onClick={function () { irPara(endereco) }}>{textoBotaoCartao}</button>
            </div>
          </div>
        </article>
      )
    }
    listaMeus = <div className="grade-cursos">{cartoes}</div>
  }

  let secaoDescobrir = null
  if (!professor && descobrir.length > 0) {
    const cartoes = []
    for (let i = 0; i < descobrir.length; i++) {
      const curso = descobrir[i]
      const endereco = '/cursos/' + curso.id

      let trilha = null
      const nomeTrilha = nomeDaTrilha(trilhas, curso.trilha_id)
      if (nomeTrilha !== '') {
        trilha = <span className="capa-trilha">{nomeTrilha}</span>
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
          </button>
          <div className="cartao-corpo">
            <h3>{curso.nome}</h3>
            <p className="cartao-descricao">{descricao}</p>
            <p className="cartao-prof">{nomesDosProfessores(curso)}</p>
            <div className="cartao-acoes">
              <button className="botao botao-pequeno botao-linha" onClick={function () { inscrever(curso) }}>Inscrever-se</button>
            </div>
          </div>
        </article>
      )
    }
    secaoDescobrir = (
      <section className="secao">
        <div className="secao-cabeca">
          <h2>Para descobrir</h2>
          <button className="link-seta" onClick={function () { irPara('/cursos') }}>catálogo completo →</button>
        </div>
        <div className="grade-cursos">{cartoes}</div>
      </section>
    )
  }

  return (
    <div className="pagina">
      <section className="boas-vindas">
        <p className="sobrelinha">{data}</p>
        <h1 className="titulo-grande">{saudacao}, <em>{primeiroNome}</em>.</h1>
        <p className="lead">{texto}</p>
        <div className="boas-vindas-acoes">
          {botaoPrincipal}
          {botaoSecundario}
        </div>
      </section>

      <section className="numeros">{blocosNumeros}</section>

      <section className="secao">
        <div className="secao-cabeca">
          <h2>{tituloMeus}</h2>
          <button className="link-seta" onClick={function () { irPara(verTudo) }}>ver tudo →</button>
        </div>
        {listaMeus}
      </section>

      {secaoDescobrir}
    </div>
  )
}
