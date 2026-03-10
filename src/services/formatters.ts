import { CHARACTER_LIMIT, WMO_CODES, WIND_DIRECTION } from "../constants.js";

export function weatherDescription(code: number): string {
  return WMO_CODES[code] ?? `Unknown (code ${code})`;
}

export function aqiCategory(aqi: number): string {
  if (aqi <= 50) return "Good 🟢";
  if (aqi <= 100) return "Moderate 🟡";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups 🟠";
  if (aqi <= 200) return "Unhealthy 🔴";
  if (aqi <= 300) return "Very Unhealthy 🟣";
  return "Hazardous ⚫";
}

export function uvCategory(uv: number): string {
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very High";
  return "Extreme";
}

export function truncate(text: string): string {
  if (text.length <= CHARACTER_LIMIT) return text;
  return text.slice(0, CHARACTER_LIMIT) + "\n\n[Response truncated. Use date filters or reduce forecast days for shorter output.]";
}

export function formatTemperature(val: number, units: "metric" | "imperial"): string {
  return units === "imperial" ? `${val.toFixed(1)}°F` : `${val.toFixed(1)}°C`;
}

export function formatWind(speed: number, dir: number, units: "metric" | "imperial"): string {
  const unit = units === "imperial" ? "mph" : "km/h";
  return `${speed.toFixed(1)} ${unit} ${WIND_DIRECTION(dir)}`;
}

export function formatCurrentWeatherMarkdown(
  data: Record<string, unknown>,
  locationName: string,
  units: "metric" | "imperial"
): string {
  const c = data.current as Record<string, number>;
  const tempSuffix = units === "imperial" ? "°F" : "°C";
  const windUnit = units === "imperial" ? "mph" : "km/h";
  const condition = weatherDescription(c.weather_code);
  const dayNight = c.is_day ? "☀️ Day" : "🌙 Night";

  return `## Current Weather — ${locationName}
*Updated: ${(data.current_units as Record<string,string>)?.time ?? "now"}*

**${condition}** | ${dayNight}

| Metric | Value |
|--------|-------|
| 🌡️ Temperature | ${c.temperature_2m}${tempSuffix} (feels like ${c.apparent_temperature}${tempSuffix}) |
| 💧 Humidity | ${c.relative_humidity_2m}% |
| 🌧️ Precipitation | ${c.precipitation} mm |
| 💨 Wind | ${c.wind_speed_10m} ${windUnit} ${WIND_DIRECTION(c.wind_direction_10m)} (gusts ${c.wind_gusts_10m} ${windUnit}) |
| 👁️ Visibility | ${(c.visibility / 1000).toFixed(1)} km |
| 🌡️ Dew Point | ${c.dew_point_2m}${tempSuffix} |
| 📊 Pressure | ${c.surface_pressure} hPa |
| ☁️ Cloud Cover | ${c.cloud_cover}% |
| ☀️ UV Index | ${c.uv_index} (${uvCategory(c.uv_index)}) |`;
}

export function formatDailyForecastMarkdown(
  data: Record<string, unknown>,
  locationName: string,
  units: "metric" | "imperial"
): string {
  const daily = data.daily as Record<string, unknown[]>;
  const tempSuffix = units === "imperial" ? "°F" : "°C";
  const windUnit = units === "imperial" ? "mph" : "km/h";
  const days = (daily.time as string[]).length;

  let md = `## ${days}-Day Forecast — ${locationName}\n\n`;
  md += `| Date | Condition | High | Low | Rain % | Wind | UV |\n`;
  md += `|------|-----------|------|-----|--------|------|----|\n`;

  for (let i = 0; i < days; i++) {
    const date = (daily.time as string[])[i];
    const code = (daily.weather_code as number[])[i];
    const high = (daily.temperature_2m_max as number[])[i];
    const low = (daily.temperature_2m_min as number[])[i];
    const rainPct = (daily.precipitation_probability_max as number[])[i];
    const wind = (daily.wind_speed_10m_max as number[])[i];
    const windDir = WIND_DIRECTION((daily.wind_direction_10m_dominant as number[])[i]);
    const uv = (daily.uv_index_max as number[])[i];
    const cond = weatherDescription(code);

    md += `| ${date} | ${cond} | ${high}${tempSuffix} | ${low}${tempSuffix} | ${rainPct}% | ${wind} ${windUnit} ${windDir} | ${uv} |\n`;
  }

  md += `\n### Sunrise / Sunset\n`;
  for (let i = 0; i < Math.min(days, 3); i++) {
    const date = (daily.time as string[])[i];
    const rise = (daily.sunrise as string[])[i]?.split("T")[1] ?? "N/A";
    const set = (daily.sunset as string[])[i]?.split("T")[1] ?? "N/A";
    md += `- **${date}**: 🌅 ${rise} → 🌇 ${set}\n`;
  }

  return md;
}

export function formatAirQualityMarkdown(
  data: Record<string, unknown>,
  locationName: string
): string {
  const c = data.current as Record<string, number>;
  const usAqi = c.us_aqi;
  const euAqi = c.european_aqi;

  return `## Air Quality — ${locationName}

**US AQI: ${usAqi} — ${aqiCategory(usAqi)}**
**EU AQI: ${euAqi} — ${aqiCategory(euAqi)}**

| Pollutant | Concentration |
|-----------|--------------|
| PM2.5 | ${c.pm2_5} µg/m³ |
| PM10 | ${c.pm10} µg/m³ |
| Ozone (O₃) | ${c.ozone} µg/m³ |
| Nitrogen Dioxide (NO₂) | ${c.nitrogen_dioxide} µg/m³ |
| Carbon Monoxide (CO) | ${c.carbon_monoxide} µg/m³ |

${usAqi > 100 ? "⚠️ **Air quality is unhealthy. Limit prolonged outdoor exertion.**" : "✅ Air quality is acceptable for most people."}`;
}

export function formatHourlyMarkdown(
  data: Record<string, unknown>,
  locationName: string,
  units: "metric" | "imperial",
  hoursAhead: number = 24
): string {
  const hourly = data.hourly as Record<string, unknown[]>;
  const tempSuffix = units === "imperial" ? "°F" : "°C";
  const windUnit = units === "imperial" ? "mph" : "km/h";
  const count = Math.min(hoursAhead, (hourly.time as string[]).length);

  let md = `## Hourly Forecast (Next ${count}h) — ${locationName}\n\n`;
  md += `| Time | Condition | Temp | Rain% | Wind | Humidity |\n`;
  md += `|------|-----------|------|-------|------|----------|\n`;

  for (let i = 0; i < count; i++) {
    const time = (hourly.time as string[])[i]?.split("T")[1] ?? "";
    const code = (hourly.weather_code as number[])[i];
    const temp = (hourly.temperature_2m as number[])[i];
    const rainPct = (hourly.precipitation_probability as number[])[i];
    const wind = (hourly.wind_speed_10m as number[])[i];
    const windDir = WIND_DIRECTION((hourly.wind_direction_10m as number[])[i]);
    const humidity = (hourly.relative_humidity_2m as number[])[i];
    const cond = weatherDescription(code);

    md += `| ${time} | ${cond} | ${temp}${tempSuffix} | ${rainPct}% | ${wind} ${windUnit} ${windDir} | ${humidity}% |\n`;
  }

  return md;
}
