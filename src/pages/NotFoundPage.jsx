import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="page-state">
        <h1 className="detail-title">Page not found</h1>
        <p className="empty-state">
          That page doesn&apos;t exist. <Link to="/" className="text-link">Back to home</Link>
        </p>
      </div>
    </div>
  )
}
