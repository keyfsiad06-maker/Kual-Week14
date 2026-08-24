import { Link } from 'react-router-dom'
import { categories } from '../data.js'

export default function Categories() {
  return (
    <section className="section">
      <h2 className="block-title">Explore top categories</h2>
      <div className="category-grid">
        {categories.map((c) => (
          <Link
            key={c.name}
            to={`/search?category=${encodeURIComponent(c.name)}`}
            className="category-card"
          >
            <div className="category-top">
              <span className="category-arrow" style={{ color: c.color }}>↗</span>
            </div>
            <div className="category-bottom">
              <span className="category-name">{c.name}</span>
              <span className="category-emoji">{c.emoji}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
