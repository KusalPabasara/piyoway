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
  };
  attribution: string;
  cached: boolean;
};

export async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  const { data } = await apiGet<WeatherData>(`/weather?lat=${lat}&lng=${lng}`);
  return data;
}
