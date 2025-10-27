import React, { useEffect, useRef, useState } from 'react';

const MapTest: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<string>('Initializing...');

  useEffect(() => {
    const testMapMyIndia = async () => {
      try {
        setStatus('Loading MapMyIndia script...');
        
        // Load script
        const script = document.createElement('script');
        script.src = `https://apis.mappls.com/advancedmaps/api/accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth/map_sdk?layer=vector&v=3.0&callback=initializeMapTest`;
        script.async = true;
        
        window.initializeMapTest = () => {
          setStatus('Script loaded, initializing map...');
          
          if (!window.mappls || !mapRef.current) {
            setStatus('Error: MapMyIndia library not available');
            return;
          }

          try {
            const map = new window.mappls.Map(mapRef.current, {
              map: true,
              layer: 'vector',
              zoom: 15,
              center: [77.8946, 29.8660],
            });

            map.on('load', () => {
              setStatus('✅ MapMyIndia map loaded successfully!');
            });

            map.on('error', (err: any) => {
              setStatus(`❌ Map error: ${err.message || 'Unknown error'}`);
            });

          } catch (err) {
            setStatus(`❌ Map initialization error: ${err instanceof Error ? err.message : 'Unknown error'}`);
          }
        };

        script.onerror = () => {
          setStatus('❌ Failed to load MapMyIndia script - Check API key');
        };

        document.head.appendChild(script);

      } catch (err) {
        setStatus(`❌ Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };

    testMapMyIndia();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">MapMyIndia Integration Test</h1>
      
      <div className="mb-4 p-4 bg-gray-100 rounded-lg">
        <strong>Status:</strong> {status}
      </div>

      <div className="mb-4">
        <strong>API Key:</strong> accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth
      </div>

      <div 
        ref={mapRef} 
        className="w-full h-96 border border-gray-300 rounded-lg"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
};

// Declare global types
declare global {
  interface Window {
    mappls: any;
    initializeMapTest: () => void;
  }
}

export default MapTest;