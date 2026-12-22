import { Link } from 'react-router'

export default function HomePage() {
  return (
    <section className="container shell-page">
      <h1>Sound, without limits.</h1>
      <p>Discover the AETHER Audio collection.</p>
      <Link to="/collection">Explore the collection</Link>
    </section>
  )
}
