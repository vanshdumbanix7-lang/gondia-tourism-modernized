import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import SeoHead from '../components/SeoHead.jsx'
import FaqSection from '../components/FaqSection.jsx'
import { buildFaqSchema } from '../data/gondiaFaq.js'
import '../styles/about.css'

export default function About() {
  return (
    <section className="gt-about">
      <SeoHead
        title="About Gondia Tourism"
        description="Learn about Gondia, the Rice City of Maharashtra — its forests, Navegaon National Park, wildlife sanctuaries, lakes, and responsible eco-tourism mission."
        path="/about"
        schema={[
          {
            '@context': 'https://schema.org',
            '@type': 'TouristDestination',
            name: 'Gondia, Maharashtra',
            description: 'Gondia is a forested district in northeastern Maharashtra known as the Rice City of Maharashtra, home to Navegaon National Park, Nagzira Wildlife Sanctuary, waterfalls, and lakes.',
            touristType: ['Eco-tourism', 'Wildlife', 'Nature', 'Family travel'],
          },
          buildFaqSchema(),
        ]}
      />
      <Navbar
        links={[
          { to: '/', label: 'Home' },
          { to: '/about', label: 'About' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/events', label: 'Events' },
          { to: '/hotel', label: 'Hotels' },
        ]}
      />

      <div className="about">
      <div className="content">
        <h1>
          <span>About Gondia Tourism</span>
        </h1>

        <h3>Nature • Wildlife • Adventure</h3>

        <p>
          Gondia, known as the "Rice City of Maharashtra", is a paradise for
          nature lovers. Surrounded by lush forests, serene lakes and
          beautiful waterfalls, Gondia offers unforgettable experiences. From
          Navegaon National Park to fun parks, wildlife sanctuaries and
          scenic picnic spots, Gondia is a perfect destination for tourism
          and adventure.
        </p>

        <div className="stats">
          <div>
            <h2>20+</h2>
            <p>Tourist Places</p>
          </div>

          <div>
            <h2>5+</h2>
            <p>Fun Parks</p>
          </div>

          <div>
            <h2>50K+</h2>
            <p>Visitors</p>
          </div>
        </div>
      </div>

      <div className="image">
        <img src="https://crrhospitality.com/wp-content/uploads/2023/12/nature-based-tourism-1024x585.jpg" alt="Nature based tourism" />
      </div>
      </div>

      <section className="vm-section">
        <div className="vm-card">
          <div className="vm-icon">🎯</div>
          <h2>Our Vision</h2>
          <p>
            To make Gondia one of Maharashtra's most loved eco-tourism
            destinations, where every traveller experiences the beauty of
            untouched forests, wildlife and rural culture responsibly and
            sustainably.
          </p>
        </div>

        <div className="vm-card">
          <div className="vm-icon">🚀</div>
          <h2>Our Mission</h2>
          <p>
            To connect visitors with trusted local guides, accommodations
            and experiences — making it simple to discover waterfalls,
            wildlife sanctuaries, nature trails and family attractions
            across Gondia.
          </p>
        </div>
      </section>

      <section className="deliver-section">
        <h2>What We Deliver</h2>
        <p className="deliver-sub">
          We're committed to making every trip to Gondia easy, safe and
          memorable.
        </p>

        <div className="deliver-grid">
          <div className="deliver-item">
            <div className="deliver-icon">🗺️</div>
            <h3>Curated Destinations</h3>
            <p>Hand-picked waterfalls, sanctuaries, forests and fun parks, all verified for quality and safety.</p>
          </div>
          <div className="deliver-item">
            <div className="deliver-icon">🏨</div>
            <h3>Trusted Stays</h3>
            <p>A range of hotels and resorts to suit every budget, from cozy inns to lakeside retreats.</p>
          </div>
          <div className="deliver-item">
            <div className="deliver-icon">🌱</div>
            <h3>Responsible Tourism</h3>
            <p>We promote eco-friendly travel that protects Gondia's forests and wildlife for generations to come.</p>
          </div>
          <div className="deliver-item">
            <div className="deliver-icon">💬</div>
            <h3>Local Insight</h3>
            <p>Honest, up-to-date guidance from people who know Gondia, so you spend less time planning and more time exploring.</p>
          </div>
        </div>
      </section>

      <FaqSection />

      <Footer text="© 2026 Gondia Tourism | About Us" />
    </section>
  )
}
