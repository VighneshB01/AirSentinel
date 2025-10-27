import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Leaf, Shield, BarChart3, ArrowRight } from 'lucide-react';

const LandingPageSimple: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white">
      {/* Header */}
      <header className="relative z-10 px-4 py-6">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">AirSentinel</h1>
              <p className="text-sm text-blue-200">Environmental Monitoring</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded-lg transition-colors"
          >
            Dashboard
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-6">
            Drone-Based Environmental
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              Monitoring Platform
            </span>
          </h2>
          <p className="text-xl text-blue-200 mb-8 max-w-3xl mx-auto">
            Real-time CO₂ monitoring with blockchain verification, geofencing, and advanced analytics 
            for sustainable campus management.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 px-8 py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-all"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="border border-blue-400 hover:bg-blue-400/10 px-8 py-3 rounded-lg font-semibold transition-all">
              View Documentation
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <Plane className="w-12 h-12 text-blue-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Live Tracking</h3>
            <p className="text-blue-200">Real-time drone monitoring with CO₂ heatmap visualization</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <Shield className="w-12 h-12 text-purple-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Geofencing</h3>
            <p className="text-blue-200">Create restricted zones with automated breach detection</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <BarChart3 className="w-12 h-12 text-green-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Analytics</h3>
            <p className="text-blue-200">Advanced data insights and predictive forecasting</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <Leaf className="w-12 h-12 text-emerald-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Blockchain</h3>
            <p className="text-blue-200">Immutable data verification and integrity checking</p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20">
          <h3 className="text-2xl font-bold text-center mb-8">Platform Statistics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-400 mb-2">1,247</div>
              <div className="text-blue-200">Total Data Points</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-400 mb-2">456 PPM</div>
              <div className="text-blue-200">Average CO₂ Level</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400 mb-2">98.5%</div>
              <div className="text-blue-200">Data Integrity</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPageSimple;