export default function Loading() {
  return (
    <main className="pageMain" aria-busy="true" aria-label="Loading">
      <div className="skeletonLine w40" aria-hidden="true" />
      <div className="grid" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="card skeletonCard">
            <div className="skeletonLine w40" />
            <div className="skeletonLine w80" />
            <div className="skeletonLine w60" />
          </div>
        ))}
      </div>
      <span className="srOnly">Loading YESU…</span>
    </main>
  );
}
