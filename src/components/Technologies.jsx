import { technologies } from '../data.js'
import TechIcon from './TechIcon.jsx'

/**
 * The Technologies section — the stack behind Kulan, as cards.
 *
 * Each card sets its own `--accent` custom property, so the icon tile, the
 * hover border and the corner glow all tint from one value instead of eight
 * near-identical CSS rules.
 */
export default function Technologies({
  title = 'Built with',
  subtitle = 'The technologies behind Kulan — what each one does, and where you meet it on the site.',
}) {
  return (
    <section className="section tech-section" id="technologies">
      <h2 className="block-title">
        {title} <span className="scribble">a modern stack</span>
      </h2>
      <p className="block-sub">{subtitle}</p>

      <ul className="tech-grid">
        {technologies.map((tech) => (
          <li
            key={tech.name}
            className="tech-card"
            style={{ '--accent': tech.accent }}
          >
            <span className="tech-icon" aria-hidden="true">
              <TechIcon name={tech.icon} />
            </span>

            <h3 className="tech-name">{tech.name}</h3>
            <p className="tech-blurb">{tech.blurb}</p>
            <p className="tech-detail">{tech.detail}</p>

            <span className="tech-glow" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  )
}
