import Link from 'next/link'

const NotFound = () => (
  <div className="card empty">
    Article not found. <Link href="/" style={{ color: 'var(--accent)' }}>Back to latest</Link>
  </div>
)

export default NotFound
