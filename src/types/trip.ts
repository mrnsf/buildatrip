export interface Location {
  id: string;
  name: string;
  address?: string;
  coordinates: [number, number]; // [longitude, latitude]
  city?: string;
  country?: string;
  timezone?: string;
}

export interface DateRange {
  start: string; // ISO date string
  end: string;   // ISO date string
}

export interface TimeSlot {
  start: string; // ISO datetime string
  end: string;   // ISO datetime string
}

export interface Transportation {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'car' | 'ferry' | 'other';
  provider: string;
  confirmationNumber?: string;
  departure: {
    location: Location;
    time: string; // ISO datetime string
    terminal?: string;
    gate?: string;
  };
  arrival: {
    location: Location;
    time: string; // ISO datetime string
    terminal?: string;
    gate?: string;
  };
  duration?: number; // minutes
  price?: {
    amount: number;
    currency: string;
  };
  seatNumber?: string;
  class?: string;
  status?: 'confirmed' | 'pending' | 'cancelled';
  sourceUrl?: string;
}

export interface Accommodation {
  id: string;
  name: string;
  type: 'hotel' | 'airbnb' | 'hostel' | 'resort' | 'apartment' | 'other';
  location: Location;
  checkIn: string; // ISO datetime string
  checkOut: string; // ISO datetime string
  confirmationNumber?: string;
  roomType?: string;
  guests: number;
  price?: {
    amount: number;
    currency: string;
    per?: 'night' | 'stay';
  };
  amenities?: string[];
  rating?: number;
  contact?: {
    phone?: string;
    email?: string;
  };
  sourceUrl?: string;
}

export interface Activity {
  id: string;
  name: string;
  type: 'attraction' | 'restaurant' | 'tour' | 'event' | 'meeting' | 'other';
  location: Location;
  date: string; // ISO date string
  timeSlot?: TimeSlot;
  description?: string;
  price?: {
    amount: number;
    currency: string;
  };
  duration?: number; // minutes
  confirmationNumber?: string;
  contact?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  rating?: number;
  tags?: string[];
  sourceUrl?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  location: Location;
  cuisine: string[];
  priceRange: '$' | '$$' | '$$$' | '$$$$';
  rating?: number;
  openingHours?: {
    [day: string]: string; // e.g., "monday": "9:00-22:00"
  };
  contact?: {
    phone?: string;
    website?: string;
  };
  features?: string[]; // e.g., ['outdoor seating', 'vegetarian options']
  reservationRequired?: boolean;
}

export interface TransitInfo {
  walkingTimeToStation: number; // minutes
  nearestStation: {
    name: string;
    line: string;
    distance: number; // meters
  };
  timeToCenter: number; // minutes
  stationsToCenter: number;
  lastMileOptions?: {
    type: 'bike' | 'scooter' | 'rideshare' | 'taxi';
    estimatedTime: number;
    estimatedCost?: number;
  }[];
}

export interface TripData {
  id: string;
  title: string;
  destination: string;
  dates?: DateRange;
  description?: string;
  status: 'planning' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  
  // Core trip components
  transportation: Transportation[];
  accommodations: Accommodation[];
  activities: Activity[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  userId: string;
  
  // Settings
  timezone: string;
  currency: string;
  mapProvider?: 'maptiler' | 'openmaptiles';
  mapStyle?: 'streets' | 'outdoor' | 'topo' | 'satellite';
  
  // AI-enhanced data
  aiInsights?: {
    recommendations: any[];
    optimizations: string[];
    localTips: string[];
    lastUpdated: string;
  };
  
  // Transit proximity data
  transitInfo?: {
    [locationId: string]: TransitInfo;
  };
  
  // Budget tracking
  budget?: {
    total?: number;
    spent: number;
    currency: string;
    categories: {
      transportation: number;
      accommodation: number;
      food: number;
      activities: number;
      other: number;
    };
  };
  
  // Sharing settings
  sharing?: {
    isPublic: boolean;
    shareUrl?: string;
    allowEditing: boolean;
    sharedWith?: string[]; // user IDs
  };
}

export interface TripSummary {
  id: string;
  title: string;
  destination: string;
  dates?: DateRange;
  status: TripData['status'];
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
}

// Utility types for API responses
export interface ParsedLinkData {
  type: 'flight' | 'accommodation' | 'activity' | 'transportation' | 'unknown';
  confidence: number;
  extractedData: Partial<Transportation | Accommodation | Activity>;
  sourceUrl: string;
  rawData?: any;
}

export interface LinkIngestRequest {
  url: string;
  tripId: string;
  userHint?: string; // Optional hint about what type of link this is
}

export interface LinkIngestResponse {
  success: boolean;
  linkId: string;
  parsedData?: ParsedLinkData;
  error?: string;
  requiresUserConfirmation?: boolean;
}

// Export utility functions
export const createEmptyTrip = (userId: string, title: string, destination: string): TripData => ({
  id: crypto.randomUUID(),
  title,
  destination,
  status: 'planning',
  transportation: [],
  accommodations: [],
  activities: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  userId,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  currency: 'USD'
});

export const calculateTripDuration = (trip: TripData): number => {
  if (!trip.dates) return 0;
  const start = new Date(trip.dates.start);
  const end = new Date(trip.dates.end);
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
};

export const getTripBounds = (trip: TripData): [[number, number], [number, number]] | null => {
  const allLocations = [
    ...trip.transportation.flatMap(t => [t.departure.location, t.arrival.location]),
    ...trip.accommodations.map(a => a.location),
    ...trip.activities.map(a => a.location)
  ];
  
  if (allLocations.length === 0) return null;
  
  const lngs = allLocations.map(loc => loc.coordinates[0]);
  const lats = allLocations.map(loc => loc.coordinates[1]);
  
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)]
  ];
};

export default TripData;