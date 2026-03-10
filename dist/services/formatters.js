"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.weatherDescription = weatherDescription;
exports.aqiCategory = aqiCategory;
exports.uvCategory = uvCategory;
exports.truncate = truncate;
exports.formatTemperature = formatTemperature;
exports.formatWind = formatWind;
exports.formatCurrentWeatherMarkdown = formatCurrentWeatherMarkdown;
exports.formatDailyForecastMarkdown = formatDailyForecastMarkdown;
exports.formatAirQualityMarkdown = formatAirQualityMarkdown;
exports.formatHourlyMarkdown = formatHourlyMarkdown;
const constants_js_1 = require("../constants.js");
function weatherDescription(code) {
    return constants_js_1.WMO_CODES[code] ?? `Unknown (code ${code})`;
}
function aqiCategory(aqi) {
    if (aqi <= 50)
        return "Good 🟢";
    if (aqi <= 100)
        return "Moderate 🟡";
    if (aqi <= 150)
        return "Unhealthy for Sensitive Groups 🟠";
    if (aqi <= 200)
        return "Unhealthy 🔴";
    if (aqi <= 300)
        return "Very Unhealthy 🟣";
    return "Hazardous ⚫";
}
function uvCategory(uv) {
    if (uv < 3)
        return "Low";
    if (uv < 6)
        return "Moderate";
    if (uv < 8)
        return "High";
    if (uv < 11)
        return "Very High";
    return "Extreme";
}
function truncate(text) {
    if (text.length <= constants_js_1.CHARACTER_LIMIT)
        return text;
    return text.slice(0, constants_js_1.CHARACTER_LIMIT) + "\n\n[Response truncated. Use date filters or reduce forecast days for shorter output.]";
}
function formatTemperature(val, units) {
    return units === "imperial" ? `${val.toFixed(1)}°F` : `${val.toFixed(1)}°C`;
}
function formatWind(speed, dir, units) {
    const unit = units === "imperial" ? "mph" : "km/h";
    return `${speed.toFixed(1)} ${unit} ${(0, constants_js_1.WIND_DIRECTION)(dir)}`;
}
function formatCurrentWeatherMarkdown(data, locationName, units) {
    const c = data.current;
    const tempSuffix = units === "imperial" ? "°F" : "°C";
    const windUnit = units === "imperial" ? "mph" : "km/h";
    const condition = weatherDescription(c.weather_code);
    const dayNight = c.is_day ? "☀️ Day" : "🌙 Night";
    return `## Current Weather — ${locationName}
*Updated: ${data.current_units?.time ?? "now"}*

**${condition}** | ${dayNight}

| Metric | Value |
|--------|-------|
| 🌡️ Temperature | ${c.temperature_2m}${tempSuffix} (feels like ${c.apparent_temperature}${tempSuffix}) |
| 💧 Humidity | ${c.relative_humidity_2m}% |
| 🌧️ Precipitation | ${c.precipitation} mm |
| 💨 Wind | ${c.wind_speed_10m} ${windUnit} ${(0, constants_js_1.WIND_DIRECTION)(c.wind_direction_10m)} (gusts ${c.wind_gusts_10m} ${windUnit}) |
| 👁️ Visibility | ${(c.visibility / 1000).toFixed(1)} km |
| 🌡️ Dew Point | ${c.dew_point_2m}${tempSuffix} |
| 📊 Pressure | ${c.surface_pressure} hPa |
| ☁️ Cloud Cover | ${c.cloud_cover}% |
| ☀️ UV Index | ${c.uv_index} (${uvCategory(c.uv_index)}) |`;
}
function formatDailyForecastMarkdown(data, locationName, units) {
    const daily = data.daily;
    const tempSuffix = units === "imperial" ? "°F" : "°C";
    const windUnit = units === "imperial" ? "mph" : "km/h";
    const days = daily.time.length;
    let md = `## ${days}-Day Forecast — ${locationName}\n\n`;
    md += `| Date | Condition | High | Low | Rain % | Wind | UV |\n`;
    md += `|------|-----------|------|-----|--------|------|----|\n`;
    for (let i = 0; i < days; i++) {
        const date = daily.time[i];
        const code = daily.weather_code[i];
        const high = daily.temperature_2m_max[i];
        const low = daily.temperature_2m_min[i];
        const rainPct = daily.precipitation_probability_max[i];
        const wind = daily.wind_speed_10m_max[i];
        const windDir = (0, constants_js_1.WIND_DIRECTION)(daily.wind_direction_10m_dominant[i]);
        const uv = daily.uv_index_max[i];
        const cond = weatherDescription(code);
        md += `| ${date} | ${cond} | ${high}${tempSuffix} | ${low}${tempSuffix} | ${rainPct}% | ${wind} ${windUnit} ${windDir} | ${uv} |\n`;
    }
    md += `\n### Sunrise / Sunset\n`;
    for (let i = 0; i < Math.min(days, 3); i++) {
        const date = daily.time[i];
        const rise = daily.sunrise[i]?.split("T")[1] ?? "N/A";
        const set = daily.sunset[i]?.split("T")[1] ?? "N/A";
        md += `- **${date}**: 🌅 ${rise} → 🌇 ${set}\n`;
    }
    return md;
}
function formatAirQualityMarkdown(data, locationName) {
    const c = data.current;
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
function formatHourlyMarkdown(data, locationName, units, hoursAhead = 24) {
    const hourly = data.hourly;
    const tempSuffix = units === "imperial" ? "°F" : "°C";
    const windUnit = units === "imperial" ? "mph" : "km/h";
    const count = Math.min(hoursAhead, hourly.time.length);
    let md = `## Hourly Forecast (Next ${count}h) — ${locationName}\n\n`;
    md += `| Time | Condition | Temp | Rain% | Wind | Humidity |\n`;
    md += `|------|-----------|------|-------|------|----------|\n`;
    for (let i = 0; i < count; i++) {
        const time = hourly.time[i]?.split("T")[1] ?? "";
        const code = hourly.weather_code[i];
        const temp = hourly.temperature_2m[i];
        const rainPct = hourly.precipitation_probability[i];
        const wind = hourly.wind_speed_10m[i];
        const windDir = (0, constants_js_1.WIND_DIRECTION)(hourly.wind_direction_10m[i]);
        const humidity = hourly.relative_humidity_2m[i];
        const cond = weatherDescription(code);
        md += `| ${time} | ${cond} | ${temp}${tempSuffix} | ${rainPct}% | ${wind} ${windUnit} ${windDir} | ${humidity}% |\n`;
    }
    return md;
}
//# sourceMappingURL=formatters.js.map