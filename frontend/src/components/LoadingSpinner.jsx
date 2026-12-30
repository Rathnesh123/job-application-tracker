const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
};

export default LoadingSpinner;
