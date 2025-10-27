import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Plane, 
  Leaf, 
  Shield, 
  BarChart3, 
  ArrowRight, 
  Menu, 
  X,
  Github,
  ExternalLink
} from 'lucide-react';
import { useSensorData } from '../hooks/useSensorData';
import { useSensorDataRange } from '../hooks/useSensorDataRange';
import { collection, getCountFromServer } from 'firebase/firestore';
import { db, COLLECTIONS } from '../firebase';

// Real-time counter component
const RealTimeCounter: React.FC<{ 
  value: number; 
  label: string; 
  suffix?: string;
  color?: string;
  loading?: boolean;
}> = ({ value, label, suffix = '', color = 'text-primary-500', loading = false }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (loading) return;
    
    const duration = 2000; // 2 seconds animation
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, loading]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20"
    >
      <div className={`text-4xl font-bold ${color} mb-2`}>
        {loading ? (
          <div className="animate-pulse">
            <div className="h-10 bg-white/20 rounded w-20 mx-auto"></div>
          </div>
        ) : (
          `${displayValue.toLocaleString()}${suffix}`
        )}
      </div>
      <div className="text-white/80 text-sm uppercase tracking-wide">
        {label}
      </div>
    </motion.div>
  );
};

// Floating drone SVG component
const FloatingDrone: React.FC = () => (
  <motion.div
    animate={{ 
      y: [-10, 10, -10],
      rotate: [0, 5, -5, 0]
    }}
    transition={{ 
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut"
    }}
    className="absolute top-20 right-20 opacity-20 hidden lg:block"
  >
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g className="text-white">
        {/* Drone body */}
        <ellipse cx="60" cy="60" rx="25" ry="15" fill="currentColor" opacity="0.8"/>
        
        {/* Propellers */}
        <motion.circle 
          cx="35" cy="35" r="15" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.1, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle 
          cx="85" cy="35" r="15" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          animate={{ rotate: -360 }}
          transition={{ duration: 0.1, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle 
          cx="35" cy="85" r="15" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.1, repeat: Infinity, ease: "linear" }}
        />
        <motion.circle 
          cx="85" cy="85" r="15" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          animate={{ rotate: -360 }}
          transition={{ duration: 0.1, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Arms */}
        <line x1="45" y1="45" x2="35" y2="35" stroke="currentColor" strokeWidth="3"/>
        <line x1="75" y1="45" x2="85" y2="35" stroke="currentColor" strokeWidth="3"/>
        <line x1="45" y1="75" x2="35" y2="85" stroke="currentColor" strokeWidth="3"/>
        <line x1="75" y1="75" x2="85" y2="85" stroke="currentColor" strokeWidth="3"/>
        
        {/* Camera */}
        <circle cx="60" cy="70" r="5" fill="currentColor"/>
      </g>
    </svg>
  </motion.div>
);

// Navigation component
const Navigation: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2"
          >
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">AirSentinel</span>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a 
              href="#features" 
              className="text-white/80 hover:text-white transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Features
            </a>
            <a 
              href="#technology" 
              className="text-white/80 hover:text-white transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('technology')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Technology
            </a>
            <a 
              href="#stats" 
              className="text-white/80 hover:text-white transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Statistics
            </a>
            <button
              onClick={onGetStarted}
              className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white p-2"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden mt-4 pb-4 border-t border-white/10 pt-4"
          >
            <div className="flex flex-col space-y-4">
              <a 
                href="#features" 
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  setIsMenuOpen(false);
                }}
              >
                Features
              </a>
              <a 
                href="#technology" 
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('technology')?.scrollIntoView({ behavior: 'smooth' });
                  setIsMenuOpen(false);
                }}
              >
                Technology
              </a>
              <a 
                href="#stats" 
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' });
                  setIsMenuOpen(false);
                }}
              >
                Statistics
              </a>
              <button
                onClick={() => {
                  onGetStarted();
                  setIsMenuOpen(false);
                }}
                className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2 w-full"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  );
};

