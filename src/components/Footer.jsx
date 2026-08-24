import { Link } from 'react-router-dom'

export default function Footer() {
  const columns = [
    {
      title: 'Your account',
      links: ['Sign up', 'Log in', 'Help'],
    },
    {
      title: 'Discover',
      links: ['Groups', 'Events', 'Topics', 'Cities', 'Online events', 'Local guides', 'Make Friends', 'Sitemap'],
    },
    {
      title: 'Kulan',
      links: ['About', 'Blog', 'Kulan Pro', 'Careers', 'Apps', 'Podcast'],
      extra: { label: 'Technologies', to: '/technologies' },
    },
  ]

  return (
    <footer className="footer">
      <div className="footer-cta">
        <div className="container footer-cta-inner">
          <a className="logo logo--light" href="#">
            <span className="logo-mark">K</span>
            <span className="logo-text">Kulan</span>
            <span className="logo-tag">· The people platform</span>
          </a>
          <p className="footer-cta-text">
            Create your own Kulan group. <a href="#" className="footer-cta-link">Get Started →</a>
          </p>
        </div>
      </div>

      <div className="container footer-main">
        <div className="footer-cols">
          {columns.map((col) => (
            <div key={col.title} className="footer-col">
              <h4 className="footer-col-title">{col.title}</h4>
              <ul>
                {col.links.map((l) => (
                  <li key={l}><a href="#">{l}</a></li>
                ))}
                {col.extra && (
                  <li>
                    <Link to={col.extra.to}>{col.extra.label}</Link>
                  </li>
                )}
              </ul>
            </div>
          ))}
          <div className="footer-col">
            <h4 className="footer-col-title">Follow us</h4>
            <div className="footer-social">
              <span>📘</span><span>✖️</span><span>▶️</span><span>📷</span><span>🎵</span>
            </div>
            <h4 className="footer-col-title footer-col-title--sp">Get the app</h4>
            <div className="footer-apps">
              <span className="store-badge">▶ Google Play</span>
              <span className="store-badge"> App Store</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-made">
            Made with ❤️ by <strong>BENDING SPOONS</strong>
          </div>
          <div className="footer-legal">
            <span>© 2026 Bending Spoons US Inc.</span>
            <a href="#">Terms of service</a>
            <a href="#">Privacy policy</a>
            <a href="#">Your privacy choices</a>
            <a href="#">Cookie policy</a>
            <a href="#">License attribution</a>
            <a href="#">Help</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
