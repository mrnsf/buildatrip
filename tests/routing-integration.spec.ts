import { test, expect } from '@playwright/test';

// Test routing functionality with real location data
test.describe('Routing Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should validate Google Maps geocoding with real coordinates', async ({ page }) => {
    // Test real geocoding API functionality
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=Tokyo Station,Japan&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await res.json();
        return {
          success: res.ok,
          status: data.status,
          hasResults: data.results && data.results.length > 0,
          coordinates: data.results?.[0]?.geometry?.location,
          formattedAddress: data.results?.[0]?.formatted_address
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('OK');
    expect(response.hasResults).toBe(true);
    expect(response.coordinates).toBeDefined();
    expect(response.coordinates.lat).toBeCloseTo(35.6812, 2); // Tokyo Station latitude
    expect(response.coordinates.lng).toBeCloseTo(139.7671, 2); // Tokyo Station longitude
    expect(response.formattedAddress).toContain('Tokyo');
  });

  test('should test reverse geocoding with real coordinates', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=35.6812,139.7671&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await res.json();
        return {
          success: res.ok,
          status: data.status,
          hasResults: data.results && data.results.length > 0,
          address: data.results?.[0]?.formatted_address,
          components: data.results?.[0]?.address_components
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('OK');
    expect(response.hasResults).toBe(true);
    expect(response.address).toContain('Tokyo');
    expect(response.components).toBeDefined();
  });

  test('should validate distance calculation between real locations', async ({ page }) => {
    // Test distance calculation between Tokyo Station and Shibuya
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/distancematrix/json?origins=Tokyo Station,Japan&destinations=Shibuya,Tokyo,Japan&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await res.json();
        return {
          success: res.ok,
          status: data.status,
          hasRows: data.rows && data.rows.length > 0,
          distance: data.rows?.[0]?.elements?.[0]?.distance,
          duration: data.rows?.[0]?.elements?.[0]?.duration,
          elementStatus: data.rows?.[0]?.elements?.[0]?.status
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('OK');
    expect(response.hasRows).toBe(true);
    expect(response.elementStatus).toBe('OK');
    expect(response.distance).toBeDefined();
    expect(response.duration).toBeDefined();
    expect(response.distance.value).toBeGreaterThan(0);
    expect(response.duration.value).toBeGreaterThan(0);
  });

  test('should test multiple location routing (trip optimization)', async ({ page }) => {
    // Test routing between multiple Tokyo locations
    const locations = [
      'Tokyo Station,Japan',
      'Shibuya,Tokyo,Japan',
      'Harajuku,Tokyo,Japan',
      'Ginza,Tokyo,Japan'
    ];

    const response = await page.evaluate(async (locs) => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      const results = [];
      
      for (let i = 0; i < locs.length - 1; i++) {
        try {
          const res = await fetch(
            `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(locs[i])}&destinations=${encodeURIComponent(locs[i + 1])}&key=${GOOGLE_MAPS_API_KEY}`
          );
          const data = await res.json();
          results.push({
            from: locs[i],
            to: locs[i + 1],
            success: res.ok,
            status: data.status,
            distance: data.rows?.[0]?.elements?.[0]?.distance,
            duration: data.rows?.[0]?.elements?.[0]?.duration
          });
        } catch (error) {
          results.push({
            from: locs[i],
            to: locs[i + 1],
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      
      return results;
    }, locations);

    expect(response.length).toBe(3); // 4 locations = 3 segments
    
    response.forEach((segment, index) => {
      expect(segment.success).toBe(true);
      expect(segment.status).toBe('OK');
      expect(segment.distance).toBeDefined();
      expect(segment.duration).toBeDefined();
      expect(segment.distance.value).toBeGreaterThan(0);
      expect(segment.duration.value).toBeGreaterThan(0);
    });
  });

  test('should validate international routing (Seoul to Tokyo)', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/distancematrix/json?origins=Seoul,South Korea&destinations=Tokyo,Japan&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await res.json();
        return {
          success: res.ok,
          status: data.status,
          hasRows: data.rows && data.rows.length > 0,
          distance: data.rows?.[0]?.elements?.[0]?.distance,
          duration: data.rows?.[0]?.elements?.[0]?.duration,
          elementStatus: data.rows?.[0]?.elements?.[0]?.status
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('OK');
    expect(response.hasRows).toBe(true);
    // International routes might return ZERO_RESULTS for driving
    expect(['OK', 'ZERO_RESULTS']).toContain(response.elementStatus);
  });

  test('should test Places API for real POI data', async ({ page }) => {
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/place/textsearch/json?query=restaurants near Tokyo Station&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await res.json();
        return {
          success: res.ok,
          status: data.status,
          hasResults: data.results && data.results.length > 0,
          resultCount: data.results?.length || 0,
          firstResult: data.results?.[0] ? {
            name: data.results[0].name,
            rating: data.results[0].rating,
            types: data.results[0].types,
            geometry: data.results[0].geometry
          } : null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('OK');
    expect(response.hasResults).toBe(true);
    expect(response.resultCount).toBeGreaterThan(0);
    expect(response.firstResult).toBeDefined();
    expect(response.firstResult?.name).toBeDefined();
    expect(response.firstResult?.geometry).toBeDefined();
  });

  test('should validate transit routing data', async ({ page }) => {
    // Test transit directions (if available)
    const response = await page.evaluate(async () => {
      const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'test_api_key';
      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/directions/json?origin=Tokyo Station&destination=Shibuya Station&mode=transit&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await res.json();
        return {
          success: res.ok,
          status: data.status,
          hasRoutes: data.routes && data.routes.length > 0,
          route: data.routes?.[0] ? {
            legs: data.routes[0].legs?.length || 0,
            duration: data.routes[0].legs?.[0]?.duration,
            distance: data.routes[0].legs?.[0]?.distance,
            steps: data.routes[0].legs?.[0]?.steps?.length || 0
          } : null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('OK');
    expect(response.hasRoutes).toBe(true);
    expect(response.route).toBeDefined();
    expect(response.route?.legs).toBeGreaterThan(0);
    expect(response.route?.duration).toBeDefined();
    expect(response.route?.distance).toBeDefined();
    expect(response.route?.steps).toBeGreaterThan(0);
  });

  test('should test route optimization algorithm', async ({ page }) => {
    // Test basic route optimization logic
    const locations = [
      { name: 'Tokyo Station', lat: 35.6812, lng: 139.7671 },
      { name: 'Shibuya', lat: 35.6598, lng: 139.7006 },
      { name: 'Harajuku', lat: 35.6702, lng: 139.7026 },
      { name: 'Ginza', lat: 35.6762, lng: 139.7653 }
    ];

    const optimizedRoute = await page.evaluate((locs) => {
      // Simple nearest neighbor algorithm for route optimization
      const calculateDistance = (loc1: any, loc2: any) => {
        const R = 6371; // Earth's radius in km
        const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
        const dLng = (loc2.lng - loc1.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      };

      const optimizeRoute = (locations: any[]) => {
        if (locations.length <= 2) return locations;
        
        const route = [locations[0]]; // Start with first location
        const remaining = locations.slice(1);
        
        while (remaining.length > 0) {
          const current = route[route.length - 1];
          let nearestIndex = 0;
          let nearestDistance = calculateDistance(current, remaining[0]);
          
          for (let i = 1; i < remaining.length; i++) {
            const distance = calculateDistance(current, remaining[i]);
            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearestIndex = i;
            }
          }
          
          route.push(remaining[nearestIndex]);
          remaining.splice(nearestIndex, 1);
        }
        
        return route;
      };

      const originalRoute = locs;
      const optimized = optimizeRoute([...locs]);
      
      // Calculate total distances
      const calculateTotalDistance = (route: any[]) => {
        let total = 0;
        for (let i = 0; i < route.length - 1; i++) {
          total += calculateDistance(route[i], route[i + 1]);
        }
        return total;
      };
      
      return {
        original: {
          route: originalRoute.map(l => l.name),
          totalDistance: calculateTotalDistance(originalRoute)
        },
        optimized: {
          route: optimized.map(l => l.name),
          totalDistance: calculateTotalDistance(optimized)
        },
        improvement: calculateTotalDistance(originalRoute) - calculateTotalDistance(optimized)
      };
    }, locations);

    expect(optimizedRoute.original.route).toHaveLength(4);
    expect(optimizedRoute.optimized.route).toHaveLength(4);
    expect(optimizedRoute.original.totalDistance).toBeGreaterThan(0);
    expect(optimizedRoute.optimized.totalDistance).toBeGreaterThan(0);
    // Optimized route should be same or better
    expect(optimizedRoute.optimized.totalDistance).toBeLessThanOrEqual(optimizedRoute.original.totalDistance);
  });
});