export default function HowItWorks() {
  const steps = [
    {
      icon: '🔍',
      title: 'Discover events and groups',
      body: 'See who\'s hosting local events for all the things you love.',
      link: 'Start exploring',
    },
    {
      icon: '👥',
      title: 'Find your people',
      body: 'Connect over shared interests, and enjoy meaningful experiences.',
      link: 'Find your people',
    },
    {
      icon: '🌟',
      title: 'Start a group to host events',
      body: 'Create your own Kulan group, and draw from a community of millions.',
      link: 'Start group',
    },
  ]

  return (
    <section className="section">
      <h2 className="block-title how-title">How Kulan works</h2>
      <div className="how-grid">
        {/* hand-drawn doodle connectors */}
        <svg className="how-doodles" viewBox="0 0 1000 420" fill="none" aria-hidden="true">
          {/* loop from step 1 to step 2 */}
          <path d="M440 120 C520 70 470 170 560 120" stroke="#c9c9cf" strokeWidth="2.2"
            strokeDasharray="1 8" strokeLinecap="round" />
          <path d="M540 118 l22 2 l-14 15" stroke="#c9c9cf" strokeWidth="2.2"
            fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* curve from step 2 down to step 3 */}
          <path d="M840 175 C900 260 760 300 640 300" stroke="#c9c9cf" strokeWidth="2.2"
            strokeDasharray="1 8" strokeLinecap="round" />
          <path d="M660 288 l-22 12 l16 12" stroke="#c9c9cf" strokeWidth="2.2"
            fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        {/* handwritten aside doodle */}
        <div className="how-aside">
          <span className="how-aside-icon">👥</span>
          <span className="how-aside-text">FRIENDS, BUT<br />MAKE IT EASY</span>
        </div>

        {steps.map((s, i) => (
          <div key={s.title} className={`how-step how-step--${i + 1}`}>
            <div className="how-icon">{s.icon}</div>
            <div className="how-text">
              <h3 className="how-step-title">{s.title}</h3>
              <p className="how-step-body">{s.body}</p>
              <a href="#" className="how-link">{s.link}</a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
