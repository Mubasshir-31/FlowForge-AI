import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { logout, token } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to={token ? '/dashboard' : '/about'} className="brand-link">
        <span className="brand-mark">F</span>
        <span>
          <strong>FlowForge AI</strong>
          <small>Workflow automation platform</small>
        </span>
      </Link>

      <div className="nav-actions">
        {token ? (
          <>
            <NavLink to="/dashboard" className="nav-link">
              Dashboard
            </NavLink>
            <NavLink to="/about" className="nav-link">
              About
            </NavLink>
            <button type="button" className="secondary-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/about" className="nav-link">
              About
            </NavLink>
            <NavLink to="/login" className="nav-link">
              Login
            </NavLink>
            <NavLink to="/register" className="nav-link cta-link">
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
