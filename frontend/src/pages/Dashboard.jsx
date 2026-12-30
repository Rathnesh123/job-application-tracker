import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchApplicationStats, extractApiError } from '../services/api';
import StatCard from '../components/StatCard';
import StatusCharts from '../components/StatusCharts';
import ApplicationTable from '../components/ApplicationTable';
import { DashboardSkeleton } from '../components/Skeleton';
import {
  LayersIcon,
  SendIcon,
  StarIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
  AlertCircleIcon,
  RefreshIcon,
} from '../components/Icons';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchApplicationStats();
      setStats(response.data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const total = stats?.total || 0;
  const respondedCount = stats
    ? stats.shortlisted + stats.interviewScheduled + stats.selected
    : 0;
  const responseRate = total > 0 ? Math.round((respondedCount / total) * 100) : 0;
  const interviewRate =
    total > 0
      ? Math.round(((stats.interviewScheduled + stats.selected) / total) * 100)
      : 0;
  const offerRate = total > 0 ? Math.round((stats.selected / total) * 100) : 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Monitor your job and internship application progress at a glance.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshIcon size={15} />
            Refresh
          </button>
          <Link to="/applications/new" className="btn btn-primary">
            <PlusIcon size={16} />
            Add Application
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error" role="alert">
          <div className="alert-content">
            <AlertCircleIcon size={18} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadDashboard}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        stats && (
          <>
            {/* 6 Clickable KPI Statistics Cards */}
            <section className="stats-grid" aria-label="Application summary statistics">
              <StatCard
                label="Total Applications"
                value={stats.total}
                hint={`${stats.byJobType?.Internship || 0} ${
                  (stats.byJobType?.Internship || 0) === 1 ? 'internship' : 'internships'
                } · ${stats.byJobType?.['Full-time'] || 0} full-time`}
                icon={<LayersIcon size={22} />}
                color="#0F766E"
                bg="#F0FDFA"
                to="/applications"
              />
              <StatCard
                label="Applied"
                value={stats.applied}
                hint="Awaiting initial review"
                icon={<SendIcon size={20} />}
                color="#3B82F6"
                bg="#EFF6FF"
                to="/applications?status=Applied"
              />
              <StatCard
                label="Shortlisted"
                value={stats.shortlisted}
                hint="Moved past screening"
                icon={<StarIcon size={21} />}
                color="#8B5CF6"
                bg="#F5F3FF"
                to="/applications?status=Shortlisted"
              />
              <StatCard
                label="Interviews"
                value={stats.interviewScheduled}
                hint="Interview Scheduled"
                icon={<CalendarIcon size={21} />}
                color="#D97706"
                bg="#FFFBEB"
                to="/applications?status=Interview+Scheduled"
              />
              <StatCard
                label="Selected"
                value={stats.selected}
                hint={total > 0 ? `${offerRate}% offer rate` : 'Offers received'}
                icon={<CheckCircleIcon size={21} />}
                color="#059669"
                bg="#ECFDF5"
                to="/applications?status=Selected"
              />
              <StatCard
                label="Rejected"
                value={stats.rejected}
                hint="Closed applications"
                icon={<XCircleIcon size={21} />}
                color="#DC2626"
                bg="#FEF2F2"
                to="/applications?status=Rejected"
              />
            </section>

            {/* Conversion Funnel Metrics */}
            <section className="funnel-strip card" aria-label="Conversion metrics">
              <div className="funnel-metric">
                <span className="funnel-metric-label">Positive Response Rate</span>
                <div className="funnel-metric-value-row">
                  <span className="funnel-metric-value">{responseRate}%</span>
                  <span className="funnel-metric-sub">
                    {respondedCount} of {total} progressed
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${responseRate}%`, backgroundColor: '#8B5CF6' }}
                  />
                </div>
              </div>

              <div className="funnel-divider" aria-hidden="true" />

              <div className="funnel-metric">
                <span className="funnel-metric-label">Interview Conversion</span>
                <div className="funnel-metric-value-row">
                  <span className="funnel-metric-value">{interviewRate}%</span>
                  <span className="funnel-metric-sub">
                    {stats.interviewScheduled + stats.selected} reached interview
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${interviewRate}%`, backgroundColor: '#F59E0B' }}
                  />
                </div>
              </div>

              <div className="funnel-divider" aria-hidden="true" />

              <div className="funnel-metric">
                <span className="funnel-metric-label">Offer Success Rate</span>
                <div className="funnel-metric-value-row">
                  <span className="funnel-metric-value">{offerRate}%</span>
                  <span className="funnel-metric-sub">
                    {stats.selected} {stats.selected === 1 ? 'offer' : 'offers'} received
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${offerRate}%`, backgroundColor: '#10B981' }}
                  />
                </div>
              </div>
            </section>

            {/* Charts */}
            <StatusCharts stats={stats} />

            {/* Recently Added Applications */}
            <section className="card table-card" aria-label="Recently added applications">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Recently Added Applications</h2>
                  <p className="card-subtitle">
                    Your 5 most recently tracked opportunities
                  </p>
                </div>
                <Link to="/applications" className="btn-link">
                  View all applications →
                </Link>
              </div>
              <div style={{ marginTop: 16 }}>
                <ApplicationTable
                  applications={stats.recentApplications || []}
                  compact
                  emptyTitle="No applications tracked yet"
                  emptyDescription="Add your first internship or job application to see charts and progress here."
                />
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
};

export default Dashboard;
