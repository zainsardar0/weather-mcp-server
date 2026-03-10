import { z } from "zod";
export declare const LocationSchema: z.ZodObject<{
    location: z.ZodString;
}, "strip", z.ZodTypeAny, {
    location: string;
}, {
    location: string;
}>;
export declare const CoordinatesSchema: z.ZodObject<{
    latitude: z.ZodNumber;
    longitude: z.ZodNumber;
    timezone: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    latitude: number;
    longitude: number;
    timezone: string;
}, {
    latitude: number;
    longitude: number;
    timezone?: string | undefined;
}>;
export declare const UnitsSchema: z.ZodObject<{
    units: z.ZodDefault<z.ZodEnum<["metric", "imperial"]>>;
}, "strip", z.ZodTypeAny, {
    units: "metric" | "imperial";
}, {
    units?: "metric" | "imperial" | undefined;
}>;
export declare const CurrentWeatherInputSchema: z.ZodObject<{
    location: z.ZodString;
} & {
    units: z.ZodDefault<z.ZodEnum<["metric", "imperial"]>>;
}, "strict", z.ZodTypeAny, {
    location: string;
    units: "metric" | "imperial";
}, {
    location: string;
    units?: "metric" | "imperial" | undefined;
}>;
export type CurrentWeatherInput = z.infer<typeof CurrentWeatherInputSchema>;
export declare const ForecastInputSchema: z.ZodObject<{
    location: z.ZodString;
} & {
    units: z.ZodDefault<z.ZodEnum<["metric", "imperial"]>>;
} & {
    days: z.ZodDefault<z.ZodNumber>;
    include_hourly: z.ZodDefault<z.ZodBoolean>;
}, "strict", z.ZodTypeAny, {
    location: string;
    units: "metric" | "imperial";
    days: number;
    include_hourly: boolean;
}, {
    location: string;
    units?: "metric" | "imperial" | undefined;
    days?: number | undefined;
    include_hourly?: boolean | undefined;
}>;
export type ForecastInput = z.infer<typeof ForecastInputSchema>;
export declare const HourlyForecastInputSchema: z.ZodObject<{
    location: z.ZodString;
} & {
    units: z.ZodDefault<z.ZodEnum<["metric", "imperial"]>>;
} & {
    hours: z.ZodDefault<z.ZodNumber>;
}, "strict", z.ZodTypeAny, {
    location: string;
    units: "metric" | "imperial";
    hours: number;
}, {
    location: string;
    units?: "metric" | "imperial" | undefined;
    hours?: number | undefined;
}>;
export type HourlyForecastInput = z.infer<typeof HourlyForecastInputSchema>;
export declare const AirQualityInputSchema: z.ZodObject<{
    location: z.ZodString;
}, "strict", z.ZodTypeAny, {
    location: string;
}, {
    location: string;
}>;
export type AirQualityInput = z.infer<typeof AirQualityInputSchema>;
export declare const HistoricalInputSchema: z.ZodObject<{
    location: z.ZodString;
} & {
    units: z.ZodDefault<z.ZodEnum<["metric", "imperial"]>>;
} & {
    start_date: z.ZodString;
    end_date: z.ZodString;
}, "strict", z.ZodTypeAny, {
    location: string;
    units: "metric" | "imperial";
    start_date: string;
    end_date: string;
}, {
    location: string;
    start_date: string;
    end_date: string;
    units?: "metric" | "imperial" | undefined;
}>;
export type HistoricalInput = z.infer<typeof HistoricalInputSchema>;
export declare const GeocodeInputSchema: z.ZodObject<{
    query: z.ZodString;
}, "strict", z.ZodTypeAny, {
    query: string;
}, {
    query: string;
}>;
export type GeocodeInput = z.infer<typeof GeocodeInputSchema>;
export declare const MarineForecastInputSchema: z.ZodObject<{
    location: z.ZodString;
}, "strict", z.ZodTypeAny, {
    location: string;
}, {
    location: string;
}>;
export type MarineForecastInput = z.infer<typeof MarineForecastInputSchema>;
export declare const WeatherCompareInputSchema: z.ZodObject<{
    locations: z.ZodArray<z.ZodString, "many">;
    units: z.ZodDefault<z.ZodEnum<["metric", "imperial"]>>;
}, "strict", z.ZodTypeAny, {
    units: "metric" | "imperial";
    locations: string[];
}, {
    locations: string[];
    units?: "metric" | "imperial" | undefined;
}>;
export type WeatherCompareInput = z.infer<typeof WeatherCompareInputSchema>;