// Main Landing Page Component
const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [totalDataPoints, setTotalDataPoints] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [countersLoading, setCountersLoading] = useState(true);
  
  // Get recent sensor data for average CO2 calculation
  const { data: recentData, loading: sensorDataLoading } = useSensorData({ limit: 100 });
  
  // Calculate average CO2 from recent data
  const averageCO2 = recentData.length > 0 
    ? Math.round(recentData.reduce((sum, reading) => sum + reading.co2_level, 0) / recentData.length)
    : 450; // Default value when no data

  // Fetch total counts
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setCountersLoading(true);
        
        // Get total sensor data count
        const sensorDataSnapshot = await getCountFromServer(
          collection(db, COLLECTIONS.SENSOR_DATA)
        );
        setTotalDataPoints(sensorDataSnapshot.data().count);

        // Get total blockchain transactions count
        const transactionsSnapshot = await getCountFromServer(
          collection(db, COLLECTIONS.BLOCKCHAIN_TRANSACTIONS)
        );
        setTotalTransactions(transactionsSnapshot.data().count);
      } catch (error) {
        console.error('Error fetching counts:', error);
        // Set demo values if Firebase is not available
        setTotalDataPoints(1247);
        setTotalTransactions(892);
      } finally {
        setCountersLoading(false);
      }
    };

    fetchCounts();
  }, []);

  const handleGetStarted = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 animate-gradient" />
      
      {/* Floating particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [-20, 20, -20],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Floating drone */}
      <FloatingDrone />

      {/* Navigation */}
      <Navigation onGetStarted={handleGetStarted} />

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 px-4">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Air<span className="text-primary-400">Sentinel</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto leading-relaxed">
              Drone-based Environmental Monitoring Platform with Blockchain Verification
            </p>
            <p className="text-lg text-white/60 mb-12 max-w-2xl mx-auto">
              Real-time CO₂ monitoring, geospatial intelligence, and immutable data integrity 
              for campus sustainability and environmental compliance.
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <button
              onClick={handleGetStarted}
              className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="border border-white/30 hover:border-white/50 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-300 flex items-center space-x-2 hover:bg-white/10">
              <Github className="w-5 h-5" />
              <span>View Source</span>
              <ExternalLink className="w-4 h-4" />
            </button>
          </motion.div>

          {/* Real-time Statistics */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            id="stats"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            <RealTimeCounter
              value={totalDataPoints}
              label="Data Points Collected"
              color="text-green-400"
              loading={countersLoading}
            />
            <RealTimeCounter
              value={averageCO2}
              label="Average CO₂ Level"
              suffix=" PPM"
              color="text-blue-400"
              loading={sensorDataLoading}
            />
            <RealTimeCounter
              value={totalTransactions}
              label="Blockchain Transactions"
              color="text-purple-400"
              loading={countersLoading}
            />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Advanced Environmental Intelligence
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto">
              Combining IoT sensors, blockchain technology, and AI-powered analytics 
              for comprehensive environmental monitoring.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Plane,
                title: "Real-time Tracking",
                description: "Live drone positioning with CO₂ heatmap visualization and interactive mapping.",
                color: "text-blue-400"
              },
              {
                icon: Shield,
                title: "Geofencing",
                description: "Smart boundary detection with automated alerts and breach monitoring.",
                color: "text-green-400"
              },
              {
                icon: BarChart3,
                title: "Analytics",
                description: "Predictive insights, trend analysis, and comprehensive environmental reporting.",
                color: "text-purple-400"
              },
              {
                icon: Leaf,
                title: "Blockchain Verified",
                description: "Immutable data integrity with cryptographic verification and audit trails.",
                color: "text-yellow-400"
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 hover:bg-white/10"
              >
                <feature.icon className={`w-12 h-12 ${feature.color} mb-4`} />
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-white/70 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section id="technology" className="relative z-10 py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Built with Modern Technology
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto">
              Leveraging cutting-edge technologies for reliable, scalable, and secure environmental monitoring.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {[
              { name: "React", color: "text-blue-400" },
              { name: "Firebase", color: "text-yellow-400" },
              { name: "Blockchain", color: "text-purple-400" },
              { name: "TypeScript", color: "text-blue-300" },
              { name: "Tailwind", color: "text-cyan-400" },
              { name: "MapmyIndia", color: "text-green-400" }
            ].map((tech, index) => (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className={`w-16 h-16 ${tech.color} bg-current/10 rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <div className={`w-8 h-8 ${tech.color} bg-current rounded`} />
                </div>
                <p className="text-white/80 font-medium">{tech.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 px-4 border-t border-white/10">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">AirSentinel</span>
          </div>
          <p className="text-white/60 mb-4">
            Environmental monitoring for a sustainable future
          </p>
          <p className="text-white/40 text-sm">
            © 2024 AirSentinel. Built with ❤️ for environmental sustainability.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;