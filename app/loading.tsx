export default function Loading() {
  return (
    <div className="container py-16" role="status" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="mx-auto max-w-5xl animate-pulse space-y-6">
        <div className="h-8 w-64 rounded bg-muted" />
        <div className="h-4 w-96 max-w-full rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 rounded-lg border border-border/40 bg-muted/40" />
          ))}
        </div>
        <div className="h-64 rounded-lg border border-border/40 bg-muted/40" />
      </div>
    </div>
  );
}
