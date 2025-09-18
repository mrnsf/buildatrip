# API Setup Guide

This application integrates with several external APIs to provide comprehensive travel planning features. To run the integration tests successfully, you'll need to obtain API keys from the following services:

## Required API Keys

### 1. OpenWeatherMap API
- **Purpose**: Weather data and air quality information
- **Get API Key**: https://openweathermap.org/api
- **Environment Variables**:
  - `NEXT_PUBLIC_OPENWEATHER_API_KEY`
  - `OPENWEATHER_API_KEY`
  - `NEXT_PUBLIC_AIR_QUALITY_API_KEY`
  - `AIR_QUALITY_API_KEY`

### 2. Google Maps API
- **Purpose**: Maps, Places, Geocoding, and Routing
- **Get API Key**: https://console.cloud.google.com/
- **Environment Variables**:
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
  - `GOOGLE_MAPS_API_KEY`

### 3. OpenTripMap API
- **Purpose**: Points of Interest (POI) data
- **Get API Key**: https://opentripmap.io/
- **Environment Variables**:
  - `NEXT_PUBLIC_OPENTRIPMAP_API_KEY`
  - `OPENTRIPMAP_API_KEY`

### 4. DeepSeek AI API
- **Purpose**: AI-powered travel recommendations
- **Get API Key**: https://platform.deepseek.com/
- **Environment Variables**:
  - `DEEPSEEK_API_KEY`
  - `NEXT_PUBLIC_DEEPSEEK_API_KEY`

## Setup Instructions

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Replace the placeholder values in `.env` with your actual API keys:
   ```bash
   # Replace 'your_openweather_api_key_here' with your actual OpenWeatherMap API key
   NEXT_PUBLIC_OPENWEATHER_API_KEY=your_actual_api_key
   
   # Replace 'your_opentripmap_api_key_here' with your actual OpenTripMap API key
   NEXT_PUBLIC_OPENTRIPMAP_API_KEY=your_actual_api_key
   
   # And so on for other services...
   ```

3. Restart your development server:
   ```bash
   npm run dev
   ```

4. Run the integration tests:
   ```bash
   npx playwright test
   ```

## Test Status

**Note**: Integration tests will fail if API keys are not properly configured. The tests make real API calls to validate functionality.

- ✅ **Link Parsing Tests**: No API keys required
- ❌ **Weather API Tests**: Requires valid OpenWeatherMap API key
- ❌ **Air Quality Tests**: Requires valid OpenWeatherMap API key
- ❌ **Places API Tests**: Requires valid Google Maps API key
- ❌ **OpenTripMap Tests**: Requires valid OpenTripMap API key
- ❌ **Routing Tests**: Requires valid Google Maps API key
- ✅ **AI Integration Tests**: Uses existing DeepSeek API key

## Free Tier Limits

Most APIs offer free tiers suitable for development and testing:

- **OpenWeatherMap**: 1,000 calls/day free
- **Google Maps**: $200 monthly credit (covers ~40,000 requests)
- **OpenTripMap**: 1,000 requests/day free
- **DeepSeek**: Competitive pricing for AI requests

## Troubleshooting

If tests are still failing after adding API keys:

1. Verify API keys are correctly formatted
2. Check API quotas haven't been exceeded
3. Ensure APIs are enabled in respective dashboards
4. Restart the development server after updating `.env`