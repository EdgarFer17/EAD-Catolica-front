export default function Aviso() {
  const texto = sessionStorage.getItem('ead_aviso')
  if (texto === null) {
    return null
  }
  sessionStorage.removeItem('ead_aviso')

  return (
    <div className="aviso aviso-sucesso">
      <span className="aviso-marca"></span>
      {texto}
    </div>
  )
}
