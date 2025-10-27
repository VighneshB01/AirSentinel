import React, { useEffect, useRef, useState } from 'react';
import { MapPin, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

const MapTestSimple: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapStatus, setMapStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth');

  const loadMap = async (testApiKey: string) => {
    setMapStatus('loading');
    setErrorMessage('');

    try {
      // Remove existing script if any
      const existingScript = document.querySelector('script[src*="mappls.com"]');
      if (existingScript) {
        existingScript.remove();
      }

      // Clear existing map
      if (mapRef.current) {
        mapRef.current.innerHTML = '';
      }

      // Load MapMyIndia script
      const script = document.createElement('script');
      script.src = `https://apis.mappls.com/advancedmaps/api/${testApiKey}/map_sdk?layer=vector&v=3.0&callback=initMapTest`;
      script.async = true;
      script.defer = true;

      // Set up global callback
      (window as any).initMapTest = () => {
        try {
          if (!window.mappls || !mapRef.current) {
            throw new Error('MapMyIndia library not loaded');
          }

          const mapInstance = new window.mappls.Map(mapRef.current, {
            map: true,
            layer: 'vector',
            zoom: 15,
            center: [77.8946, 29.8660], // IIT Roorkee
            traffic: false,
            geolocation: false,
            clickableIcons: true,
          });

          mapInstance.on('load', () => {
            console.log('Map loaded successfully');
            setMapStatus('success');

            // Add a test marker
            new window.mappls.Marker({
              map: mapInstance,
              position: [77.8946, 29.8660],
              html: `
                <div style="
                  width: 30px;
                  height: 30px;
                  background: #22c55e;
                  border: 2px solid white;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                ">
                  🚁
                </div>
              `,
              popupHtml: `
                <div style="padding: 10px;">
                  <h3 style="margin: 0 0 8px 0;">Test Drone</h3>
                  <p style="margin: 0; font-size: 14px;">
                    Location: IIT Roorkee<br>
                    Status: ✅ Map Working!
                  </p>
                </div>
              `,
              popupOptions: {
                offset: [0, -30],
                closeButton: true
              }
            });
          });

          mapInstance.on('error', (err: any) => {
            console.error('Map error:', err);
            setMapStatus('error');
            setErrorMessage('Map rendering error');
          });

        } catch (err) {
          console.error('Map initialization error:', err);
          setMapStatus('error');
          setErrorMessage(err instanceof Error ? err.message : 'Unknown error');
        }
      };

      script.onerror = () => {
        setMapStatus('error');
        setErrorMessage('Failed to load MapMyIndia script - API key may be invalid');
      };

      document.head.appendChild(script);

    } catch (err) {
      setMapStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  useEffect(() => {
    loadMap(apiKey);
  }, []);

  const handleRetry = () => {
    loadMap(apiKey);
  };

  const handleApiKeyChange = (newKey: string) => {
    setApiKey(newKey);
    loadMap(newKey);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6">
            <div className="flex items-center space-x-3">
              <MapPin className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">MapMyIndia Integration Test</h1>
                <p className="text-blue-100">Testing map loading and API key functionality</p>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="bg-gray-50 border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {mapStatus === 'loading' && (
                  <>
                    <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                    <span className="text-blue-600 font-medium">Loading map...</span>
                  </>
                )}
                {mapStatus === 'success' && (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-green-600 font-medium">Map loaded successfully!</span>
                  </>
                )}
                {mapStatus === 'error' && (
                  <>
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <span className="text-red-600 font-medium">Error: {errorMessage}</span>
                  </>
                )}
              </div>
              
              <button
                onClick={handleRetry}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors text-sm"
              >
                Retry
              </button>
            </div>
          </div>

          {/* API Key Input */}
          <div className="p-4 bg-yellow-50 border-b border-yellow-200">
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium text-yellow-800">API Key:</label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1 px-3 py-2 border border-yellow-300 rounded-lg text-sm"
                placeholder="Enter MapMyIndia API key"
              />
              <button
                onClick={() => handleApiKeyChange(apiKey)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors text-sm"
              >
                Test Key
              </button>
            </div>
            <p className="text-xs text-yellow-700 mt-2">
              Current key: {apiKey.substring(0, 8)}...{apiKey.substring(apiKey.length - 8)}
            </p>
          </div>

          {/* Map Container */}
          <div className="p-6">
            <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '500px' }}>
              <div 
                ref={mapRef} 
                className="w-full h-full"
              />
              
              {mapStatus === 'loading' && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                  <div className="text-center">
                    <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Loading Map</h3>
                    <p className="text-gray-500">Initializing MapMyIndia service...</p>
                  </div>
                </div>
              )}
              
              {mapStatus === 'error' && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                  <div className="text-center p-6">
                    <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-red-600 mb-2">Map Loading Failed</h3>
                    <p className="text-gray-600 mb-4">{errorMessage}</p>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-left">
                      <h4 className="font-semibold text-red-800 mb-2">Possible Solutions:</h4>
                      <ul className="text-sm text-red-700 space-y-1">
                        <li>• Check if the API key is valid</li>
                        <li>• Ensure internet connection is stable</li>
                        <li>• Try refreshing the page</li>
                        <li>• Contact MapMyIndia support for API issues</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Info Panel */}
          <div className="bg-gray-50 p-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Test Location</h4>
                <p className="text-gray-600">IIT Roorkee Campus</p>
                <p className="text-gray-500">29.8660°N, 77.8946°E</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Map Features</h4>
                <p className="text-gray-600">Vector tiles, Zoom level 15</p>
                <p className="text-gray-500">Interactive markers & popups</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Status</h4>
                <p className={`font-medium ${
                  mapStatus === 'success' ? 'text-green-600' : 
                  mapStatus === 'error' ? 'text-red-600' : 'text-blue-600'
                }`}>
                  {mapStatus === 'success' ? '✅ Working' : 
                   mapStatus === 'error' ? '❌ Failed' : '⏳ Loading'}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="bg-white p-4 border-t border-gray-200">
            <div className="flex space-x-4">
              <a 
                href="/" 
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                ← Back to Home
              </a>
              <a 
                href="/dashboard" 
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Go to Dashboard
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Declare global types
declare global {
  interface Window {
    mappls: any;
    initMapTest: () => void;
  }
}

export default MapTestSimple;