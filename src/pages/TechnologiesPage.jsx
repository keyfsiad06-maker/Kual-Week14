import { Link } from 'react-router-dom'
import Technologies from '../components/Technologies.jsx'

/** A full page for the same section, linked from the footer. */
export default function TechnologiesPage() {
  return (
    <div className="container">
      <Technologies
        title="Technologies"
        subtitle="Kulan is put together from these eight pieces. Each one has a job — here's what it does and where you meet it on the site."
      />

      <div className="empty-actions">
        <Link to="/events" className="btn btn-dark">Browse events</Link>
        <Link to="/" className="btn btn-outline">Back to home</Link>
      </div>
    </div>
  )
}
