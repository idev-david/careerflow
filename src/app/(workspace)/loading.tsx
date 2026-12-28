export default function WorkspaceLoading() {
  return (
    <div aria-busy="true" aria-label="Loading workspace">
      <div className="page-heading">
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div className="cf-skeleton-line" style={{ width: 132, height: 24, borderRadius: 99 }} />
          <div className="cf-skeleton-line" style={{ width: "70%", height: 34, marginTop: 14 }} />
          <div className="cf-skeleton-line" style={{ width: "92%", height: 16, marginTop: 10 }} />
        </div>
      </div>

      <div className="dashboard-columns">
        <section className="panel">
          <div className="cf-skeleton-line" style={{ width: "42%", height: 20, marginBottom: 18 }} />
          <div className="cf-skeleton-line" style={{ width: "100%", height: 48, marginBottom: 12 }} />
          <div className="cf-skeleton-line" style={{ width: "100%", height: 48, marginBottom: 12 }} />
          <div className="cf-skeleton-line" style={{ width: "100%", height: 132 }} />
        </section>
        <section className="panel">
          <div className="cf-skeleton-line" style={{ width: "48%", height: 20, marginBottom: 18 }} />
          <div className="cf-skeleton-line" style={{ width: "100%", height: 120, marginBottom: 14 }} />
          <div className="cf-skeleton-line" style={{ width: "86%", height: 16, marginBottom: 10 }} />
          <div className="cf-skeleton-line" style={{ width: "68%", height: 16 }} />
        </section>
      </div>
    </div>
  );
}
