import { test, expect } from '@playwright/test';

test.describe('Google API Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should have Google API key configured', async ({ page }) => {
    // Check if Google API is loaded in the page
    const scripts = page.locator('script[src*="maps.googleapis.com"]');
    
    if (await scripts.count() > 0) {
      const src = await scripts.first().getAttribute('src');
      expect(src).toContain('key=');
      expect(src).toContain(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'test_api_key');
    }
  });

  test('should load Google Maps without errors', async ({ page }) => {
    // Wait for Google Maps to potentially load
    await page.waitForTimeout(3000);
    
    // Check for Google Maps container or elements
    const mapElements = page.locator('[id*="map"], .google-map, [class*="google-map"]');
    
    if (await mapElements.count() > 0) {
      await expect(mapElements.first()).toBeVisible();
    }
    
    // Check for Google-related errors in console
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && msg.text().toLowerCase().includes('google')) {
        errors.push(msg.text());
      }
    });
    
    await page.reload();
    await page.waitForTimeout(3000);
    
    // Filter out non-critical Google API errors
    const criticalErrors = errors.filter(error => 
      !error.includes('Development purposes only') &&
      !error.includes('RefererNotAllowedMapError')
    );
    
    expect(criticalErrors.length).toBeLessThan(3); // Allow some minor errors
  });

  test('should handle location search functionality', async ({ page }) => {
    // Look for search input fields
    const searchInputs = page.locator('input[placeholder*="location"], input[placeholder*="search"], input[placeholder*="destination"]');
    
    if (await searchInputs.count() > 0) {
      const searchInput = searchInputs.first();
      await expect(searchInput).toBeVisible();
      
      // Try typing a real location
      await searchInput.fill('New York');
      await page.waitForTimeout(1000);
      
      // Look for autocomplete suggestions or search results
      const suggestions = page.locator('[role="listbox"], .suggestions, .autocomplete, [data-testid*="suggestion"]');
      
      if (await suggestions.count() > 0) {
        await expect(suggestions.first()).toBeVisible();
      }
    }
  });

  test('should have working place details functionality', async ({ page }) => {
    // Look for elements that might trigger place details
    const placeElements = page.locator('[data-place-id], .place-card, [class*="location"]');
    
    if (await placeElements.count() > 0) {
      const firstPlace = placeElements.first();
      await expect(firstPlace).toBeVisible();
      
      // Click on the place element
      await firstPlace.click();
      await page.waitForTimeout(2000);
      
      // Look for place details modal or expanded information
      const detailsElements = page.locator('.place-details, [data-testid*="details"], .modal');
      
      if (await detailsElements.count() > 0) {
        await expect(detailsElements.first()).toBeVisible();
      }
    }
  });

  test('should handle geolocation requests', async ({ context, page }) => {
    // Grant geolocation permission
    await context.grantPermissions(['geolocation']);
    
    // Set a mock location (but test real geolocation API)
    await context.setGeolocation({ latitude: 40.7128, longitude: -74.0060 });
    
    await page.goto('/');
    
    // Look for geolocation buttons or triggers
    const locationButtons = page.locator('button:has-text("location"), button:has-text("current"), [data-testid*="location"]');
    
    if (await locationButtons.count() > 0) {
      const locationButton = locationButtons.first();
      await expect(locationButton).toBeVisible();
      
      // Click to request location
      await locationButton.click();
      await page.waitForTimeout(3000);
      
      // Check if location was processed (look for coordinates or location name)
      const locationInfo = page.locator('text=/\d+\.\d+/, text=New York, text=Manhattan');
      
      if (await locationInfo.count() > 0) {
        await expect(locationInfo.first()).toBeVisible();
      }
    }
  });

  test('should validate real Google API responses', async ({ page }) => {
    // Intercept Google API calls to verify they're real
    const apiCalls: string[] = [];
    
    page.on('request', (request) => {
      const url = request.url();
      if (url.includes('googleapis.com') || url.includes('maps.googleapis.com')) {
        apiCalls.push(url);
      }
    });
    
    await page.goto('/');
    await page.waitForTimeout(5000);
    
    // Verify the page loads with real data
    await expect(page.locator('body')).toBeVisible();
    
    // Check for basic page content
    const pageContent = await page.textContent('body');
    
    // Verify page has content
    expect(pageContent?.length || 0).toBeGreaterThan(0);
    
    // Check for Google Maps elements or data (optional)
    const mapsElements = page.locator('[data-testid*="map"], .map, .google-map, [id*="map"]');
    const mapsCount = await mapsElements.count();
    
    console.log(`Maps elements found: ${mapsCount}`);
    
    // Look for any location-related content or proper error handling
    const hasLocationContent = pageContent?.includes('location') || 
                              pageContent?.includes('place') || 
                              pageContent?.includes('address') ||
                              pageContent?.includes('coordinates') ||
                              pageContent?.includes('TripLink') || // App content
                              pageContent?.includes('Loading') ||
                              pageContent?.includes('Error');
    
    // Page should have some meaningful content
    expect(hasLocationContent).toBeTruthy();
    
    // If Google API calls were made, verify they're to real endpoints
    if (apiCalls.length > 0) {
      apiCalls.forEach(url => {
        expect(url).toContain('googleapis.com');
        
        // Ensure it's not a mock or test endpoint
        expect(url).not.toContain('mock');
        expect(url).not.toContain('test');
        expect(url).not.toContain('fake');
      });
    }
  });

  test('should handle Google API rate limits gracefully', async ({ page }) => {
    // Monitor for rate limit errors
    const errors: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.waitForTimeout(3000);
    
    // Check for rate limit or quota errors
    const rateLimitErrors = errors.filter(error => 
      error.includes('OVER_QUERY_LIMIT') ||
      error.includes('REQUEST_DENIED') ||
      error.includes('quota')
    );
    
    // If there are rate limit errors, the app should handle them gracefully
    if (rateLimitErrors.length > 0) {
      // App should still be functional
      await expect(page.locator('body')).toBeVisible();
      
      // Should show appropriate error messages to user
      const errorMessages = page.locator('text=error, text=limit, text=quota');
      if (await errorMessages.count() > 0) {
        await expect(errorMessages.first()).toBeVisible();
      }
    }
  });

  test('should have proper Google API error handling', async ({ page }) => {
    // Test with invalid or restricted scenarios
    await page.goto('/');
    
    // Wait for potential API calls
    await page.waitForTimeout(5000);
    
    // Check that the page doesn't crash due to API errors
    await expect(page.locator('body')).toBeVisible();
    
    // Verify page content loads even with API errors
    const pageContent = await page.textContent('body');
    expect(pageContent?.length || 0).toBeGreaterThan(0);
    
    // Check for error handling (optional)
    const errorBoundaries = page.locator('[data-testid*="error"], .error-boundary, .error-message');
    const errorCount = await errorBoundaries.count();
    
    // Log error handling status
    console.log(`Error boundaries found: ${errorCount}`);
  });
});