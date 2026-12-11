export function temArquivoLocal(aula) {
  if (aula.material && aula.material.caminho) {
    return true
  }
  return false
}

export function montarMaterial(aula, arquivo) {
  const resultado = { modo: 'nenhum', endereco: null }
  const material = aula.material
  if (!material) {
    return resultado
  }

  resultado.modo = material.modo

  if (material.modo === 'youtube') {
    resultado.endereco = material.embed
    return resultado
  }

  if (material.caminho) {
    if (arquivo && arquivo.aulaId === aula.id) {
      resultado.endereco = arquivo.endereco
    } else {
      resultado.modo = 'carregando'
    }
    return resultado
  }

  resultado.endereco = material.url
  return resultado
}

export const NOMES_TIPO = {
  texto: 'Leitura',
  video: 'Vídeo',
  audio: 'Áudio',
  imagem: 'Imagem'
}

export const TIPOS = ['texto', 'video', 'audio', 'imagem']

export const DICAS = {
  texto: 'Escreva o conteúdo da leitura.',
  video: 'Link do YouTube, de um .mp4 ou caminho bucket/video/arquivo.mp4',
  audio: 'Link de um áudio ou caminho bucket/audio/arquivo.mp3',
  imagem: 'Link de uma imagem ou caminho bucket/imagem/arquivo.png'
}
