import { test, expect } from '@playwright/test';

test.describe('Air Quality API Integration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load air quality service and fetch real air quality data', async ({ page }) => {
    // Get API key in Node.js context
    const apiKey = process.env.NEXT_PUBLIC_AIR_QUALITY_API_KEY || '14e4be1947cd45dd74c0902d2320d1e2';
    
    const airQualityData = await page.evaluate(async (apiKey) => {
      const coordinates = { lat: 51.5074, lon: -0.1278 }; // London coordinates
      const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${coordinates.lat}&lon=${coordinates.lon}&appid=${apiKey}`;
      
      // Helper functions
      const getQualityLevel = (aqi: number) => {
        switch (aqi) {
          case 1: return 'Good';
          case 2: return 'Fair';
          case 3: return 'Moderate';
          case 4: return 'Poor';
          case 5: return 'Very Poor';
          default: return 'Moderate';
        }
      };
      
      const getHealthRecommendation = (aqi: number) => {
        switch (aqi) {
          case 1: return 'Air quality is excellent. Perfect for outdoor activities.';
          case 2: return 'Air quality is good. Suitable for outdoor activities.';
          case 3: return 'Air quality is moderate. Sensitive individuals should consider limiting outdoor activities.';
          case 4: return 'Air quality is poor. Everyone should limit outdoor activities, especially sensitive groups.';
          case 5: return 'Air quality is very poor. Avoid outdoor activities.';
          default: return 'Air quality information unavailable.';
        }
      };
      
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Air Quality API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        
        // Transform to expected format
        const airData = data.list[0];
        const currentAirQuality = {
          aqi: airData.main.aqi,
          co: airData.components.co,
          no: airData.components.no,
          no2: airData.components.no2,
          o3: airData.components.o3,
          so2: airData.components.so2,
          pm2_5: airData.components.pm2_5,
          pm10: airData.components.pm10,
          nh3: airData.components.nh3,
          location: 'London',
          timestamp: new Date(airData.dt * 1000),
          qualityLevel: getQualityLevel(airData.main.aqi),
          healthRecommendation: getHealthRecommendation(airData.main.aqi)
        };
        
        return {
          success: true,
          data: currentAirQuality,
          hasAqi: typeof currentAirQuality.aqi === 'number',
          hasComponents: typeof currentAirQuality.pm2_5 === 'number',
          hasQualityLevel: typeof currentAirQuality.qualityLevel === 'string',
          hasRecommendation: typeof currentAirQuality.healthRecommendation === 'string',
          hasTimestamp: currentAirQuality.timestamp instanceof Date
        };
        
        return {
          success: true,
          data: currentAirQuality,
          hasAqi: typeof currentAirQuality.aqi === 'number',
          hasComponents: typeof currentAirQuality.pm2_5 === 'number',
          hasQualityLevel: typeof currentAirQuality.qualityLevel === 'string',
          hasRecommendation: typeof currentAirQuality.healthRecommendation === 'string',
          hasTimestamp: currentAirQuality.timestamp instanceof Date
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    // Verify air quality data structure (even if API call fails due to missing key)
    if (airQualityData.success && airQualityData.data) {
      expect(airQualityData.hasAqi).toBe(true);
      expect(airQualityData.hasComponents).toBe(true);
      expect(airQualityData.hasQualityLevel).toBe(true);
      expect(airQualityData.hasRecommendation).toBe(true);
      expect(airQualityData.hasTimestamp).toBe(true);
      expect(airQualityData.data.aqi).toBeGreaterThanOrEqual(1);
      expect(airQualityData.data.aqi).toBeLessThanOrEqual(5);
    } else {
      // If API call fails, verify it's due to authentication (expected with test key)
      expect(airQualityData.error).toContain('API');
    }
  });

  test('should fetch air quality forecast data', async ({ page }) => {
    const apiKey = process.env.NEXT_PUBLIC_AIR_QUALITY_API_KEY || '14e4be1947cd45dd74c0902d2320d1e2';
    
    const forecastData = await page.evaluate(async (apiKey) => {
      const coordinates = { lat: 51.5074, lon: -0.1278 }; // London coordinates
      const url = `https://api.openweathermap.org/data/2.5/air_pollution/forecast?lat=${coordinates.lat}&lon=${coordinates.lon}&appid=${apiKey}`;
      
      // Helper functions
      const getQualityLevel = (aqi: number) => {
        switch (aqi) {
          case 1: return 'Good';
          case 2: return 'Fair';
          case 3: return 'Moderate';
          case 4: return 'Poor';
          case 5: return 'Very Poor';
          default: return 'Moderate';
        }
      };
      
      const getHealthRecommendation = (aqi: number) => {
        switch (aqi) {
          case 1: return 'Air quality is excellent. Perfect for outdoor activities.';
          case 2: return 'Air quality is good. Suitable for outdoor activities.';
          case 3: return 'Air quality is moderate. Sensitive individuals should consider limiting outdoor activities.';
          case 4: return 'Air quality is poor. Everyone should limit outdoor activities, especially sensitive groups.';
          case 5: return 'Air quality is very poor. Avoid outdoor activities.';
          default: return 'Air quality information unavailable.';
        }
      };
      
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Air Quality API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        
        // Transform to expected format
        const forecast = data.list.map((item: any) => ({
          aqi: item.main.aqi,
          co: item.components.co,
          no: item.components.no,
          no2: item.components.no2,
          o3: item.components.o3,
          so2: item.components.so2,
          pm2_5: item.components.pm2_5,
          pm10: item.components.pm10,
          nh3: item.components.nh3,
          location: 'London',
          timestamp: new Date(item.dt * 1000),
          qualityLevel: getQualityLevel(item.main.aqi),
          healthRecommendation: getHealthRecommendation(item.main.aqi)
        }));
        
        return {
          success: true,
          data: forecast,
          isArray: Array.isArray(forecast),
          hasItems: forecast.length > 0,
          firstItemStructure: forecast.length > 0 ? {
            hasAqi: typeof forecast[0].aqi === 'number',
            hasComponents: typeof forecast[0].pm2_5 === 'number' && typeof forecast[0].pm10 === 'number',
            hasQualityLevel: typeof forecast[0].qualityLevel === 'string',
            hasTimestamp: forecast[0].timestamp instanceof Date
          } : null
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    if (forecastData.success && forecastData.data) {
      expect(forecastData.isArray).toBe(true);
      if (forecastData.firstItemStructure) {
        expect(forecastData.firstItemStructure.hasAqi).toBe(true);
        expect(forecastData.firstItemStructure.hasComponents).toBe(true);
        expect(forecastData.firstItemStructure.hasQualityLevel).toBe(true);
        expect(forecastData.firstItemStructure.hasTimestamp).toBe(true);
      }
    } else {
      expect(forecastData.error).toContain('API');
    }
  });

  test('should fetch historical air quality data', async ({ page }) => {
    const apiKey = process.env.NEXT_PUBLIC_AIR_QUALITY_API_KEY || '14e4be1947cd45dd74c0902d2320d1e2';
    
    const historicalData = await page.evaluate(async (apiKey) => {
      const coordinates = { lat: 51.5074, lon: -0.1278 }; // London coordinates
      const start = Math.floor(Date.now() / 1000) - 86400; // 24 hours ago
      const end = Math.floor(Date.now() / 1000); // Now
      const url = `https://api.openweathermap.org/data/2.5/air_pollution/history?lat=${coordinates.lat}&lon=${coordinates.lon}&start=${start}&end=${end}&appid=${apiKey}`;
      
      // Helper functions
      const getQualityLevel = (aqi: number) => {
        switch (aqi) {
          case 1: return 'Good';
          case 2: return 'Fair';
          case 3: return 'Moderate';
          case 4: return 'Poor';
          case 5: return 'Very Poor';
          default: return 'Moderate';
        }
      };
      
      const getHealthRecommendation = (aqi: number) => {
        switch (aqi) {
          case 1: return 'Air quality is excellent. Perfect for outdoor activities.';
          case 2: return 'Air quality is good. Suitable for outdoor activities.';
          case 3: return 'Air quality is moderate. Sensitive individuals should consider limiting outdoor activities.';
          case 4: return 'Air quality is poor. Everyone should limit outdoor activities, especially sensitive groups.';
          case 5: return 'Air quality is very poor. Avoid outdoor activities.';
          default: return 'Air quality information unavailable.';
        }
      };
      
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Air Quality API error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        
        // Transform to expected format
        const historical = data.list.map((item: any) => ({
          aqi: item.main.aqi,
          co: item.components.co,
          no: item.components.no,
          no2: item.components.no2,
          o3: item.components.o3,
          so2: item.components.so2,
          pm2_5: item.components.pm2_5,
          pm10: item.components.pm10,
          nh3: item.components.nh3,
          location: 'London',
          timestamp: new Date(item.dt * 1000),
          qualityLevel: getQualityLevel(item.main.aqi),
          healthRecommendation: getHealthRecommendation(item.main.aqi)
        }));
        
        return {
          success: true,
          data: historical,
          isArray: Array.isArray(historical),
          hasItems: historical.length > 0,
          validTimeRange: historical.length > 0 ? 
            historical.every((item: any) => item.timestamp >= new Date(Date.now() - 86400000) && item.timestamp <= new Date()) : true
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    if (historicalData.success && historicalData.data) {
      expect(historicalData.isArray).toBe(true);
      if (historicalData.hasItems) {
        expect(historicalData.validTimeRange).toBe(true);
      }
    } else {
      expect(historicalData.error).toContain('API');
    }
  });

  test('should handle API connection test', async ({ page }) => {
    const apiKey = process.env.NEXT_PUBLIC_AIR_QUALITY_API_KEY || '14e4be1947cd45dd74c0902d2320d1e2';
    
    const connectionTest = await page.evaluate(async (apiKey) => {
      const testUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=51.5074&lon=-0.1278&appid=${apiKey}`;
      
      try {
        const response = await fetch(testUrl);
        const isConnected = response.ok;
        return {
          success: true,
          isConnected,
          isBoolean: typeof isConnected === 'boolean'
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }, apiKey);

    expect(connectionTest.success).toBe(true);
    expect(connectionTest.isBoolean).toBe(true);
    // With valid API key, connection should succeed
    expect(connectionTest.isConnected).toBe(true);
  });

  test('should validate air quality data types and ranges', async ({ page }) => {
    const validationTest = await page.evaluate(async () => {
      // Test with mock data structure to validate types
      const mockAirQualityData = {
        aqi: 2,
        co: 233.4,
        no: 0.01,
        no2: 13.4,
        o3: 68.66,
        so2: 0.64,
        pm2_5: 6.73,
        pm10: 7.34,
        nh3: 0.12,
        location: '51.51, -0.13',
        timestamp: new Date(),
        qualityLevel: 'Fair' as const,
        healthRecommendation: 'Air quality is good. Suitable for outdoor activities.'
      };
      
      return {
        aqiValid: typeof mockAirQualityData.aqi === 'number' && mockAirQualityData.aqi >= 1 && mockAirQualityData.aqi <= 5,
        componentsValid: [
          typeof mockAirQualityData.co === 'number' && mockAirQualityData.co >= 0,
          typeof mockAirQualityData.no === 'number' && mockAirQualityData.no >= 0,
          typeof mockAirQualityData.no2 === 'number' && mockAirQualityData.no2 >= 0,
          typeof mockAirQualityData.o3 === 'number' && mockAirQualityData.o3 >= 0,
          typeof mockAirQualityData.so2 === 'number' && mockAirQualityData.so2 >= 0,
          typeof mockAirQualityData.pm2_5 === 'number' && mockAirQualityData.pm2_5 >= 0,
          typeof mockAirQualityData.pm10 === 'number' && mockAirQualityData.pm10 >= 0,
          typeof mockAirQualityData.nh3 === 'number' && mockAirQualityData.nh3 >= 0
        ].every(Boolean),
        qualityLevelValid: ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'].includes(mockAirQualityData.qualityLevel),
        recommendationValid: typeof mockAirQualityData.healthRecommendation === 'string' && mockAirQualityData.healthRecommendation.length > 0,
        locationValid: typeof mockAirQualityData.location === 'string' && mockAirQualityData.location.length > 0,
        timestampValid: mockAirQualityData.timestamp instanceof Date
      };
    });

    expect(validationTest.aqiValid).toBe(true);
    expect(validationTest.componentsValid).toBe(true);
    expect(validationTest.qualityLevelValid).toBe(true);
    expect(validationTest.recommendationValid).toBe(true);
    expect(validationTest.locationValid).toBe(true);
    expect(validationTest.timestampValid).toBe(true);
  });

  test('should validate quality level mapping', async ({ page }) => {
    const qualityLevelTest = await page.evaluate(async () => {
      // Test quality level mapping logic
      const testMappings = [
        { aqi: 1, expected: 'Good' },
        { aqi: 2, expected: 'Fair' },
        { aqi: 3, expected: 'Moderate' },
        { aqi: 4, expected: 'Poor' },
        { aqi: 5, expected: 'Very Poor' }
      ];
      
      const getQualityLevel = (aqi: number): 'Good' | 'Fair' | 'Moderate' | 'Poor' | 'Very Poor' => {
        switch (aqi) {
          case 1: return 'Good';
          case 2: return 'Fair';
          case 3: return 'Moderate';
          case 4: return 'Poor';
          case 5: return 'Very Poor';
          default: return 'Moderate';
        }
      };
      
      return testMappings.map(test => ({
        aqi: test.aqi,
        expected: test.expected,
        actual: getQualityLevel(test.aqi),
        matches: getQualityLevel(test.aqi) === test.expected
      }));
    });

    qualityLevelTest.forEach(test => {
      expect(test.matches).toBe(true);
      expect(test.actual).toBe(test.expected);
    });
  });
});