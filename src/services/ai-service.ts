import { DeepSeekAPI } from './deepseek-client';
import { TripData, Location, Activity, Restaurant } from '../types/trip';

export interface AIRecommendationRequest {
  location: Location;
  tripContext: TripData;
  userQuery?: string;
  recommendationType: 'dining' | 'activities' | 'general' | 'optimization';
  preferences?: {
    budget?: 'low' | 'medium' | 'high';
    cuisine?: string[];
    activityTypes?: string[];
    travelStyle?: 'luxury' | 'budget' | 'adventure' | 'cultural' | 'relaxed';
  };
}

export interface AIRecommendation {
  id: string;
  type: 'restaurant' | 'activity' | 'tip' | 'optimization';
  title: string;
  description: string;
  location?: {
    name: string;
    address: string;
    coordinates: [number, number];
  };
  rating?: number;
  priceRange?: string;
  openingHours?: string;
  walkingTime?: string;
  transitInfo?: string;
  confidence: number;
  reasoning: string;
}

export class AITravelService {
  private deepseek: DeepSeekAPI;

  constructor(apiKey: string) {
    this.deepseek = new DeepSeekAPI(apiKey);
  }

  /**
   * Get contextual recommendations based on user's current location and trip context
   */
  async getContextualRecommendations(
    request: AIRecommendationRequest
  ): Promise<AIRecommendation[]> {
    const prompt = this.buildRecommendationPrompt(request);
    
    try {
      const response = await this.deepseek.chat([
        {
          role: 'system',
          content: this.getSystemPrompt(request.recommendationType)
        },
        {
          role: 'user',
          content: prompt
        }
      ]);

      return this.parseRecommendations(response.content);
    } catch (error) {
      console.error('AI recommendation error:', error);
      return [];
    }
  }

  /**
   * Answer specific travel questions with context
   */
  async askTravelQuestion(
    question: string,
    location: Location,
    tripContext: TripData
  ): Promise<string> {
    const contextPrompt = `
Current location: ${location.name}
Trip context: ${this.formatTripContext(tripContext)}
User question: ${question}`;

    try {
      const response = await this.deepseek.chat([
        {
          role: 'system',
          content: 'You are a knowledgeable travel assistant. Provide helpful, accurate, and contextual answers about travel destinations, local customs, dining, activities, and practical travel advice. Always consider the user\'s current location and trip context when answering.'
        },
        {
          role: 'user',
          content: contextPrompt
        }
      ]);

      return response.content;
    } catch (error) {
      console.error('AI question answering error:', error);
      return 'I\'m sorry, I couldn\'t process your question right now. Please try again later.';
    }
  }

