export default function AccountLoading() {
  return (
    <section aria-busy="true" className="shell section-space">
      <div className="mt-6 grid gap-4">
        <div className="bg-surface-muted h-28 animate-pulse rounded-lg border" />
        <div className="bg-surface-muted h-28 animate-pulse rounded-lg border" />
      </div>
    </section>
  );
}
