interface PlaceholderPageProps {
  title: string
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="container shell-page">
      <h1>{title}</h1>
      <p>This page is currently under development.</p>
    </section>
  )
}
