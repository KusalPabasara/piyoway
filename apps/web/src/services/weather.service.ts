import { apiGet } from "../lib/api-client";

export type WeatherData = {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    localtime: string;
  };
  current: {
    tempC: number;
    feelsLikeC: number;
    conditionText: string;
    conditionIcon: string;
    humidity: number;
    windKph: number;
    uv: number;
    lastUpdated: string;
    isDay: boolean;
  };
  forecast: {
    days: {
      date: string;
      maxTempC: number;
      minTempC: number;
      conditionText: string;
      conditionIcon: string;
      chanceOfRain: number;
      chanceOfSnow: number;
    }[];
  };
  attribution: string;
  cached: boolean;
};

export async function fetchWeather(lat: number, lng: number, days = 3): Promise<WeatherData> {
  const { data } = await apiGet<WeatherData>(`/weather?lat=${lat}&lng=${lng}&days=${days}`);
  return data;
}
