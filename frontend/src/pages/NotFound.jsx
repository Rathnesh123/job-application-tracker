import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '../components/Icons';

const NotFound = () => {
  return (
    <div className="page-container">
      <div className="card empty-state" style={{ padding: '72px 24px' }}>
        <div
          style={{
            fontSize: '3.5rem',
            fontWeight: 800,
            color: '#0f766e',
            lineHeight: 1,
          }}
        >
          404
        </div>
        <h3>Page Not Found</h3>
        <p>
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeftIcon size={15} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
