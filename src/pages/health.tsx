import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, RefreshCw, AlertTriangle, Zap } from 'lucide-react';
import { AITravelService } from '../services/ai-service';
import { WeatherService } from '../services/weather-service';
import { AirQualityService } from '../services/air-quality-service';

// Hardcoded API keys
const DEEPSEEK_API_KEY = 'sk-536bcd31a91e4b0b81790dd86314f542';
const GOOGLE_MAPS_API_KEY = 'AIzaSyAle6aCiAU0V9Ft6P0kbY01jHVNY3luXUA';
const OPENWEATHER_API_KEY = 'your_openweather_api_key_here'; // Replace with actual API key

interface HealthCheck {
  name: string;
  status: 'checking' | 'healthy' | 'unhealthy' | 'warning';
  message: string;
  responseTime?: number;
  lastChecked?: Date;
}

const HealthPage: React.FC = () => {
  const [healthChecks, setHealthChecks] = useState<HealthCheck[]>([
    {
      name: 'DeepSeek AI API',
      status: 'checking',
      message: 'Initializing...'
    },
    {
      name: 'Google Maps API',
      status: 'checking',
      message: 'Initializing...'
    },
    {
      name: 'OpenWeatherMap API',
      status: 'checking',
      message: 'Initializing...'
    },
    {
      name: 'Air Quality API',
      status: 'checking',
      message: 'Initializing...'
    },
    {
      name: 'OpenTripMap API',
      status: 'checking',
      message: 'Initializing...'
    },
    {
      name: 'Application Health',
      status: 'checking',
      message: 'Initializing...'
    }
  ]);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const updateHealthCheck = (name: string, updates: Partial<HealthCheck>) => {
    setHealthChecks(prev => prev.map(check => 
      check.name === name 
        ? { ...check, ...updates, lastChecked: new Date() }
        : check
    ));
  };

  const checkDeepSeekAPI = async () => {
    const startTime = Date.now();
    try {
      const aiService = new AITravelService(DEEPSEEK_API_KEY);
      const response = await aiService.askTravelQuestion(
        'Hello, please respond with "API is working" to test the connection.',
        { id: 'test', name: 'Test Location', coordinates: [0, 0] },
        {
          id: 'test',
          title: 'Test Trip',
          destination: 'Test',
          status: 'planning',
          transportation: [],
          accommodations: [],
          activities: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          userId: 'test',
          timezone: 'UTC',
          currency: 'USD'
        }
      );
      
      const responseTime = Date.now() - startTime;
      
      if (response && response.length > 0) {
        updateHealthCheck('DeepSeek AI API', {
          status: 'healthy',
          message: 'API is responding correctly',
          responseTime
        });
      } else {
        updateHealthCheck('DeepSeek AI API', {
          status: 'warning',
          message: 'API responded but with empty response',
          responseTime
        });
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck('DeepSeek AI API', {
        status: 'unhealthy',
        message: `API Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      });
    }
  };

  const checkGoogleMapsAPI = async () => {
    const startTime = Date.now();
    try {
      // Test Google Maps Geocoding API
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=Tokyo,Japan&key=${GOOGLE_MAPS_API_KEY}`
      );
      
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'OK' && data.results.length > 0) {
          updateHealthCheck('Google Maps API', {
            status: 'healthy',
            message: 'Geocoding API is working correctly',
            responseTime
          });
        } else {
          updateHealthCheck('Google Maps API', {
            status: 'warning',
            message: `API responded with status: ${data.status}`,
            responseTime
          });
        }
      } else {
        updateHealthCheck('Google Maps API', {
          status: 'unhealthy',
          message: `HTTP ${response.status}: ${response.statusText}`,
          responseTime
        });
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck('Google Maps API', {
        status: 'unhealthy',
        message: `Network Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      });
    }
  };

  const checkOpenTripMapAPI = async () => {
    const startTime = Date.now();
    try {
      // Test OpenTripMap API (no key required for basic requests)
      const response = await fetch(
        'https://api.opentripmap.com/0.1/en/places/radius?radius=1000&lon=139.6917&lat=35.6895&kinds=interesting_places&limit=1'
      );
      
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const data = await response.json();
        updateHealthCheck('OpenTripMap API', {
          status: 'healthy',
          message: 'API is responding correctly',
          responseTime
        });
      } else {
        updateHealthCheck('OpenTripMap API', {
          status: 'unhealthy',
          message: `HTTP ${response.status}: ${response.statusText}`,
          responseTime
        });
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck('OpenTripMap API', {
        status: 'unhealthy',
        message: `Network Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      });
    }
  };

  const checkApplicationHealth = async () => {
    const startTime = Date.now();
    try {
      // Check localStorage functionality
      const testKey = 'health-check-test';
      const testValue = 'test-data';
      localStorage.setItem(testKey, testValue);
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      
      if (retrieved !== testValue) {
        throw new Error('localStorage not working');
      }
      
      // Check if running in browser
      if (typeof window === 'undefined') {
        throw new Error('Not running in browser environment');
      }
      
      const responseTime = Date.now() - startTime;
      
      updateHealthCheck('Application Health', {
        status: 'healthy',
        message: 'All application systems operational',
        responseTime
      });
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck('Application Health', {
        status: 'unhealthy',
        message: `System Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      });
    }
  };

  const checkWeatherAPI = async () => {
    const startTime = Date.now();
    try {
      const weatherService = new WeatherService(OPENWEATHER_API_KEY);
      const isConnected = await weatherService.testConnection();
      
      const responseTime = Date.now() - startTime;
      
      if (isConnected) {
        updateHealthCheck('OpenWeatherMap API', {
          status: 'healthy',
          message: 'Weather API is responding correctly',
          responseTime
        });
      } else {
        updateHealthCheck('OpenWeatherMap API', {
          status: 'unhealthy',
          message: 'Weather API test failed',
          responseTime
        });
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck('OpenWeatherMap API', {
        status: 'unhealthy',
        message: `Weather API Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      });
    }
  };

  const checkAirQualityAPI = async () => {
    const startTime = Date.now();
    try {
      const airQualityService = new AirQualityService(OPENWEATHER_API_KEY);
      const isConnected = await airQualityService.testConnection();
      
      const responseTime = Date.now() - startTime;
      
      if (isConnected) {
        updateHealthCheck('Air Quality API', {
          status: 'healthy',
          message: 'Air Quality API is responding correctly',
          responseTime
        });
      } else {
        updateHealthCheck('Air Quality API', {
          status: 'unhealthy',
          message: 'Air Quality API test failed',
          responseTime
        });
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateHealthCheck('Air Quality API', {
        status: 'unhealthy',
        message: `Air Quality API Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        responseTime
      });
    }
  };

  const runAllHealthChecks = async () => {
    setIsRefreshing(true);
    setLastRefresh(new Date());
    
    // Reset all to checking state
    setHealthChecks(prev => prev.map(check => ({
      ...check,
      status: 'checking' as const,
      message: 'Checking...'
    })));
    
    // Run all checks in parallel
    await Promise.all([
      checkDeepSeekAPI(),
      checkGoogleMapsAPI(),
      checkWeatherAPI(),
      checkAirQualityAPI(),
      checkOpenTripMapAPI(),
      checkApplicationHealth()
    ]);
    
    setIsRefreshing(false);
  };

  useEffect(() => {
    runAllHealthChecks();
  }, []);

  const getStatusIcon = (status: HealthCheck['status']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'unhealthy':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'checking':
        return <Clock className="w-5 h-5 text-blue-600 animate-pulse" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: HealthCheck['status']) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-50 border-green-200';
      case 'unhealthy':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'checking':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const overallStatus = healthChecks.every(check => check.status === 'healthy') 
    ? 'healthy' 
    : healthChecks.some(check => check.status === 'unhealthy') 
    ? 'unhealthy' 
    : 'warning';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">TripLink Health Check</h1>
                <p className="text-sm text-gray-600">API Status & System Health</p>
              </div>
            </div>
            
            <button
              onClick={runAllHealthChecks}
              disabled={isRefreshing}
              className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Checking...' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overall Status */}
        <div className={`rounded-xl p-6 mb-8 border-2 ${
          overallStatus === 'healthy' 
            ? 'bg-green-50 border-green-200' 
            : overallStatus === 'unhealthy' 
            ? 'bg-red-50 border-red-200' 
            : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex items-center space-x-3 mb-2">
            {getStatusIcon(overallStatus)}
            <h2 className="text-xl font-semibold text-gray-900">
              System Status: {overallStatus === 'healthy' ? 'All Systems Operational' : 
                            overallStatus === 'unhealthy' ? 'System Issues Detected' : 
                            'Some Issues Detected'}
            </h2>
          </div>
          <p className="text-gray-600">
            Last checked: {lastRefresh.toLocaleString()}
          </p>
        </div>

        {/* Health Checks */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Health Checks</h3>
          
          {healthChecks.map((check) => (
            <div
              key={check.name}
              className={`rounded-lg p-6 border-2 transition-all duration-200 ${getStatusColor(check.status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {getStatusIcon(check.status)}
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{check.name}</h4>
                    <p className="text-gray-600 text-sm mb-2">{check.message}</p>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      {check.responseTime && (
                        <span>Response time: {check.responseTime}ms</span>
                      )}
                      {check.lastChecked && (
                        <span>Last checked: {check.lastChecked.toLocaleTimeString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* API Information */}
        <div className="mt-12 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">API Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">DeepSeek AI</h4>
              <p className="text-gray-600">API Key: {DEEPSEEK_API_KEY.substring(0, 10)}...</p>
              <p className="text-gray-600">Endpoint: https://api.deepseek.com/v1</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Google Maps</h4>
              <p className="text-gray-600">API Key: {GOOGLE_MAPS_API_KEY.substring(0, 10)}...</p>
              <p className="text-gray-600">Service: Geocoding API</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">OpenTripMap</h4>
              <p className="text-gray-600">API Key: Not required for basic requests</p>
              <p className="text-gray-600">Endpoint: https://api.opentripmap.com/0.1</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Application</h4>
              <p className="text-gray-600">Environment: {process.env.NODE_ENV || 'development'}</p>
              <p className="text-gray-600">Version: 1.0.0</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HealthPage;