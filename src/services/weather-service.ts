interface WeatherData {
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  uvIndex?: number;
  feelsLike: number;
  icon: string;
  location: string;
  country: string;
  timestamp: Date;
}

interface WeatherForecast {
  date: Date;
  temperature: {
    min: number;
    max: number;
  };
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
}

interface Coordinates {
  lat: number;
  lon: number;
}

export class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getCurrentWeather(coordinates: Coordinates): Promise<WeatherData> {
    const { lat, lon } = coordinates;
    const url = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      return {
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind?.speed || 0,
        pressure: data.main.pressure,
        visibility: data.visibility ? data.visibility / 1000 : 0, // Convert to km
        feelsLike: Math.round(data.main.feels_like),
        icon: data.weather[0].icon,
        location: data.name,
        country: data.sys.country,
        timestamp: new Date()
      };
    } catch (error) {
      throw new Error(`Failed to fetch weather data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getWeatherForecast(coordinates: Coordinates, days: number = 5): Promise<WeatherForecast[]> {
    const { lat, lon } = coordinates;
    const url = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather forecast API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Group forecasts by day and get daily min/max
      const dailyForecasts = new Map<string, any[]>();
      
      data.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toDateString();
        
        if (!dailyForecasts.has(dateKey)) {
          dailyForecasts.set(dateKey, []);
        }
        dailyForecasts.get(dateKey)!.push(item);
      });
      
      const forecasts: WeatherForecast[] = [];
      let dayCount = 0;
      
      for (const [dateKey, dayData] of Array.from(dailyForecasts.entries())) {
        if (dayCount >= days) break;
        
        const temperatures = dayData.map((item: any) => item.main.temp);
        const minTemp = Math.round(Math.min(...temperatures));
        const maxTemp = Math.round(Math.max(...temperatures));
        
        // Use midday forecast for description and icon
        const middayForecast = dayData.find((item: any) => {
          const hour = new Date(item.dt * 1000).getHours();
          return hour >= 12 && hour <= 15;
        }) || dayData[0];
        
        forecasts.push({
          date: new Date(dateKey),
          temperature: {
            min: minTemp,
            max: maxTemp
          },
          description: middayForecast.weather[0].description,
          icon: middayForecast.weather[0].icon,
          humidity: middayForecast.main.humidity,
          windSpeed: middayForecast.wind?.speed || 0
        });
        
        dayCount++;
      }
      
      return forecasts;
    } catch (error) {
      throw new Error(`Failed to fetch weather forecast: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getWeatherByCity(cityName: string): Promise<WeatherData> {
    const url = `${this.baseUrl}/weather?q=${encodeURIComponent(cityName)}&appid=${this.apiKey}&units=metric`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      return {
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind?.speed || 0,
        pressure: data.main.pressure,
        visibility: data.visibility ? data.visibility / 1000 : 0,
        feelsLike: Math.round(data.main.feels_like),
        icon: data.weather[0].icon,
        location: data.name,
        country: data.sys.country,
        timestamp: new Date()
      };
    } catch (error) {
      throw new Error(`Failed to fetch weather data for city: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Test API connection
  async testConnection(): Promise<boolean> {
    try {
      // Test with a known location (London)
      const testData = await this.getWeatherByCity('London');
      return testData.temperature !== undefined;
    } catch (error) {
      return false;
    }
  }
}

export type { WeatherData, WeatherForecast, Coordinates };