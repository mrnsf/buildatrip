import { test, expect } from '@playwright/test';

// Test link parsing with actual travel booking URLs
test.describe('Link Parsing Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should parse Booking.com hotel URLs', async ({ page }) => {
    const response = await page.evaluate(async () => {
      function parseBookingUrl(url: string): {
        platform: string;
        type: string;
        location?: string;
        checkin?: string;
        checkout?: string;
        guests?: number;
        hotelId?: string;
        success: boolean;
      } {
        try {
          const urlObj = new URL(url);
          
          if (!urlObj.hostname.includes('booking.com')) {
            return { platform: 'unknown', type: 'unknown', success: false };
          }

          const params = urlObj.searchParams;
          const pathname = urlObj.pathname;
          
          // Extract hotel ID from URL
          const hotelIdMatch = pathname.match(/hotel\/(\w+)\./);
          const hotelId = hotelIdMatch ? hotelIdMatch[1] : undefined;
          
          return {
            platform: 'booking.com',
            type: 'hotel',
            location: params.get('ss') || undefined,
            checkin: params.get('checkin') || undefined,
            checkout: params.get('checkout') || undefined,
            guests: params.get('group_adults') ? parseInt(params.get('group_adults')!) : undefined,
            hotelId,
            success: true
          };
        } catch (error) {
          return { platform: 'unknown', type: 'unknown', success: false };
        }
      }

      const testUrls = [
        'https://www.booking.com/hotel/jp/park-hyatt-tokyo.html?checkin=2024-03-15&checkout=2024-03-18&group_adults=2&ss=Tokyo',
        'https://www.booking.com/searchresults.html?ss=Kyoto&checkin=2024-04-01&checkout=2024-04-05&group_adults=1',
        'https://www.booking.com/hotel/fr/le-meurice.html?checkin=2024-05-10&checkout=2024-05-12&group_adults=2&ss=Paris'
      ];

      const results = testUrls.map(url => ({
        url,
        parsed: parseBookingUrl(url)
      }));

      return {
        success: true,
        results,
        allParsedSuccessfully: results.every(r => r.parsed.success),
        platformsDetected: Array.from(new Set(results.map(r => r.parsed.platform))),
        typesDetected: Array.from(new Set(results.map(r => r.parsed.type)))
      };
    });

    expect(response.success).toBe(true);
    expect(response.allParsedSuccessfully).toBe(true);
    expect(response.platformsDetected).toContain('booking.com');
    expect(response.typesDetected).toContain('hotel');
    expect(response.results.length).toBe(3);
    
    // Check specific parsing results
    const firstResult = response.results[0];
    expect(firstResult.parsed.platform).toBe('booking.com');
    expect(firstResult.parsed.type).toBe('hotel');
    expect(firstResult.parsed.location).toBe('Tokyo');
    expect(firstResult.parsed.checkin).toBe('2024-03-15');
    expect(firstResult.parsed.checkout).toBe('2024-03-18');
    expect(firstResult.parsed.guests).toBe(2);
  });

  test('should parse Airbnb listing URLs', async ({ page }) => {
    const response = await page.evaluate(async () => {
      function parseAirbnbUrl(url: string): {
        platform: string;
        type: string;
        location?: string;
        checkin?: string;
        checkout?: string;
        guests?: number;
        listingId?: string;
        success: boolean;
      } {
        try {
          const urlObj = new URL(url);
          
          if (!urlObj.hostname.includes('airbnb.com')) {
            return { platform: 'unknown', type: 'unknown', success: false };
          }

          const params = urlObj.searchParams;
          const pathname = urlObj.pathname;
          
          // Extract listing ID from URL
          const listingIdMatch = pathname.match(/rooms\/(\d+)/);
          const listingId = listingIdMatch ? listingIdMatch[1] : undefined;
          
          return {
            platform: 'airbnb.com',
            type: 'accommodation',
            location: params.get('location') || undefined,
            checkin: params.get('check_in') || undefined,
            checkout: params.get('check_out') || undefined,
            guests: params.get('adults') ? parseInt(params.get('adults')!) : undefined,
            listingId,
            success: true
          };
        } catch (error) {
          return { platform: 'unknown', type: 'unknown', success: false };
        }
      }

      const testUrls = [
        'https://www.airbnb.com/rooms/12345678?check_in=2024-03-15&check_out=2024-03-18&adults=2&location=Tokyo',
        'https://www.airbnb.com/s/Kyoto?check_in=2024-04-01&check_out=2024-04-05&adults=1',
        'https://www.airbnb.com/rooms/87654321?check_in=2024-05-10&check_out=2024-05-12&adults=2&location=Paris'
      ];

      const results = testUrls.map(url => ({
        url,
        parsed: parseAirbnbUrl(url)
      }));

      return {
        success: true,
        results,
        allParsedSuccessfully: results.every(r => r.parsed.success),
        platformsDetected: Array.from(new Set(results.map(r => r.parsed.platform))),
        typesDetected: Array.from(new Set(results.map(r => r.parsed.type)))
      };
    });

    expect(response.success).toBe(true);
    expect(response.allParsedSuccessfully).toBe(true);
    expect(response.platformsDetected).toContain('airbnb.com');
    expect(response.typesDetected).toContain('accommodation');
    expect(response.results.length).toBe(3);
    
    // Check specific parsing results
    const firstResult = response.results[0];
    expect(firstResult.parsed.platform).toBe('airbnb.com');
    expect(firstResult.parsed.type).toBe('accommodation');
    expect(firstResult.parsed.location).toBe('Tokyo');
    expect(firstResult.parsed.checkin).toBe('2024-03-15');
    expect(firstResult.parsed.checkout).toBe('2024-03-18');
    expect(firstResult.parsed.guests).toBe(2);
    expect(firstResult.parsed.listingId).toBe('12345678');
  });

  test('should parse flight booking URLs (Expedia, Kayak)', async ({ page }) => {
    const response = await page.evaluate(async () => {
      function parseFlightUrl(url: string): {
        platform: string;
        type: string;
        origin?: string;
        destination?: string;
        departDate?: string;
        returnDate?: string;
        passengers?: number;
        tripType?: string;
        success: boolean;
      } {
        try {
          const urlObj = new URL(url);
          const params = urlObj.searchParams;
          
          let platform = 'unknown';
          if (urlObj.hostname.includes('expedia.com')) platform = 'expedia.com';
          else if (urlObj.hostname.includes('kayak.com')) platform = 'kayak.com';
          else return { platform: 'unknown', type: 'unknown', success: false };

          // Common flight URL parameters
          const origin = params.get('flight-origin') || params.get('origin') || params.get('from');
          const destination = params.get('flight-destination') || params.get('destination') || params.get('to');
          const departDate = params.get('flight-departing') || params.get('depart') || params.get('departure');
          const returnDate = params.get('flight-returning') || params.get('return');
          const passengers = params.get('flight-adults') || params.get('adults') || params.get('passengers');
          
          return {
            platform,
            type: 'flight',
            origin: origin || undefined,
            destination: destination || undefined,
            departDate: departDate || undefined,
            returnDate: returnDate || undefined,
            passengers: passengers ? parseInt(passengers) : undefined,
            tripType: returnDate ? 'roundtrip' : 'oneway',
            success: true
          };
        } catch (error) {
          return { platform: 'unknown', type: 'unknown', success: false };
        }
      }

      const testUrls = [
        'https://www.expedia.com/Flights-Search?flight-origin=LAX&flight-destination=NRT&flight-departing=2024-03-15&flight-returning=2024-03-22&flight-adults=2',
        'https://www.kayak.com/flights/NYC-TYO/2024-04-01/2024-04-08?adults=1',
        'https://www.expedia.com/Flights-Search?flight-origin=SFO&flight-destination=CDG&flight-departing=2024-05-10&flight-adults=1'
      ];

      const results = testUrls.map(url => ({
        url,
        parsed: parseFlightUrl(url)
      }));

      return {
        success: true,
        results,
        allParsedSuccessfully: results.every(r => r.parsed.success),
        platformsDetected: Array.from(new Set(results.map(r => r.parsed.platform))),
        typesDetected: Array.from(new Set(results.map(r => r.parsed.type))),
        tripTypes: Array.from(new Set(results.map(r => r.parsed.tripType)))
      };
    });

    expect(response.success).toBe(true);
    expect(response.allParsedSuccessfully).toBe(true);
    expect(response.platformsDetected).toContain('expedia.com');
    expect(response.platformsDetected).toContain('kayak.com');
    expect(response.typesDetected).toContain('flight');
    expect(response.tripTypes).toContain('roundtrip');
    expect(response.tripTypes).toContain('oneway');
    expect(response.results.length).toBe(3);
    
    // Check specific parsing results
    const firstResult = response.results[0];
    expect(firstResult.parsed.platform).toBe('expedia.com');
    expect(firstResult.parsed.type).toBe('flight');
    expect(firstResult.parsed.origin).toBe('LAX');
    expect(firstResult.parsed.destination).toBe('NRT');
    expect(firstResult.parsed.tripType).toBe('roundtrip');
    expect(firstResult.parsed.passengers).toBe(2);
  });

  test('should parse train booking URLs (JR Pass, Trainline)', async ({ page }) => {
    const response = await page.evaluate(async () => {
      function parseTrainUrl(url: string): {
        platform: string;
        type: string;
        origin?: string;
        destination?: string;
        departDate?: string;
        departTime?: string;
        passengers?: number;
        trainType?: string;
        success: boolean;
      } {
        try {
          const urlObj = new URL(url);
          const params = urlObj.searchParams;
          
          let platform = 'unknown';
          if (urlObj.hostname.includes('jrpass.com')) platform = 'jrpass.com';
          else if (urlObj.hostname.includes('trainline.com')) platform = 'trainline.com';
          else if (urlObj.hostname.includes('hyperdia.com')) platform = 'hyperdia.com';
          else return { platform: 'unknown', type: 'unknown', success: false };

          // Common train URL parameters
          const origin = params.get('dep') || params.get('from') || params.get('origin');
          const destination = params.get('arr') || params.get('to') || params.get('destination');
          const departDate = params.get('date') || params.get('departure-date');
          const departTime = params.get('time') || params.get('departure-time');
          const passengers = params.get('passengers') || params.get('adults');
          
          return {
            platform,
            type: 'train',
            origin: origin || undefined,
            destination: destination || undefined,
            departDate: departDate || undefined,
            departTime: departTime || undefined,
            passengers: passengers ? parseInt(passengers) : undefined,
            trainType: platform.includes('jrpass') ? 'shinkansen' : 'regional',
            success: true
          };
        } catch (error) {
          return { platform: 'unknown', type: 'unknown', success: false };
        }
      }

      const testUrls = [
        'https://www.jrpass.com/shinkansen-timetable?dep=Tokyo&arr=Kyoto&date=2024-03-15&time=09:00&passengers=2',
        'https://www.trainline.com/search/london/paris?departure-date=2024-04-01&departure-time=10:30&adults=1',
        'https://www.hyperdia.com/en/cgi/en/route.html?dep=Shibuya&arr=Shinjuku&date=2024-05-10&time=14:00'
      ];

      const results = testUrls.map(url => ({
        url,
        parsed: parseTrainUrl(url)
      }));

      return {
        success: true,
        results,
        allParsedSuccessfully: results.every(r => r.parsed.success),
        platformsDetected: Array.from(new Set(results.map(r => r.parsed.platform))),
        typesDetected: Array.from(new Set(results.map(r => r.parsed.type))),
        trainTypes: Array.from(new Set(results.map(r => r.parsed.trainType)))
      };
    });

    expect(response.success).toBe(true);
    expect(response.allParsedSuccessfully).toBe(true);
    expect(response.platformsDetected).toContain('jrpass.com');
    expect(response.platformsDetected).toContain('trainline.com');
    expect(response.platformsDetected).toContain('hyperdia.com');
    expect(response.typesDetected).toContain('train');
    expect(response.trainTypes).toContain('shinkansen');
    expect(response.trainTypes).toContain('regional');
    expect(response.results.length).toBe(3);
    
    // Check specific parsing results
    const firstResult = response.results[0];
    expect(firstResult.parsed.platform).toBe('jrpass.com');
    expect(firstResult.parsed.type).toBe('train');
    expect(firstResult.parsed.origin).toBe('Tokyo');
    expect(firstResult.parsed.destination).toBe('Kyoto');
    expect(firstResult.parsed.trainType).toBe('shinkansen');
    expect(firstResult.parsed.passengers).toBe(2);
  });

  test('should parse activity booking URLs (GetYourGuide, Viator)', async ({ page }) => {
    const response = await page.evaluate(async () => {
      function parseActivityUrl(url: string): {
        platform: string;
        type: string;
        location?: string;
        activityId?: string;
        date?: string;
        participants?: number;
        category?: string;
        success: boolean;
      } {
        try {
          const urlObj = new URL(url);
          const params = urlObj.searchParams;
          const pathname = urlObj.pathname;
          
          let platform = 'unknown';
          if (urlObj.hostname.includes('getyourguide.com')) platform = 'getyourguide.com';
          else if (urlObj.hostname.includes('viator.com')) platform = 'viator.com';
          else return { platform: 'unknown', type: 'unknown', success: false };

          // Extract activity ID from URL path
          const activityIdMatch = pathname.match(/\/(\d+)/) || pathname.match(/activity-([\w-]+)/);
          const activityId = activityIdMatch ? activityIdMatch[1] : undefined;
          
          // Determine category from URL path
          let category = 'general';
          if (pathname.includes('tour')) category = 'tour';
          else if (pathname.includes('museum')) category = 'museum';
          else if (pathname.includes('food')) category = 'food';
          else if (pathname.includes('adventure')) category = 'adventure';
          
          return {
            platform,
            type: 'activity',
            location: params.get('location') || params.get('city') || undefined,
            activityId,
            date: params.get('date') || params.get('selectedDate') || undefined,
            participants: params.get('participants') || params.get('travelers') ? 
              parseInt(params.get('participants') || params.get('travelers')!) : undefined,
            category,
            success: true
          };
        } catch (error) {
          return { platform: 'unknown', type: 'unknown', success: false };
        }
      }

      const testUrls = [
        'https://www.getyourguide.com/tokyo-l58/tokyo-skytree-skip-the-line-ticket-t123456/?date=2024-03-15&participants=2',
        'https://www.viator.com/tours/Paris/Louvre-Museum-tour/d479-12345?date=2024-04-01&travelers=1',
        'https://www.getyourguide.com/kyoto-l339/kyoto-food-tour-activity-67890/?selectedDate=2024-05-10&participants=4'
      ];

      const results = testUrls.map(url => ({
        url,
        parsed: parseActivityUrl(url)
      }));

      return {
        success: true,
        results,
        allParsedSuccessfully: results.every(r => r.parsed.success),
        platformsDetected: Array.from(new Set(results.map(r => r.parsed.platform))),
        typesDetected: Array.from(new Set(results.map(r => r.parsed.type))),
        categoriesDetected: Array.from(new Set(results.map(r => r.parsed.category)))
      };
    });

    expect(response.success).toBe(true);
    expect(response.allParsedSuccessfully).toBe(true);
    expect(response.platformsDetected).toContain('getyourguide.com');
    expect(response.platformsDetected).toContain('viator.com');
    expect(response.typesDetected).toContain('activity');
    expect(response.categoriesDetected.length).toBeGreaterThan(0);
    expect(response.results.length).toBe(3);
    
    // Check specific parsing results
    const firstResult = response.results[0];
    expect(firstResult.parsed.platform).toBe('getyourguide.com');
    expect(firstResult.parsed.type).toBe('activity');
    expect(firstResult.parsed.date).toBe('2024-03-15');
    expect(firstResult.parsed.participants).toBe(2);
  });

  test('should handle malformed and invalid URLs gracefully', async ({ page }) => {
    const response = await page.evaluate(async () => {
      function parseAnyTravelUrl(url: string): {
        platform: string;
        type: string;
        success: boolean;
        error?: string;
      } {
        try {
          const urlObj = new URL(url);
          
          // Basic platform detection
          const hostname = urlObj.hostname.toLowerCase();
          
          if (hostname.includes('booking.com')) {
            return { platform: 'booking.com', type: 'hotel', success: true };
          } else if (hostname.includes('airbnb.com')) {
            return { platform: 'airbnb.com', type: 'accommodation', success: true };
          } else if (hostname.includes('expedia.com') || hostname.includes('kayak.com')) {
            return { platform: hostname, type: 'flight', success: true };
          } else {
            return { platform: 'unknown', type: 'unknown', success: false, error: 'Unsupported platform' };
          }
        } catch (error) {
          return { 
            platform: 'unknown', 
            type: 'unknown', 
            success: false, 
            error: error instanceof Error ? error.message : 'Invalid URL format'
          };
        }
      }

      const testUrls = [
        'not-a-url',
        'https://invalid-domain.com/booking',
        'ftp://booking.com/hotel',
        'https://booking.com/hotel/valid-hotel.html',
        '',
        'https://airbnb.com/rooms/12345',
        'javascript:alert("xss")',
        'https://expedia.com/flights'
      ];

      const results = testUrls.map(url => ({
        url,
        parsed: parseAnyTravelUrl(url)
      }));

      const validResults = results.filter(r => r.parsed.success);
      const invalidResults = results.filter(r => !r.parsed.success);

      return {
        success: true,
        totalUrls: testUrls.length,
        validUrls: validResults.length,
        invalidUrls: invalidResults.length,
        results,
        handlesInvalidGracefully: invalidResults.every(r => r.parsed.error !== undefined),
        detectsValidPlatforms: validResults.length > 0,
        errorTypes: Array.from(new Set(invalidResults.map(r => r.parsed.error)))
      };
    });

    expect(response.success).toBe(true);
    expect(response.totalUrls).toBe(8);
    expect(response.validUrls).toBeGreaterThan(0);
    expect(response.invalidUrls).toBeGreaterThan(0);
    expect(response.handlesInvalidGracefully).toBe(true);
    expect(response.detectsValidPlatforms).toBe(true);
    expect(response.errorTypes.length).toBeGreaterThan(0);
    
    // Verify specific error handling
    const emptyUrlResult = response.results.find(r => r.url === '');
    expect(emptyUrlResult?.parsed.success).toBe(false);
    expect(emptyUrlResult?.parsed.error).toBeDefined();
    
    const invalidUrlResult = response.results.find(r => r.url === 'not-a-url');
    expect(invalidUrlResult?.parsed.success).toBe(false);
    expect(invalidUrlResult?.parsed.error).toBeDefined();
  });
});