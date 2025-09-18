import React, { useState, useEffect } from 'react';
import { AITravelService } from '../services/ai-service';
import { TripData, Activity } from '../types/trip';
import { Zap, Clock, MapPin, Route, CheckCircle, AlertCircle, Lightbulb, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

interface ItineraryOptimizerProps {
  tripData: TripData;
  onUpdateItinerary?: (optimizedActivities: Activity[]) => void;
  className?: string;
}

interface OptimizationSuggestion {
  id: string;
  type: 'timing' | 'location' | 'efficiency' | 'rest' | 'transportation';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  timesSaved?: number; // minutes
  applied?: boolean;
}

interface OptimizationResult {
  suggestions: OptimizationSuggestion[];
  optimizedSchedule?: Activity[];
  reasoning: string;
  totalTimeSaved?: number;
  efficiencyScore?: number;
}

export const ItineraryOptimizer: React.FC<ItineraryOptimizerProps> = ({
  tripData,
  onUpdateItinerary,
  className = ''
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [aiService, setAiService] = useState<AITravelService | null>(null);
  const [expandedSuggestions, setExpandedSuggestions] = useState<Set<string>>(new Set());
  const [appliedSuggestions, setAppliedSuggestions] = useState<Set<string>>(new Set());

  // Initialize AI service
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY;
    if (apiKey) {
      setAiService(new AITravelService(apiKey));
    }
  }, []);

  // Auto-analyze when trip data changes (with debounce)
  useEffect(() => {
    if (aiService && tripData.activities.length > 1) {
      const timer = setTimeout(() => {
        analyzeItinerary();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [tripData.activities, aiService]);

  const analyzeItinerary = async () => {
    if (!aiService || tripData.activities.length < 2) return;

    setIsAnalyzing(true);
    try {
      const result = await aiService.optimizeItinerary(tripData);
      
      // Parse the optimization result into structured suggestions
      const suggestions = parseOptimizationSuggestions(result.suggestions, result.reasoning);
      
      setOptimizationResult({
        suggestions,
        reasoning: result.reasoning,
        totalTimeSaved: suggestions.reduce((total, s) => total + (s.timesSaved || 0), 0),
        efficiencyScore: calculateEfficiencyScore(tripData, suggestions)
      });
    } catch (error) {
      console.error('Failed to analyze itinerary:', error);
      setOptimizationResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const parseOptimizationSuggestions = (suggestions: string[], reasoning: string): OptimizationSuggestion[] => {
    return suggestions.map((suggestion, index) => {
      const id = `suggestion-${index}`;
      let type: OptimizationSuggestion['type'] = 'efficiency';
      let impact: OptimizationSuggestion['impact'] = 'medium';
      let timesSaved = 0;

      // Analyze suggestion content to determine type and impact
      const lowerSuggestion = suggestion.toLowerCase();
      
      if (lowerSuggestion.includes('time') || lowerSuggestion.includes('schedule') || lowerSuggestion.includes('hour')) {
        type = 'timing';
        timesSaved = extractTimeSaved(suggestion);
      } else if (lowerSuggestion.includes('location') || lowerSuggestion.includes('distance') || lowerSuggestion.includes('nearby')) {
        type = 'location';
        timesSaved = extractTimeSaved(suggestion) || 30;
      } else if (lowerSuggestion.includes('transport') || lowerSuggestion.includes('travel') || lowerSuggestion.includes('metro')) {
        type = 'transportation';
        timesSaved = extractTimeSaved(suggestion) || 20;
      } else if (lowerSuggestion.includes('rest') || lowerSuggestion.includes('break') || lowerSuggestion.includes('meal')) {
        type = 'rest';
      }

      // Determine impact based on time saved and keywords
      if (timesSaved > 60 || lowerSuggestion.includes('significant') || lowerSuggestion.includes('major')) {
        impact = 'high';
      } else if (timesSaved < 15 || lowerSuggestion.includes('minor') || lowerSuggestion.includes('small')) {
        impact = 'low';
      }

      return {
        id,
        type,
        title: extractTitle(suggestion),
        description: suggestion,
        impact,
        timesSaved: timesSaved > 0 ? timesSaved : undefined,
        applied: false
      };
    });
  };

  const extractTimeSaved = (suggestion: string): number => {
    const timeMatch = suggestion.match(/(\d+)\s*(minute|hour|min|hr)s?/i);
    if (timeMatch) {
      const value = parseInt(timeMatch[1]);
      const unit = timeMatch[2].toLowerCase();
      return unit.startsWith('hour') || unit.startsWith('hr') ? value * 60 : value;
    }
    return 0;
  };

  const extractTitle = (suggestion: string): string => {
    // Extract the first sentence or up to 60 characters as title
    const firstSentence = suggestion.split('.')[0];
    return firstSentence.length > 60 ? firstSentence.substring(0, 57) + '...' : firstSentence;
  };

  const calculateEfficiencyScore = (trip: TripData, suggestions: OptimizationSuggestion[]): number => {
    // Simple efficiency score based on number of activities, time gaps, and potential improvements
    const baseScore = Math.min(trip.activities.length * 10, 70);
    const improvementPotential = suggestions.length * 5;
    return Math.max(0, Math.min(100, baseScore - improvementPotential));
  };

  const toggleSuggestionExpansion = (suggestionId: string) => {
    const newExpanded = new Set(expandedSuggestions);
    if (newExpanded.has(suggestionId)) {
      newExpanded.delete(suggestionId);
    } else {
      newExpanded.add(suggestionId);
    }
    setExpandedSuggestions(newExpanded);
  };

  const applySuggestion = (suggestionId: string) => {
    const newApplied = new Set(appliedSuggestions);
    newApplied.add(suggestionId);
    setAppliedSuggestions(newApplied);
    
    // In a real implementation, you would apply the actual optimization logic here
    // For now, we just mark it as applied
  };

  const getTypeIcon = (type: OptimizationSuggestion['type']) => {
    switch (type) {
      case 'timing': return Clock;
      case 'location': return MapPin;
      case 'transportation': return Route;
      case 'rest': return Lightbulb;
      default: return Zap;
    }
  };

  const getImpactColor = (impact: OptimizationSuggestion['impact']) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
    }
  };

  if (tripData.activities.length < 2) {
    return (
      <div className={`bg-white rounded-lg shadow-lg border border-gray-200 p-6 text-center ${className}`}>
        <Zap className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <h3 className="font-semibold text-gray-800 mb-1">Itinerary Optimizer</h3>
        <p className="text-sm text-gray-600">
          Add at least 2 activities to your itinerary to get AI-powered optimization suggestions.
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">Itinerary Optimizer</h3>
          </div>
          <button
            onClick={analyzeItinerary}
            disabled={isAnalyzing}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Re-analyze itinerary"
          >
            <RefreshCw className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        {optimizationResult && (
          <div className="mt-3 flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <span className="text-gray-600">Efficiency Score:</span>
              <span className={`font-medium ${
                (optimizationResult.efficiencyScore || 0) >= 80 ? 'text-green-600' :
                (optimizationResult.efficiencyScore || 0) >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {optimizationResult.efficiencyScore || 0}%
              </span>
            </div>
            {optimizationResult.totalTimeSaved && optimizationResult.totalTimeSaved > 0 && (
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-blue-600" />
                <span className="text-gray-600">Potential savings:</span>
                <span className="font-medium text-blue-600">
                  {optimizationResult.totalTimeSaved} min
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {isAnalyzing ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Analyzing your itinerary...</span>
          </div>
        ) : optimizationResult ? (
          <div className="space-y-4">
            {/* Suggestions */}
            {optimizationResult.suggestions.length > 0 ? (
              <div className="space-y-3">
                <h4 className="font-medium text-gray-800 flex items-center space-x-2">
                  <Lightbulb className="w-4 h-4 text-yellow-600" />
                  <span>Optimization Suggestions</span>
                </h4>
                
                {optimizationResult.suggestions.map((suggestion) => {
                  const Icon = getTypeIcon(suggestion.type);
                  const isExpanded = expandedSuggestions.has(suggestion.id);
                  const isApplied = appliedSuggestions.has(suggestion.id);
                  
                  return (
                    <div key={suggestion.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            <div className="p-1.5 bg-blue-100 rounded">
                              <Icon className="w-3 h-3 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h5 className="font-medium text-sm text-gray-800">
                                  {suggestion.title}
                                </h5>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                  getImpactColor(suggestion.impact)
                                }`}>
                                  {suggestion.impact} impact
                                </span>
                                {suggestion.timesSaved && (
                                  <span className="text-xs text-blue-600 font-medium">
                                    +{suggestion.timesSaved}min
                                  </span>
                                )}
                              </div>
                              
                              {isExpanded && (
                                <p className="text-sm text-gray-600 mt-2">
                                  {suggestion.description}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-2">
                            {isApplied ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <button
                                onClick={() => applySuggestion(suggestion.id)}
                                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                              >
                                Apply
                              </button>
                            )}
                            <button
                              onClick={() => toggleSuggestionExpansion(suggestion.id)}
                              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h4 className="font-medium text-gray-800 mb-1">Great itinerary!</h4>
                <p className="text-sm text-gray-600">
                  Your itinerary looks well-optimized. No major improvements needed.
                </p>
              </div>
            )}
            
            {/* AI Reasoning */}
            {optimizationResult.reasoning && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <h5 className="font-medium text-sm text-gray-800 mb-2 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  <span>AI Analysis</span>
                </h5>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">
                  {optimizationResult.reasoning}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500">
            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm">Unable to analyze itinerary.</p>
            <p className="text-xs mt-1">Check your connection and try again.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItineraryOptimizer;