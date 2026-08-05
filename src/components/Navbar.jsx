import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getUser, isAuthenticated, clearAuth, AUTH_EVENT } from '../utils/auth.js'
import '../styles/navbar.css'

/**
 * Reusable navbar used across pages.
 * @param {string} [logoImg] - optional logo image (only Home uses one)
 * @param {boolean} [showSearch] - whether to show the search bar
 * @param {{to: string, label: string, hash?: boolean}[]} links - nav links
 */
export default function Navbar({ logoImg, showSearch, links }) {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const accountRef = useRef(null)
  const searchRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(isAuthenticated())
      setUser(getUser())
    }
    syncAuth()
    window.addEventListener(AUTH_EVENT, syncAuth)
    window.addEventListener('storage', syncAuth)
    return () => {
      window.removeEventListener(AUTH_EVENT, syncAuth)
      window.removeEventListener('storage', syncAuth)
    }
  }, [])

  const handleLogout = () => {
    clearAuth()
    setAccountOpen(false)
    navigate('/signin')
  }

  useEffect(() => {
    const onClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (!q) return
    navigate(`/search?q=${encodeURIComponent(q)}`)
    setSearchOpen(false)
    setSearchQuery('')
  }

  return (
    <div className={`site-navbar${scrolled ? ' is-scrolled' : ''}`}>
      {/* Logo */}
      <div className="logo-container">
        {logoImg ? (
          <Link to="/">
            <img src={logoImg} alt="Gondia Tourism" className="logo-img" />
          </Link>
        ) : (
          <Link to="/" className="logo">
            Gondia Tourism
          </Link>
        )}
      </div>

      {/* Navigation Links */}
      <div className={`nav-links${mobileOpen ? ' is-open' : ''}`}>
        {links.map((link) => (
          link.hash ? (
            <a key={link.label} href={link.to}>{link.label}</a>
          ) : (
            <Link key={link.label} to={link.to} onClick={() => setMobileOpen(false)}>
              {link.label}
            </Link>
          )
        ))}
      </div>

      {/* Right side: Search + Account */}
      <div className="nav-right">
        {showSearch && (
          <div className="nav-search" ref={searchRef}>
            <button
              type="button"
              className="search-btn"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Toggle search"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
            {searchOpen && (
              <form className="nav-search-form" onSubmit={handleSearchSubmit}>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search destinations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit">Go</button>
              </form>
            )}
          </div>
        )}

        {/* Account Menu */}
        <div className="account-menu" ref={accountRef}>
          <button
            type="button"
            className="account-btn"
            onClick={() => setAccountOpen((o) => !o)}
            aria-label="Account menu"
          >
            {isLoggedIn && user ? (
              <span className="account-avatar">
                {(user.firstName || user.lastName || user.email || 'U').charAt(0).toUpperCase()}
              </span>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            )}
          </button>

          {accountOpen && (
            <div className="account-dropdown-wrap">
              <div className="account-dropdown">
                {isLoggedIn && user ? (
                  <>
                    <span className="account-dropdown-hi">Hi, {[user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'User'}</span>
                    {user.isAdmin ? (
                      <Link to="/admin" onClick={() => setAccountOpen(false)}>Admin Panel</Link>
                    ) : (
                      <Link to="/dashboard" onClick={() => setAccountOpen(false)}>Dashboard</Link>
                    )}
                    <button type="button" className="logout-link" onClick={handleLogout}>
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" onClick={() => setAccountOpen(false)}>Sign In</Link>
                    <Link to="/signup" onClick={() => setAccountOpen(false)}>Sign Up</Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
