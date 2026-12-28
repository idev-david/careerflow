export default function RootLoading() {
  return (
    <main className="cf-loading-center" aria-busy="true" aria-label="Loading Careerflow">
      <div className="cf-loading-pill">
        <span className="cf-loading-spinner" aria-hidden="true" />
        <span>Loading Careerflow…</span>
      </div>
    </main>
  );
}
