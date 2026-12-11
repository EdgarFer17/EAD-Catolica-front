import { useState } from 'react'
import { pedir } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, partesDoEndereco } from '../utilidades.js'
import { NOMES_TIPO, TIPOS, DICAS } from '../material.js'
import Carregando from '../components/Carregando.jsx'

export default function AulaEditar() {
  const [curso, setCurso] = useState(null)
  const [aula, setAula] = useState(null)
  const [pediu, setPediu] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [tipo, setTipo] = useState('video')
  const [ordem, setOrdem] = useState(1)
  const [texto, setTexto] = useState('')
  const [url, setUrl] = useState('')
  const [salvando, setSalvando] = useState(false)

  const partes = partesDoEndereco()
  const cursoId = Number(partes[1])
  const aulaId = Number(partes[3])

  async function carregar() {
    try {
      setCurso(await pedir('GET', '/curso/' + cursoId))
      const dados = await pedir('GET', '/conteudo/' + aulaId)
      setNome(dados.nome)
      setTipo(dados.tipo)
      setOrdem(dados.ordem)
      if (dados.descricao) {
        setDescricao(dados.descricao)
      }
      if (dados.texto) {
        setTexto(dados.texto)
      }
      if (dados.url) {
        setUrl(dados.url)
      }
      setAula(dados)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  if (!pediu) {
    setPediu(true)
    carregar()
  }

  if (aula === null) {
    return <Carregando />
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (nome.trim() === '') {
      mostrarAviso('Dê um nome à aula.', 'erro')
      return
    }
    if (tipo === 'texto' && texto.trim() === '') {
      mostrarAviso('Escreva o texto da aula.', 'erro')
      return
    }
    if (tipo !== 'texto' && url.trim() === '') {
      mostrarAviso('Informe o link ou caminho do material.', 'erro')
      return
    }
    const numeroOrdem = parseInt(ordem, 10)
    if (isNaN(numeroOrdem) || numeroOrdem < 0) {
      mostrarAviso('A ordem deve ser um número igual ou maior que zero.', 'erro')
      return
    }

    let urlFinal = url.trim()
    if (tipo === 'texto' && urlFinal === '') {
      urlFinal = null
    }

    const corpo = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      curso_id: cursoId,
      tipo: tipo,
      ordem: numeroOrdem,
      texto: texto,
      url: urlFinal
    }

    setSalvando(true)
    try {
      await pedir('PUT', '/conteudo/' + aulaId, corpo)
      guardarAviso('Aula atualizada.')
      irPara('/cursos/' + cursoId)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
      setSalvando(false)
    }
  }

  const botoesTipo = []
  for (let i = 0; i < TIPOS.length; i++) {
    const item = TIPOS[i]
    let classe = 'tipo'
    if (tipo === item) {
      classe = 'tipo ativo'
    }
    botoesTipo.push(
      <button type="button" key={item} className={classe} onClick={function () { setTipo(item) }}>
        <span className={'tipo-icone tipo-' + item}></span>
        {NOMES_TIPO[item]}
      </button>
    )
  }

  let campoMaterial = null
  if (tipo === 'texto') {
    campoMaterial = (
      <label className="campo surgir" key="texto">
        <span>Texto da aula</span>
        <textarea rows="10" value={texto} onChange={function (e) { setTexto(e.target.value) }} placeholder={DICAS.texto}></textarea>
      </label>
    )
  } else {
    campoMaterial = (
      <label className="campo surgir" key="url">
        <span>Material ({NOMES_TIPO[tipo].toLowerCase()})</span>
        <input value={url} onChange={function (e) { setUrl(e.target.value) }} placeholder={DICAS[tipo]} />
        <small className="dica">{DICAS[tipo]}</small>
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
          <p className="sobrelinha">Editar aula</p>
          <h1 className="titulo-grande">{aula.nome}</h1>
        </div>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <fieldset>
          <legend>Formato</legend>
          <div className="tipos">{botoesTipo}</div>
        </fieldset>

        <fieldset>
          <legend>Conteúdo</legend>
          <div className="duas-colunas largura-variada">
            <label className="campo">
              <span>Título da aula</span>
              <input value={nome} onChange={function (e) { setNome(e.target.value) }} />
            </label>
            <label className="campo">
              <span>Ordem</span>
              <input type="number" min="0" value={ordem} onChange={function (e) { setOrdem(e.target.value) }} />
            </label>
          </div>
          <label className="campo">
            <span>Resumo</span>
            <input value={descricao} onChange={function (e) { setDescricao(e.target.value) }} placeholder="Uma frase sobre o que será visto" />
          </label>
          {campoMaterial}
        </fieldset>

        <div className="form-rodape">
          <button type="button" className="botao botao-linha" onClick={function () { irPara('/cursos/' + cursoId) }}>Cancelar</button>
          <button className="botao botao-cheio" disabled={salvando}>
            {girando}
            Salvar aula
          </button>
        </div>
      </form>
    </div>
  )
}
