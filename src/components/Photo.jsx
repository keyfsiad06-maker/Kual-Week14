// Overlay <img> that removes itself if the photo fails to load,
// revealing whatever fallback (gradient, emoji, illustration) sits beneath it.
export default function Photo({ src, alt = '', className = '' }) {
  if (!src) return null
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`photo-overlay ${className}`}
      onError={(e) => { e.currentTarget.style.display = 'none' }}
    />
  )
}
