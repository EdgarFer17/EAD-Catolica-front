export default function LadoEntrada() {
  return (
    <section className="entrada-marca">
      <div className="raios">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div className="entrada-marca-topo">
        <img src="/logo.png" alt="" className="entrada-logo" />
        <span className="selo-texto">EAD · Faculdade Católica da Paraíba</span>
      </div>

      <div className="entrada-chamada">
        <p className="sobrelinha">Ensino a distância</p>
        <h1>
          Estude no seu tempo,<br />
          <span className="destaque-ouro">com a tradição</span><br />
          de quem forma pessoas.
        </h1>
        <p className="entrada-texto">
          Cursos organizados em trilhas, aulas em vídeo, áudio e texto,
          e professores que acompanham você de perto.
        </p>
      </div>

      <ul className="entrada-lista">
        <li><b>01</b> Trilhas por graduação</li>
        <li><b>02</b> Aulas em vários formatos</li>
        <li><b>03</b> Inscrição em um clique</li>
      </ul>
    </section>
  )
}
