import React, { useState, useRef, useEffect } from 'react';
import { AITravelService, AIRecommendation } from '../services/ai-service';
import { TripData, Location } from '../types/trip';
import { MessageCircle, MapPin, Clock, Star, DollarSign, Loader2, Send, Sparkles } from 'lucide-react';

interface AIAssistantProps {
  tripData: TripData;
  currentLocation?: Location;
  onAddRecommendation?: (recommendation: AIRecommendation) => void;
  className?: string;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'recommendations';
  content: string;
  recommendations?: AIRecommendation[];
  timestamp: Date;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  tripData,
  currentLocation,
  onAddRecommendation,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiService, setAiService] = useState<AITravelService | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize AI service (in production, get API key from environment/settings)
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY;
    if (apiKey) {
      setAiService(new AITravelService(apiKey));
    }
  }, []);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Welcome message when assistant opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: crypto.randomUUID(),
        type: 'assistant',
        content: `Hi! I'm your AI travel assistant. I can help you with:\n\n• Restaurant recommendations near your location\n• Things to do and attractions\n• Local insights and cultural tips\n• Itinerary optimization\n• Answer any travel questions\n\nWhat would you like to know about ${currentLocation?.name || tripData.destination}?`,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, messages.length, currentLocation, tripData.destination]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !aiService || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Determine if this is a request for recommendations or a general question
      const isRecommendationRequest = /\b(recommend|suggest|where|what|food|eat|restaurant|activity|do|see|visit)\b/i.test(inputValue);
      
      if (isRecommendationRequest && currentLocation) {
        // Get AI recommendations
        const recommendationType = /\b(food|eat|restaurant|dining)\b/i.test(inputValue) ? 'dining' : 'activities';
        
        const recommendations = await aiService.getContextualRecommendations({
          location: currentLocation,
          tripContext: tripData,
          userQuery: inputValue,
          recommendationType
        });

        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          type: 'recommendations',
          content: `Here are some ${recommendationType === 'dining' ? 'dining' : 'activity'} recommendations based on your request:`,
          recommendations,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, assistantMessage]);
      } else {
        // General travel question
        const response = await aiService.askTravelQuestion(
          inputValue,
          currentLocation || { id: 'unknown', name: tripData.destination, coordinates: [0, 0] },
          tripData
        );

        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          type: 'assistant',
          content: response,
          timestamp: new Date()
        };

        setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('AI Assistant error:', error);
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        type: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getQuickSuggestions = () => {
    const location = currentLocation?.name || tripData.destination;
    return [
      `Where can I eat near ${location}?`,
      `What are the must-see attractions in ${location}?`,
      `Any local tips for ${location}?`,
      `How can I optimize my itinerary?`
    ];
  };

  const handleQuickSuggestion = (suggestion: string) => {
    setInputValue(suggestion);
    inputRef.current?.focus();
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white p-4 rounded-full shadow-lg transition-all duration-200 hover:scale-105 z-50 ${className}`}
        title="AI Travel Assistant"
      >
        <Sparkles className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col z-50 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-accent-50 rounded-t-lg">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold text-gray-800">AI Travel Assistant</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          title="Close AI Assistant"
        >
          ×
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-lg ${
              message.type === 'user'
                ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white'
                : 'bg-gray-100 text-gray-800'
            }`}>
              <div className="whitespace-pre-wrap text-sm">{message.content}</div>
              
              {/* Render recommendations */}
              {message.recommendations && message.recommendations.length > 0 && (
                <div className="mt-3 space-y-2">
                  {message.recommendations.map((rec) => (
                    <RecommendationCard
                      key={rec.id}
                      recommendation={rec}
                      onAdd={() => onAddRecommendation?.(rec)}
                    />
                  ))}
                </div>
              )}
              
              <div className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-3 rounded-lg">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions (show when no messages or after welcome) */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <div className="text-xs text-gray-500 mb-2">Quick suggestions:</div>
          <div className="space-y-1">
            {getQuickSuggestions().map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleQuickSuggestion(suggestion)}
                className="w-full text-left text-xs p-2 bg-gray-50 hover:bg-gray-100 rounded border text-gray-700 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about your trip..."
            className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className="p-2 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-lg hover:from-primary-700 hover:to-accent-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            title="Send message"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface RecommendationCardProps {
  recommendation: AIRecommendation;
  onAdd: () => void;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation, onAdd }) => {
  const getTypeIcon = () => {
    switch (recommendation.type) {
      case 'restaurant':
        return <DollarSign className="w-4 h-4" />;
      case 'activity':
        return <MapPin className="w-4 h-4" />;
      default:
        return <Star className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 text-gray-800">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          {getTypeIcon()}
          <h4 className="font-medium text-sm">{recommendation.title}</h4>
        </div>
        <button
          onClick={onAdd}
          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
        >
          Add
        </button>
      </div>
      
      <p className="text-xs text-gray-600 mb-2">{recommendation.description}</p>
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-3">
          {recommendation.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span>{recommendation.rating}</span>
            </div>
          )}
          {recommendation.priceRange && (
            <span>{recommendation.priceRange}</span>
          )}
          {recommendation.walkingTime && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{recommendation.walkingTime}</span>
            </div>
          )}
        </div>
      </div>
      
      {recommendation.reasoning && (
        <div className="mt-2 text-xs text-gray-500 italic">
          {recommendation.reasoning}
        </div>
      )}
    </div>
  );
};

export default AIAssistant;