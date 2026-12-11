import { lerUsuarioSalvo } from './api.js'
import { partesDoEndereco } from './utilidades.js'
import Topo from './components/Topo.jsx'
import Rodape from './components/Rodape.jsx'
import Aviso from './components/Aviso.jsx'
import Entrar from './paginas/Entrar.jsx'
import CriarConta from './paginas/CriarConta.jsx'
import Inicio from './paginas/Inicio.jsx'
import Cursos from './paginas/Cursos.jsx'
import Curso from './paginas/Curso.jsx'
import CursoNovo from './paginas/CursoNovo.jsx'
import CursoEditar from './paginas/CursoEditar.jsx'
import AulaNova from './paginas/AulaNova.jsx'
import AulaEditar from './paginas/AulaEditar.jsx'
import MeusCursos from './paginas/MeusCursos.jsx'
import Trilhas from './paginas/Trilhas.jsx'
import TrilhaNova from './paginas/TrilhaNova.jsx'
import TrilhaEditar from './paginas/TrilhaEditar.jsx'
import Alunos from './paginas/Alunos.jsx'
import Perfil from './paginas/Perfil.jsx'
import NaoEncontrada from './paginas/NaoEncontrada.jsx'

export default function App() {
  const usuario = lerUsuarioSalvo()
  const caminho = window.location.pathname
  const partes = partesDoEndereco()

  if (usuario === null) {
    if (caminho === '/criar-conta') {
      return (
        <div>
          <CriarConta />
          <Aviso />
        </div>
      )
    }
    if (caminho !== '/entrar') {
      window.history.replaceState(null, '', '/entrar')
    }
    return (
      <div>
        <Entrar />
        <Aviso />
      </div>
    )
  }

  if (caminho === '/entrar' || caminho === '/criar-conta') {
    window.history.replaceState(null, '', '/')
  }

  let pagina = <NaoEncontrada />

  if (window.location.pathname === '/') {
    pagina = <Inicio />
  } else if (partes[0] === 'cursos') {
    if (partes.length === 1) {
      pagina = <Cursos />
    } else if (partes[1] === 'novo') {
      pagina = <CursoNovo />
    } else if (partes.length === 2) {
      pagina = <Curso />
    } else if (partes[2] === 'editar') {
      pagina = <CursoEditar />
    } else if (partes[2] === 'aulas' && partes[3] === 'nova') {
      pagina = <AulaNova />
    } else if (partes[2] === 'aulas' && partes[4] === 'editar') {
      pagina = <AulaEditar />
    }
  } else if (partes[0] === 'meus-cursos') {
    pagina = <MeusCursos />
  } else if (partes[0] === 'trilhas') {
    if (partes.length === 1) {
      pagina = <Trilhas />
    } else if (partes[1] === 'nova') {
      pagina = <TrilhaNova />
    } else if (partes[2] === 'editar') {
      pagina = <TrilhaEditar />
    }
  } else if (partes[0] === 'alunos') {
    pagina = <Alunos />
  } else if (partes[0] === 'perfil') {
    pagina = <Perfil />
  }

  return (
    <div className="app">
      <Topo />
      <main className="palco">
        {pagina}
      </main>
      <Rodape />
      <Aviso />
    </div>
  )
}
