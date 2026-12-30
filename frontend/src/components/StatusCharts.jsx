import { APPLICATION_STATUSES, STATUS_META } from '../utils/constants';

/**
 * Pure SVG Donut + Bar + Job-Type Split + Monthly Trend dashboard charts.
 * Built without third-party charting libraries to keep the bundle lean
 * and strictly follow the core MERN stack requirements.
 */
const StatusCharts = ({ stats }) => {
  const total = stats.total || 0;
  const byStatus = stats.byStatus || {};
  const byJobType = stats.byJobType || { Internship: 0, 'Full-time': 0 };
  const monthlyTrend = stats.monthlyTrend || [];

  // Donut chart math
  const radius = 72;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const donutSegments = APPLICATION_STATUSES.map((status) => {
    const count = byStatus[status] || 0;
    const ratio = total > 0 ? count / total : 0;
    const segmentLength = ratio * circumference;
    const segment = {
      status,
      count,
      percentage: total > 0 ? Math.round(ratio * 100) : 0,
      color: STATUS_META[status].color,
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += segmentLength;
    return segment;
  });

  const maxStatusCount = Math.max(
    1,
    ...APPLICATION_STATUSES.map((status) => byStatus[status] || 0)
  );

  const internshipCount = byJobType.Internship || 0;
  const fullTimeCount = byJobType['Full-time'] || 0;
  const typeTotal = internshipCount + fullTimeCount;
  const internshipPct =
    typeTotal > 0 ? Math.round((internshipCount / typeTotal) * 100) : 0;
  const fullTimePct = typeTotal > 0 ? 100 - internshipPct : 0;

  const maxMonthCount = Math.max(1, ...monthlyTrend.map((m) => m.count));

  return (
    <>
      <div className="charts-grid">
        {/* Status Distribution Donut Chart */}
        <section className="card" aria-label="Application status distribution chart">
          <div className="card-header">
            <div>
              <h2 className="card-title">Status Breakdown</h2>
              <p className="card-subtitle">Percentage of applications per stage</p>
            </div>
          </div>

          <div className="donut-layout">
            <div className="donut-svg-wrap">
              <svg viewBox="0 0 180 180" width="196" height="196" role="img" aria-label="Donut chart showing application counts by status">
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth={strokeWidth}
                />
                {total > 0 &&
                  donutSegments.map(
                    (seg) =>
                      seg.count > 0 && (
                        <circle
                          key={seg.status}
                          cx="90"
                          cy="90"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={strokeWidth}
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          transform="rotate(-90 90 90)"
                          style={{ transition: 'stroke-dasharray 450ms ease' }}
                        >
                          <title>{`${seg.status}: ${seg.count} (${seg.percentage}%)`}</title>
                        </circle>
                      )
                  )}
              </svg>
              <div className="donut-center">
                <span className="donut-center-value">{total}</span>
                <span className="donut-center-label">Total</span>
              </div>
            </div>

            <div className="donut-legend">
              {donutSegments.map((seg) => (
                <div key={seg.status} className="legend-item">
                  <span className="legend-label">
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.status}
                  </span>
                  <span className="legend-values">
                    <span>{seg.count}</span>
                    <span className="legend-pct">{seg.percentage}%</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Horizontal Bar Chart */}
        <section className="card" aria-label="Pipeline stage counts bar chart">
          <div className="card-header">
            <div>
              <h2 className="card-title">Pipeline Overview</h2>
              <p className="card-subtitle">Comparison of applications at each stage</p>
            </div>
          </div>

          <div className="bar-list">
            {APPLICATION_STATUSES.map((status) => {
              const count = byStatus[status] || 0;
              const widthPct = total > 0 ? Math.round((count / maxStatusCount) * 100) : 0;
              return (
                <div key={status} className="bar-row">
                  <div className="bar-row-header">
                    <span>{status}</span>
                    <span>
                      {count} {count === 1 ? 'app' : 'apps'}
                    </span>
                  </div>
                  <div className="bar-track" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={maxStatusCount}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${count > 0 ? Math.max(widthPct, 6) : 0}%`,
                        backgroundColor: STATUS_META[status].color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Secondary Insights Row */}
      <div className="mini-insights-grid">
        <section className="card" aria-label="Job type split">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div>
              <h2 className="card-title">Internship vs Full-time</h2>
              <p className="card-subtitle">Distribution across opportunity types</p>
            </div>
          </div>

          <div className="split-bar-track">
            {typeTotal > 0 && (
              <>
                <div
                  className="split-bar-segment"
                  style={{ width: `${internshipPct}%`, backgroundColor: '#0ea5e9' }}
                  title={`Internship: ${internshipCount} (${internshipPct}%)`}
                />
                <div
                  className="split-bar-segment"
                  style={{ width: `${fullTimePct}%`, backgroundColor: '#0f766e' }}
                  title={`Full-time: ${fullTimeCount} (${fullTimePct}%)`}
                />
              </>
            )}
          </div>

          <div className="split-stats-row">
            <div className="split-stat-item">
              <span className="legend-dot" style={{ backgroundColor: '#0ea5e9' }} />
              <span>
                Internship: <strong>{internshipCount}</strong> ({internshipPct}%)
              </span>
            </div>
            <div className="split-stat-item">
              <span className="legend-dot" style={{ backgroundColor: '#0f766e' }} />
              <span>
                Full-time: <strong>{fullTimeCount}</strong> ({fullTimePct}%)
              </span>
            </div>
          </div>
        </section>

        <section className="card" aria-label="Monthly application activity">
          <div className="card-header" style={{ marginBottom: 4 }}>
            <div>
              <h2 className="card-title">Monthly Activity</h2>
              <p className="card-subtitle">Applications submitted by month</p>
            </div>
          </div>

          {monthlyTrend.length === 0 ? (
            <p className="text-muted" style={{ paddingTop: 28, fontSize: '0.9rem' }}>
              Add your first application to start tracking monthly activity.
            </p>
          ) : (
            <div className="monthly-chart">
              {monthlyTrend.map((item) => {
                const heightPct = Math.round((item.count / maxMonthCount) * 100);
                return (
                  <div key={item.label} className="monthly-col">
                    <span className="monthly-bar-count">{item.count}</span>
                    <div className="monthly-bar-wrap">
                      <div
                        className="monthly-bar"
                        style={{ height: `${Math.max(heightPct, 10)}%` }}
                        title={`${item.label}: ${item.count}`}
                      />
                    </div>
                    <span className="monthly-label">{item.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default StatusCharts;
