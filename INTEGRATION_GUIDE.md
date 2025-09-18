# Quick Integration Guide

This guide shows how to integrate the AI features into your existing TripLink application.

## 🚀 Quick Start (5 minutes)

### Step 1: Add Environment Variables

1. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```

2. Get your DeepSeek API key from [platform.deepseek.com](https://platform.deepseek.com/)

3. Add to `.env.local`:
   ```env
   DEEPSEEK_API_KEY=your_api_key_here
   NEXT_PUBLIC_DEEPSEEK_API_KEY=your_api_key_here
   NEXT_PUBLIC_ENABLE_AI_FEATURES=true
   ```

### Step 2: Install Dependencies

```bash
npm install lucide-react
```

### Step 3: Add to Your Trip Page

```tsx
// pages/trip/[id].tsx or your main trip component
import AIIntegration from '../src/components/AIIntegration';

export default function TripPage() {
  const [tripData, setTripData] = useState<TripData>(/* your trip data */);
  const [currentLocation, setCurrentLocation] = useState<Location>(/* current location */);

  return (
    <div className="trip-page">
      {/* Your existing trip components */}
      <TripMap tripData={tripData} />
      <TripTimeline tripData={tripData} />
      
      {/* Add AI Features */}
      <AIIntegration
        tripData={tripData}
        currentLocation={currentLocation}
        onUpdateTrip={setTripData}
        onAddActivity={(activity) => {
          // Add activity to your trip
          const newTrip = {
            ...tripData,
            activities: [...tripData.activities, activity as Activity]
          };
          setTripData(newTrip);
        }}
      />
    </div>
  );
}
```

## 🎯 Real-World Usage Examples

### Example 1: User in Tokyo asks "Where can I eat near Tokyo Station?"

**AI Response:**
- 🍜 **Ramen Jiro Kanda** - Famous tonkotsu ramen, 3-min walk
- 🍱 **Daimaru Depachika** - Premium food court, 5-min walk  
- 🍣 **Sushi Zanmai** - Fresh sushi, 7-min walk

### Example 2: Smart Suggestions at 7 AM in Seoul

**Auto-generated prompts:**
- "Where can I get breakfast near Myeongdong?"
- "Morning activities in Seoul?"
- "How to get around Seoul?"

### Example 3: Itinerary Optimization

**Before:** Shibuya → Harajuku → Shibuya → Roppongi  
**AI Suggestion:** Group Shibuya activities together, save 45 minutes

## 🔧 Advanced Integration

### Custom Location Detection

```tsx
// Integrate with your existing location service
const getCurrentLocation = (): Location | undefined => {
  // Your existing logic to get current location
  // Could be from GPS, user selection, or trip context
  return {
    id: 'tokyo-station',
    name: 'Tokyo Station',
    coordinates: [139.7673, 35.6812],
    city: 'Tokyo',
    country: 'Japan'
  };
};

<AIIntegration
  currentLocation={getCurrentLocation()}
  // ... other props
/>
```

### Custom Activity Integration

```tsx
const handleAddActivity = (aiRecommendation: Partial<Activity>) => {
  // Convert AI recommendation to your Activity format
  const activity: Activity = {
    ...aiRecommendation,
    id: generateId(),
    userId: currentUser.id,
    tripId: tripData.id,
    createdAt: new Date().toISOString(),
    // Add any other required fields
  };
  
  // Add to your state management (Redux, Zustand, etc.)
  dispatch(addActivityToTrip(activity));
  
  // Or update local state
  setTripData(prev => ({
    ...prev,
    activities: [...prev.activities, activity]
  }));
};
```

### Integration with Existing Map

```tsx
// If you have an existing map component
const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendation | null>(null);

<AIIntegration
  onAddRecommendation={(rec) => {
    // Highlight on map
    setSelectedRecommendation(rec);
    // Add to trip
    handleAddActivity(rec);
  }}
/>

<TripMap
  highlightedLocation={selectedRecommendation?.location}
  // ... other props
/>
```

## 🎨 Styling Customization

### Override Default Styles

```tsx
<AIIntegration
  className="my-custom-ai-container"
  // ... other props
/>
```

```css
/* globals.css */
.my-custom-ai-container {
  /* Your custom styles */
}

/* Override specific components */
.my-custom-ai-container .ai-assistant-button {
  background-color: your-brand-color;
}
```

### Dark Mode Support

```tsx
// The components support Tailwind's dark mode
<div className="dark">
  <AIIntegration /* ... */ />
</div>
```

## 🔒 Security Best Practices

### Environment Variables

```env
# ✅ Good - Server-side only
DEEPSEEK_API_KEY=sk-...

# ✅ Good - Client-side safe
NEXT_PUBLIC_ENABLE_AI_FEATURES=true

# ❌ Bad - Never expose server keys to client
# NEXT_PUBLIC_DEEPSEEK_API_KEY=sk-...
```

### API Key Protection

```typescript
// For production, use server-side API routes
// pages/api/ai/recommendations.ts
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const apiKey = process.env.DEEPSEEK_API_KEY; // Server-side only
  // ... make API calls
}
```

## 📱 Mobile Responsiveness

The AI components are mobile-responsive by default:

```tsx
// Components automatically adapt to screen size
<AIIntegration
  className="w-full max-w-md mx-auto" // Mobile-first
  // ... other props
/>
```

## 🐛 Troubleshooting

### Common Issues

1. **"AI Features Unavailable"**
   ```bash
   # Check environment variables
   echo $DEEPSEEK_API_KEY
   echo $NEXT_PUBLIC_ENABLE_AI_FEATURES
   ```

2. **TypeScript Errors**
   ```bash
   # Ensure types are properly imported
   npm install @types/react @types/node
   ```

3. **Styling Issues**
   ```bash
   # Ensure Tailwind CSS is configured
   npm install tailwindcss
   ```

### Debug Mode

```tsx
// Enable detailed logging
const [debugMode, setDebugMode] = useState(process.env.NODE_ENV === 'development');

<AIIntegration
  debug={debugMode}
  // ... other props
/>
```

## 🚀 Deployment

### Vercel

```bash
# Add environment variables in Vercel dashboard
vercel env add DEEPSEEK_API_KEY
vercel env add NEXT_PUBLIC_ENABLE_AI_FEATURES
```

### Docker

```dockerfile
# Dockerfile
ENV DEEPSEEK_API_KEY=${DEEPSEEK_API_KEY}
ENV NEXT_PUBLIC_ENABLE_AI_FEATURES=true
```

## 📊 Monitoring

### API Usage Tracking

```typescript
// Add to your analytics
const trackAIUsage = (action: string, data?: any) => {
  analytics.track('AI_Feature_Used', {
    action,
    timestamp: new Date().toISOString(),
    ...data
  });
};

<AIIntegration
  onAIInteraction={trackAIUsage}
  // ... other props
/>
```

---

**That's it!** Your TripLink app now has AI-powered travel assistance. Users can ask questions like "Where should I eat in Tokyo?" and get contextual, real-time recommendations based on their location and trip context.