import type { GeoLocation } from "../types.js";
export declare class WeatherApiError extends Error {
    readonly statusCode?: number | undefined;
    readonly suggestion?: string | undefined;
    constructor(message: string, statusCode?: number | undefined, suggestion?: string | undefined);
}
export declare function geocode(location: string): Promise<GeoLocation[]>;
export declare function reverseGeocode(lat: number, lon: number): Promise<string>;
export declare function fetchCurrentWeather(lat: number, lon: number, timezone: string, units?: "metric" | "imperial"): Promise<Record<string, unknown>>;
export declare function fetchForecast(lat: number, lon: number, timezone: string, days?: number, units?: "metric" | "imperial"): Promise<Record<string, unknown>>;
export declare function fetchAirQuality(lat: number, lon: number, timezone: string): Promise<Record<string, unknown>>;
export declare function fetchHistorical(lat: number, lon: number, timezone: string, startDate: string, endDate: string, units?: "metric" | "imperial"): Promise<Record<string, unknown>>;
export declare function fetchMarine(lat: number, lon: number, timezone: string): Promise<Record<string, unknown>>;
