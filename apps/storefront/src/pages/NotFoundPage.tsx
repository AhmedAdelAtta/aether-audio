import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="container shell-page">
      <h1>Page not found.</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Return home</Link>
    </section>
  )
}
