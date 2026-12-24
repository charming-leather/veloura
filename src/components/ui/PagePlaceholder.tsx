
interface PagePlaceholderProps {
  title: string
  description: string
}

function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <section>
      <p style={{ color: '#ed78b5', fontSize: '11px', letterSpacing: '2px' }}>
        VELOURA WORKSPACE
      </p>

      <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>
        {title}
      </h1>

      <p style={{ color: '#a99ba7', fontSize: '14px' }}>
        {description}
      </p>
    </section>
  )
}

export default PagePlaceholder
