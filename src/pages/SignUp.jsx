import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { API_URL, setAuth } from '../utils/auth.js'
import SeoHead from '../components/SeoHead.jsx'
import '../styles/sign.css'

export default function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    tourists: '',
    destination: '',
    travelDate: '',
    password: '',
    confirmPassword: '',
  })
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.email || !form.password) {
      setError('Email and password are required.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!agreed) {
      setError('Please accept the terms and conditions to continue.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (data.success) {
        setSuccess('Account created! Taking you to your dashboard...')
        if (data.token) {
          setAuth({ token: data.token, user: data.user })
          setTimeout(() => navigate('/dashboard'), 900)
        } else {
          setTimeout(() => navigate('/signin'), 1200)
        }
      } else {
        setError(data.message || 'Could not create account.')
      }
    } catch (err) {
      setError('Could not reach the server. Is the backend running on port 5200?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="gt-sign">
      <SeoHead title="Create Account" description="Create a Gondia Tourism traveller account to save places and plan trips." path="/signup" noindex />
      <h1>Create Your Account</h1>

      <form className="container" onSubmit={handleSubmit}>
        <h2>Sign Up</h2>
        <hr />

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <div className="name-box">
          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={form.firstName}
            onChange={handleChange}
          />
          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={form.lastName}
            onChange={handleChange}
          />
        </div>

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
        />
        <input
          type="number"
          name="tourists"
          placeholder="No. of Tourists"
          min="1"
          value={form.tourists}
          onChange={handleChange}
        />

        <select name="destination" value={form.destination} onChange={handleChange}>
          <option value="">Preferred Destination</option>
          <option value="waterfalls">Waterfalls</option>
          <option value="nature-wildlife">Rich Nature and Wildlife</option>
          <option value="funparks">Family Fun & Fun Parks</option>
          <option value="hotels">Hotels & Stays</option>
        </select>

        <input
          type="date"
          name="travelDate"
          placeholder="Planned Travel Date"
          value={form.travelDate}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Create Password"
          value={form.password}
          onChange={handleChange}
        />
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={form.confirmPassword}
          onChange={handleChange}
        />

        <label className="remember-row">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          I agree to the Terms & Conditions
        </label>

        <hr />

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Creating account...' : 'Submit'}
        </button>

        <p className="switch-row">
          Already have an account? <Link to="/signin">Sign In</Link>
        </p>
      </form>
    </div>
  )
}
