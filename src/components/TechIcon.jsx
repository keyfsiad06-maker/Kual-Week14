/**
 * Hand-drawn SVG glyphs for the Technologies cards.
 *
 * They're inline SVG rather than an icon font or emoji so they inherit the
 * card's accent colour (`currentColor`), stay sharp at any size, and add no
 * network requests.
 */

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Javascript() {
  return (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" {...STROKE} />
      <path d="M10.2 9.4v4.4a1.6 1.6 0 0 1-3 .5" {...STROKE} />
      <path d="M17 10.2a1.9 1.9 0 0 0-3.2 1.3c0 1.9 3.1 1.2 3.1 3a1.9 1.9 0 0 1-3.2 1.2" {...STROKE} />
    </>
  )
}

function React_() {
  return (
    <>
      <circle cx="12" cy="12" r="2.1" {...STROKE} />
      <ellipse cx="12" cy="12" rx="9.2" ry="3.6" {...STROKE} />
      <ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(60 12 12)" {...STROKE} />
      <ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(120 12 12)" {...STROKE} />
    </>
  )
}

function Node() {
  return (
    <>
      {/* The hexagon, with an "N" inside — distinct from the JavaScript tile. */}
      <path d="M12 2.6 20.6 7.4v9.2L12 21.4 3.4 16.6V7.4z" {...STROKE} />
      <path d="M9.3 15.6V8.9l5.4 6.2V8.4" {...STROKE} />
    </>
  )
}

function Flutter() {
  return (
    <>
      <path d="M14.6 2.8 6 11.4l3.1 3.1 8.6-8.6z" {...STROKE} />
      <path d="M14.6 12.2 9.1 17.7l3.1 3.1 5.5-5.5z" {...STROKE} />
      <path d="m9.1 17.7 3.1-3.1" {...STROKE} />
    </>
  )
}

function Multimedia() {
  return (
    <>
      <rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3" {...STROKE} />
      <circle cx="8.2" cy="9.6" r="1.6" {...STROKE} />
      <path d="m3.4 17 4.6-4.4a2 2 0 0 1 2.7 0l3 2.8" {...STROKE} />
      <path d="m14 15.4 1.9-1.8a2 2 0 0 1 2.7 0l2 1.9" {...STROKE} />
    </>
  )
}

function Database() {
  return (
    <>
      <ellipse cx="12" cy="5.8" rx="7.6" ry="3.2" {...STROKE} />
      <path d="M4.4 5.8v12.4c0 1.8 3.4 3.2 7.6 3.2s7.6-1.4 7.6-3.2V5.8" {...STROKE} />
      <path d="M19.6 12c0 1.8-3.4 3.2-7.6 3.2S4.4 13.8 4.4 12" {...STROKE} />
    </>
  )
}

function Python() {
  return (
    <>
      <path
        d="M12 2.8c-3 0-4.6.9-4.6 2.9v2.1h4.8v.8H5.6C3.4 8.6 2.4 10 2.4 12.6s1 4 2.9 4h1.7v-2.5c0-2.1 1.6-3.4 3.7-3.4h3.6c1.8 0 3-1.2 3-2.9V5.7c0-1.8-1.4-2.9-3.6-2.9z"
        {...STROKE}
      />
      <path
        d="M12 21.2c3 0 4.6-.9 4.6-2.9v-2.1h-4.8v-.8h6.6c2.2 0 3.2-1.4 3.2-4s-1-4-2.9-4h-1.7v2.5c0 2.1-1.6 3.4-3.7 3.4H9.7c-1.8 0-3 1.2-3 2.9v2.1c0 1.8 1.4 2.9 3.6 2.9z"
        {...STROKE}
      />
    </>
  )
}

function Security() {
  return (
    <>
      <path d="M12 2.8 4.6 6v6.1c0 4.3 3 8.1 7.4 9.1 4.4-1 7.4-4.8 7.4-9.1V6z" {...STROKE} />
      <path d="m8.8 11.9 2.3 2.4 4.1-4.5" {...STROKE} />
    </>
  )
}

const ICONS = {
  javascript: Javascript,
  react: React_,
  node: Node,
  flutter: Flutter,
  multimedia: Multimedia,
  database: Database,
  python: Python,
  security: Security,
}

export default function TechIcon({ name, size = 26 }) {
  const Glyph = ICONS[name]
  if (!Glyph) return null

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <Glyph />
    </svg>
  )
}
