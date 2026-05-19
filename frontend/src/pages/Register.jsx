import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import Navbar from '../components/Navbar'

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsSubmitting(true)

    try {
      await api.post('/api/auth/register', formData)
      setMessage('Registration successful. Redirecting to login...')
      toast.success('Registration successful')
      setTimeout(() => navigate('/login'), 800)
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Could not register.'
      setError(errorMessage)
      toast.error('Registration failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-shell">
      <Navbar />
      <section className="auth-page">
        <div className="auth-card">
          <div className="eyebrow">Start Building</div>
          <h1>Register</h1>
          <p>Create your FlowForge AI account.</p>

          {error && <div className="alert">{error}</div>}
          {message && <div className="success">{message}</div>}

          <form onSubmit={handleSubmit}>
            <label>
              Username
              <input
                name="username"
                value={formData.username}
                onChange={handleChange}
                minLength="3"
                required
              />
            </label>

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
                minLength="8"
                required
              />
            </label>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Registering...' : 'Register'}
            </button>
          </form>

          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default Register
