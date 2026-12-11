import { guardarAviso } from './utilidades.js'

export async function pedir(metodo, caminho, corpo) {
  const opcoes = {
    method: metodo,
    headers: { 'Accept': 'application/json' }
  }

  const token = localStorage.getItem('ead_token')
  if (token) {
    opcoes.headers['Authorization'] = 'Bearer ' + token
  }

  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json'
    opcoes.body = JSON.stringify(corpo)
  }

  let resposta
  try {
    resposta = await fetch(caminho, opcoes)
  } catch (erro) {
    throw new Error('Não foi possível falar com o servidor.')
  }

  let dados = null
  try {
    dados = await resposta.json()
  } catch (erro) {
    dados = null
  }

  if (resposta.status === 401 && caminho !== '/login') {
    salvarUsuario(null)
    guardarAviso('Sua sessão expirou. Entre novamente.')
    window.location.href = '/entrar'
  }

  if (!resposta.ok) {
    let mensagem = 'Algo deu errado (erro ' + resposta.status + ').'
    if (dados && dados.mensagem) {
      mensagem = dados.mensagem
    }
    const falha = new Error(mensagem)
    falha.status = resposta.status
    throw falha
  }

  return dados
}

export async function baixarMaterial(aulaId) {
  const opcoes = { headers: {} }
  const token = localStorage.getItem('ead_token')
  if (token) {
    opcoes.headers['Authorization'] = 'Bearer ' + token
  }
  const resposta = await fetch('/conteudo/' + aulaId + '/material', opcoes)
  if (!resposta.ok) {
    throw new Error('Não foi possível abrir o arquivo da aula.')
  }
  const arquivo = await resposta.blob()
  return URL.createObjectURL(arquivo)
}

export function lerUsuarioSalvo() {
  const texto = localStorage.getItem('ead_usuario')
  if (!texto) {
    return null
  }
  try {
    return JSON.parse(texto)
  } catch (erro) {
    return null
  }
}

export function salvarUsuario(usuario) {
  if (usuario === null) {
    localStorage.removeItem('ead_usuario')
    localStorage.removeItem('ead_token')
    return
  }
  localStorage.setItem('ead_usuario', JSON.stringify({
    id: usuario.id,
    nome: usuario.nome,
    perfil: usuario.perfil
  }))
  if (usuario.token) {
    localStorage.setItem('ead_token', usuario.token)
  }
}
