import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sendChatMessage } from '../api/chat.js'
import '../styles/chatbot.css'

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Namaste! I’m your Gondia Tourism guide. Ask me about waterfalls, wildlife safaris, hotels, upcoming events, or planning a trip.',
}

const QUICK_PROMPTS = [
  'Best monsoon waterfalls',
  'Wildlife & nature spots',
  'Hotels in Gondia',
  'Ongoing & upcoming events',
  'Plan a 2-day Gondia trip',
]

// Renders safe inline markdown ([text](/internal-path), **bold**, *italic*)
// without dangerouslySetInnerHTML.
function renderFormattedLine(line, lineKey, onNavigate) {
  const tokenRegex = /(\[[^\]]+\]\(\/[a-zA-Z0-9\-_/?=&]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g
  const parts = line.split(tokenRegex)

  return (
    <span key={lineKey}>
      {parts.map((part, idx) => {
        const linkMatch = part.match(/^\[([^\]]+)\]\((\/[a-zA-Z0-9\-_/?=&]+)\)$/)
        if (linkMatch) {
          return (
            <Link
              key={`${lineKey}-${idx}`}
              to={linkMatch[2]}
              className="gt-chat-link"
              onClick={onNavigate}
            >
              {linkMatch[1]}
            </Link>
          )
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={`${lineKey}-${idx}`}>{part.slice(2, -2)}</strong>
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={`${lineKey}-${idx}`}>{part.slice(1, -1)}</em>
        }
        return <span key={`${lineKey}-${idx}`}>{part}</span>
      })}
    </span>
  )
}

function FormattedMessage({ content, onNavigate }) {
  const lines = String(content || '').split('\n')
  return (
    <div className="gt-chat-text">
      {lines.map((line, i) => (
        <span key={i} className="gt-chat-line">
          {line ? renderFormattedLine(line, `l-${i}`, onNavigate) : '\u00A0'}
        </span>
      ))}
    </div>
  )
}

export default function ChatWidget() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([INITIAL_MESSAGE])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
      inputRef.current?.focus()
    }
  }, [open, messages, loading])

  // Keep admin workspace uncluttered
  if (pathname.startsWith('/admin')) return null

  const submitPrompt = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: trimmed }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setError('')
    setLoading(true)

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map(({ role, content }) => ({ role, content }))

      const res = await sendChatMessage(apiMessages)
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', content: res.reply },
      ])
    } catch (err) {
      setError(err.message || 'Unable to reply right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    submitPrompt(input)
  }

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE])
    setError('')
  }

  return (
    <div className="gt-chatbot">
      {open && (
        <section
          className="gt-chat-panel"
          role="dialog"
          aria-label="Gondia Tourism AI Assistant"
        >
          <header className="gt-chat-header">
            <div className="gt-chat-header-info">
              <span className="gt-chat-avatar" aria-hidden="true">🌿</span>
              <div>
                <h2>Gondia Travel Assistant</h2>
                <p>Places, hotels, events &amp; trip tips</p>
              </div>
            </div>
            <div className="gt-chat-header-actions">
              <button
                type="button"
                className="gt-chat-icon-btn"
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                ↻
              </button>
              <button
                type="button"
                className="gt-chat-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="gt-chat-messages">
            {messages.map((m) => (
              <div key={m.id} className={`gt-chat-bubble is-${m.role}`}>
                <FormattedMessage
                  content={m.content}
                  onNavigate={() => {
                    if (window.innerWidth < 640) setOpen(false)
                  }}
                />
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="gt-chat-prompts" aria-label="Suggested questions">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="gt-chat-chip"
                    onClick={() => submitPrompt(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="gt-chat-bubble is-assistant gt-chat-typing" aria-label="Assistant is typing">
                <span />
                <span />
                <span />
              </div>
            )}

            {error && <p className="gt-chat-error">{error}</p>}
            <div ref={endRef} />
          </div>

          <form className="gt-chat-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask about waterfalls, stays, events..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              disabled={loading}
              aria-label="Message Gondia Travel Assistant"
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`gt-chat-fab${open ? ' is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close travel assistant' : 'Open AI travel assistant'}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="gt-chat-fab-label">Ask AI Guide</span>
          </>
        )}
      </button>
    </div>
  )
}
