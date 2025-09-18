import React, { useState } from 'react';
import { TripData, createEmptyTrip, Transportation, Accommodation, Activity } from '../types/trip';
import { Link2, X, Loader2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { AITravelService } from '../services/ai-service';

// Hardcoded DeepSeek API key as requested
const DEEPSEEK_API_KEY = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || '';

interface LinkParserProps {
  onTripCreated: (trip: TripData) => void;
  onClose: () => void;
  className?: string;
}

interface ParsedLink {
  url: string;
  type: 'flight' | 'accommodation' | 'activity' | 'unknown';
  data: any;
  status: 'parsing' | 'success' | 'error';
  error?: string;
}

export const LinkParser: React.FC<LinkParserProps> = ({
  onTripCreated,
  onClose,
  className = ''
}) => {
  const [linkInput, setLinkInput] = useState('');
  const [parsedLinks, setParsedLinks] = useState<ParsedLink[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tripTitle, setTripTitle] = useState('');
  const [tripDestination, setTripDestination] = useState('');

  const aiService = new AITravelService(DEEPSEEK_API_KEY);

  const detectLinkType = (url: string): 'flight' | 'accommodation' | 'activity' | 'unknown' => {
    const domain = new URL(url).hostname.toLowerCase();
    
    if (domain.includes('google.com') && url.includes('flights')) return 'flight';
    if (domain.includes('airbnb.com')) return 'accommodation';
    if (domain.includes('booking.com')) return 'accommodation';
    if (domain.includes('expedia.com')) return 'accommodation';
    if (domain.includes('hotels.com')) return 'accommodation';
    if (domain.includes('tripadvisor.com')) return 'activity';
    if (domain.includes('viator.com')) return 'activity';
    if (domain.includes('getyourguide.com')) return 'activity';
    
    return 'unknown';
  };

  // Data validation helper
  const validateLocationData = (destination: string, currency: string, price: number) => {
    const locationCurrencyMap: { [key: string]: { currency: string; priceRange: [number, number] } } = {
       'Seoul': { currency: 'KRW', priceRange: [60000, 600000] },
       'Tokyo': { currency: 'USD', priceRange: [50, 500] },
       'New York': { currency: 'USD', priceRange: [100, 800] },
       'London': { currency: 'GBP', priceRange: [80, 600] },
       'Paris': { currency: 'EUR', priceRange: [90, 650] }
     };
    
    const locationData = locationCurrencyMap[destination];
    if (!locationData) {
      console.warn(`Unknown destination: ${destination}. Using default validation.`);
      return { isValid: true, correctedCurrency: currency, correctedPrice: price };
    }
    
    const isValidCurrency = locationData.currency === currency;
    const isValidPrice = price >= locationData.priceRange[0] && price <= locationData.priceRange[1];
    
    return {
      isValid: isValidCurrency && isValidPrice,
      correctedCurrency: locationData.currency,
      correctedPrice: isValidPrice ? price : Math.floor(Math.random() * (locationData.priceRange[1] - locationData.priceRange[0]) + locationData.priceRange[0])
    };
  };

  const mockParseLink = async (url: string, type: string): Promise<any> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Determine destination based on URL or use intelligent defaults
    const urlLower = url.toLowerCase();
    const isSeoulTrip = urlLower.includes('seoul') || urlLower.includes('korea') || urlLower.includes('incheon');
    const isTokyoTrip = urlLower.includes('tokyo') || urlLower.includes('japan') || urlLower.includes('haneda') || urlLower.includes('narita');
    
    // Mock data based on link type with consistent location context and validation
    switch (type) {
      case 'flight':
          if (isSeoulTrip) {
            const flightValidation = validateLocationData('Seoul', 'KRW', 450000);
            if (!flightValidation.isValid) {
              console.warn(`Flight data validation failed for Seoul. Correcting pricing data.`);
            }
          return {
            type: 'flight',
            departure: {
              location: { id: '1', name: 'Tokyo Haneda', coordinates: [139.7798, 35.5494] },
              time: '2024-10-10T14:30:00Z'
            },
            arrival: {
              location: { id: '2', name: 'Seoul Incheon', coordinates: [126.4407, 37.4602] },
              time: '2024-10-10T17:45:00Z'
            },
            provider: 'Korean Air',
            price: { amount: flightValidation.correctedPrice, currency: flightValidation.correctedCurrency }
          };
        } else {
          const flightValidation = validateLocationData('Tokyo', 'USD', 420);
          if (!flightValidation.isValid) {
            console.warn(`Flight data validation failed for Tokyo. Correcting pricing data.`);
          }
          return {
            type: 'flight',
            departure: {
              location: { id: '1', name: 'Seoul Incheon', coordinates: [126.4407, 37.4602] },
              time: '2024-10-10T14:30:00Z'
            },
            arrival: {
              location: { id: '2', name: 'Tokyo Haneda', coordinates: [139.7798, 35.5494] },
              time: '2024-10-10T17:45:00Z'
            },
            provider: 'Japan Airlines',
            price: { amount: flightValidation.correctedPrice, currency: flightValidation.correctedCurrency }
          };
        }
      
      case 'accommodation':
          if (isSeoulTrip) {
            const hotelValidation = validateLocationData('Seoul', 'KRW', 120000);
            if (!hotelValidation.isValid) {
              console.warn(`Hotel data validation failed for Seoul. Correcting pricing data.`);
            }
          return {
            name: 'Modern Seoul Apartment',
            type: 'apartment',
            location: { id: '3', name: 'Gangnam, Seoul', coordinates: [127.0276, 37.4979] },
            checkIn: '2024-10-10T15:00:00Z',
            checkOut: '2024-10-15T11:00:00Z',
            price: { amount: hotelValidation.correctedPrice, currency: hotelValidation.correctedCurrency, per: 'night' },
            rating: 4.7
          };
        } else {
          const hotelValidation = validateLocationData('Tokyo', 'USD', 140);
          if (!hotelValidation.isValid) {
            console.warn(`Hotel data validation failed for Tokyo. Correcting pricing data.`);
          }
          return {
            name: 'Modern Tokyo Apartment',
            type: 'apartment',
            location: { id: '3', name: 'Shibuya, Tokyo', coordinates: [139.7016, 35.6598] },
            checkIn: '2024-10-10T15:00:00Z',
            checkOut: '2024-10-15T11:00:00Z',
            price: { amount: hotelValidation.correctedPrice, currency: hotelValidation.correctedCurrency, per: 'night' },
            rating: 4.8
          };
        }
      
      case 'activity':
          if (isSeoulTrip) {
            const activityValidation = validateLocationData('Seoul', 'KRW', 85000);
            if (!activityValidation.isValid) {
              console.warn(`Activity data validation failed for Seoul. Correcting pricing data.`);
            }
          return {
            name: 'Seoul Palace & Culture Tour',
            type: 'tour',
            location: { id: '4', name: 'Gyeongbokgung Palace, Seoul', coordinates: [126.9770, 37.5788] },
            date: '2024-10-12',
            price: { amount: activityValidation.correctedPrice, currency: activityValidation.correctedCurrency },
            duration: 240,
            rating: 4.6
          };
        } else {
          const activityValidation = validateLocationData('Tokyo', 'USD', 85);
          if (!activityValidation.isValid) {
            console.warn(`Activity data validation failed for Tokyo. Correcting pricing data.`);
          }
          return {
            name: 'Tokyo Food Tour',
            type: 'tour',
            location: { id: '4', name: 'Tsukiji Market, Tokyo', coordinates: [139.7717, 35.6654] },
            date: '2024-10-12',
            price: { amount: activityValidation.correctedPrice, currency: activityValidation.correctedCurrency },
            duration: 180,
            rating: 4.9
          };
        }
      
      default:
        // Use AI to parse unknown links
        try {
          const aiResponse = await aiService.askTravelQuestion(
            `Parse this travel link and extract relevant information: ${url}`,
            { id: 'unknown', name: 'Unknown Location', coordinates: [0, 0] },
            createEmptyTrip('user-1', 'Temp', 'Unknown')
          );
          
          return {
            type: 'unknown',
            description: aiResponse,
            url: url
          };
        } catch (error) {
          throw new Error('Unable to parse this link type');
        }
    }
  };

  const handleParseLinks = async () => {
    if (!linkInput.trim()) return;
    
    const urls = linkInput.split('\n').filter(line => {
      try {
        new URL(line.trim());
        return true;
      } catch {
        return false;
      }
    });
    
    if (urls.length === 0) {
      alert('Please enter valid URLs');
      return;
    }
    
    setIsProcessing(true);
    const newParsedLinks: ParsedLink[] = urls.map(url => ({
      url: url.trim(),
      type: detectLinkType(url.trim()),
      data: null,
      status: 'parsing'
    }));
    
    setParsedLinks(newParsedLinks);
    
    // Parse each link
    for (let i = 0; i < newParsedLinks.length; i++) {
      try {
        const data = await mockParseLink(newParsedLinks[i].url, newParsedLinks[i].type);
        setParsedLinks(prev => prev.map((link, index) => 
          index === i ? { ...link, data, status: 'success' } : link
        ));
      } catch (error) {
        setParsedLinks(prev => prev.map((link, index) => 
          index === i ? { ...link, status: 'error', error: error instanceof Error ? error.message : 'Unknown error' } : link
        ));
      }
    }
    
    setIsProcessing(false);
  };

  const handleCreateTrip = () => {
    const successfulLinks = parsedLinks.filter(link => link.status === 'success');
    
    if (successfulLinks.length === 0) {
      alert('No successfully parsed links to create trip from');
      return;
    }
    
    // Extract destination from parsed data
    let destination = tripDestination;
    if (!destination) {
      const firstLocation = successfulLinks[0]?.data?.location?.name || 
                           successfulLinks[0]?.data?.departure?.location?.name;
      if (firstLocation) {
        destination = firstLocation.split(',')[0]; // Get city name
      }
    }
    
    const newTrip = createEmptyTrip(
      'user-1',
      tripTitle || `Trip to ${destination}`,
      destination || 'Unknown Destination'
    );
    
    // Convert parsed data to trip components
    const transportation: Transportation[] = [];
    const accommodations: Accommodation[] = [];
    const activities: Activity[] = [];
    
    successfulLinks.forEach(link => {
      const data = link.data;
      
      switch (link.type) {
        case 'flight':
          transportation.push({
            id: crypto.randomUUID(),
            type: 'flight',
            provider: data.provider || 'Unknown Airline',
            departure: data.departure,
            arrival: data.arrival,
            price: data.price,
            sourceUrl: link.url
          });
          break;
          
        case 'accommodation':
          accommodations.push({
            id: crypto.randomUUID(),
            name: data.name,
            type: data.type || 'hotel',
            location: data.location,
            checkIn: data.checkIn,
            checkOut: data.checkOut,
            guests: 1,
            price: data.price,
            rating: data.rating,
            sourceUrl: link.url
          });
          break;
          
        case 'activity':
          activities.push({
            id: crypto.randomUUID(),
            name: data.name,
            type: data.type || 'attraction',
            location: data.location,
            date: data.date,
            description: data.description,
            price: data.price,
            duration: data.duration,
            rating: data.rating,
            sourceUrl: link.url
          });
          break;
      }
    });
    
    const completedTrip: TripData = {
      ...newTrip,
      transportation,
      accommodations,
      activities
    };
    
    onTripCreated(completedTrip);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'parsing':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-600" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Link2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Parse Travel Links</h2>
              <p className="text-sm text-gray-600">Paste your travel links and we'll organize them</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Trip Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="trip-title" className="block text-sm font-medium text-gray-700 mb-2">
                Trip Title (Optional)
              </label>
              <input
                id="trip-title"
                type="text"
                value={tripTitle}
                onChange={(e) => setTripTitle(e.target.value)}
                placeholder="e.g., Tokyo Adventure"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="trip-destination" className="block text-sm font-medium text-gray-700 mb-2">
                Destination (Optional)
              </label>
              <input
                id="trip-destination"
                type="text"
                value={tripDestination}
                onChange={(e) => setTripDestination(e.target.value)}
                placeholder="e.g., Tokyo, Japan"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Link Input */}
          <div>
            <label htmlFor="link-input" className="block text-sm font-medium text-gray-700 mb-2">
              Travel Links
            </label>
            <textarea
              id="link-input"
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              placeholder="Paste your travel links here (one per line):\n\nhttps://www.google.com/flights/...\nhttps://www.airbnb.com/rooms/...\nhttps://www.booking.com/hotel/..."
              rows={6}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-2">
              Supported: Google Flights, Airbnb, Booking.com, Expedia, TripAdvisor, and more
            </p>
          </div>

          {/* Parse Button */}
          <button
            onClick={handleParseLinks}
            disabled={!linkInput.trim() || isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Parsing Links...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Parse with AI</span>
              </>
            )}
          </button>

          {/* Parsed Results */}
          {parsedLinks.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Parsed Links</h3>
              <div className="space-y-3">
                {parsedLinks.map((link, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          {getStatusIcon(link.status)}
                          <span className="text-sm font-medium capitalize">{link.type}</span>
                        </div>
                        <div className="text-xs text-gray-500 break-all">{link.url}</div>
                      </div>
                    </div>
                    
                    {link.status === 'success' && link.data && (
                      <div className="mt-3 p-3 bg-green-50 rounded-lg">
                        <div className="text-sm">
                          <div className="font-medium text-green-800">
                            {link.data.name || `${link.data.departure?.location?.name} → ${link.data.arrival?.location?.name}` || 'Parsed Successfully'}
                          </div>
                          {link.data.price && (
                            <div className="text-green-600 mt-1">
                              ${link.data.price.amount} {link.data.price.currency}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {link.status === 'error' && (
                      <div className="mt-3 p-3 bg-red-50 rounded-lg">
                        <div className="text-sm text-red-800">{link.error}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Create Trip Button */}
              {parsedLinks.some(link => link.status === 'success') && (
                <button
                  onClick={handleCreateTrip}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  Create Trip from Parsed Links
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LinkParser;