  /**
   * Optimize itinerary based on location proximity and timing
   */
  async optimizeItinerary(tripData: TripData): Promise<{
    suggestions: string[];
    optimizedSchedule?: any[];
    reasoning: string;
  }> {
    const prompt = `
Analyze this trip itinerary and suggest optimizations:
${this.formatTripContext(tripData)}

Consider:
- Location proximity and travel time
- Opening hours and timing conflicts
- Logical flow of activities
- Transportation efficiency
- Rest periods and meal times`;

    try {
      const response = await this.deepseek.chat([
        {
          role: 'system',
          content: 'You are a travel optimization expert. Analyze itineraries and suggest improvements for efficiency, enjoyment, and practicality. Provide specific, actionable recommendations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]);

      return this.parseOptimizationResponse(response.content);
    } catch (error) {
      console.error('AI optimization error:', error);
      return {
        suggestions: [],
        reasoning: 'Unable to analyze itinerary at this time.'
      };
    }
  }

  /**
   * Get local insights and cultural tips
   */
  async getLocalInsights(
    location: Location,
    interests?: string[]
  ): Promise<{
    culturalTips: string[];
    localCustoms: string[];
    practicalAdvice: string[];
    hiddenGems: string[];
  }> {
    const prompt = `
Provide local insights for: ${location.name}
User interests: ${interests?.join(', ') || 'general travel'}

Include:
- Cultural etiquette and customs
- Practical travel tips
- Hidden gems and local favorites
- Things to avoid or be aware of`;

    try {
      const response = await this.deepseek.chat([
        {
          role: 'system',
          content: 'You are a local travel expert with deep knowledge of destinations worldwide. Provide authentic, practical, and culturally sensitive advice.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]);

      return this.parseInsightsResponse(response.content);
    } catch (error) {
      console.error('AI insights error:', error);
      return {
        culturalTips: [],
        localCustoms: [],
        practicalAdvice: [],
        hiddenGems: []
      };
    }
  }

  private buildRecommendationPrompt(request: AIRecommendationRequest): string {
    const { location, tripContext, userQuery, preferences } = request;
    
    let prompt = `Location: ${location.name}\n`;
    
    if (tripContext.activities?.length) {
      prompt += `Current itinerary: ${tripContext.activities.map(a => a.name).join(', ')}\n`;
    }
    
    if (preferences) {
      prompt += `Preferences: Budget: ${preferences.budget || 'any'}, `;
      if (preferences.cuisine?.length) {
        prompt += `Cuisine: ${preferences.cuisine.join(', ')}, `;
      }
      if (preferences.travelStyle) {
        prompt += `Style: ${preferences.travelStyle}`;
      }
      prompt += '\n';
    }
    
    if (userQuery) {
      prompt += `Specific request: ${userQuery}\n`;
    }
    
    return prompt;
  }

  private getSystemPrompt(type: string): string {
    const basePrompt = 'You are a knowledgeable travel assistant. Provide recommendations in JSON format with the following structure: [{"id": "unique-id", "type": "restaurant|activity|tip", "title": "Name", "description": "Description", "location": {"name": "Place name", "address": "Address", "coordinates": [lng, lat]}, "rating": 4.5, "priceRange": "$-$$$$", "walkingTime": "5 min walk", "confidence": 0.9, "reasoning": "Why recommended"}]';
    
    switch (type) {
      case 'dining':
        return basePrompt + ' Focus on restaurants, cafes, and food experiences. Consider local cuisine, dietary restrictions, and ambiance.';
      case 'activities':
        return basePrompt + ' Focus on attractions, experiences, and things to do. Consider interests, time of day, and seasonal factors.';
      case 'optimization':
        return basePrompt + ' Focus on improving itinerary efficiency, timing, and flow.';
      default:
        return basePrompt + ' Provide diverse recommendations including dining, activities, and practical tips.';
    }
  }

  private parseRecommendations(content: string): AIRecommendation[] {
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\[.*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return [];
    } catch (error) {
      console.error('Failed to parse recommendations:', error);
      return [];
    }
  }

  private parseOptimizationResponse(content: string): {
    suggestions: string[];
    optimizedSchedule?: any[];
    reasoning: string;
  } {
    // Simple parsing - in production, you'd want more robust parsing
    const lines = content.split('\n').filter(line => line.trim());
    const suggestions = lines.filter(line => line.includes('•') || line.includes('-')).map(line => line.replace(/^[•-]\s*/, ''));
    
    return {
      suggestions,
      reasoning: content
    };
  }

  private parseInsightsResponse(content: string): {
    culturalTips: string[];
    localCustoms: string[];
    practicalAdvice: string[];
    hiddenGems: string[];
  } {
    // Simple parsing - extract bullet points under different sections
    const sections: {
      culturalTips: string[];
      localCustoms: string[];
      practicalAdvice: string[];
      hiddenGems: string[];
    } = {
      culturalTips: [],
      localCustoms: [],
      practicalAdvice: [],
      hiddenGems: []
    };

    const lines = content.split('\n');
    let currentSection: keyof typeof sections | '' = '';

    for (const line of lines) {
      const trimmed = line.trim().toLowerCase();
      if (trimmed.includes('cultural') || trimmed.includes('etiquette')) {
        currentSection = 'culturalTips';
      } else if (trimmed.includes('custom') || trimmed.includes('tradition')) {
        currentSection = 'localCustoms';
      } else if (trimmed.includes('practical') || trimmed.includes('advice')) {
        currentSection = 'practicalAdvice';
      } else if (trimmed.includes('hidden') || trimmed.includes('gem')) {
        currentSection = 'hiddenGems';
      } else if ((line.includes('•') || line.includes('-')) && currentSection) {
        sections[currentSection].push(line.replace(/^[•-]\s*/, '').trim());
      }
    }

    return sections;
  }

  private formatTripContext(tripData: TripData): string {
    let context = `Trip to: ${tripData.destination}\n`;
    
    if (tripData.dates) {
      context += `Dates: ${tripData.dates.start} to ${tripData.dates.end}\n`;
    }
    
    if (tripData.activities?.length) {
      context += `Planned activities: ${tripData.activities.map(a => `${a.name} (${a.date})`).join(', ')}\n`;
    }
    
    if (tripData.accommodations?.length) {
      context += `Staying at: ${tripData.accommodations.map(a => a.name).join(', ')}\n`;
    }
    
    return context;
  }
}

export default AITravelService;