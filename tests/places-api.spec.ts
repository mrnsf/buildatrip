import { test, expect } from '@playwright/test';

// Test Google Places API integration with real data
test.describe('Google Places API Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should validate Google Places API connection', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = 'AIzaSyBqJ8J8J8J8J8J8J8J8J8J8J8J8J8J8J8J8';
      
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=Tokyo%20Station&inputtype=textquery&fields=place_id,name,geometry&key=${GOOGLE_MAPS_API_KEY}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: data.candidates && Array.isArray(data.candidates),
          resultCount: data.candidates?.length || 0,
          firstResult: data.candidates?.[0] || null,
          hasPlaceId: !!data.candidates?.[0]?.place_id,
          hasGeometry: !!data.candidates?.[0]?.geometry,
          errorMessage: data.error_message || null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.hasPlaceId).toBe(true);
    expect(response.hasGeometry).toBe(true);
    expect(response.firstResult.name).toContain('Tokyo');
  });

  test('should fetch place details with reviews', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = 'AIzaSyBqJ8J8J8J8J8J8J8J8J8J8J8J8J8J8J8J8';
      
      // First, find a place
      try {
        const searchRes = await fetch(`https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=Senso-ji%20Temple%20Tokyo&inputtype=textquery&fields=place_id&key=${GOOGLE_MAPS_API_KEY}`);
        const searchData = await searchRes.json();
        
        if (!searchData.candidates?.[0]?.place_id) {
          return { success: false, error: 'No place found' };
        }
        
        const placeId = searchData.candidates[0].place_id;
        
        // Get place details with reviews
        const detailsRes = await fetch(`https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,reviews,formatted_address,opening_hours,photos&key=${GOOGLE_MAPS_API_KEY}`);
        const detailsData = await detailsRes.json();
        
        return {
          success: detailsRes.ok,
          status: detailsRes.status,
          hasResult: !!detailsData.result,
          hasName: !!detailsData.result?.name,
          hasRating: typeof detailsData.result?.rating === 'number',
          hasReviews: detailsData.result?.reviews && Array.isArray(detailsData.result.reviews),
          reviewCount: detailsData.result?.reviews?.length || 0,
          hasAddress: !!detailsData.result?.formatted_address,
          hasOpeningHours: !!detailsData.result?.opening_hours,
          hasPhotos: detailsData.result?.photos && Array.isArray(detailsData.result.photos),
          photoCount: detailsData.result?.photos?.length || 0,
          firstReview: detailsData.result?.reviews?.[0] || null,
          rating: detailsData.result?.rating || null,
          name: detailsData.result?.name || null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResult).toBe(true);
    expect(response.hasName).toBe(true);
    expect(response.hasRating).toBe(true);
    expect(response.hasReviews).toBe(true);
    expect(response.reviewCount).toBeGreaterThan(0);
    expect(response.hasAddress).toBe(true);
    expect(response.rating).toBeGreaterThan(0);
    expect(response.rating).toBeLessThanOrEqual(5);
    expect(response.name).toContain('Senso');
    expect(response.firstReview).toBeDefined();
    expect(response.firstReview.text).toBeDefined();
    expect(response.firstReview.rating).toBeGreaterThan(0);
  });

  test('should search nearby restaurants', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = 'AIzaSyBqJ8J8J8J8J8J8J8J8J8J8J8J8J8J8J8J8';
      
      // Tokyo Station coordinates
      const lat = 35.6812;
      const lng = 139.7671;
      const radius = 1000; // 1km
      
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=restaurant&key=${GOOGLE_MAPS_API_KEY}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: data.results && Array.isArray(data.results),
          resultCount: data.results?.length || 0,
          firstResult: data.results?.[0] || null,
          hasRatings: data.results?.some((r: any) => typeof r.rating === 'number') || false,
          hasPriceLevel: data.results?.some((r: any) => typeof r.price_level === 'number') || false,
          hasPhotos: data.results?.some((r: any) => r.photos && Array.isArray(r.photos)) || false,
          hasOpeningHours: data.results?.some((r: any) => r.opening_hours) || false,
          averageRating: data.results?.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / (data.results?.length || 1) || 0
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.hasRatings).toBe(true);
    expect(response.averageRating).toBeGreaterThan(0);
    expect(response.firstResult).toBeDefined();
    expect(response.firstResult.name).toBeDefined();
    expect(response.firstResult.place_id).toBeDefined();
  });

  test('should search tourist attractions', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = 'AIzaSyBqJ8J8J8J8J8J8J8J8J8J8J8J8J8J8J8J8';
      
      // Shibuya coordinates
      const lat = 35.6598;
      const lng = 139.7006;
      const radius = 2000; // 2km
      
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=tourist_attraction&key=${GOOGLE_MAPS_API_KEY}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: data.results && Array.isArray(data.results),
          resultCount: data.results?.length || 0,
          firstResult: data.results?.[0] || null,
          hasHighRatedPlaces: data.results?.some((r: any) => r.rating >= 4.0) || false,
          attractionNames: data.results?.slice(0, 5).map((r: any) => r.name) || [],
          hasPhotos: data.results?.some((r: any) => r.photos && Array.isArray(r.photos)) || false
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.hasHighRatedPlaces).toBe(true);
    expect(response.attractionNames.length).toBeGreaterThan(0);
    expect(response.firstResult).toBeDefined();
    expect(response.firstResult.name).toBeDefined();
  });

  test('should handle Places API text search', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = 'AIzaSyBqJ8J8J8J8J8J8J8J8J8J8J8J8J8J8J8J8';
      
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/textsearch/json?query=best%20ramen%20in%20Tokyo&key=${GOOGLE_MAPS_API_KEY}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: data.results && Array.isArray(data.results),
          resultCount: data.results?.length || 0,
          firstResult: data.results?.[0] || null,
          hasRatings: data.results?.every((r: any) => typeof r.rating === 'number') || false,
          averageRating: data.results?.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / (data.results?.length || 1) || 0,
          hasRamenInNames: data.results?.some((r: any) => r.name.toLowerCase().includes('ramen')) || false,
          hasTokyoInAddresses: data.results?.some((r: any) => r.formatted_address?.includes('Tokyo')) || false
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.averageRating).toBeGreaterThan(3.5); // Expect good ratings for "best" ramen
    expect(response.hasTokyoInAddresses).toBe(true);
    expect(response.firstResult).toBeDefined();
    expect(response.firstResult.name).toBeDefined();
    expect(response.firstResult.rating).toBeGreaterThan(0);
  });

  test('should validate Places API error handling', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const INVALID_API_KEY = 'invalid-key-for-testing';
      
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=Tokyo&inputtype=textquery&fields=place_id&key=${INVALID_API_KEY}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasError: !!data.error_message,
          errorMessage: data.error_message || null,
          statusCode: data.status || null
        };
      } catch (error) {
        return {
          success: false,
          networkError: true,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(false);
    expect(response.hasError).toBe(true);
    expect(response.errorMessage).toBeDefined();
    expect(response.statusCode).toBe('REQUEST_DENIED');
  });
});