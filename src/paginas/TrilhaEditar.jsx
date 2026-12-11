import { useState } from 'react'
import { pedir, lerUsuarioSalvo } from '../api.js'
import { irPara, guardarAviso, mostrarAviso, partesDoEndereco } from '../utilidades.js'
import Carregando from '../components/Carregando.jsx'

export default function TrilhaEditar() {
  const [trilha, setTrilha] = useState(null)
  const [graduacoes, setGraduacoes] = useState([])
  const [pediu, setPediu] = useState(false)
  const [nome, setNome] = useState('')
  const [marcadas, setMarcadas] = useState([])
  const [salvando, setSalvando] = useState(false)

  const usuario = lerUsuarioSalvo()
  const trilhaId = Number(partesDoEndereco()[1])

  async function carregar() {
    try {
      const professor = await pedir('GET', '/professor/' + usuario.id)
      setGraduacoes(professor.graduacoes)

      const dados = await pedir('GET', '/trilha/' + trilhaId)
      setNome(dados.nome)
      const ids = []
      for (let i = 0; i < dados.graduacoes.length; i++) {
        ids.push(dados.graduacoes[i].id)
      }
      setMarcadas(ids)
      setTrilha(dados)
    } catch (erro) {
      mostrarAviso(erro.message, 'erro')
    }
  }

  if (!pediu) {
    setPediu(true)
    carregar()
  }

  if (trilha === null) {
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
      await pedir('PUT', '/trilha/' + trilhaId, { nome: nome.trim(), graduacao_ids: marcadas })
      guardarAviso('Trilha atualizada.')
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
          <p className="sobrelinha">Editar trilha</p>
          <h1 className="titulo-grande">{trilha.nome}</h1>
        </div>
      </header>

      <form className="formulario" onSubmit={salvar}>
        <fieldset>
          <legend>Nome</legend>
          <label className="campo">
            <span>Nome da trilha</span>
            <input value={nome} onChange={function (e) { setNome(e.target.value) }} />
          </label>
        </fieldset>

        <fieldset>
          <legend>Graduações</legend>
          <p className="dica">Só aparecem as graduações em que você leciona. Se a trilha já tiver cursos, as graduações não podem mudar.</p>
          <div className="opcoes">{opcoes}</div>
        </fieldset>

        <div className="form-rodape">
          <button type="button" className="botao botao-linha" onClick={function () { irPara('/trilhas') }}>Cancelar</button>
          <button className="botao botao-cheio" disabled={salvando}>
            {girando}
            Salvar trilha
          </button>
        </div>
      </form>
    </div>
  )
}
