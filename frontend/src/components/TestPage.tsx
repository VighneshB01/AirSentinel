import React from 'react';

const TestPage: React.FC = () => {
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f0f9ff', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        textAlign: 'center'
      }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 'bold', 
          color: '#1e40af',
          marginBottom: '1rem'
        }}>
          🚁 AirSentinel is Working!
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
          React application is running successfully
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a 
            href="/simulator" 
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '500',
              display: 'inline-block'
            }}
          >
            🎮 Data Simulator
          </a>
          <a 
            href="/test" 
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '500',
              display: 'inline-block'
            }}
          >
            🧪 Test Page
          </a>
        </div>
        
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          backgroundColor: '#f0f9ff', 
          borderRadius: '8px',
          border: '1px solid #bfdbfe'
        }}>
          <p style={{ 
            fontSize: '0.875rem', 
            color: '#1e40af', 
            margin: 0,
            textAlign: 'center'
          }}>
            ✅ Server running on port 3001 | React + TypeScript + Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  );
};

export default TestPage;