import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import '../styles/notfound.css'

export default function NotFound() {
  return (
    <div className="gt-notfound">
      <SeoHead title="Page Not Found" description="The page you requested could not be found on Gondia Tourism." path="/404" noindex />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <div className="notfound-main">
        <span className="notfound-code">404</span>
        <h1>This trail doesn't exist</h1>
        <p>The page you're looking for may have moved, or the link might be broken.</p>
        <div className="notfound-actions">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/tourism" className="btn-secondary">Explore Tourism</Link>
        </div>
      </div>

      <Footer text="© 2026 Gondia Tourism" />
    </div>
  )
}
