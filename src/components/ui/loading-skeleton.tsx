export function LoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      className="shell grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[1, 2, 3].map((item) => (
        <div className="bg-muted h-72 animate-pulse rounded-lg" key={item} />
      ))}
    </div>
  );
}
