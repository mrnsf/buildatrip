import React, { useState, useEffect } from 'react';
import { AITravelService, AIRecommendation } from '../services/ai-service';
import { TripData, Location } from '../types/trip';
import { Sparkles, MapPin, Clock, Utensils, Camera, Navigation, MessageSquare, ChevronRight, Loader2 } from 'lucide-react';

interface SmartSuggestionsProps {
  location: Location;
  tripData: TripData;
  onAddRecommendation?: (recommendation: AIRecommendation) => void;
  onOpenChat?: () => void;
  className?: string;
}

interface SuggestionPrompt {
  id: string;
  text: string;
  type: 'dining' | 'activities' | 'general' | 'optimization';
  icon: React.ComponentType<any>;
  priority: number;
}

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  location,
  tripData,
  onAddRecommendation,
  onOpenChat,
  className = ''
}) => {
  const [suggestions, setSuggestions] = useState<SuggestionPrompt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiService, setAiService] = useState<AITravelService | null>(null);
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<{[key: string]: AIRecommendation[]}>({});

  // Initialize AI service
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY;
    if (apiKey) {
      setAiService(new AITravelService(apiKey));
    }
  }, []);

  // Generate contextual suggestions based on location and trip data
  useEffect(() => {
    generateSuggestions();
  }, [location, tripData]);

  const generateSuggestions = () => {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const locationName = location.name;
    const isBreakfastTime = currentHour >= 6 && currentHour <= 10;
    const isLunchTime = currentHour >= 11 && currentHour <= 14;
    const isDinnerTime = currentHour >= 17 && currentHour <= 21;
    const isEveningTime = currentHour >= 18;
    
    const contextualSuggestions: SuggestionPrompt[] = [];

    // Time-based dining suggestions
    if (isBreakfastTime) {
      contextualSuggestions.push({
        id: 'breakfast',
        text: `Where can I get breakfast near ${locationName}?`,
        type: 'dining',
        icon: Utensils,
        priority: 10
      });
    } else if (isLunchTime) {
      contextualSuggestions.push({
        id: 'lunch',
        text: `Best lunch spots in ${locationName}?`,
        type: 'dining',
        icon: Utensils,
        priority: 10
      });
    } else if (isDinnerTime) {
      contextualSuggestions.push({
        id: 'dinner',
        text: `Recommend dinner restaurants in ${locationName}`,
        type: 'dining',
        icon: Utensils,
        priority: 10
      });
    }

    // Activity suggestions based on time of day
    if (!isEveningTime) {
      contextualSuggestions.push({
        id: 'daytime-activities',
        text: `What can I do during the day in ${locationName}?`,
        type: 'activities',
        icon: Camera,
        priority: 8
      });
    } else {
      contextualSuggestions.push({
        id: 'evening-activities',
        text: `Evening activities and nightlife in ${locationName}?`,
        type: 'activities',
        icon: Camera,
        priority: 8
      });
    }

    // Location-specific suggestions
    contextualSuggestions.push(
      {
        id: 'local-favorites',
        text: `Hidden gems and local favorites in ${locationName}`,
        type: 'general',
        icon: Sparkles,
        priority: 7
      },
      {
        id: 'getting-around',
        text: `How to get around ${locationName}?`,
        type: 'general',
        icon: Navigation,
        priority: 6
      },
      {
        id: 'cultural-tips',
        text: `Cultural tips and etiquette for ${locationName}`,
        type: 'general',
        icon: MessageSquare,
        priority: 5
      }
    );

    // Trip optimization suggestions
    if (tripData.activities.length > 2) {
      contextualSuggestions.push({
        id: 'optimize-itinerary',
        text: 'How can I optimize my itinerary?',
        type: 'optimization',
        icon: Clock,
        priority: 4
      });
    }

    // Sort by priority and take top 4-5 suggestions
    const topSuggestions = contextualSuggestions
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 5);

    setSuggestions(topSuggestions);
  };

  const handleSuggestionClick = async (suggestion: SuggestionPrompt) => {
    if (!aiService) {
      onOpenChat?.();
      return;
    }

    // If it's a general question, open chat
    if (suggestion.type === 'general' || suggestion.type === 'optimization') {
      onOpenChat?.();
      return;
    }

    // For dining and activities, get recommendations
    if (expandedSuggestion === suggestion.id) {
      setExpandedSuggestion(null);
      return;
    }

    setIsLoading(true);
    setExpandedSuggestion(suggestion.id);

    try {
      const recs = await aiService.getContextualRecommendations({
        location,
        tripContext: tripData,
        userQuery: suggestion.text,
        recommendationType: suggestion.type as 'dining' | 'activities'
      });

      setRecommendations(prev => ({
        ...prev,
        [suggestion.id]: recs
      }));
    } catch (error) {
      console.error('Failed to get recommendations:', error);
      setRecommendations(prev => ({
        ...prev,
        [suggestion.id]: []
      }));
    } finally {
      setIsLoading(false);
    }
  };

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg border border-gray-200 ${className}`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-800">Smart Suggestions</h3>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          AI-powered recommendations based on your location and time
        </p>
      </div>

      <div className="p-4 space-y-3">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;
          const isExpanded = expandedSuggestion === suggestion.id;
          const suggestionRecs = recommendations[suggestion.id] || [];

          return (
            <div key={suggestion.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full p-3 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Icon className="w-4 h-4 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-800">
                    {suggestion.text}
                  </span>
                </div>
                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                  isExpanded ? 'rotate-90' : ''
                }`} />
              </button>

              {isExpanded && (
                <div className="border-t border-gray-200 p-3 bg-gray-50">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                      <span className="ml-2 text-sm text-gray-600">Getting recommendations...</span>
                    </div>
                  ) : suggestionRecs.length > 0 ? (
                    <div className="space-y-2">
                      {suggestionRecs.slice(0, 3).map((rec) => (
                        <RecommendationItem
                          key={rec.id}
                          recommendation={rec}
                          onAdd={() => onAddRecommendation?.(rec)}
                        />
                      ))}
                      {suggestionRecs.length > 3 && (
                        <button
                          onClick={onOpenChat}
                          className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                        >
                          View all {suggestionRecs.length} recommendations →
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p className="text-sm">No recommendations found.</p>
                      <button
                        onClick={onOpenChat}
                        className="text-sm text-purple-600 hover:text-purple-700 font-medium mt-1"
                      >
                        Ask AI assistant instead →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <button
          onClick={onOpenChat}
          className="w-full flex items-center justify-center space-x-2 p-2 text-sm text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Ask AI anything else about your trip</span>
        </button>
      </div>
    </div>
  );
};

interface RecommendationItemProps {
  recommendation: AIRecommendation;
  onAdd: () => void;
}

const RecommendationItem: React.FC<RecommendationItemProps> = ({ recommendation, onAdd }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <div className="flex items-start justify-between mb-1">
        <h4 className="font-medium text-sm text-gray-800">{recommendation.title}</h4>
        <button
          onClick={onAdd}
          className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200 transition-colors"
        >
          Add
        </button>
      </div>
      
      <p className="text-xs text-gray-600 mb-2">{recommendation.description}</p>
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          {recommendation.rating && (
            <span>⭐ {recommendation.rating}</span>
          )}
          {recommendation.priceRange && (
            <span>{recommendation.priceRange}</span>
          )}
          {recommendation.walkingTime && (
            <span>🚶 {recommendation.walkingTime}</span>
          )}
        </div>
        <span className="text-purple-600">
          {Math.round(recommendation.confidence * 100)}% match
        </span>
      </div>
    </div>
  );
};

export default SmartSuggestions;