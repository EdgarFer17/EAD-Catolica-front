import { useState } from 'react'
import { pedir, lerUsuarioSalvo, salvarUsuario } from '../api.js'
import { irPara, iniciais, partesDoEndereco } from '../utilidades.js'

export default function Topo() {
  const [menuAberto, setMenuAberto] = useState(false)

  const usuario = lerUsuarioSalvo()
  const professor = usuario.perfil === 'professor'

  let links = []
  if (professor) {
    links = [
      { caminho: '/', texto: 'Início' },
      { caminho: '/cursos', texto: 'Meus cursos' },
      { caminho: '/trilhas', texto: 'Trilhas' },
      { caminho: '/alunos', texto: 'Alunos' }
    ]
  } else {
    links = [
      { caminho: '/', texto: 'Início' },
      { caminho: '/cursos', texto: 'Catálogo' },
      { caminho: '/meus-cursos', texto: 'Meus estudos' },
      { caminho: '/trilhas', texto: 'Trilhas' }
    ]
  }

  const partes = partesDoEndereco()
  let marcado = '/'
  if (partes.length > 0) {
    marcado = '/' + partes[0]
  }

  async function sair() {
    try {
      await pedir('POST', '/sair', {})
    } catch (erro) {
    }
    salvarUsuario(null)
    irPara('/entrar')
  }

  const botoes = []
  for (let i = 0; i < links.length; i++) {
    const link = links[i]
    let classe = 'nav-link'
    if (link.caminho === marcado) {
      classe = 'nav-link ativo'
    }
    botoes.push(
      <button key={link.caminho} className={classe} onClick={function () { irPara(link.caminho) }}>
        {link.texto}
      </button>
    )
  }

  let classeNav = 'nav'
  let classeHamburguer = 'hamburguer'
  if (menuAberto) {
    classeNav = 'nav aberta'
    classeHamburguer = 'hamburguer aberto'
  }

  let classeAvatar = 'avatar'
  if (marcado === '/perfil') {
    classeAvatar = 'avatar ativo'
  }

  let cargo = 'Aluno'
  if (professor) {
    cargo = 'Professor'
  }

  const primeiroNome = usuario.nome.split(' ')[0]

  return (
    <header className="topo">
      <div className="topo-dentro">
        <button className="marca" onClick={function () { irPara('/') }}>
          <img src="/logo.png" alt="" />
          <span>
            <b>Católica</b>
            <small>ead</small>
          </span>
        </button>

        <nav className={classeNav}>
          {botoes}
          <button className="nav-link so-celular" onClick={function () { irPara('/perfil') }}>Meu perfil</button>
          <button className="nav-link so-celular" onClick={sair}>Sair</button>
        </nav>

        <div className="topo-usuario">
          <button className={classeAvatar} onClick={function () { irPara('/perfil') }} title="Meu perfil">
            {iniciais(usuario.nome)}
          </button>
          <div className="topo-quem">
            <b>{primeiroNome}</b>
            <small>{cargo}</small>
          </div>
          <button className="botao-sair" onClick={sair}>Sair</button>
          <button className={classeHamburguer} onClick={function () { setMenuAberto(!menuAberto) }} aria-label="Menu">
            <span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  )
}
