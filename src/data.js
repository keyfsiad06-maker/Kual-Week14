// Static content for the Kulan-style landing page.
// `img` fields point at free Unsplash photos (loaded by the browser at runtime).
// Every image has a gradient / illustration fallback in the components, so the
// layout never breaks even if a photo URL is unavailable.

const u = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`

export const nearEvents = [
  {
    title: 'Boom Site Landing Hike',
    date: 'Sun, Jul 19 · 6:00 PM CDT',
    org: 'Hiking Twin Cities Tree Talk',
    grad: 'linear-gradient(135deg,#3a6b4f,#8bbf6a)',
    emoji: '🥾',
    img: u('1551632811-561732d1e306'),
  },
  {
    title: 'THE GREAT MINGLE: Come Curious. Who Will You Meet?',
    date: 'Sun, Jul 20 · 5:30 PM CDT',
    org: 'Tribe of One Love',
    grad: 'linear-gradient(135deg,#1f2937,#4b5563)',
    emoji: '🍸',
    img: u('1514362545857-3bc16c4c7d1b'),
  },
  {
    title: 'Break the Bubble @ Broken Clock Brewing Cooperative',
    date: 'Sun, Jul 26 · 3:00 PM CDT',
    org: 'Make New Friends! - Break the Bubble',
    grad: 'linear-gradient(135deg,#374151,#9ca3af)',
    emoji: '🍺',
    img: u('1436076863939-06870fe779c2'),
  },
  {
    title: 'PURE PRESENCE: Eye Gazing for Connection & Self-Observation',
    date: 'Thu, Jul 23 · 6:00 PM CDT',
    org: 'Tribe of One Love',
    grad: 'linear-gradient(135deg,#5b7cc4,#a8c0e8)',
    emoji: '👁️',
    img: u('1516585427167-9f4af9627e6c'),
  },
  {
    title: 'THE DEEP END: Conversations Below the Surface',
    date: 'Mon, Aug 3 · 5:00 PM CDT',
    org: 'Tribe of One Love',
    grad: 'linear-gradient(135deg,#0f3d5c,#2a6f97)',
    emoji: '🌊',
    img: u('1523240795612-9a054b0db644'),
  },
  {
    title: 'Break the Bubble @ Sociable Cider Werks',
    date: 'Sun, Aug 3 · 3:00 PM CDT',
    org: 'Make New Friends! - Break the Bubble',
    grad: 'linear-gradient(135deg,#b45309,#f59e0b)',
    emoji: '🍎',
    img: u('1514361892635-6b07e31e75f9'),
  },
  {
    title: 'Rescheduled Mississippi River Gorge',
    date: 'Sun, Jul 30 · 6:00 PM CDT',
    org: 'Twin Cities Hiking Kulan',
    grad: 'linear-gradient(135deg,#4d7c0f,#a3b18a)',
    emoji: '🌼',
    img: u('1467377791767-c929b5dc9a23'),
  },
  {
    title: 'July AAPI Happy Hour',
    date: 'Thu, Jul 21 · 6:00 PM CDT',
    org: 'Twin Cities Asian American Community',
    grad: 'linear-gradient(135deg,#7f1d1d,#b91c1c)',
    emoji: '🍻',
    img: u('1530023367847-a683933f4172'),
  },
]

export const onlineEvents = [
  {
    title: 'How to Change Your Attachment Style: Move from Anxious to...',
    date: 'Sun, Aug 3 · 8:30 PM CDT',
    org: 'Empowered Latina Women',
    grad: 'linear-gradient(135deg,#be123c,#fb7185)',
    emoji: '💗',
    online: true,
    img: u('1522075469751-3a6694fb2f61'),
  },
  {
    title: 'Live Study Group! PL-300 and DP-600',
    date: 'Tue, Aug 5 · 1:00 PM CDT',
    org: 'Higher Education Power BI User Group',
    grad: 'linear-gradient(135deg,#1e3a8a,#3b82f6)',
    emoji: '📊',
    online: true,
    img: u('1551288049-bebda4e38f71'),
  },
  {
    title: 'AI Agents Are Here — Learn How to Deploy on AWS (Hands-On...',
    date: 'Wed, Jul 22 · 1:00 PM CDT',
    org: 'The Houston Amazon Web Services (AWS...',
    grad: 'linear-gradient(135deg,#111827,#f59e0b)',
    emoji: '🤖',
    online: true,
    img: u('1531482615713-2afd69097998'),
  },
  {
    title: 'Break Up With Your Attachment Pattern- Monthly',
    date: 'Mon, Jul 21 · 8:00 PM CDT',
    org: 'Relationship Wellness',
    grad: 'linear-gradient(135deg,#9d174d,#f472b6)',
    emoji: '💔',
    online: true,
    img: u('1518199266791-5375a83190b7'),
  },
]

export const categories = [
  { name: 'Travel and Outdoor', emoji: '🌲', color: '#16a34a' },
  { name: 'Social Activities', emoji: '🎉', color: '#f97316' },
  { name: 'Hobbies and Passions', emoji: '⚓', color: '#0891b2' },
  { name: 'Sports and Fitness', emoji: '🏀', color: '#f97316' },
  { name: 'Health and Wellbeing', emoji: '🧘', color: '#7c3aed' },
]

export const cities = [
  { name: 'New York', grad: 'linear-gradient(135deg,#6b7280,#d1d5db)', emoji: '🗽', img: u('1496442226666-8d4d0e62e6e9') },
  { name: 'San Francisco', grad: 'linear-gradient(135deg,#b45309,#f59e0b)', emoji: '🌉', img: u('1521747116042-5a810fda9664') },
  { name: 'Chicago', grad: 'linear-gradient(135deg,#1e3a8a,#60a5fa)', emoji: '🏙️', img: u('1494522855154-9297ac14b55f') },
  { name: 'Nashville', grad: 'linear-gradient(135deg,#374151,#9ca3af)', emoji: '🎸', img: u('1545419913-775e3e82c7db') },
  { name: 'Miami', grad: 'linear-gradient(135deg,#0e7490,#22d3ee)', emoji: '🌴', img: u('1506966953602-c20cc11f75e3') },
]

export const friendships = [
  {
    title: 'I used to Kulan to make friends at brunch',
    body: 'New Jersey-based writer Brianna Stryker wanted to meet friends in her hometown. Learn how she used Kulan to make connections by joining a Girls Night Out Kulan group.',
    grad: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
    emoji: '🥂',
    img: u('1504754524776-8f4f37790ca0'),
  },
  {
    title: 'How to turn casual connections into close friendships',
    body: "It's proven that close friendships are harder to make as an adult. But don't sweat it here's what you can do to simplify the process.",
    grad: 'linear-gradient(135deg,#0891b2,#22d3ee)',
    emoji: '🤝',
    img: u('1511632765486-a01980e01a18'),
  },
  {
    title: 'Do you have the "right" number of friends?',
    body: 'Studies from around the world have tried to help people answer this question. Learn about the three tiers of friendship and how to fulfill them.',
    grad: 'linear-gradient(135deg,#be123c,#fb7185)',
    emoji: '👯',
    img: u('1529156069898-49953e39b3ac'),
  },
]

// The stack behind Kulan, rendered as cards by <Technologies />.
// `icon` picks a drawing in components/TechIcon.jsx; `accent` tints the tile
// and the hover glow so each card reads as its own thing.
export const technologies = [
  {
    name: 'JavaScript',
    icon: 'javascript',
    accent: '#e8a80c',
    blurb: 'Used to create interactive and dynamic features.',
    detail: 'Everything you click, type and filter on Kulan.',
  },
  {
    name: 'React.js',
    icon: 'react',
    accent: '#0aa5c9',
    blurb: 'Used to build the Kulan website interface and reusable components.',
    detail: 'Event cards, forms and pages composed from shared pieces.',
  },
  {
    name: 'Node.js',
    icon: 'node',
    accent: '#4a9d3f',
    blurb: 'Used for backend functionality and server-side operations.',
    detail: 'Runs the build tooling and the server-side runtime.',
  },
  {
    name: 'Flutter',
    icon: 'flutter',
    accent: '#3f8fd6',
    blurb: 'Used to support mobile application development.',
    detail: 'A native companion app for Android and iOS.',
  },
  {
    name: 'Multimedia',
    icon: 'multimedia',
    accent: '#c2408a',
    blurb: 'Used for images, videos, and other visual content.',
    detail: 'Event photos are uploaded, stored and served on demand.',
  },
  {
    name: 'Database',
    icon: 'database',
    accent: '#6d5bd0',
    blurb: 'Used to securely store users, events, registrations, and other information.',
    detail: 'Indexed tables for members, events and registrations.',
  },
  {
    name: 'Python',
    icon: 'python',
    accent: '#2f6fb0',
    blurb: 'Used for automation, backend services, and AI-related features.',
    detail: 'Scripted jobs, data work and recommendation logic.',
  },
  {
    name: 'Cybersecurity',
    icon: 'security',
    accent: '#d1425a',
    blurb: 'Used to protect user accounts, events, and application data.',
    detail: 'Hashed passwords and server-side permission checks on every write.',
  },
]
