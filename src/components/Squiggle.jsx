// Hand-drawn looping squiggle connector, like Kulan's decorative doodles.
export default function Squiggle({ className = '' }) {
  return (
    <svg className={`squiggle ${className}`} viewBox="0 0 60 120" fill="none">
      <path
        d="M30 4 C10 26 54 40 30 60 C6 80 52 92 26 116"
        stroke="#c9c9cf"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="1 7"
      />
    </svg>
  )
}
