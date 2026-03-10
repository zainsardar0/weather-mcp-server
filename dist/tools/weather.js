"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAllTools = registerAllTools;
const api_js_1 = require("../services/api.js");
const formatters_js_1 = require("../services/formatters.js");
const inputs_js_1 = require("../schemas/inputs.js");
const constants_js_1 = require("../constants.js");
function errorResponse(err) {
    if (err instanceof api_js_1.WeatherApiError) {
        let msg = `❌ Error: ${err.message}`;
        if (err.suggestion)
            msg += `\n\n💡 Suggestion: ${err.suggestion}`;
        return { content: [{ type: "text", text: msg }] };
    }
    return { content: [{ type: "text", text: `❌ Unexpected error: ${String(err)}` }] };
}
function registerAllTools(server) {
    // ─── 1. Current Weather ───────────────────────────────────────────────────
    server.registerTool("weather_current", {
        title: "Current Weather",
        description: `Get real-time current weather conditions for any city or location worldwide.

Returns temperature, feels-like, humidity, precipitation, wind speed/direction, visibility, UV index, dew point, cloud cover, and pressure.

Args:
  - location (string): City or place name (e.g., "Tokyo", "Paris, France", "Mount Everest")
  - units ("metric" | "imperial"): Temperature and wind units (default: "metric")

Returns: Formatted markdown with current conditions table.

Examples:
  - "What's the weather in London right now?" → location="London"
  - "Is it raining in New York?" → location="New York"
  - "Current conditions in Sydney in Fahrenheit" → location="Sydney", units="imperial"

Error Handling:
  - Returns error if location not found
  - Suggests alternatives for ambiguous names`,
        inputSchema: inputs_js_1.CurrentWeatherInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const [loc] = await (0, api_js_1.geocode)(params.location);
            const tz = loc.timezone || "UTC";
            const data = await (0, api_js_1.fetchCurrentWeather)(loc.latitude, loc.longitude, tz, params.units);
            const locationName = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
            const md = (0, formatters_js_1.formatCurrentWeatherMarkdown)(data, locationName, params.units);
            const structured = {
                location: locationName,
                latitude: loc.latitude,
                longitude: loc.longitude,
                current: data.current,
                units: params.units,
            };
            return {
                content: [{ type: "text", text: (0, formatters_js_1.truncate)(md) }],
                structuredContent: structured,
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 2. Daily Forecast ────────────────────────────────────────────────────
    server.registerTool("weather_forecast", {
        title: "Weather Forecast",
        description: `Get a multi-day weather forecast for any location, with up to 16 days ahead.

Provides daily high/low temperatures, weather conditions, precipitation probability, wind, UV index, and sunrise/sunset times. Optionally includes hourly breakdown for the first day.

Args:
  - location (string): City or place name
  - days (number): Forecast days 1–16 (default: 7)
  - units ("metric" | "imperial"): Unit system (default: "metric")
  - include_hourly (boolean): Also include 24h hourly breakdown (default: false)

Returns: Formatted markdown table with daily forecasts.

Examples:
  - "7-day forecast for Berlin" → location="Berlin", days=7
  - "Will it rain in Paris this week?" → location="Paris", days=7
  - "Extended 2-week forecast for LA" → location="Los Angeles", days=14`,
        inputSchema: inputs_js_1.ForecastInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const [loc] = await (0, api_js_1.geocode)(params.location);
            const tz = loc.timezone || "UTC";
            const data = await (0, api_js_1.fetchForecast)(loc.latitude, loc.longitude, tz, params.days, params.units);
            const locationName = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
            let md = (0, formatters_js_1.formatDailyForecastMarkdown)(data, locationName, params.units);
            if (params.include_hourly) {
                md += "\n\n" + (0, formatters_js_1.formatHourlyMarkdown)(data, locationName, params.units, 24);
            }
            return {
                content: [{ type: "text", text: (0, formatters_js_1.truncate)(md) }],
                structuredContent: { location: locationName, latitude: loc.latitude, longitude: loc.longitude, daily: data.daily, units: params.units },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 3. Hourly Forecast ───────────────────────────────────────────────────
    server.registerTool("weather_hourly", {
        title: "Hourly Weather Forecast",
        description: `Get an hour-by-hour weather forecast for the next 1–48 hours.

Ideal for planning outdoor activities or events. Shows temperature, conditions, precipitation probability, wind, and humidity per hour.

Args:
  - location (string): City or place name
  - hours (number): Hours ahead 1–48 (default: 24)
  - units ("metric" | "imperial"): Unit system (default: "metric")

Returns: Hour-by-hour forecast table.

Examples:
  - "Hour-by-hour weather in Chicago for next 12 hours" → location="Chicago", hours=12
  - "Is it going to rain in the next 6 hours in Mumbai?" → location="Mumbai", hours=6`,
        inputSchema: inputs_js_1.HourlyForecastInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const [loc] = await (0, api_js_1.geocode)(params.location);
            const tz = loc.timezone || "UTC";
            const data = await (0, api_js_1.fetchForecast)(loc.latitude, loc.longitude, tz, Math.ceil(params.hours / 24) + 1, params.units);
            const locationName = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
            const md = (0, formatters_js_1.formatHourlyMarkdown)(data, locationName, params.units, params.hours);
            return {
                content: [{ type: "text", text: (0, formatters_js_1.truncate)(md) }],
                structuredContent: { location: locationName, hourly: data.hourly },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 4. Air Quality ───────────────────────────────────────────────────────
    server.registerTool("weather_air_quality", {
        title: "Air Quality Index",
        description: `Get current air quality index (AQI) and pollutant concentrations for any location.

Reports US AQI and EU AQI with health categories, plus PM2.5, PM10, ozone, nitrogen dioxide, and carbon monoxide levels.

Args:
  - location (string): City or place name

Returns: Air quality report with AQI category, pollutant levels, and health advisory.

Examples:
  - "Is the air quality good in Beijing today?" → location="Beijing"
  - "Check AQI in Los Angeles" → location="Los Angeles"
  - "Pollution levels in New Delhi" → location="New Delhi"`,
        inputSchema: inputs_js_1.AirQualityInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const [loc] = await (0, api_js_1.geocode)(params.location);
            const tz = loc.timezone || "UTC";
            const data = await (0, api_js_1.fetchAirQuality)(loc.latitude, loc.longitude, tz);
            const locationName = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
            const md = (0, formatters_js_1.formatAirQualityMarkdown)(data, locationName);
            const c = data.current;
            return {
                content: [{ type: "text", text: md }],
                structuredContent: {
                    location: locationName,
                    us_aqi: c.us_aqi,
                    eu_aqi: c.european_aqi,
                    category: (0, formatters_js_1.aqiCategory)(c.us_aqi),
                    pm2_5: c.pm2_5,
                    pm10: c.pm10,
                    ozone: c.ozone,
                    no2: c.nitrogen_dioxide,
                    co: c.carbon_monoxide,
                },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 5. Historical Weather ────────────────────────────────────────────────
    server.registerTool("weather_historical", {
        title: "Historical Weather Data",
        description: `Retrieve historical weather records for any location from 1940 to yesterday.

Provides daily max/min temperatures, precipitation, and wind speed for the specified date range. Useful for climate research, trip planning by season, or comparing past conditions.

Args:
  - location (string): City or place name
  - start_date (string): Start date in YYYY-MM-DD format (earliest: 1940-01-01)
  - end_date (string): End date in YYYY-MM-DD format (latest: yesterday)
  - units ("metric" | "imperial"): Unit system (default: "metric")

Returns: Daily historical table. Keep ranges to ≤30 days for focused output.

Examples:
  - "What was the weather in Rome last July?" → location="Rome", start_date="2024-07-01", end_date="2024-07-31"
  - "Historical temps for Seattle in January 2023" → start_date="2023-01-01", end_date="2023-01-31"

Error Handling:
  - Returns error if dates are outside valid range or malformatted`,
        inputSchema: inputs_js_1.HistoricalInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async (params) => {
        try {
            const [loc] = await (0, api_js_1.geocode)(params.location);
            const tz = loc.timezone || "UTC";
            const data = await (0, api_js_1.fetchHistorical)(loc.latitude, loc.longitude, tz, params.start_date, params.end_date, params.units);
            const locationName = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
            const daily = data.daily;
            const tempSuffix = params.units === "imperial" ? "°F" : "°C";
            const windUnit = params.units === "imperial" ? "mph" : "km/h";
            let md = `## Historical Weather — ${locationName}\n*${params.start_date} → ${params.end_date}*\n\n`;
            md += `| Date | Condition | High | Low | Rain (mm) | Max Wind |\n`;
            md += `|------|-----------|------|-----|-----------|----------|\n`;
            const days = daily.time.length;
            for (let i = 0; i < days; i++) {
                md += `| ${daily.time[i]} | ${(0, formatters_js_1.weatherDescription)(daily.weather_code[i])} | ${daily.temperature_2m_max[i]}${tempSuffix} | ${daily.temperature_2m_min[i]}${tempSuffix} | ${daily.precipitation_sum[i]} | ${daily.wind_speed_10m_max[i]} ${windUnit} |\n`;
            }
            return {
                content: [{ type: "text", text: (0, formatters_js_1.truncate)(md) }],
                structuredContent: { location: locationName, daily: data.daily, period: { start: params.start_date, end: params.end_date } },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 6. Geocode / Location Search ────────────────────────────────────────
    server.registerTool("weather_geocode", {
        title: "Find Location Coordinates",
        description: `Search for a location and return its geographic coordinates, timezone, and metadata. Useful for resolving ambiguous city names or getting coordinates before calling other tools.

Args:
  - query (string): Location search string (city name, address fragment, landmark)

Returns: Up to 5 matching locations with latitude, longitude, country, and timezone.

Examples:
  - "Find coordinates for Springfield" → query="Springfield" (returns multiple matches)
  - "Where is Reykjavik?" → query="Reykjavik"`,
        inputSchema: inputs_js_1.GeocodeInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const results = await (0, api_js_1.geocode)(params.query);
            let md = `## Locations matching "${params.query}"\n\n`;
            md += `| # | Name | Country | Latitude | Longitude | Timezone |\n`;
            md += `|---|------|---------|----------|-----------|----------|\n`;
            results.forEach((r, i) => {
                const name = [r.name, r.admin1].filter(Boolean).join(", ");
                md += `| ${i + 1} | ${name} | ${r.country} | ${r.latitude} | ${r.longitude} | ${r.timezone} |\n`;
            });
            return {
                content: [{ type: "text", text: md }],
                structuredContent: { results },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 7. Marine / Ocean Forecast ───────────────────────────────────────────
    server.registerTool("weather_marine", {
        title: "Marine & Ocean Forecast",
        description: `Get marine weather forecasts including wave heights, swell, wave period, and ocean current velocity for coastal areas and open water. Covers up to 5 days ahead.

Args:
  - location (string): Coastal city, port, or ocean location name

Returns: Wave height, direction, period, swell, and current data.

Examples:
  - "Wave forecast for Bondi Beach, Sydney" → location="Bondi Beach"
  - "Marine conditions for Lisbon harbor" → location="Lisbon"
  - "Ocean forecast near Maui" → location="Maui, Hawaii"

Note: Works best for coastal or ocean locations. Inland results may show limited data.`,
        inputSchema: inputs_js_1.MarineForecastInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const [loc] = await (0, api_js_1.geocode)(params.location);
            const tz = loc.timezone || "UTC";
            const data = await (0, api_js_1.fetchMarine)(loc.latitude, loc.longitude, tz);
            const locationName = [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");
            const daily = data.daily;
            let md = `## Marine Forecast — ${locationName}\n\n`;
            md += `### Daily Summary (5 Days)\n`;
            md += `| Date | Max Wave | Wind Wave | Swell |\n`;
            md += `|------|----------|-----------|-------|\n`;
            const days = daily.time.length;
            for (let i = 0; i < days; i++) {
                md += `| ${daily.time[i]} | ${daily.wave_height_max[i]} m | ${daily.wind_wave_height_max[i]} m | ${daily.swell_wave_height_max[i]} m |\n`;
            }
            return {
                content: [{ type: "text", text: (0, formatters_js_1.truncate)(md) }],
                structuredContent: { location: locationName, daily: data.daily, hourly_sample: data.hourly?.time?.slice(0, 12) },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
    // ─── 8. Multi-city Comparison ─────────────────────────────────────────────
    server.registerTool("weather_compare", {
        title: "Compare Weather Across Cities",
        description: `Compare current weather conditions across 2–5 cities side by side.

Great for travel planning, relocation decisions, or event planning. Returns a comparison table of temperature, conditions, humidity, wind, and UV index.

Args:
  - locations (string[]): Array of 2–5 city names (e.g., ["London", "Tokyo", "New York"])
  - units ("metric" | "imperial"): Unit system (default: "metric")

Returns: Side-by-side comparison table for all requested cities.

Examples:
  - "Compare weather in London, Paris, and Berlin" → locations=["London","Paris","Berlin"]
  - "Which is warmer, Miami or Barcelona?" → locations=["Miami","Barcelona"]
  - "Weather comparison NYC vs LA vs Chicago" → locations=["New York","Los Angeles","Chicago"]`,
        inputSchema: inputs_js_1.WeatherCompareInputSchema,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    }, async (params) => {
        try {
            const results = await Promise.all(params.locations.map(async (locationQuery) => {
                const [loc] = await (0, api_js_1.geocode)(locationQuery);
                const tz = loc.timezone || "UTC";
                const data = await (0, api_js_1.fetchCurrentWeather)(loc.latitude, loc.longitude, tz, params.units);
                const locationName = [loc.name, loc.country].filter(Boolean).join(", ");
                const c = data.current;
                return { name: locationName, current: c };
            }));
            const tempSuffix = params.units === "imperial" ? "°F" : "°C";
            const windUnit = params.units === "imperial" ? "mph" : "km/h";
            let md = `## Weather Comparison\n\n`;
            md += `| City | Condition | Temp | Feels Like | Humidity | Wind | UV |\n`;
            md += `|------|-----------|------|------------|----------|------|----|  \n`;
            results.forEach(({ name, current: c }) => {
                const cond = (0, formatters_js_1.weatherDescription)(c.weather_code);
                md += `| ${name} | ${cond} | ${c.temperature_2m}${tempSuffix} | ${c.apparent_temperature}${tempSuffix} | ${c.relative_humidity_2m}% | ${c.wind_speed_10m} ${windUnit} ${(0, constants_js_1.WIND_DIRECTION)(c.wind_direction_10m)} | ${c.uv_index} (${(0, formatters_js_1.uvCategory)(c.uv_index)}) |\n`;
            });
            const warmest = results.reduce((a, b) => a.current.temperature_2m > b.current.temperature_2m ? a : b);
            const coolest = results.reduce((a, b) => a.current.temperature_2m < b.current.temperature_2m ? a : b);
            md += `\n🌡️ **Warmest**: ${warmest.name} (${warmest.current.temperature_2m}${tempSuffix})\n`;
            md += `❄️ **Coolest**: ${coolest.name} (${coolest.current.temperature_2m}${tempSuffix})\n`;
            return {
                content: [{ type: "text", text: md }],
                structuredContent: { comparison: results, units: params.units },
            };
        }
        catch (err) {
            return errorResponse(err);
        }
    });
}
//# sourceMappingURL=weather.js.map