// Native <details> gives the toggle, keyboard support and open/closed state for free.
export default function ShowQuery({ sql }) {
  return (
    <details className="mb-6">
      <summary className="inline-block cursor-pointer rounded border border-current px-3 py-1 text-sm text-muted transition-colors hover:text-pitch">
        Show SQL
      </summary>
      <pre className="card mt-3 overflow-x-auto p-4 text-sm"><code>{sql}</code></pre>
    </details>
  )
}
