import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { API_URL, setAuth } from '../utils/auth.js'
import SeoHead from '../components/SeoHead.jsx'
import '../styles/sign.css'

export default function SignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'
  const [form, setForm] = useState({ email: '', password: '' })
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.email || !form.password) {
      setError('Please enter both email and password.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (data.success) {
        setAuth({ token: data.token, user: data.user })
        navigate(data.user?.isAdmin ? '/admin' : redirectTo, { replace: true })
      } else {
        setError(data.message || 'Login failed. Please check your credentials.')
      }
    } catch (err) {
      setError('Could not reach the server. Is the backend running on port 5200?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="gt-sign">
      <SeoHead title="Sign In" description="Sign in to your Gondia Tourism traveller account." path="/signin" noindex />
      <h1>Welcome Back</h1>

      <form className="container" onSubmit={handleSubmit}>
        <h2>Sign In</h2>
        <hr />

        {error && <p className="form-error">{error}</p>}

        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
        />
        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
        />

        <label className="remember-row">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          Remember me
        </label>

        <p>
          <u>Forgot Password?</u>
        </p>

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <hr />

        <h3>New User?</h3>

        <Link to="/signup">
          <button type="button" className="btn">
            Create Account
          </button>
        </Link>
      </form>
    </div>
  )
}
