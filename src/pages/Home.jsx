import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import gondiaLogo from '../assets/gondia1.jpg'
import heroImg from '../assets/home.jpeg'
import forestImg from '../assets/forest.jpg'
import waterfallImg from '../assets/waterfall.jpg'
import wildlifeImg from '../assets/wildlife.jpg'
import itiadohImg from '../assets/itiadoh.webp'
import kachargadImg from '../assets/kachargad.jpg'
import cozyStayImg from '../assets/pro2.jpeg'
import '../styles/stylehome.css'

const STATS = [
  { value: '10+', label: 'Forests & Eco Spots' },
  { value: '5+', label: 'Scenic Waterfalls' },
  { value: '3', label: 'Wildlife Sanctuaries' },
  { value: '1000+', label: 'Happy Visitors' },
]

const GALLERY = [
  { img: forestImg, caption: 'Forest Trails' },
  { img: waterfallImg, caption: 'Cascading Waterfalls' },
  { img: wildlifeImg, caption: 'Wildlife Safaris' },
  { img: itiadohImg, caption: 'Itiadoh Dam' },
  { img: cozyStayImg, caption: 'Cozy Stays' },
  { img: kachargadImg, caption: 'Kachargadh Caves' },
]

const SEASONS = [
  { emoji: '🌧️', title: 'Monsoon (Jul–Sep)', desc: 'Waterfalls are at their fullest — the best time for Godri, Hazrafall and Duglai.' },
  { emoji: '❄️', title: 'Winter (Oct–Feb)', desc: 'Cool, pleasant weather — ideal for wildlife safaris and forest treks.' },
  { emoji: '☀️', title: 'Summer (Mar–Jun)', desc: 'Great for lakes, boating and early-morning nature walks before the heat sets in.' },
]

const TESTIMONIALS = [
  { name: 'Ananya R.', place: 'Pune', quote: 'The Nagzira safari was unforgettable — spotted a tiger within the first hour! Everything about the trip felt effortless.' },
  { name: 'Rohit K.', place: 'Nagpur', quote: "Godri Waterfall during monsoon is breathtaking. We didn't expect a hidden gem this close to home." },
  { name: 'Sneha & Family', place: 'Mumbai', quote: 'Perfect weekend getaway — kids loved the fun park, and we loved the peaceful lakeside stay.' },
]

