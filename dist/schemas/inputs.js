"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherCompareInputSchema = exports.MarineForecastInputSchema = exports.GeocodeInputSchema = exports.HistoricalInputSchema = exports.AirQualityInputSchema = exports.HourlyForecastInputSchema = exports.ForecastInputSchema = exports.CurrentWeatherInputSchema = exports.UnitsSchema = exports.CoordinatesSchema = exports.LocationSchema = void 0;
const zod_1 = require("zod");
exports.LocationSchema = zod_1.z.object({
    location: zod_1.z.string()
        .min(2, "Location must be at least 2 characters")
        .max(200, "Location name too long")
        .describe('City name, landmark, or place (e.g., "Tokyo", "Paris, France", "Mount Everest")'),
});
exports.CoordinatesSchema = zod_1.z.object({
    latitude: zod_1.z.number()
        .min(-90).max(90)
        .describe("Latitude in decimal degrees (e.g., 40.7128 for New York)"),
    longitude: zod_1.z.number()
        .min(-180).max(180)
        .describe("Longitude in decimal degrees (e.g., -74.0060 for New York)"),
    timezone: zod_1.z.string()
        .default("auto")
        .describe('Timezone name (e.g., "America/New_York") or "auto" to detect from coordinates'),
});
exports.UnitsSchema = zod_1.z.object({
    units: zod_1.z.enum(["metric", "imperial"])
        .default("metric")
        .describe('Unit system: "metric" (°C, km/h) or "imperial" (°F, mph)'),
});
exports.CurrentWeatherInputSchema = exports.LocationSchema.merge(exports.UnitsSchema).strict();
exports.ForecastInputSchema = exports.LocationSchema.merge(exports.UnitsSchema).extend({
    days: zod_1.z.number().int().min(1).max(16).default(7)
        .describe("Number of forecast days (1–16, default 7)"),
    include_hourly: zod_1.z.boolean().default(false)
        .describe("Include 24-hour breakdown for first day"),
}).strict();
exports.HourlyForecastInputSchema = exports.LocationSchema.merge(exports.UnitsSchema).extend({
    hours: zod_1.z.number().int().min(1).max(48).default(24)
        .describe("Number of hours ahead (1–48, default 24)"),
}).strict();
exports.AirQualityInputSchema = exports.LocationSchema.strict();
exports.HistoricalInputSchema = exports.LocationSchema.merge(exports.UnitsSchema).extend({
    start_date: zod_1.z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD format")
        .describe('Start date in YYYY-MM-DD format (e.g., "2024-01-01"). Must be 1940-01-01 or later.'),
    end_date: zod_1.z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD format")
        .describe('End date in YYYY-MM-DD format (e.g., "2024-01-31"). Must be at most yesterday.'),
}).strict();
exports.GeocodeInputSchema = zod_1.z.object({
    query: zod_1.z.string().min(2).max(200)
        .describe("Location search query (city, landmark, address fragment)"),
}).strict();
exports.MarineForecastInputSchema = exports.LocationSchema.strict();
exports.WeatherCompareInputSchema = zod_1.z.object({
    locations: zod_1.z.array(zod_1.z.string().min(2).max(200))
        .min(2, "Provide at least 2 locations to compare")
        .max(5, "Maximum 5 locations can be compared at once")
        .describe('Array of city names to compare (e.g., ["London", "Tokyo", "New York"])'),
    units: zod_1.z.enum(["metric", "imperial"]).default("metric")
        .describe('Unit system: "metric" (°C, km/h) or "imperial" (°F, mph)'),
}).strict();
//# sourceMappingURL=inputs.js.map