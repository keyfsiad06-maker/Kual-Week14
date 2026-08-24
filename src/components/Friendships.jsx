import { friendships } from '../data.js'
import Photo from './Photo.jsx'

export default function Friendships() {
  return (
    <section className="section friendships">
      <div className="friendships-head">
        <h2 className="friendships-title">
          Friendships are<br />made on Kulan
        </h2>
        <p className="friendships-intro">
          Since 2002, members have used Kulan to make new friends, meet like-minded
          people, spend time on hobbies, and connect with locals over shared interests.
        </p>
      </div>
      <div className="article-grid">
        {friendships.map((a) => (
          <article key={a.title} className="article-card">
            <div className="article-photo" style={{ background: a.grad }}>
              <span className="article-emoji">{a.emoji}</span>
              <Photo src={a.img} alt={a.title} className="article-img" />
            </div>
            <h3 className="article-title">{a.title}</h3>
            <p className="article-body">{a.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