export default function Home() {
  return (
    <div className="gt-home">
      <Navbar
        logoImg={gondiaLogo}
        showSearch={false}
        links={[
          { to: '/', label: 'Home' },
          { to: '/about', label: 'About us' },
          { to: '/tourism', label: 'Tourism' },
          { to: '/hotel', label: 'Hotels' },
          { to: '#contact', label: 'Contact', hash: true },
        ]}
      />

      <div className="hero">
        <div className="hero-bg" style={{ backgroundImage: `url(${heroImg})` }} />
        <div className="overlay">
          <span className="hero-badge">Rice City of Maharashtra</span>
          <h1>Explore Gondia Tourism</h1>
          <p>Waterfalls, wildlife safaris and quiet green escapes — all within reach.</p>
          <div className="hero-actions">
            <Link to="/tourism">
              <button className="hero-btn-primary">Explore Now</button>
            </Link>
            <Link to="/hotel">
              <button className="hero-btn-secondary">Find a Stay</button>
            </Link>
          </div>
        </div>
      </div>

      <section className="stats-strip">
        {STATS.map((s) => (
          <div className="stat-item" key={s.label}>
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      <div className="about">
        <span className="section-tag">DISCOVER</span>
        <h2>Why Visit Gondia?</h2>

        <p id="hh1">
          Gondia is known for its forests, wildlife, lakes and scenic beauty.
          It offers visitors a peaceful environment and amazing natural
          attractions.
        </p>

        <div className="gallery">
          <div className="tour-card">
            <img
              src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"
              alt="About Gondia"
            />
            <div className="tour-content">
              <span className="card-tag">OUR STORY</span>
              <h2>The Soul of Gondia</h2>
              <p>
                Step into Maharashtra's Rice City, where dense forests meet
                warm local culture. We help you uncover the stories, people
                and hidden gems that make Gondia unforgettable.
              </p>
              <Link to="/about" className="card-cta">
                Meet Us <span className="arrow">→</span>
              </Link>
            </div>
          </div>

          <div className="tour-card reverse">
            <img
              src="https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=1200&q=80"
              alt="Where to go"
            />
            <div className="tour-content">
              <span className="card-tag">ADVENTURE AWAITS</span>
              <h2>Chart Your Next Adventure</h2>
              <p>
                Roaring waterfalls, prowling tigers, whispering forests and
                thrilling fun parks — your entire Gondia itinerary starts
                right here.
              </p>
              <Link to="/tourism" className="card-cta">
                Start Exploring <span className="arrow">→</span>
              </Link>
            </div>
          </div>

          <div className="tour-card">
            <img
              src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
              alt="Where to live"
            />
            <div className="tour-content">
              <span className="card-tag">REST & RECHARGE</span>
              <h2>Your Home Away From Home</h2>
              <p>
                From cozy budget stays to lakeside luxury resorts, find the
                perfect place to unwind after a day of jungle trails and
                waterfall chases.
              </p>
              <Link to="/hotel" className="card-cta">
                Find a Stay <span className="arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <section className="photo-strip">
        <span className="section-tag">GLIMPSES OF GONDIA</span>
        <h2>A Taste of What Awaits</h2>
        <div className="photo-grid">
          {GALLERY.map((g) => (
            <div className="photo-item" key={g.caption}>
              <img src={g.img} alt={g.caption} loading="lazy" />
              <span>{g.caption}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="season-section">
        <span className="section-tag">PLAN AHEAD</span>
        <h2>Best Time to Visit</h2>
        <div className="season-grid">
          {SEASONS.map((s) => (
            <div className="season-card" key={s.title}>
              <div className="season-emoji">{s.emoji}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="testimonial-section">
        <span className="section-tag">TRAVELLER STORIES</span>
        <h2>What Visitors Are Saying</h2>
        <div className="testimonial-grid">
          {TESTIMONIALS.map((t) => (
            <div className="testimonial-card" key={t.name}>
              <p className="testimonial-quote">"{t.quote}"</p>
              <div className="testimonial-author">
                <span className="testimonial-name">{t.name}</span>
                <span className="testimonial-place">{t.place}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-inner">
          <div className="contact-text">
            <span className="section-tag light">GET IN TOUCH</span>
            <h2>Plan Your Gondia Trip With Us</h2>
            <p>
              Have questions about routes, permits or the best season to
              visit? Reach out and we'll help you plan the perfect trip.
            </p>
          </div>
          <div className="contact-details">
            <div className="contact-item">
              <span className="contact-icon">📍</span>
              <div>
                <h4>Address</h4>
                <p>Gondia, Maharashtra, India</p>
              </div>
            </div>
            <div className="contact-item">
              <span className="contact-icon">📞</span>
              <div>
                <h4>Phone</h4>
                <p>+91 98765 43210</p>
              </div>
            </div>
            <div className="contact-item">
              <span className="contact-icon">✉️</span>
              <div>
                <h4>Email</h4>
                <p>hello@gondiatourism.in</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Gondia Tourism</h3>
            <p>
              Explore the beauty of nature, wildlife, lakes and tourist
              attractions in Gondia.
            </p>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <p>
              <Link to="/">Home</Link>
            </p>
            <p>
              <Link to="/about">About</Link>
            </p>
            <p>
              <Link to="/tourism">Tourism</Link>
            </p>
            <p>
              <a href="#contact">Contact</a>
            </p>
          </div>

          <div className="footer-section">
            <h3>Popular Attractions</h3>
            <p>Navegaon National Park</p>
            <p>Nagzira Wildlife Sanctuary</p>
            <p>Kachargadh Caves</p>
            <p>Itiadoh Dam</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 Gondia Tourism. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  )
}
