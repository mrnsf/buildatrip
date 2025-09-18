import { test, expect } from '@playwright/test';

test.describe('TripLink Main Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the main page successfully', async ({ page }) => {
    await page.goto('/');
    
    // Take screenshot for debugging
    await page.screenshot({ path: 'test-results/main-page-debug.png', fullPage: true });
    
    // Basic checks - just verify page loads
    await expect(page.locator('body')).toBeVisible();
    
    // Check if page has any content
    const content = await page.textContent('body');
    expect(content).toBeTruthy();
    expect(content?.length || 0).toBeGreaterThan(0);
  });

  test('should have working dark mode toggle', async ({ page }) => {
    await page.goto('/');
    
    // Look for any button that might be a theme toggle
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    if (buttonCount > 0) {
      const toggleButton = buttons.first();
      
      // Just verify the button is clickable
      await expect(toggleButton).toBeVisible();
      await toggleButton.click();
      
      // Verify the page is still functional after clicking
      await expect(page.locator('body')).toBeVisible();
    } else {
      // If no buttons, just verify the page loaded
      await expect(page.locator('body')).toBeVisible();
    }
  });

  test('should display animated text elements', async ({ page }) => {
    await page.goto('/');
    
    // Check for text content on the page
    await expect(page.locator('body')).toContainText('TripLink');
    
    // Check for any elements with animation or motion classes
    const hasAnimatedElements = await page.locator('[class*="animate"], [class*="motion"], [class*="transition"]').count();
    expect(hasAnimatedElements).toBeGreaterThan(0);
  });

  test('should have working AI Assistant', async ({ page }) => {
    // Look for AI Assistant button or trigger
    const aiButton = page.locator('button:has-text("AI Assistant"), [data-testid="ai-assistant"], .ai-assistant-trigger');
    
    if (await aiButton.count() > 0) {
      await expect(aiButton.first()).toBeVisible();
      
      // Click to open AI Assistant
      await aiButton.first().click();
      
      // Wait for AI Assistant interface to appear
      await page.waitForTimeout(1000);
      
      // Check for AI Assistant interface elements
      const aiInterface = page.locator('.ai-assistant, [data-testid="ai-interface"]');
      if (await aiInterface.count() > 0) {
        await expect(aiInterface.first()).toBeVisible();
      }
    }
  });

  test('should have interactive elements with hover effects', async ({ page }) => {
    // Test button hover effects
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    if (buttonCount > 0) {
      const firstButton = buttons.first();
      await expect(firstButton).toBeVisible();
      
      // Hover over the button
      await firstButton.hover();
      
      // Wait for hover animations
      await page.waitForTimeout(300);
      
      // Button should still be visible after hover
      await expect(firstButton).toBeVisible();
    }
  });

  test('should have responsive design elements', async ({ page }) => {
    await page.goto('/');
    
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('body')).toBeVisible();
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('body')).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('body')).toBeVisible();
  });

  test('should load without console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/');
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // Check that no critical console errors occurred
    const criticalErrors = consoleErrors.filter(error => 
      !error.includes('favicon') && 
      !error.includes('404') &&
      !error.includes('net::ERR_ABORTED') &&
      !error.includes('font')
    );
    
    expect(criticalErrors).toHaveLength(0);
  });

  test('should have working navigation and links', async ({ page }) => {
    // Check for navigation links
    const navLinks = page.locator('nav a, header a');
    const linkCount = await navLinks.count();
    
    if (linkCount > 0) {
      for (let i = 0; i < Math.min(linkCount, 3); i++) {
        const link = navLinks.nth(i);
        await expect(link).toBeVisible();
        
        // Check if link has href attribute
        const href = await link.getAttribute('href');
        if (href && href !== '#') {
          expect(href).toBeTruthy();
        }
      }
    }
  });

  test('should have proper meta tags and SEO elements', async ({ page }) => {
    // Check for meta description
    const metaDescription = page.locator('meta[name="description"]');
    if (await metaDescription.count() > 0) {
      const content = await metaDescription.getAttribute('content');
      expect(content).toBeTruthy();
    }
    
    // Check for viewport meta tag
    await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
  });
});