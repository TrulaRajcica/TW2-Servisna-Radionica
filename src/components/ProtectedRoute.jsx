import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuthStatus, selectIsLoggedIn } from '../store/authSlice.js'

function ProtectedRoute({ children }) {
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const status = useSelector(selectAuthStatus)
  const location = useLocation()

  if (status === 'loading') {
    return <p>Provjera prijave…</p>
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return children
}

export default ProtectedRoute