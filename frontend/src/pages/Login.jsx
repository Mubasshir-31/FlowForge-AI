import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await api.post('/api/auth/login', formData)
      login(response.data.access_token)
      toast.success('Login successful')
      navigate('/dashboard')
    } catch (err) {
      const message = err.response?.data?.detail || 'Could not log in.'
      setError(message)
      toast.error('Login failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-shell">
      <Navbar />
      <section className="auth-page">
        <div className="auth-card">
          <div className="eyebrow">Welcome Back</div>
          <h1>Login</h1>
          <p>Access your FlowForge AI dashboard.</p>

          {error && <div className="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </label>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p>
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login
