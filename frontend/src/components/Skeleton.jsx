export const DashboardSkeleton = () => {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <div className="stats-grid">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="stat-card">
            <div style={{ flex: 1 }}>
              <div className="skeleton skeleton-text" style={{ width: '55%' }} />
              <div
                className="skeleton skeleton-title"
                style={{ width: '35%', marginTop: 10 }}
              />
              <div
                className="skeleton skeleton-text"
                style={{ width: '70%', marginTop: 10, height: 11 }}
              />
            </div>
            <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 12 }} />
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="skeleton skeleton-text" style={{ width: '40%', height: 18 }} />
          <div className="skeleton" style={{ width: 180, height: 180, borderRadius: '50%', margin: '24px auto' }} />
        </div>
        <div className="card">
          <div className="skeleton skeleton-text" style={{ width: '45%', height: 18, marginBottom: 24 }} />
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <div className="skeleton skeleton-text" style={{ width: '35%', marginBottom: 8 }} />
              <div className="skeleton" style={{ width: '100%', height: 10, borderRadius: 99 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="skeleton-table" aria-busy="true" aria-label="Loading applications">
      {[...Array(rows)].map((_, index) => (
        <div key={index} className="skeleton-row">
          <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0 }} />
          <div style={{ flex: 1.4 }}>
            <div className="skeleton skeleton-text" style={{ width: '65%' }} />
            <div className="skeleton skeleton-text" style={{ width: '40%', marginTop: 6, height: 10 }} />
          </div>
          <div className="skeleton skeleton-text" style={{ flex: 1 }} />
          <div className="skeleton skeleton-text" style={{ width: 88, height: 22, borderRadius: 99 }} />
          <div className="skeleton skeleton-text" style={{ width: 92 }} />
          <div className="skeleton skeleton-text" style={{ width: 112, height: 26, borderRadius: 99 }} />
        </div>
      ))}
    </div>
  );
};
