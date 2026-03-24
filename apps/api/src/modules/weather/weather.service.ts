import { Inject, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { type Cache } from "cache-manager";

const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

export type WeatherResponse = {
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

@Injectable()
export class WeatherService {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async getCurrentWeather(lat: number, lng: number): Promise<WeatherResponse> {
    const cacheKey = `weather:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    const cached = await this.cache.get<WeatherResponse>(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    const apiKey = process.env.WEATHERAPI_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException("Weather service is not configured");
    }

    const url = new URL("https://api.weatherapi.com/v1/current.json");
    url.searchParams.set("key", apiKey);
    url.searchParams.set("q", `${lat},${lng}`);
    url.searchParams.set("aqi", "no");

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new ServiceUnavailableException("Weather service failed to respond");
    }

    const payload = await response.json();
    const iconPath = payload.current?.condition?.icon ?? "";
    const iconUrl = iconPath.startsWith("//") ? `https:${iconPath}` : iconPath;

    const data: WeatherResponse = {
      location: {
        name: payload.location?.name ?? "",
        region: payload.location?.region ?? "",
        country: payload.location?.country ?? "",
        lat: payload.location?.lat ?? lat,
        lon: payload.location?.lon ?? lng,
        localtime: payload.location?.localtime ?? "",
      },
      current: {
        tempC: payload.current?.temp_c ?? 0,
        feelsLikeC: payload.current?.feelslike_c ?? 0,
        conditionText: payload.current?.condition?.text ?? "",
        conditionIcon: iconUrl,
        humidity: payload.current?.humidity ?? 0,
        windKph: payload.current?.wind_kph ?? 0,
        uv: payload.current?.uv ?? 0,
        lastUpdated: payload.current?.last_updated ?? "",
      },
      attribution: "Weather data by WeatherAPI.com",
      cached: false,
    };

    await this.cache.set(cacheKey, data, WEATHER_CACHE_TTL_MS);
    return data;
  }
}
