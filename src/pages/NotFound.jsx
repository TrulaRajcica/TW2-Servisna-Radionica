import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div>
      <h1>Stranica ne postoji</h1>
      <p>Tražena adresa nije pronađena.</p>
      <Link to="/devices">Natrag na popis uređaja</Link>
    </div>
  )
}

export default NotFound