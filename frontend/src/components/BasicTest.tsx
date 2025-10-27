import React from 'react';

const BasicTest: React.FC = () => {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#1a1a2e',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>
          🚁 AirSentinel
        </h1>
        <p style={{ fontSize: '1.5rem', marginBottom: '30px' }}>
          React is working! ✅
        </p>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '20px'
        }}>
          <p>If you can see this, the basic setup is working.</p>
          <p>Time: {new Date().toLocaleTimeString()}</p>
        </div>
        <button 
          onClick={() => alert('Button clicked! React events are working.')}
          style={{
            background: '#4CAF50',
            color: 'white',
            border: 'none',
            padding: '15px 30px',
            fontSize: '1rem',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Test Click
        </button>
      </div>
    </div>
  );
};

export default BasicTest;