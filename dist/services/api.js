"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherApiError = void 0;
exports.geocode = geocode;
exports.reverseGeocode = reverseGeocode;
exports.fetchCurrentWeather = fetchCurrentWeather;
exports.fetchForecast = fetchForecast;
exports.fetchAirQuality = fetchAirQuality;
exports.fetchHistorical = fetchHistorical;
exports.fetchMarine = fetchMarine;
const axios_1 = __importDefault(require("axios"));
const constants_js_1 = require("../constants.js");
const httpClient = axios_1.default.create({ timeout: 15000 });
class WeatherApiError extends Error {
    statusCode;
    suggestion;
    constructor(message, statusCode, suggestion) {
        super(message);
        this.statusCode = statusCode;
        this.suggestion = suggestion;
        this.name = "WeatherApiError";
    }
}
exports.WeatherApiError = WeatherApiError;
function handleAxiosError(err, context) {
    if (axios_1.default.isAxiosError(err)) {
        const axErr = err;
        const status = axErr.response?.status;
        if (status === 429) {
            throw new WeatherApiError(`Rate limit exceeded while ${context}`, 429, "Wait a moment and retry, or reduce request frequency.");
        }
        if (status === 400) {
            throw new WeatherApiError(`Invalid request parameters while ${context}: ${axErr.response?.data}`, 400, "Check that all coordinates and parameters are valid.");
        }
        throw new WeatherApiError(`HTTP ${status} error while ${context}: ${axErr.message}`, status, "Check your network connection and try again.");
    }
    throw new WeatherApiError(`Unexpected error while ${context}: ${String(err)}`);
}
async function geocode(location) {
    try {
        const res = await httpClient.get(`${constants_js_1.GEOCODING_BASE}/search`, {
            params: { name: location, count: 5, language: "en", format: "json" },
        });
        const results = res.data?.results;
        if (!results || results.length === 0) {
            throw new WeatherApiError(`No locations found for "${location}"`, undefined, 'Try a more specific name (e.g., "Paris, France") or check spelling.');
        }
        return results;
    }
    catch (err) {
        if (err instanceof WeatherApiError)
            throw err;
        handleAxiosError(err, `geocoding "${location}"`);
    }
}
async function reverseGeocode(lat, lon) {
    // Open-Meteo doesn't have reverse geocoding, so we construct a label
    return `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
}
async function fetchCurrentWeather(lat, lon, timezone, units = "metric") {
    const tempUnit = units === "imperial" ? "fahrenheit" : "celsius";
    const windUnit = units === "imperial" ? "mph" : "kmh";
    try {
        const res = await httpClient.get(`${constants_js_1.OPEN_METEO_BASE}/forecast`, {
            params: {
                latitude: lat,
                longitude: lon,
                timezone,
                temperature_unit: tempUnit,
                wind_speed_unit: windUnit,
                current: [
                    "temperature_2m", "apparent_temperature", "relative_humidity_2m",
                    "precipitation", "weather_code", "wind_speed_10m",
                    "wind_direction_10m", "wind_gusts_10m", "surface_pressure",
                    "visibility", "uv_index", "is_day", "cloud_cover",
                    "dew_point_2m", "snowfall",
                ].join(","),
            },
        });
        return res.data;
    }
    catch (err) {
        handleAxiosError(err, "fetching current weather");
    }
}
async function fetchForecast(lat, lon, timezone, days = 7, units = "metric") {
    const tempUnit = units === "imperial" ? "fahrenheit" : "celsius";
    const windUnit = units === "imperial" ? "mph" : "kmh";
    try {
        const res = await httpClient.get(`${constants_js_1.OPEN_METEO_BASE}/forecast`, {
            params: {
                latitude: lat,
                longitude: lon,
                timezone,
                forecast_days: days,
                temperature_unit: tempUnit,
                wind_speed_unit: windUnit,
                daily: [
                    "weather_code", "temperature_2m_max", "temperature_2m_min",
                    "apparent_temperature_max", "apparent_temperature_min",
                    "sunrise", "sunset", "precipitation_sum",
                    "precipitation_probability_max", "wind_speed_10m_max",
                    "wind_direction_10m_dominant", "uv_index_max",
                    "precipitation_hours", "shortwave_radiation_sum",
                ].join(","),
                hourly: [
                    "temperature_2m", "apparent_temperature",
                    "precipitation_probability", "precipitation",
                    "weather_code", "wind_speed_10m", "wind_direction_10m",
                    "relative_humidity_2m", "visibility", "uv_index",
                    "cloud_cover", "snow_depth",
                ].join(","),
            },
        });
        return res.data;
    }
    catch (err) {
        handleAxiosError(err, "fetching forecast");
    }
}
async function fetchAirQuality(lat, lon, timezone) {
    try {
        const res = await httpClient.get(`${constants_js_1.AIR_QUALITY_BASE}/air-quality`, {
            params: {
                latitude: lat,
                longitude: lon,
                timezone,
                current: ["pm2_5", "pm10", "carbon_monoxide", "nitrogen_dioxide", "ozone", "european_aqi", "us_aqi"].join(","),
                hourly: ["pm2_5", "pm10", "ozone", "nitrogen_dioxide", "european_aqi", "us_aqi"].join(","),
                forecast_days: 3,
            },
        });
        return res.data;
    }
    catch (err) {
        handleAxiosError(err, "fetching air quality");
    }
}
async function fetchHistorical(lat, lon, timezone, startDate, endDate, units = "metric") {
    const tempUnit = units === "imperial" ? "fahrenheit" : "celsius";
    const windUnit = units === "imperial" ? "mph" : "kmh";
    try {
        const res = await httpClient.get(`${constants_js_1.OPEN_METEO_BASE}/archive`, {
            params: {
                latitude: lat,
                longitude: lon,
                timezone,
                start_date: startDate,
                end_date: endDate,
                temperature_unit: tempUnit,
                wind_speed_unit: windUnit,
                daily: [
                    "weather_code", "temperature_2m_max", "temperature_2m_min",
                    "precipitation_sum", "wind_speed_10m_max", "shortwave_radiation_sum",
                ].join(","),
            },
        });
        return res.data;
    }
    catch (err) {
        handleAxiosError(err, "fetching historical data");
    }
}
async function fetchMarine(lat, lon, timezone) {
    try {
        const res = await httpClient.get(`${constants_js_1.MARINE_BASE}/marine`, {
            params: {
                latitude: lat,
                longitude: lon,
                timezone,
                hourly: [
                    "wave_height", "wave_direction", "wave_period",
                    "wind_wave_height", "swell_wave_height", "swell_wave_direction",
                    "ocean_current_velocity",
                ].join(","),
                daily: ["wave_height_max", "wind_wave_height_max", "swell_wave_height_max"].join(","),
                forecast_days: 5,
            },
        });
        return res.data;
    }
    catch (err) {
        handleAxiosError(err, "fetching marine forecast");
    }
}
//# sourceMappingURL=api.js.map