import type { AppProps } from 'next/app';
import Head from 'next/head';
import Script from 'next/script';
import { useEffect } from 'react';
import '../styles/globals.css';

// Hardcoded API keys as requested
const DEEPSEEK_API_KEY = process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || '';
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

export default function App({ Component, pageProps }: AppProps & { pageProps: any }) {
  // Set up global API key access
  useEffect(() => {
    // Make API key available globally (hardcoded as requested)
    if (typeof window !== 'undefined') {
      // @ts-ignore - Setting global for hardcoded API key
      window.DEEPSEEK_API_KEY = DEEPSEEK_API_KEY;
      // @ts-ignore - Setting global for hardcoded API key
      window.GOOGLE_MAPS_API_KEY = GOOGLE_MAPS_API_KEY;
      
      // Note: process.env is read-only, so we only set window globals
    }
  }, []);

  return (
    <>
      <Head>
        <title>TripLink - AI-Powered Trip Planner</title>
        <meta name="description" content="Turn messy travel links into beautiful, organized trip plans with AI-powered insights and recommendations." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#3b82f6" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://triplink.ai/" />
        <meta property="og:title" content="TripLink - AI-Powered Trip Planner" />
        <meta property="og:description" content="Turn messy travel links into beautiful, organized trip plans with AI-powered insights and recommendations." />
        <meta property="og:image" content="/og-image.jpg" />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://triplink.ai/" />
        <meta property="twitter:title" content="TripLink - AI-Powered Trip Planner" />
        <meta property="twitter:description" content="Turn messy travel links into beautiful, organized trip plans with AI-powered insights and recommendations." />
        <meta property="twitter:image" content="/og-image.jpg" />
        
        {/* Meta tags only in _app.tsx, static assets in _document.tsx */}
        
        {/* Preload critical resources */}
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        
        {/* Analytics and Performance - moved to Script component */}
      </Head>
      
      {/* Global Loading Indicator */}
      <div id="global-loading" className="hidden fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-600 font-medium">Loading...</span>
        </div>
      </div>
      
      {/* Main App */}
      <Component {...pageProps} />
      
      {/* Scripts moved to Script components below */}
      
      {/* Performance and Error Tracking */}
      <Script id="performance-tracking" strategy="afterInteractive">
        {`
          // Performance monitoring
          window.addEventListener('load', function() {
            if ('performance' in window) {
              const perfData = performance.getEntriesByType('navigation')[0];
              console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
            }
          });
          
          // Error tracking
          window.addEventListener('error', function(e) {
            console.error('Global error:', e.error);
          });
          
          window.addEventListener('unhandledrejection', function(e) {
            console.error('Unhandled promise rejection:', e.reason);
          });
        `}
      </Script>
      
      {/* Global Utilities */}
      <Script id="global-utilities" strategy="afterInteractive">
        {`
          // Global utilities
          window.TripLink = {
            version: '1.0.0',
            apiKeys: {
              deepseek: '${DEEPSEEK_API_KEY}',
              googleMaps: '${GOOGLE_MAPS_API_KEY}'
            },
            features: {
              aiEnabled: true,
              optimizationEnabled: true,
              chatEnabled: true,
              suggestionsEnabled: true
            },
            
            // Utility functions
            showLoading: function() {
              document.getElementById('global-loading').classList.remove('hidden');
            },
            
            hideLoading: function() {
              document.getElementById('global-loading').classList.add('hidden');
            },
            
            // Local storage helpers
            storage: {
              get: function(key) {
                try {
                  return JSON.parse(localStorage.getItem(key));
                } catch {
                  return null;
                }
              },
              set: function(key, value) {
                try {
                  localStorage.setItem(key, JSON.stringify(value));
                } catch (e) {
                  console.warn('Failed to save to localStorage:', e);
                }
              },
              remove: function(key) {
                localStorage.removeItem(key);
              }
            },
            
            // Analytics helpers
            track: function(event, data) {
              console.log('Track event:', event, data);
              // Add your analytics implementation here
            }
          };
          
          // Service Worker registration (for PWA capabilities)
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js')
                .then(function(registration) {
                  console.log('SW registered: ', registration);
                })
                .catch(function(registrationError) {
                  console.log('SW registration failed: ', registrationError);
                });
            });
          }
        `}
      </Script>
    </>
  );
}