import React, { useState, useEffect } from 'react';
import { AITravelService, AIRecommendation } from '../services/ai-service';
import { TripData, Location } from '../types/trip';
import { MapPin, Utensils, Camera, Info, Lightbulb, Clock, Star, DollarSign, Plus, RefreshCw } from 'lucide-react';

interface LocationInsightsProps {
  location: Location;
  tripData: TripData;
  onAddRecommendation?: (recommendation: AIRecommendation) => void;
  className?: string;
}

interface LocalInsights {
  culturalTips: string[];
  localCustoms: string[];
  practicalAdvice: string[];
  hiddenGems: string[];
}

export const LocationInsights: React.FC<LocationInsightsProps> = ({
  location,
  tripData,
  onAddRecommendation,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'dining' | 'activities' | 'insights'>('dining');
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [insights, setInsights] = useState<LocalInsights | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiService, setAiService] = useState<AITravelService | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Initialize AI service
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY;
    if (apiKey) {
      setAiService(new AITravelService(apiKey));
    }
  }, []);

  // Load recommendations when tab changes or location changes
  useEffect(() => {
    if (aiService) {
      if (activeTab === 'dining' || activeTab === 'activities') {
        loadRecommendations();
      } else if (activeTab === 'insights') {
        loadInsights();
      }
    }
  }, [activeTab, location.id, aiService]);

  const loadRecommendations = async () => {
    if (!aiService || (activeTab !== 'dining' && activeTab !== 'activities')) return;
    
    setIsLoading(true);
    try {
      const recs = await aiService.getContextualRecommendations({
        location,
        tripContext: tripData,
        recommendationType: activeTab,
        preferences: {
          budget: 'medium', // Could be user-configurable
          travelStyle: 'cultural'
        }
      });
      
      setRecommendations(recs);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load recommendations:', error);
      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadInsights = async () => {
    if (!aiService) return;
    
    setIsLoading(true);
    try {
      const localInsights = await aiService.getLocalInsights(location, ['culture', 'food', 'transportation']);
      setInsights(localInsights);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load insights:', error);
      setInsights(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    if (activeTab === 'insights') {
      loadInsights();
    } else {
      loadRecommendations();
    }
  };

  const tabs = [
    { id: 'dining' as const, label: 'Dining', icon: Utensils },
    { id: 'activities' as const, label: 'Activities', icon: Camera },
    { id: 'insights' as const, label: 'Local Tips', icon: Lightbulb }
  ];

  return (
    <div className={`bg-white rounded-lg shadow-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">{location.name}</h3>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh recommendations"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        {lastUpdated && (
          <div className="flex items-center space-x-1 mt-2 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>Updated {lastUpdated.toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Loading {activeTab}...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {activeTab === 'insights' ? (
              <InsightsContent insights={insights} />
            ) : (
              <RecommendationsContent
                recommendations={recommendations}
                type={activeTab}
                onAdd={onAddRecommendation}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface RecommendationsContentProps {
  recommendations: AIRecommendation[];
  type: 'dining' | 'activities';
  onAdd?: (recommendation: AIRecommendation) => void;
}

const RecommendationsContent: React.FC<RecommendationsContentProps> = ({
  recommendations,
  type,
  onAdd
}) => {
  if (recommendations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="mb-2">
          {type === 'dining' ? <Utensils className="w-8 h-8 mx-auto" /> : <Camera className="w-8 h-8 mx-auto" />}
        </div>
        <p>No {type} recommendations available.</p>
        <p className="text-sm mt-1">Try refreshing or check your connection.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec) => (
        <RecommendationCard
          key={rec.id}
          recommendation={rec}
          onAdd={() => onAdd?.(rec)}
        />
      ))}
    </div>
  );
};

interface InsightsContentProps {
  insights: LocalInsights | null;
}

const InsightsContent: React.FC<InsightsContentProps> = ({ insights }) => {
  if (!insights) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Info className="w-8 h-8 mx-auto mb-2" />
        <p>No local insights available.</p>
        <p className="text-sm mt-1">Try refreshing or check your connection.</p>
      </div>
    );
  }

  const sections = [
    { title: 'Cultural Tips', items: insights.culturalTips, icon: Lightbulb },
    { title: 'Local Customs', items: insights.localCustoms, icon: Info },
    { title: 'Practical Advice', items: insights.practicalAdvice, icon: Clock },
    { title: 'Hidden Gems', items: insights.hiddenGems, icon: Star }
  ];

  return (
    <div className="space-y-4">
      {sections.map((section) => {
        if (section.items.length === 0) return null;
        
        const Icon = section.icon;
        return (
          <div key={section.title}>
            <div className="flex items-center space-x-2 mb-2">
              <Icon className="w-4 h-4 text-blue-600" />
              <h4 className="font-medium text-gray-800">{section.title}</h4>
            </div>
            <ul className="space-y-2">
              {section.items.map((item, index) => (
                <li key={index} className="flex items-start space-x-2 text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
};

interface RecommendationCardProps {
  recommendation: AIRecommendation;
  onAdd: () => void;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation, onAdd }) => {
  return (
    <div className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-800 flex-1">{recommendation.title}</h4>
        <button
          onClick={onAdd}
          className="ml-2 p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
          title="Add to itinerary"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      <p className="text-sm text-gray-600 mb-3">{recommendation.description}</p>
      
      {recommendation.location && (
        <div className="flex items-center space-x-1 text-xs text-gray-500 mb-2">
          <MapPin className="w-3 h-3" />
          <span>{recommendation.location.address}</span>
        </div>
      )}
      
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          {recommendation.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-gray-600">{recommendation.rating}</span>
            </div>
          )}
          {recommendation.priceRange && (
            <div className="flex items-center space-x-1">
              <DollarSign className="w-3 h-3 text-green-600" />
              <span className="text-gray-600">{recommendation.priceRange}</span>
            </div>
          )}
          {recommendation.walkingTime && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3 text-blue-600" />
              <span className="text-gray-600">{recommendation.walkingTime}</span>
            </div>
          )}
        </div>
        
        <div className="text-gray-400">
          {Math.round(recommendation.confidence * 100)}% match
        </div>
      </div>
      
      {recommendation.reasoning && (
        <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600 italic">
          {recommendation.reasoning}
        </div>
      )}
    </div>
  );
};

export default LocationInsights;