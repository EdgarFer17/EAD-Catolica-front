const BACKEND = 'http://127.0.0.1:5000'

export default {
  esbuild: { jsx: 'automatic' },
  server: {
    port: 5173,
    proxy: {
      '^/(login|cadastro|sair)$': BACKEND,
      '^/(graduacao|aluno|professor|trilha|curso|conteudo|inscricao)(/.*)?$': BACKEND
    }
  }
}
