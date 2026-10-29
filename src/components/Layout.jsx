import { Link } from 'react-router-dom'

function Layout({ children }) {
  return (
    <div>
      <header>
        <nav aria-label="Glavna navigacija">
          <Link to="/devices">Uređaji</Link>
        </nav>
      </header>

      <main>{children}</main>

      <footer>
        <small>Servisna radionica — Tehnologije weba 2</small>
      </footer>
    </div>
  )
}

export default Layout