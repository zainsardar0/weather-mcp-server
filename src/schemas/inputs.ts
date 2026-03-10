import { z } from "zod";

export const LocationSchema = z.object({
  location: z.string()
    .min(2, "Location must be at least 2 characters")
    .max(200, "Location name too long")
    .describe('City name, landmark, or place (e.g., "Tokyo", "Paris, France", "Mount Everest")'),
});

export const CoordinatesSchema = z.object({
  latitude: z.number()
    .min(-90).max(90)
    .describe("Latitude in decimal degrees (e.g., 40.7128 for New York)"),
  longitude: z.number()
    .min(-180).max(180)
    .describe("Longitude in decimal degrees (e.g., -74.0060 for New York)"),
  timezone: z.string()
    .default("auto")
    .describe('Timezone name (e.g., "America/New_York") or "auto" to detect from coordinates'),
});

export const UnitsSchema = z.object({
  units: z.enum(["metric", "imperial"])
    .default("metric")
    .describe('Unit system: "metric" (°C, km/h) or "imperial" (°F, mph)'),
});

export const CurrentWeatherInputSchema = LocationSchema.merge(UnitsSchema).strict();
export type CurrentWeatherInput = z.infer<typeof CurrentWeatherInputSchema>;

export const ForecastInputSchema = LocationSchema.merge(UnitsSchema).extend({
  days: z.number().int().min(1).max(16).default(7)
    .describe("Number of forecast days (1–16, default 7)"),
  include_hourly: z.boolean().default(false)
    .describe("Include 24-hour breakdown for first day"),
}).strict();
export type ForecastInput = z.infer<typeof ForecastInputSchema>;

export const HourlyForecastInputSchema = LocationSchema.merge(UnitsSchema).extend({
  hours: z.number().int().min(1).max(48).default(24)
    .describe("Number of hours ahead (1–48, default 24)"),
}).strict();
export type HourlyForecastInput = z.infer<typeof HourlyForecastInputSchema>;

export const AirQualityInputSchema = LocationSchema.strict();
export type AirQualityInput = z.infer<typeof AirQualityInputSchema>;

export const HistoricalInputSchema = LocationSchema.merge(UnitsSchema).extend({
  start_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD format")
    .describe('Start date in YYYY-MM-DD format (e.g., "2024-01-01"). Must be 1940-01-01 or later.'),
  end_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD format")
    .describe('End date in YYYY-MM-DD format (e.g., "2024-01-31"). Must be at most yesterday.'),
}).strict();
export type HistoricalInput = z.infer<typeof HistoricalInputSchema>;

export const GeocodeInputSchema = z.object({
  query: z.string().min(2).max(200)
    .describe("Location search query (city, landmark, address fragment)"),
}).strict();
export type GeocodeInput = z.infer<typeof GeocodeInputSchema>;

export const MarineForecastInputSchema = LocationSchema.strict();
export type MarineForecastInput = z.infer<typeof MarineForecastInputSchema>;

export const WeatherCompareInputSchema = z.object({
  locations: z.array(z.string().min(2).max(200))
    .min(2, "Provide at least 2 locations to compare")
    .max(5, "Maximum 5 locations can be compared at once")
    .describe('Array of city names to compare (e.g., ["London", "Tokyo", "New York"])'),
  units: z.enum(["metric", "imperial"]).default("metric")
    .describe('Unit system: "metric" (°C, km/h) or "imperial" (°F, mph)'),
}).strict();
export type WeatherCompareInput = z.infer<typeof WeatherCompareInputSchema>;
