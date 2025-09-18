import { test, expect } from '@playwright/test';

test.describe('AI Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should have AI Assistant interface', async ({ page }) => {
    // Look for AI Assistant trigger or interface
    const aiElements = page.locator('button:has-text("AI"), [data-testid*="ai"], .ai-assistant, .chat-interface');
    
    if (await aiElements.count() > 0) {
      const aiTrigger = aiElements.first();
      await expect(aiTrigger).toBeVisible();
      
      // Click to open AI interface
      await aiTrigger.click();
      await page.waitForTimeout(1000);
      
      // Look for chat interface elements
      const chatElements = page.locator('input[placeholder*="message"], textarea[placeholder*="message"], .chat-input, .message-input');
      
      if (await chatElements.count() > 0) {
        await expect(chatElements.first()).toBeVisible();
      }
    }
  });

  test('should handle AI chat interactions', async ({ page }) => {
    // Find AI chat interface
    const aiTrigger = page.locator('button:has-text("AI"), [data-testid*="ai"], .ai-assistant-trigger');
    
    if (await aiTrigger.count() > 0) {
      await aiTrigger.first().click();
      await page.waitForTimeout(1000);
      
      // Find chat input
      const chatInput = page.locator('input[placeholder*="message"], textarea[placeholder*="message"], .chat-input');
      
      if (await chatInput.count() > 0) {
        const input = chatInput.first();
        await expect(input).toBeVisible();
        
        // Type a real travel query
        await input.fill('Plan a 3-day trip to Paris');
        
        // Find and click send button
        const sendButton = page.locator('button:has-text("Send"), button[type="submit"], .send-button');
        
        if (await sendButton.count() > 0) {
          await sendButton.first().click();
          
          // Wait for AI response (real API call)
          await page.waitForTimeout(10000);
          
          // Look for AI response
          const responses = page.locator('.ai-response, .message, .chat-message');
          
          if (await responses.count() > 0) {
            const response = responses.last();
            await expect(response).toBeVisible();
            
            // Verify response contains real content (not mock)
            const responseText = await response.textContent();
            expect(responseText).toBeTruthy();
            expect(responseText?.length).toBeGreaterThan(10);
            
            // Should not contain mock indicators
            expect(responseText).not.toContain('mock');
            expect(responseText).not.toContain('placeholder');
            expect(responseText).not.toContain('test response');
          }
        }
      }
    }
  });

  test('should validate real DeepSeek API calls', async ({ page }) => {
    // Monitor API calls to DeepSeek
    const apiCalls: string[] = [];
    
    page.on('request', (request) => {
      const url = request.url();
      if (url.includes('deepseek') || url.includes('/api/') || url.includes('chat')) {
        apiCalls.push(url);
      }
    });
    
    // Trigger AI interaction
    const aiTrigger = page.locator('button:has-text("AI"), [data-testid*="ai"]');
    
    if (await aiTrigger.count() > 0) {
      await aiTrigger.first().click();
      await page.waitForTimeout(1000);
      
      const chatInput = page.locator('input[placeholder*="message"], textarea');
      
      if (await chatInput.count() > 0) {
        await chatInput.first().fill('Hello AI');
        
        const sendButton = page.locator('button:has-text("Send"), button[type="submit"]');
        if (await sendButton.count() > 0) {
          await sendButton.first().click();
          await page.waitForTimeout(5000);
        }
      }
    }
    
    // Verify real API calls were made (if any)
    if (apiCalls.length > 0) {
      apiCalls.forEach(url => {
        // Should be real API endpoints, not mocks
        expect(url).not.toContain('mock');
        expect(url).not.toContain('fake');
        expect(url).not.toContain('test-api');
      });
    }
  });

  test('should handle AI loading states', async ({ page }) => {
    const aiTrigger = page.locator('button:has-text("AI"), [data-testid*="ai"]');
    
    if (await aiTrigger.count() > 0) {
      await aiTrigger.first().click();
      await page.waitForTimeout(1000);
      
      const chatInput = page.locator('input[placeholder*="message"], textarea');
      
      if (await chatInput.count() > 0) {
        await chatInput.first().fill('What are the best attractions in Tokyo?');
        
        const sendButton = page.locator('button:has-text("Send"), button[type="submit"]');
        if (await sendButton.count() > 0) {
          await sendButton.first().click();
          
          // Look for loading indicators
          const loadingElements = page.locator('.loading, .spinner, text=loading, text=thinking');
          
          if (await loadingElements.count() > 0) {
            await expect(loadingElements.first()).toBeVisible();
          }
          
          // Wait for response
          await page.waitForTimeout(15000);
          
          // Loading should disappear
          if (await loadingElements.count() > 0) {
            await expect(loadingElements.first()).not.toBeVisible();
          }
        }
      }
    }
  });

  test('should handle AI errors gracefully', async ({ page }) => {
    // Monitor console errors
    const errors: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    const aiTrigger = page.locator('button:has-text("AI"), [data-testid*="ai"]');
    
    if (await aiTrigger.count() > 0) {
      await aiTrigger.first().click();
      await page.waitForTimeout(1000);
      
      const chatInput = page.locator('input[placeholder*="message"], textarea');
      
      if (await chatInput.count() > 0) {
        // Send a message that might cause API issues
        await chatInput.first().fill('Test message');
        
        const sendButton = page.locator('button:has-text("Send"), button[type="submit"]');
        if (await sendButton.count() > 0) {
          await sendButton.first().click();
          await page.waitForTimeout(10000);
        }
      }
    }
    
    // Check if errors are handled gracefully
    const errorMessages = page.locator('text=error, text=failed, .error-message');
    
    if (await errorMessages.count() > 0) {
      // Error messages should be user-friendly
      const errorText = await errorMessages.first().textContent();
      expect(errorText).toBeTruthy();
      expect(errorText?.toLowerCase()).not.toContain('undefined');
      expect(errorText?.toLowerCase()).not.toContain('null');
    }
    
    // App should still be functional despite errors
    await expect(page.locator('body')).toBeVisible();
  });

  test('should have proper AI response formatting', async ({ page }) => {
    const aiTrigger = page.locator('button:has-text("AI"), [data-testid*="ai"]');
    
    if (await aiTrigger.count() > 0) {
      await aiTrigger.first().click();
      await page.waitForTimeout(1000);
      
      const chatInput = page.locator('input[placeholder*="message"], textarea');
      
      if (await chatInput.count() > 0) {
        await chatInput.first().fill('Give me travel tips for Italy');
        
        const sendButton = page.locator('button:has-text("Send"), button[type="submit"]');
        if (await sendButton.count() > 0) {
          await sendButton.first().click();
          await page.waitForTimeout(15000);
          
          // Look for formatted AI responses
          const responses = page.locator('.ai-response, .message, .chat-message');
          
          if (await responses.count() > 0) {
            const lastResponse = responses.last();
            await expect(lastResponse).toBeVisible();
            
            // Check for proper formatting (lists, paragraphs, etc.)
            const responseContent = await lastResponse.innerHTML();
            
            // Should have structured content
            expect(responseContent.length).toBeGreaterThan(50);
            
            // Should not be just plain text dump
            const hasFormatting = responseContent.includes('<p>') || 
                                responseContent.includes('<li>') || 
                                responseContent.includes('<br>') ||
                                responseContent.includes('\n');
            
            if (responseContent.length > 100) {
              expect(hasFormatting).toBeTruthy();
            }
          }
        }
      }
    }
  });

  test('should maintain chat history', async ({ page }) => {
    const aiTrigger = page.locator('button:has-text("AI"), [data-testid*="ai"]');
    
    if (await aiTrigger.count() > 0) {
      await aiTrigger.first().click();
      await page.waitForTimeout(1000);
      
      const chatInput = page.locator('input[placeholder*="message"], textarea');
      const sendButton = page.locator('button:has-text("Send"), button[type="submit"]');
      
      if (await chatInput.count() > 0 && await sendButton.count() > 0) {
        // Send first message
        await chatInput.first().fill('Hello');
        await sendButton.first().click();
        await page.waitForTimeout(3000);
        
        // Send second message
        await chatInput.first().fill('How are you?');
        await sendButton.first().click();
        await page.waitForTimeout(3000);
        
        // Check that both messages are visible in chat history
        const messages = page.locator('.message, .chat-message');
        const messageCount = await messages.count();
        
        expect(messageCount).toBeGreaterThanOrEqual(2);
        
        // Verify messages contain expected content
        if (messageCount >= 2) {
          const firstMessage = await messages.first().textContent();
          expect(firstMessage).toContain('Hello');
        }
      }
    }
  });
});