import '../styles/footer.css'

export default function Footer({ text }) {
  return (
    <footer className="site-footer">
      <div className="footer-rule" />
      <div className="site-footer-inner">
        <span className="footer-brand">Gondia Tourism</span>
        <p>{text}</p>
      </div>
    </footer>
  )
}
