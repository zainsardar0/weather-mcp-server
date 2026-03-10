export const OPEN_METEO_BASE = "https://api.open-meteo.com/v1";
export const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1";
export const AIR_QUALITY_BASE = "https://air-quality-api.open-meteo.com/v1";
export const MARINE_BASE = "https://marine-api.open-meteo.com/v1";

export const CHARACTER_LIMIT = 8000;

export const WMO_CODES: Record<number, string> = {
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

export const WIND_DIRECTION = (deg: number): string => {
  const dirs = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  return dirs[Math.round(deg / 22.5) % 16] ?? "N";
};
