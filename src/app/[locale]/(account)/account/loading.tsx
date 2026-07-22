export default function AccountLoading() {
  return (
    <section aria-busy="true" className="shell section-space">
      <div className="bg-surface-muted h-64 animate-pulse rounded-2xl border lg:h-56" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            className="bg-surface-muted h-28 animate-pulse rounded-xl border"
            key={item}
          />
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid gap-4">
          {[1, 2].map((item) => (
            <div
              className="bg-surface-muted h-72 animate-pulse rounded-xl border sm:h-48"
              key={item}
            />
          ))}
        </div>
        <div className="grid gap-4">
          <div className="bg-surface-muted h-36 animate-pulse rounded-xl border" />
          <div className="bg-surface-muted h-64 animate-pulse rounded-xl border" />
        </div>
      </div>
    </section>
  );
}
