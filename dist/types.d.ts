export interface GeoLocation {
    name: string;
    latitude: number;
    longitude: number;
    country: string;
    country_code: string;
    admin1?: string;
    elevation?: number;
    timezone: string;
}
export interface CurrentWeather {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
    surface_pressure: number;
    visibility: number;
    uv_index: number;
    is_day: number;
}
export interface HourlyForecast {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    relative_humidity_2m: number[];
    visibility: number[];
    uv_index: number[];
}
export interface DailyForecast {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    sunrise: string[];
    sunset: string[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    wind_direction_10m_dominant: number[];
    uv_index_max: number[];
}
export interface AirQualityData {
    time: string[];
    pm2_5: number[];
    pm10: number[];
    carbon_monoxide: number[];
    nitrogen_dioxide: number[];
    ozone: number[];
    european_aqi: number[];
    us_aqi: number[];
}
export interface WeatherAlert {
    event: string;
    severity: string;
    description: string;
    start: string;
    end: string;
}
