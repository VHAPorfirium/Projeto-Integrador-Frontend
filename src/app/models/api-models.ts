export interface City {
  id: number | string;
  name: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface AirQualityDataPoint {
  timestamp: string; // ISO string
  aqiValue?: number;
  aqiCategory?: 'Bom' | 'Moderado' | 'Ruim' | 'Muito Ruim' | 'Perigoso' | string;
  mainPollutant?: string;
  pm25?: number;
  pm10?: number;
  co?: number;
  no?: number;
  no2?: number;
  o3?: number;
  so2?: number;
  nh3?: number;
}

export interface WeatherDataPoint {
  timestamp: string; // ISO string
  temperature?: number;
  humidity?: number;
  pressure?: number;
  windSpeed?: number;
  windDirection?: string;
  precipitation?: number;
}

export interface SummaryResponse {
  city: {
    id: number | string;
    name: string;
    state: string;
    country: string;
  };
  airQuality?: AirQualityDataPoint | null;
  weather?: WeatherDataPoint | null;
  recommendations: string[];
}

export interface AirQualityPoint {
  timestamp: string;
  aqiValue: number;
  pm25?: number;
  pm10?: number;
}

export interface WeatherPoint {
  timestamp: string;
  temperature?: number;
  humidity?: number;
}

export interface MapPoint {
  cityId: number | string;
  name: string;
  latitude: number;
  longitude: number;
  aqiCategory?: 'Bom' | 'Moderado' | 'Ruim' | 'Muito Ruim' | 'Perigoso' | string;
  aqiValue?: number;
}


