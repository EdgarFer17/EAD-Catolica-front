export function irPara(caminho) {
  window.location.href = caminho
}

export function partesDoEndereco() {
  const partes = []
  const pedacos = window.location.pathname.split('/')
  for (let i = 0; i < pedacos.length; i++) {
    if (pedacos[i] !== '') {
      partes.push(pedacos[i])
    }
  }
  return partes
}

export function guardarAviso(texto) {
  sessionStorage.setItem('ead_aviso', texto)
}

export function mostrarAviso(texto, tipo) {
  const caixa = document.createElement('div')
  caixa.className = 'aviso aviso-' + tipo
  const marca = document.createElement('span')
  marca.className = 'aviso-marca'
  caixa.appendChild(marca)
  caixa.appendChild(document.createTextNode(texto))
  document.body.appendChild(caixa)
  setTimeout(function () {
    caixa.remove()
  }, 4300)
}

export function nomeDaTrilha(trilhas, id) {
  for (let i = 0; i < trilhas.length; i++) {
    if (trilhas[i].id === id) {
      return trilhas[i].nome
    }
  }
  return ''
}

export function inscricaoDoCurso(inscricoes, cursoId) {
  for (let i = 0; i < inscricoes.length; i++) {
    if (inscricoes[i].curso_id === cursoId) {
      return inscricoes[i]
    }
  }
  return null
}

export function iniciais(nome) {
  if (!nome) {
    return '?'
  }
  const partes = nome.trim().split(' ')
  let texto = partes[0].charAt(0)
  if (partes.length > 1) {
    texto = texto + partes[partes.length - 1].charAt(0)
  }
  return texto.toUpperCase()
}

export function nomesDosProfessores(curso) {
  if (!curso.professores || curso.professores.length === 0) {
    return 'Sem professor'
  }
  let texto = ''
  for (let i = 0; i < curso.professores.length; i++) {
    if (i > 0) {
      texto = texto + ', '
    }
    texto = texto + curso.professores[i].nome
  }
  return texto
}

export function doisDigitos(numero) {
  if (numero < 10) {
    return '0' + numero
  }
  return '' + numero
}
