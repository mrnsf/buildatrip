import { test, expect } from '@playwright/test';

// Test OpenTripMap API integration with real POI data
test.describe('OpenTripMap API Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should validate OpenTripMap API connection', async ({ page }) => {
    const apiKey = process.env.OPENTRIPMAP_API_KEY;
    
    const response = await page.evaluate(async (apiKey) => {
      try {
        // Test with Tokyo coordinates
        const lat = 35.6762;
        const lng = 139.6503;
        const radius = 1000; // 1km
        
        const res = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lng}&lat=${lat}&kinds=interesting_places&format=json&limit=10&apikey=${apiKey}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: Array.isArray(data),
          resultCount: Array.isArray(data) ? data.length : 0,
          firstResult: Array.isArray(data) && data.length > 0 ? data[0] : null,
          hasXid: Array.isArray(data) && data.length > 0 ? !!data[0].xid : false,
          hasName: Array.isArray(data) && data.length > 0 ? !!data[0].name : false,
          hasCoordinates: Array.isArray(data) && data.length > 0 ? !!(data[0].point?.lat && data[0].point?.lon) : false,
          hasKinds: Array.isArray(data) && data.length > 0 ? !!data[0].kinds : false,
          errorMessage: !res.ok ? data.error || data.message : null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.hasXid).toBe(true);
    expect(response.hasName).toBe(true);
    expect(response.hasCoordinates).toBe(true);
    expect(response.hasKinds).toBe(true);
  });

  test('should fetch detailed POI information', async ({ page }) => {
    const apiKey = process.env.OPENTRIPMAP_API_KEY;
    
    const response = await page.evaluate(async (apiKey) => {
      try {
        // First, get a list of places
        const lat = 35.6762;
        const lng = 139.6503;
        const radius = 2000;
        
        const listRes = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lng}&lat=${lat}&kinds=museums,historic&format=json&limit=5&apikey=${apiKey}`);
        const listData = await listRes.json();
        
        if (!Array.isArray(listData) || listData.length === 0) {
          return { success: false, error: 'No places found' };
        }
        
        const firstPlace = listData[0];
        
        // Get detailed information for the first place
        const detailRes = await fetch(`https://api.opentripmap.com/0.1/en/places/xid/${firstPlace.xid}?apikey=${apiKey}`);
        const detailData = await detailRes.json();
        
        return {
          success: detailRes.ok,
          status: detailRes.status,
          hasDetail: !!detailData,
          hasName: !!detailData.name,
          hasDescription: !!detailData.wikipedia_extracts?.text || !!detailData.info?.descr,
          hasAddress: !!detailData.address,
          hasCoordinates: !!(detailData.point?.lat && detailData.point?.lon),
          hasKinds: !!detailData.kinds,
          hasWikipedia: !!detailData.wikipedia,
          hasImage: !!detailData.preview?.source,
          hasRating: typeof detailData.rate === 'number',
          name: detailData.name || null,
          kinds: detailData.kinds || null,
          rating: detailData.rate || null,
          xid: detailData.xid || null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasDetail).toBe(true);
    expect(response.hasName).toBe(true);
    expect(response.hasCoordinates).toBe(true);
    expect(response.hasKinds).toBe(true);
    expect(response.name).toBeDefined();
    expect(response.xid).toBeDefined();
  });

  test('should search POIs by category', async ({ page }) => {
    const apiKey = process.env.OPENTRIPMAP_API_KEY;
    
    const response = await page.evaluate(async (apiKey) => {
      try {
        // Search for temples and shrines in Tokyo
        const lat = 35.6762;
        const lng = 139.6503;
        const radius = 5000; // 5km
        
        const res = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lng}&lat=${lat}&kinds=religion&format=json&limit=15&apikey=${apiKey}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: Array.isArray(data),
          resultCount: Array.isArray(data) ? data.length : 0,
          hasReligiousPlaces: Array.isArray(data) ? data.some(place => place.kinds?.includes('religion')) : false,
          placeNames: Array.isArray(data) ? data.slice(0, 5).map(place => place.name).filter(name => name) : [],
          hasTemples: Array.isArray(data) ? data.some(place => place.name?.toLowerCase().includes('temple') || place.name?.toLowerCase().includes('shrine')) : false,
          averageDistance: Array.isArray(data) && data.length > 0 ? data.reduce((sum, place) => sum + (place.dist || 0), 0) / data.length : 0
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.hasReligiousPlaces).toBe(true);
    expect(response.placeNames?.length || 0).toBeGreaterThan(0);
    expect(response.averageDistance).toBeLessThan(5000); // Within search radius
  });

  test('should search cultural attractions', async ({ page }) => {
    const apiKey = process.env.OPENTRIPMAP_API_KEY;
    
    const response = await page.evaluate(async (apiKey) => {
      try {
        // Search for museums and cultural sites
        const lat = 35.6762;
        const lng = 139.6503;
        const radius = 3000; // 3km
        
        const res = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lng}&lat=${lat}&kinds=museums,cultural&format=json&limit=10&apikey=${apiKey}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: Array.isArray(data),
          resultCount: Array.isArray(data) ? data.length : 0,
          hasCulturalPlaces: Array.isArray(data) ? data.some(place => place.kinds?.includes('museums') || place.kinds?.includes('cultural')) : false,
          hasMuseums: Array.isArray(data) ? data.some(place => place.name?.toLowerCase().includes('museum')) : false,
          placeTypes: Array.isArray(data) ? [...new Set(data.map(place => place.kinds).filter(kinds => kinds))] : [],
          firstPlace: Array.isArray(data) && data.length > 0 ? data[0] : null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.hasCulturalPlaces).toBe(true);
    expect(response.firstPlace).toBeDefined();
    expect(response.firstPlace.name).toBeDefined();
    expect(response.firstPlace.xid).toBeDefined();
  });

  test('should handle geographic bounding box search', async ({ page }) => {
    const apiKey = process.env.OPENTRIPMAP_API_KEY;
    
    const response = await page.evaluate(async (apiKey) => {
      try {
        // Define a bounding box around central Tokyo
        const lon_min = 139.65;
        const lat_min = 35.67;
        const lon_max = 139.75;
        const lat_max = 35.70;
        
        const res = await fetch(`https://api.opentripmap.com/0.1/en/places/bbox?lon_min=${lon_min}&lat_min=${lat_min}&lon_max=${lon_max}&lat_max=${lat_max}&kinds=interesting_places&format=json&limit=20&apikey=${apiKey}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasResults: Array.isArray(data),
          resultCount: Array.isArray(data) ? data.length : 0,
          allWithinBounds: Array.isArray(data) ? data.every(place => {
            const lat = place.point?.lat;
            const lon = place.point?.lon;
            return lat >= lat_min && lat <= lat_max && lon >= lon_min && lon <= lon_max;
          }) : false,
          hasVariedKinds: Array.isArray(data) ? Array.from(new Set(data.map(place => place.kinds).filter(kinds => kinds))).length > 1 : false,
          uniqueKinds: Array.isArray(data) ? Array.from(new Set(data.map(place => place.kinds).filter(kinds => kinds))) : []
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(response.success).toBe(true);
    expect(response.status).toBe(200);
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.allWithinBounds).toBe(true);
    expect(response.hasVariedKinds).toBe(true);
    expect(Array.from(new Set(response.uniqueKinds || [])).length).toBeGreaterThan(0);
  });

  test('should validate OpenTripMap API error handling', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const INVALID_API_KEY = 'invalid-key-for-testing';
      
      try {
        const res = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=1000&lon=139.6503&lat=35.6762&kinds=interesting_places&format=json&limit=10&apikey=${INVALID_API_KEY}`);
        
        const data = await res.json();
        
        return {
          success: res.ok,
          status: res.status,
          hasError: !!data.error || !!data.message,
          errorMessage: data.error || data.message || null,
          isUnauthorized: res.status === 401 || res.status === 403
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
    expect(response.isUnauthorized).toBe(true);
    expect(response.hasError).toBe(true);
    expect(response.errorMessage).toBeDefined();
  });

  test('should test POI rating and popularity data', async ({ page }) => {
    const apiKey = process.env.OPENTRIPMAP_API_KEY;
    
    const response = await page.evaluate(async (apiKey) => {
      try {
        // Search for highly rated places
        const lat = 35.6762;
        const lng = 139.6503;
        const radius = 2000;
        
        const res = await fetch(`https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lng}&lat=${lat}&kinds=interesting_places&format=json&limit=20&apikey=${apiKey}`);
        
        const data = await res.json();
        
        if (!Array.isArray(data) || data.length === 0) {
          return { success: false, error: 'No places found' };
        }
        
        // Get details for a few places to check ratings
        const detailPromises = data.slice(0, 3).map(async (place) => {
          const detailRes = await fetch(`https://api.opentripmap.com/0.1/en/places/xid/${place.xid}?apikey=${apiKey}`);
          return detailRes.json();
        });
        
        const details = await Promise.all(detailPromises);
        
        return {
          success: true,
          status: 200,
          detailCount: details.length,
          hasRatings: details.some(detail => typeof detail.rate === 'number'),
          hasPopularityData: details.some(detail => detail.rate !== undefined),
          averageRating: details.reduce((sum, detail) => sum + (detail.rate || 0), 0) / details.length,
          ratedPlaces: details.filter(detail => typeof detail.rate === 'number').length,
          placeNames: details.map(detail => detail.name).filter(name => name)
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(response.success).toBe(true);
    expect(response.detailCount).toBeGreaterThan(0);
    expect(response.placeNames?.length || 0).toBeGreaterThan(0);
    // Note: Not all places may have ratings, so we don't require hasRatings to be true
  });
});