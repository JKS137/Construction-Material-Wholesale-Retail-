import React from 'react';

const LoadingSpinner = ({ size = 'md', text = 'Loading...', fullPage = false }) => {
  const spinnerClass = size === 'sm' ? 'spinner spinner-sm' : size === 'lg' ? 'spinner spinner-lg' : 'spinner';

  if (fullPage) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(255,255,255,0.85)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          zIndex: 9999,
        }}
      >
        <div className={spinnerClass} />
        {text && <p style={{ color: '#5d6d7e', fontSize: '14px', fontWeight: 500 }}>{text}</p>}
      </div>
    );
  }

  return (
    <div className="loading-container">
      <div className={spinnerClass} />
      {text && <p>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
