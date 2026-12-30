import { STATUS_META } from '../utils/constants';

export const StatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.Applied;
  return (
    <span className={`badge ${meta.className}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
};

export const JobTypeBadge = ({ jobType }) => {
  const isInternship = jobType === 'Internship';
  return (
    <span
      className={`badge ${
        isInternship ? 'badge-type-internship' : 'badge-type-fulltime'
      }`}
    >
      {jobType}
    </span>
  );
};
