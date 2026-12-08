import Navbar from '../components/Navbar.jsx'
import SeoHead from '../components/SeoHead.jsx'
import '../styles/stylehome.css'

export default function Services() {
  return (
    <div className="gt-home">
      <SeoHead
        title="Our Services"
        description="Explore hotel stays, tourist attractions, and family fun parks in Gondia, Maharashtra."
        path="/services"
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/services', label: 'Services' },
        ]}
      />

      <h1 style={{ textAlign: 'center', marginTop: '40px' }}>Our Services</h1>

      <div className="services">
        <div className="card">
          <h3>🏨 Hotels</h3>
          <p>Comfortable stays for tourists.</p>
        </div>

        <div className="card">
          <h3>📍 Tourist Places</h3>
          <p>Discover beautiful attractions.</p>
        </div>

        <div className="card">
          <h3>🎢 Fun Parks</h3>
          <p>Enjoy water parks and adventure parks with family and friends.</p>
        </div>
      </div>
    </div>
  )
}
