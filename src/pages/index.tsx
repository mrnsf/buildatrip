import React, { useState, useEffect } from 'react';
import { Plus, Link2, MapPin, Calendar, DollarSign, ChevronDown, ChevronUp, Sparkles, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { TripData, Location, createEmptyTrip } from '../types/trip';
import { AIIntegration } from '../components/AIIntegration';
import { TripCard } from '../components/TripCard';
import { LinkParser } from '../components/LinkParser';
import { TripBuilder } from '../components/TripBuilder';
import { DarkModeToggle } from '../components/DarkModeToggle';
import { AnimatedText, SplitText } from '../components/AnimatedText';
import Link from 'next/link';

// Hardcoded DeepSeek API key as requested
const DEEPSEEK_API_KEY = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || '';

interface HomePageProps {
  className?: string;
}

const HomePage: React.FC<HomePageProps> = ({ className = '' }) => {
  const [trips, setTrips] = useState<TripData[]>([]);
  const [showLinkParser, setShowLinkParser] = useState(false);
  const [showTripBuilder, setShowTripBuilder] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location | undefined>();
  const [selectedTrip, setSelectedTrip] = useState<TripData | null>(null);

  // Load trips from localStorage on mount
  useEffect(() => {
    const savedTrips = localStorage.getItem('triplink-trips');
    if (savedTrips) {
      try {
        setTrips(JSON.parse(savedTrips));
      } catch (error) {
        console.error('Failed to load trips:', error);
      }
    }
  }, []);

  // Save trips to localStorage when changed
  useEffect(() => {
    localStorage.setItem('triplink-trips', JSON.stringify(trips));
  }, [trips]);

  // Set DeepSeek API key in environment (hardcoded as requested)
  useEffect(() => {
    // @ts-ignore - Setting global for hardcoded API key
    window.DEEPSEEK_API_KEY = DEEPSEEK_API_KEY;
    // Note: process.env is read-only, so we only set the window global
  }, []);

  const handleCreateTrip = (tripData: Partial<TripData>) => {
    const newTrip = createEmptyTrip('user-1', tripData.title || 'New Trip', tripData.destination || 'Unknown');
    const updatedTrip = { ...newTrip, ...tripData };
    setTrips(prev => [updatedTrip, ...prev]);
    setShowTripBuilder(false);
  };

  const handleLinkParsed = (tripData: TripData) => {
    setTrips(prev => {
      const existingIndex = prev.findIndex(t => t.id === tripData.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = tripData;
        return updated;
      }
      return [tripData, ...prev];
    });
    setShowLinkParser(false);
  };

  const handleUpdateTrip = (updatedTrip: TripData) => {
    setTrips(prev => prev.map(trip => 
      trip.id === updatedTrip.id ? updatedTrip : trip
    ));
  };

  const handleDeleteTrip = (tripId: string) => {
    setTrips(prev => prev.filter(trip => trip.id !== tripId));
    if (selectedTrip?.id === tripId) {
      setSelectedTrip(null);
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-primary-50 via-accent-50 to-travel-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500 ${className}`}>
      {/* Header */}
      <motion.header 
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-300"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div 
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <motion.div 
                className="w-8 h-8 bg-gradient-to-r from-primary-600 to-accent-600 rounded-lg flex items-center justify-center pulse-glow"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <MapPin className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <AnimatedText 
                  text="TripLink" 
                  className="text-xl font-bold text-gray-900 dark:text-white"
                  animation="gradient"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400">AI-Powered Trip Planner</span>
              </div>
            </motion.div>
            
            <div className="flex items-center space-x-4">
              <Link href="/health">
                <motion.button 
                  className="flex items-center space-x-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors magnetic"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Activity className="w-4 h-4" />
                  <span className="text-sm font-medium">Health</span>
                </motion.button>
              </Link>
              <motion.div 
                className="flex items-center space-x-1 text-xs text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-1 rounded-full floating"
                whileHover={{ scale: 1.1 }}
              >
                <Sparkles className="w-3 h-3" />
                <span>AI Active</span>
              </motion.div>
              <DarkModeToggle />
            </div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        {trips.length === 0 && !showLinkParser && !showTripBuilder && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
            className="text-center mb-20 relative py-20"
          >
            {/* Background Elements */}
            <div className="absolute inset-0 -z-10">
              <div className="absolute top-20 left-1/4 w-72 h-72 bg-gradient-to-r from-indigo-400/20 to-cyan-400/20 rounded-full blur-3xl" />
              <div className="absolute top-40 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full blur-3xl" />
            </div>
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="mb-12 relative"
            >
              <motion.div 
                className="w-20 h-20 bg-gradient-to-r from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 rounded-full flex items-center justify-center mx-auto mb-8 pulse-glow"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
                whileHover={{ scale: 1.1, rotate: 360 }}
              >
                <MapPin className="w-10 h-10 text-primary-600 dark:text-primary-400" />
              </motion.div>
              <AnimatedText
                text="Welcome to TripLink"
                className="text-6xl md:text-8xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent mb-8 leading-tight"
              />
              <SplitText
                text="Turn messy travel links into beautiful, organized trip plans with AI-powered insights."
                className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed font-medium mb-12"
                delay={0.6}
              />
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12"
              >
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowTripBuilder(true)}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-lg px-10 py-4 rounded-xl font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300 flex items-center gap-3"
                >
                  <Plus size={22} />
                  <AnimatedText 
                    text="Start Planning"
                    className="text-white"
                    animation="shiny"
                  />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowLinkParser(true)}
                  className="bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-lg px-10 py-4 rounded-xl font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-200 dark:border-gray-700 flex items-center gap-3"
                >
                  <Link2 size={22} />
                  <span>Paste Links</span>
                </motion.button>
              </motion.div>
            </motion.div>
              
            <motion.div 
              className="text-sm text-gray-500 dark:text-gray-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.4 }}
            >
              <p className="text-base">Supports: Google Flights, Airbnb, Booking.com, Expedia, and more</p>
            </motion.div>
          </motion.div>
        )}

        {/* Trip Builder Modal */}
        {showTripBuilder && (
          <TripBuilder
            onCreateTrip={handleCreateTrip}
            onClose={() => setShowTripBuilder(false)}
          />
        )}

        {/* Link Parser Modal */}
        {showLinkParser && (
          <LinkParser
            onTripCreated={handleLinkParsed}
            onClose={() => setShowLinkParser(false)}
          />
        )}

        {/* Trips Grid */}
        {trips.length > 0 && (
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Action Buttons */}
            <div className="flex items-center justify-between">
              <SplitText 
                text="Your Trips"
                className="text-2xl font-bold text-gray-900 dark:text-white"
              />
              <div className="flex space-x-3">
                <motion.button
                  onClick={() => setShowLinkParser(true)}
                  className="bg-white/80 dark:bg-gray-800/80 hover:bg-gray-50 dark:hover:bg-gray-700/80 text-gray-700 dark:text-gray-200 font-medium py-2 px-4 rounded-lg border border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500 transition-colors flex items-center space-x-2 backdrop-blur-sm"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link2 className="w-4 h-4" />
                  <span>Add Links</span>
                </motion.button>
                <motion.button
                  onClick={() => setShowTripBuilder(true)}
                  className="bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white font-medium py-2 px-4 rounded-lg transition-all flex items-center space-x-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-4 h-4" />
                  <span>New Trip</span>
                </motion.button>
              </div>
            </div>

            {/* Trips List */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip, index) => (
                <motion.div
                  key={trip.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <TripCard
                    trip={trip}
                    onSelect={setSelectedTrip}
                    onUpdate={handleUpdateTrip}
                    onDelete={handleDeleteTrip}
                    isSelected={selectedTrip?.id === trip.id}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Selected Trip Details */}
        {selectedTrip && (
          <motion.div 
            className="mt-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <AIIntegration
              tripData={selectedTrip}
              currentLocation={currentLocation}
              onUpdateTrip={handleUpdateTrip}
              onAddActivity={(activity) => {
                const updatedTrip = {
                  ...selectedTrip,
                  activities: [...selectedTrip.activities, activity as any]
                };
                handleUpdateTrip(updatedTrip);
              }}
            />
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <motion.footer 
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-700 mt-16 transition-colors duration-300"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              © 2024 TripLink. AI-powered travel planning made simple.
            </motion.p>
            <motion.p 
              className="mt-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              Powered by DeepSeek AI
            </motion.p>
          </div>
        </div>
      </motion.footer>
    </div>
  );
};

export default HomePage;