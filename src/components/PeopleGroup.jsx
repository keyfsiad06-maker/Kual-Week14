// Flat cut-out-style illustration of a small group of people,
// used to mimic Kulan's photo clusters without using their copyrighted images.

function Person({ x, skin, hair, hairStyle, shirt }) {
  return (
    <g transform={`translate(${x},0)`}>
      {/* shoulders / torso */}
      <path
        d={`M20 118 q30 -34 60 0 v42 h-60 z`}
        fill={shirt}
      />
      {/* neck */}
      <rect x="42" y="86" width="16" height="20" rx="8" fill={skin} />
      {/* head */}
      <circle cx="50" cy="66" r="27" fill={skin} />
      {/* hair */}
      {hairStyle === 'short' && (
        <path d="M23 62 a27 27 0 0 1 54 0 q-8 -18 -27 -18 q-19 0 -27 18z" fill={hair} />
      )}
      {hairStyle === 'curly' && (
        <g fill={hair}>
          <circle cx="30" cy="52" r="12" />
          <circle cx="44" cy="44" r="13" />
          <circle cx="58" cy="46" r="12" />
          <circle cx="70" cy="54" r="11" />
        </g>
      )}
      {hairStyle === 'bun' && (
        <g fill={hair}>
          <path d="M23 64 a27 27 0 0 1 54 0 q-6 -20 -27 -20 q-21 0 -27 20z" />
          <circle cx="50" cy="34" r="9" />
        </g>
      )}
      {/* smile */}
      <path d="M40 74 q10 10 20 0" stroke="#5a3b2e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* eyes */}
      <circle cx="42" cy="63" r="2.4" fill="#4a3227" />
      <circle cx="58" cy="63" r="2.4" fill="#4a3227" />
    </g>
  )
}

export default function PeopleGroup({ people }) {
  return (
    <svg viewBox="0 0 260 170" className="people-svg" role="img" aria-label="group of people">
      {people.map((p, i) => (
        <Person key={i} x={i * 62} {...p} />
      ))}
    </svg>
  )
}
