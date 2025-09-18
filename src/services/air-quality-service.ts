interface AirQualityData {
  aqi: number; // Air Quality Index (1-5 scale)
  co: number; // Carbon monoxide (μg/m³)
  no: number; // Nitric oxide (μg/m³)
  no2: number; // Nitrogen dioxide (μg/m³)
  o3: number; // Ozone (μg/m³)
  so2: number; // Sulphur dioxide (μg/m³)
  pm2_5: number; // Fine particles matter (μg/m³)
  pm10: number; // Coarse particulate matter (μg/m³)
  nh3: number; // Ammonia (μg/m³)
  location: string;
  timestamp: Date;
  qualityLevel: 'Good' | 'Fair' | 'Moderate' | 'Poor' | 'Very Poor';
  healthRecommendation: string;
}

interface Coordinates {
  lat: number;
  lon: number;
}

export class AirQualityService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private getQualityLevel(aqi: number): 'Good' | 'Fair' | 'Moderate' | 'Poor' | 'Very Poor' {
    switch (aqi) {
      case 1: return 'Good';
      case 2: return 'Fair';
      case 3: return 'Moderate';
      case 4: return 'Poor';
      case 5: return 'Very Poor';
      default: return 'Moderate';
    }
  }

  private getHealthRecommendation(aqi: number): string {
    switch (aqi) {
      case 1:
        return 'Air quality is excellent. Perfect for outdoor activities.';
      case 2:
        return 'Air quality is good. Suitable for outdoor activities.';
      case 3:
        return 'Air quality is moderate. Sensitive individuals should consider limiting outdoor activities.';
      case 4:
        return 'Air quality is poor. Everyone should limit outdoor activities, especially sensitive groups.';
      case 5:
        return 'Air quality is very poor. Avoid outdoor activities and stay indoors when possible.';
      default:
        return 'Air quality data unavailable.';
    }
  }

  async getCurrentAirQuality(coordinates: Coordinates): Promise<AirQualityData> {
    const { lat, lon } = coordinates;
    const url = `${this.baseUrl}/air_pollution?lat=${lat}&lon=${lon}&appid=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Air Quality API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      const current = data.list[0];
      
      if (!current) {
        throw new Error('No air quality data available');
      }
      
      const aqi = current.main.aqi;
      const components = current.components;
      
      return {
        aqi,
        co: components.co,
        no: components.no,
        no2: components.no2,
        o3: components.o3,
        so2: components.so2,
        pm2_5: components.pm2_5,
        pm10: components.pm10,
        nh3: components.nh3,
        location: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
        timestamp: new Date(current.dt * 1000),
        qualityLevel: this.getQualityLevel(aqi),
        healthRecommendation: this.getHealthRecommendation(aqi)
      };
    } catch (error) {
      throw new Error(`Failed to fetch air quality data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getAirQualityForecast(coordinates: Coordinates): Promise<AirQualityData[]> {
    const { lat, lon } = coordinates;
    const url = `${this.baseUrl}/air_pollution/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Air Quality Forecast API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      return data.list.map((item: any) => {
        const aqi = item.main.aqi;
        const components = item.components;
        
        return {
          aqi,
          co: components.co,
          no: components.no,
          no2: components.no2,
          o3: components.o3,
          so2: components.so2,
          pm2_5: components.pm2_5,
          pm10: components.pm10,
          nh3: components.nh3,
          location: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
          timestamp: new Date(item.dt * 1000),
          qualityLevel: this.getQualityLevel(aqi),
          healthRecommendation: this.getHealthRecommendation(aqi)
        };
      });
    } catch (error) {
      throw new Error(`Failed to fetch air quality forecast: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getHistoricalAirQuality(coordinates: Coordinates, startDate: Date, endDate: Date): Promise<AirQualityData[]> {
    const { lat, lon } = coordinates;
    const start = Math.floor(startDate.getTime() / 1000);
    const end = Math.floor(endDate.getTime() / 1000);
    const url = `${this.baseUrl}/air_pollution/history?lat=${lat}&lon=${lon}&start=${start}&end=${end}&appid=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Air Quality History API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      return data.list.map((item: any) => {
        const aqi = item.main.aqi;
        const components = item.components;
        
        return {
          aqi,
          co: components.co,
          no: components.no,
          no2: components.no2,
          o3: components.o3,
          so2: components.so2,
          pm2_5: components.pm2_5,
          pm10: components.pm10,
          nh3: components.nh3,
          location: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
          timestamp: new Date(item.dt * 1000),
          qualityLevel: this.getQualityLevel(aqi),
          healthRecommendation: this.getHealthRecommendation(aqi)
        };
      });
    } catch (error) {
      throw new Error(`Failed to fetch historical air quality data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Test API connection
  async testConnection(): Promise<boolean> {
    try {
      // Test with coordinates for London
      const testData = await this.getCurrentAirQuality({ lat: 51.5074, lon: -0.1278 });
      return testData.aqi !== undefined;
    } catch (error) {
      return false;
    }
  }
}

export type { AirQualityData, Coordinates };