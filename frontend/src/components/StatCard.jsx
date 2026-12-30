import { Link } from 'react-router-dom';

const StatCard = ({ label, value, hint, icon, color, bg, to }) => {
  const content = (
    <>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      <div
        className="stat-icon"
        style={{ backgroundColor: bg, color }}
        aria-hidden="true"
      >
        {icon}
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="stat-card stat-card-link" title={`View ${label.toLowerCase()}`}>
        {content}
      </Link>
    );
  }

  return <div className="stat-card">{content}</div>;
};

export default StatCard;
