import React, { useState, useEffect } from 'react';
import { TripData, Location, Activity } from '../types/trip';
import { AIRecommendation } from '../services/ai-service';
import AIAssistant from './AIAssistant';
import LocationInsights from './LocationInsights';
import SmartSuggestions from './SmartSuggestions';
import ItineraryOptimizer from './ItineraryOptimizer';
import { Sparkles, Settings, X } from 'lucide-react';

interface AIIntegrationProps {
  tripData: TripData;
  currentLocation?: Location;
  onUpdateTrip?: (updatedTrip: TripData) => void;
  onAddActivity?: (activity: Partial<Activity>) => void;
  className?: string;
}

interface AISettings {
  enableAssistant: boolean;
  enableInsights: boolean;
  enableSuggestions: boolean;
  enableOptimization: boolean;
  autoOptimize: boolean;
  suggestionFrequency: 'high' | 'medium' | 'low';
}

export const AIIntegration: React.FC<AIIntegrationProps> = ({
  tripData,
  currentLocation,
  onUpdateTrip,
  onAddActivity,
  className = ''
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [settings, setSettings] = useState<AISettings>({
    enableAssistant: true,
    enableInsights: true,
    enableSuggestions: true,
    enableOptimization: true,
    autoOptimize: false,
    suggestionFrequency: 'medium'
  });

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('triplink-ai-settings');
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Failed to load AI settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage when changed
  useEffect(() => {
    localStorage.setItem('triplink-ai-settings', JSON.stringify(settings));
  }, [settings]);

  // Check if AI features are enabled via environment variables
  const aiEnabled = process.env.NEXT_PUBLIC_ENABLE_AI_FEATURES === 'true';
  const hasApiKey = !!(process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY);

  const handleAddRecommendation = (recommendation: AIRecommendation) => {
    if (!onAddActivity) return;

    // Convert AI recommendation to Activity
    const activity: Partial<Activity> = {
      id: crypto.randomUUID(),
      name: recommendation.title,
      type: recommendation.type === 'restaurant' ? 'restaurant' : 'attraction',
      description: recommendation.description,
      location: recommendation.location ? {
        id: crypto.randomUUID(),
        name: recommendation.location.name,
        address: recommendation.location.address,
        coordinates: recommendation.location.coordinates
      } : currentLocation,
      date: new Date().toISOString().split('T')[0], // Today's date
      rating: recommendation.rating,
      tags: [recommendation.type, 'ai-recommended']
    };

    onAddActivity(activity);
  };

  const handleUpdateItinerary = (optimizedActivities: Activity[]) => {
    if (!onUpdateTrip) return;

    const updatedTrip: TripData = {
      ...tripData,
      activities: optimizedActivities,
      updatedAt: new Date().toISOString()
    };

    onUpdateTrip(updatedTrip);
  };

  const updateSetting = <K extends keyof AISettings>(key: K, value: AISettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Don't render if AI features are disabled or no API key
  if (!aiEnabled || !hasApiKey) {
    return (
      <div className={`bg-yellow-50 border border-yellow-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2 mb-2">
          <Sparkles className="w-5 h-5 text-yellow-600" />
          <h3 className="font-semibold text-yellow-800">AI Features Unavailable</h3>
        </div>
        <p className="text-sm text-yellow-700">
          {!hasApiKey 
            ? 'DeepSeek API key is required to enable AI features. Please add your API key to the environment variables.'
            : 'AI features are currently disabled. Enable them in your environment configuration.'}
        </p>
        <p className="text-xs text-yellow-600 mt-2">
          Get your free API key at: <a href="https://platform.deepseek.com/" target="_blank" rel="noopener noreferrer" className="underline">platform.deepseek.com</a>
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* AI Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>AI Assistant Settings</span>
            </h3>
            <button
              onClick={() => setShowSettings(false)}
              className="text-gray-500 hover:text-gray-700"
              title="Close settings"
              aria-label="Close AI settings panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={settings.enableAssistant}
                  onChange={(e) => updateSetting('enableAssistant', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">AI Chat Assistant</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={settings.enableInsights}
                  onChange={(e) => updateSetting('enableInsights', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">Location Insights</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={settings.enableSuggestions}
                  onChange={(e) => updateSetting('enableSuggestions', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">Smart Suggestions</span>
              </label>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={settings.enableOptimization}
                  onChange={(e) => updateSetting('enableOptimization', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">Itinerary Optimizer</span>
              </label>
            </div>
            
            <div className="border-t pt-4">
              <label className="flex items-center space-x-2 mb-2">
                <input
                  type="checkbox"
                  checked={settings.autoOptimize}
                  onChange={(e) => updateSetting('autoOptimize', e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">Auto-optimize itinerary</span>
              </label>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">Suggestion frequency:</span>
                <select
                  value={settings.suggestionFrequency}
                  onChange={(e) => updateSetting('suggestionFrequency', e.target.value as 'high' | 'medium' | 'low')}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                  title="Select suggestion frequency"
                  aria-label="Suggestion frequency setting"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smart Suggestions */}
      {settings.enableSuggestions && currentLocation && (
        <SmartSuggestions
          location={currentLocation}
          tripData={tripData}
          onAddRecommendation={handleAddRecommendation}
          onOpenChat={() => setAssistantOpen(true)}
        />
      )}

      {/* Location Insights */}
      {settings.enableInsights && currentLocation && (
        <LocationInsights
          location={currentLocation}
          tripData={tripData}
          onAddRecommendation={handleAddRecommendation}
        />
      )}

      {/* Itinerary Optimizer */}
      {settings.enableOptimization && (
        <ItineraryOptimizer
          tripData={tripData}
          onUpdateItinerary={handleUpdateItinerary}
        />
      )}

      {/* AI Assistant */}
      {settings.enableAssistant && (
        <AIAssistant
          tripData={tripData}
          currentLocation={currentLocation}
          onAddRecommendation={handleAddRecommendation}
        />
      )}

      {/* Settings Toggle Button */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="fixed bottom-6 left-6 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-105 z-40"
        title="AI Settings"
      >
        <Settings className="w-5 h-5" />
      </button>

      {/* AI Status Indicator */}
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-white rounded-full shadow-lg border border-gray-200 px-3 py-1 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-gray-600 font-medium">AI Active</span>
        </div>
      </div>
    </div>
  );
};

export default AIIntegration;