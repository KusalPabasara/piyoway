import { Inject, Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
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

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) { }

  async getCurrentWeather(lat: number, lng: number, days = 3): Promise<WeatherResponse> {
    const normalizedDays = Math.min(Math.max(days, 1), 3);
    const cacheKey = `weather:${lat.toFixed(4)}:${lng.toFixed(4)}:${normalizedDays}`;
    const cached = await this.cache.get<WeatherResponse>(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    const apiKey = process.env.WEATHERAPI_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException("Weather service is not configured");
    }

    const url = new URL("https://api.weatherapi.com/v1/forecast.json");
    url.searchParams.set("key", apiKey);
    url.searchParams.set("q", `${lat},${lng}`);
    url.searchParams.set("aqi", "no");
    url.searchParams.set("alerts", "no");
    url.searchParams.set("days", normalizedDays.toString());

    let lastError: unknown = undefined;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);

      try {
        const response = await fetch(url.toString(), { signal: controller.signal });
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
            isDay: payload.current?.is_day === 1,
          },
          forecast: {
            days: (payload.forecast?.forecastday ?? []).map((day: any) => {
              const dayIconPath = day?.day?.condition?.icon ?? "";
              const dayIconUrl = dayIconPath.startsWith("//") ? `https:${dayIconPath}` : dayIconPath;
              return {
                date: day?.date ?? "",
                maxTempC: day?.day?.maxtemp_c ?? 0,
                minTempC: day?.day?.mintemp_c ?? 0,
                conditionText: day?.day?.condition?.text ?? "",
                conditionIcon: dayIconUrl,
                chanceOfRain: Number(day?.day?.daily_chance_of_rain ?? 0),
                chanceOfSnow: Number(day?.day?.daily_chance_of_snow ?? 0),
              };
            }),
          },
          attribution: "Weather data by WeatherAPI.com",
          cached: false,
        };

        await this.cache.set(cacheKey, data, WEATHER_CACHE_TTL_MS);
        return data;
      } catch (error) {
        lastError = error;
        if (attempt === 0) {
          continue;
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    this.logger.warn(`Weather fetch failed: ${String((lastError as Error)?.message || lastError)}`);
    throw new ServiceUnavailableException("Weather service is temporarily unavailable");
  }
}
