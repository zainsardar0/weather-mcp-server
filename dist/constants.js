"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WIND_DIRECTION = exports.WMO_CODES = exports.CHARACTER_LIMIT = exports.MARINE_BASE = exports.AIR_QUALITY_BASE = exports.GEOCODING_BASE = exports.OPEN_METEO_BASE = void 0;
exports.OPEN_METEO_BASE = "https://api.open-meteo.com/v1";
exports.GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1";
exports.AIR_QUALITY_BASE = "https://air-quality-api.open-meteo.com/v1";
exports.MARINE_BASE = "https://marine-api.open-meteo.com/v1";
exports.CHARACTER_LIMIT = 8000;
exports.WMO_CODES = {
    0: "Clear sky",
    1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Icy fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Heavy drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
    77: "Snow grains",
    80: "Slight showers", 81: "Moderate showers", 82: "Violent showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with heavy hail",
};
const WIND_DIRECTION = (deg) => {
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return dirs[Math.round(deg / 22.5) % 16] ?? "N";
};
exports.WIND_DIRECTION = WIND_DIRECTION;
//# sourceMappingURL=constants.js.map