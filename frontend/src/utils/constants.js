export const JOB_TYPES = ['Internship', 'Full-time'];

export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export const STATUS_META = {
  Applied: {
    color: '#3B82F6',
    bg: '#EFF6FF',
    border: '#BFDBFE',
    text: '#1D4ED8',
    className: 'badge-applied',
  },
  Shortlisted: {
    color: '#8B5CF6',
    bg: '#F5F3FF',
    border: '#DDD6FE',
    text: '#6D28D9',
    className: 'badge-shortlisted',
  },
  'Interview Scheduled': {
    color: '#F59E0B',
    bg: '#FFFBEB',
    border: '#FDE68A',
    text: '#B45309',
    className: 'badge-interview',
  },
  Selected: {
    color: '#10B981',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    text: '#047857',
    className: 'badge-selected',
  },
  Rejected: {
    color: '#EF4444',
    bg: '#FEF2F2',
    border: '#FECACA',
    text: '#B91C1C',
    className: 'badge-rejected',
  },
};

/**
 * Formats an ISO date string into a readable display string (e.g., "15 Dec 2026").
 */
export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Converts a Date or ISO string to YYYY-MM-DD for HTML <input type="date" />.
 */
export const toInputDate = (dateValue) => {
  if (!dateValue) return new Date().toISOString().split('T')[0];
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
  return date.toISOString().split('T')[0];
};
