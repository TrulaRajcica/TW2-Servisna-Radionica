import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout, selectUser } from '../store/authSlice.js'

function Layout({ children }) {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)

  return (
    <div>
      <header>
        <nav aria-label="Glavna navigacija">
          <Link to="/devices">Uređaji</Link>
          <Link to="/clients">Klijenti</Link>

          {user ? (
            <>
              <span>Prijavljen: {user.name}</span>
              <button type="button" onClick={() => dispatch(logout())}>
                Odjava
              </button>
            </>
          ) : (
            <Link to="/login">Prijava</Link>
          )}
        </nav>
      </header>

      <main>{children}</main>

      <footer>
        <small>Servisna radionica - Tehnologije weba 2</small>
      </footer>
    </div>
  )
}

export default Layout