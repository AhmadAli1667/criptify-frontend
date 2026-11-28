// Page title with a small breadcrumb above it.
export default function PageHeader({ title, subtitle }) {
  return (
    <header className="page-header">
      <div className="crumb">Secure Share / {title}</div>
      <h1>{title}</h1>
      {subtitle && <p className="muted">{subtitle}</p>}
    </header>
  )
}
