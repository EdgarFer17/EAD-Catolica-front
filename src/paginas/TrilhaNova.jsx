import { useState } from 'react'
import { pedir, lerUsuarioSalvo } from '../api.js'
import { irPara, guardarAviso, mostrarAviso } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function TrilhaNova() {
  const [graduacoes, setGraduacoes] = useState([])
  const [pediu, setPediu] = useState(false)
  const [carregou, setCarregou] = useState(false)
  const [nome, setNome] = useState('')
  const [marcadas, setMarcadas] = useState([])
  const [salvando, setSalvando] = useState(false)

  const usuario = lerUsuarioSalvo()

  async function carregar() {
    try {
      const professor = await pedir('GET', '/professor/' + usuario.id)
      setGraduacoes(professor.graduacoes)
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

  function estaMarcada(id) {
    for (let i = 0; i < marcadas.length; i++) {
      if (marcadas[i] === id) {
        return true
      }
    }
    return false
  }

  function alternar(id) {
    const nova = []
    for (let i = 0; i < marcadas.length; i++) {
      if (marcadas[i] !== id) {
        nova.push(marcadas[i])
      }
    }
    if (!estaMarcada(id)) {
      nova.push(id)
    }
    setMarcadas(nova)
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (nome.trim() === '') {
      mostrarAviso('Dê um nome à trilha.', 'erro')
      return
    }
    if (marcadas.length === 0) {
      mostrarAviso('Marque pelo menos uma graduação.', 'erro')
      return
    }

    setSalvando(true)
    try {
      const resposta = await pedir('POST', '/trilha/', { nome: nome.trim(), graduacao_ids: marcadas })
      guardarAviso(resposta.mensagem)
      irPara('/trilhas')
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
      setSalvando(false)
    }
  }

  const opcoes = []
  for (let i = 0; i < graduacoes.length; i++) {
    const graduacao = graduacoes[i]
    const marcada = estaMarcada(graduacao.id)
    let classe = 'opcao'
    if (marcada) {
      classe = 'opcao marcada'
    }
    opcoes.push(
      <label key={graduacao.id} className={classe}>
        <input type="checkbox" checked={marcada} onChange={function () { alternar(graduacao.id) }} />
        <span className="opcao-caixa"></span>
        <span>{graduacao.nome}</span>
      </label>
    )
  }

  let girando = null
  if (salvando) {
    girando = <span className="girando"></span>
  }

  return (
    <div className="pagina pagina-estreita">
      <button className="voltar" onClick={function () { irPara('/trilhas') }}>← Trilhas</button>
      <header className="cabeca-pagina">
        <div>
          <p className="sobrelinha">Nova trilha</p>
          <h1 className="titulo-grande">Organize um caminho de estudo</h1>
        </div>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <fieldset>
          <legend>Nome</legend>
          <label className="campo">
            <span>Nome da trilha</span>
            <input value={nome} onChange={function (e) { setNome(e.target.value) }} placeholder="Ex.: Desenvolvimento Web" />
          </label>
        </fieldset>

        <fieldset>
          <legend>Graduações</legend>
          <p className="dica">Só aparecem as graduações em que você leciona.</p>
          <div className="opcoes">{opcoes}</div>
        </fieldset>

        <div className="form-rodape">
          <button type="button" className="botao botao-linha" onClick={function () { irPara('/trilhas') }}>Cancelar</button>
          <button className="botao botao-cheio" disabled={salvando}>
            {girando}
            Criar trilha
          </button>
        </div>
      </form>
    </div>
  )
}
