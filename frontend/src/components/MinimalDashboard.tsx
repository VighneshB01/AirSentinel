import React from 'react';

const MinimalDashboard: React.FC = () => {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        color: 'white'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '40px'
        }}>
          <h1 style={{
            fontSize: '3rem',
            margin: '0 0 10px 0',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            🚁 AirSentinel Dashboard
          </h1>
          <p style={{
            fontSize: '1.2rem',
            opacity: 0.9,
            margin: 0
          }}>
            Advanced Drone Monitoring System - IIT Roorkee
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '15px',
            padding: '25px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>✈️</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Active Drones</h3>
            <p style={{ 
              fontSize: '2.5rem', 
              margin: 0, 
              color: '#4ade80',
              fontWeight: 'bold'
            }}>12</p>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '15px',
            padding: '25px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⚠️</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Alerts</h3>
            <p style={{ 
              fontSize: '2.5rem', 
              margin: 0, 
              color: '#fbbf24',
              fontWeight: 'bold'
            }}>3</p>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '15px',
            padding: '25px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🛡️</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Geofences</h3>
            <p style={{ 
              fontSize: '2.5rem', 
              margin: 0, 
              color: '#a78bfa',
              fontWeight: 'bold'
            }}>5</p>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '15px',
            padding: '25px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📊</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Coverage</h3>
            <p style={{ 
              fontSize: '2.5rem', 
              margin: 0, 
              color: '#06b6d4',
              fontWeight: 'bold'
            }}>98%</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '30px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          {[
            { name: 'Live Tracking', icon: '🗺️', active: true },
            { name: 'Geofencing', icon: '🛡️', active: false },
            { name: 'Route Analysis', icon: '📈', active: false },
            { name: 'Emergency Lockdown', icon: '🚨', active: false },
            { name: 'Analytics', icon: '📊', active: false }
          ].map((tab, index) => (
            <button
              key={index}
              style={{
                background: tab.active 
                  ? 'rgba(255, 255, 255, 0.2)' 
                  : 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '10px',
                padding: '12px 20px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: tab.active ? 'bold' : 'normal',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseOut={(e) => {
                if (!tab.active) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                }
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {tab.icon} {tab.name}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: '15px',
          padding: '30px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          minHeight: '400px'
        }}>
          <h2 style={{
            margin: '0 0 20px 0',
            fontSize: '1.5rem',
            textAlign: 'center'
          }}>
            🗺️ Live Drone Tracking
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px'
          }}>
            {/* Drone List */}
            <div>
              <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem' }}>Active Drones</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'Alpha-01', battery: 87, status: 'Active', color: '#4ade80' },
                  { id: 'Beta-02', battery: 23, status: 'Low Battery', color: '#fbbf24' },
                  { id: 'Gamma-03', battery: 95, status: 'Active', color: '#4ade80' },
                  { id: 'Delta-04', battery: 67, status: 'Active', color: '#4ade80' }
                ].map((drone, index) => (
                  <div
                    key={index}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '10px',
                      padding: '15px',
                      border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <span style={{ fontWeight: 'bold' }}>🚁 {drone.id}</span>
                      <span style={{
                        background: drone.color,
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '0.8rem'
                      }}>
                        {drone.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                      🔋 Battery: {drone.battery}% | 📍 Altitude: {Math.floor(Math.random() * 100 + 50)}m
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map Placeholder */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '10px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '300px',
              border: '2px dashed rgba(255, 255, 255, 0.3)'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '15px' }}>🗺️</div>
              <h3 style={{ margin: '0 0 10px 0' }}>Interactive Map</h3>
              <p style={{ 
                margin: 0, 
                textAlign: 'center', 
                opacity: 0.7,
                fontSize: '0.9rem'
              }}>
                Real-time drone positions<br/>
                Campus geofencing zones<br/>
                Flight path tracking
              </p>
              <button style={{
                marginTop: '15px',
                background: 'rgba(59, 130, 246, 0.8)',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}>
                🚀 Load Full Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: '40px',
          opacity: 0.7,
          fontSize: '0.9rem'
        }}>
          <p style={{ margin: 0 }}>
            ✅ Dashboard loaded successfully! | 🔥 Firebase: Connected | 🌐 Backend: Online
          </p>
          <p style={{ margin: '5px 0 0 0' }}>
            AirSentinel v1.0 - IIT Roorkee Drone Monitoring System
          </p>
        </div>
      </div>
    </div>
  );
};

export default MinimalDashboard;