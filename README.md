# 🌤️ Weather MCP Server

A production-ready **Model Context Protocol (MCP) server** that gives Claude real-time weather superpowers — powered by the free [Open-Meteo API](https://open-meteo.com/). No API key required.

![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-yellow)
![MCP](https://img.shields.io/badge/MCP-Compatible-purple)

---

## 📖 Table of Contents

- [Features](#-features)
- [Demo](#-demo)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Connecting to Claude Desktop](#-connecting-to-claude-desktop)
- [Available Tools](#-available-tools)
- [Project Structure](#-project-structure)
- [Data Sources](#-data-sources)
- [Example Queries](#-example-queries)
- [Troubleshooting](#-troubleshooting)
- [License](#-license)

---

## ✨ Features

| Tool | Description |
|------|-------------|
| `weather_current` | Real-time conditions — temp, humidity, wind, UV, pressure, visibility |
| `weather_forecast` | Up to 16-day daily forecast with sunrise/sunset |
| `weather_hourly` | Hour-by-hour breakdown for the next 1–48 hours |
| `weather_air_quality` | US & EU AQI with PM2.5, PM10, ozone, NO₂, CO levels |
| `weather_historical` | Historical weather records going back to 1940 |
| `weather_geocode` | Resolve ambiguous city names to coordinates |
| `weather_marine` | Wave heights, swell, and ocean current forecasts |
| `weather_compare` | Side-by-side weather comparison for 2–5 cities |

---

## 🎬 Demo

Once connected, just ask Claude naturally:

> *"What's the weather in Tokyo right now?"*
> *"Compare weather in London, Paris, and New York"*
> *"Is the air quality safe in Lahore today?"*
> *"What were temperatures in Rome during July 2024?"*

Claude will automatically use the MCP server to fetch **live, real weather data**.

---

## 🔧 Prerequisites

Before you begin, make sure you have:

- [Node.js v18+](https://nodejs.org/) installed
- [Claude Desktop](https://claude.ai/download) installed
- A Windows, Mac, or Linux computer

To check your Node.js version, open a terminal and run:
```bash
node --version
```

---

## 🚀 Installation

### Step 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/weather-mcp-server.git
cd weather-mcp-server
```

### Step 2 — Install dependencies

```bash
npm install
npm install --save-dev @types/express
```

### Step 3 — Build the project

```bash
npm run build
```

After this step, a `dist/` folder will be created. That means the build was successful ✅

---

## 🔌 Connecting to Claude Desktop

### Step 1 — Find the config file

| OS | Config file location |
|----|---------------------|
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Linux | `~/.config/Claude/claude_desktop_config.json` |

### Step 2 — Edit the config file

Open the config file in any text editor and add the `weather-local` entry:

**Windows:**
```json
{
  "mcpServers": {
    "weather-local": {
      "command": "node",
      "args": ["C:\\path\\to\\weather-mcp-server\\dist\\index.js"]
    }
  }
}
```

**Mac / Linux:**
```json
{
  "mcpServers": {
    "weather-local": {
      "command": "node",
      "args": ["/path/to/weather-mcp-server/dist/index.js"]
    }
  }
}
```

> ⚠️ Replace `C:\\path\\to\\` with the actual path where you cloned the repo. On Windows, use double backslashes `\\`.

### Step 3 — Restart Claude Desktop

Fully quit Claude Desktop (don't just close the window — right-click the taskbar icon → **Quit**), then reopen it.

### Step 4 — Verify connection

Go to **Customize → Connectors** in Claude Desktop. You should see `weather-local` listed under **Desktop** with a `LOCAL DEV` badge ✅

---

## 🛠️ Available Tools

### `weather_current`
Get real-time current weather conditions for any location worldwide.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `location` | string | ✅ | City name (e.g., "Tokyo", "Paris, France") |
| `units` | `metric` \| `imperial` | ❌ | Unit system (default: `metric`) |

**Example:** *"What's the weather in Karachi right now?"*

---

### `weather_forecast`
Get a daily forecast for up to 16 days ahead.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `location` | string | ✅ | City name |
| `days` | number (1–16) | ❌ | Forecast days (default: 7) |
| `units` | `metric` \| `imperial` | ❌ | Unit system (default: `metric`) |
| `include_hourly` | boolean | ❌ | Also show 24h hourly breakdown |

**Example:** *"Give me a 7-day forecast for Islamabad"*

---

### `weather_hourly`
Get an hour-by-hour forecast for the next 1–48 hours.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `location` | string | ✅ | City name |
| `hours` | number (1–48) | ❌ | Hours ahead (default: 24) |
| `units` | `metric` \| `imperial` | ❌ | Unit system (default: `metric`) |

**Example:** *"Hour-by-hour weather in Lahore for the next 12 hours"*

---

### `weather_air_quality`
Get current air quality index and pollutant levels.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `location` | string | ✅ | City name |

**Returns:** US AQI, EU AQI, PM2.5, PM10, Ozone, NO₂, CO with health category.

**Example:** *"Is the air quality safe in Lahore today?"*

---

### `weather_historical`
Retrieve historical weather records from 1940 onwards.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `location` | string | ✅ | City name |
| `start_date` | string | ✅ | Start date in `YYYY-MM-DD` format |
| `end_date` | string | ✅ | End date in `YYYY-MM-DD` format |
| `units` | `metric` \| `imperial` | ❌ | Unit system (default: `metric`) |

**Example:** *"What was the weather in Bahawalpur in January 2024?"*

---

### `weather_geocode`
Search for a location and get its coordinates.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | ✅ | Location search string |

**Example:** *"Find coordinates for Springfield"* (returns all matching cities)

---

### `weather_marine`
Get marine and ocean forecasts for coastal areas.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `location` | string | ✅ | Coastal city or ocean location |

**Example:** *"Wave forecast near Karachi port"*

---

### `weather_compare`
Compare current weather across 2–5 cities simultaneously.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `locations` | string[] | ✅ | Array of 2–5 city names |
| `units` | `metric` \| `imperial` | ❌ | Unit system (default: `metric`) |

**Example:** *"Compare weather in Karachi, Lahore, and Islamabad"*

---

## 📁 Project Structure

```
weather-mcp-server/
├── src/
│   ├── index.ts                  # Entry point — server setup & transport
│   ├── constants.ts              # API URLs, WMO weather codes, wind directions
│   ├── types.ts                  # TypeScript interfaces & type definitions
│   ├── schemas/
│   │   └── inputs.ts             # Zod validation schemas for all 8 tools
│   ├── services/
│   │   ├── api.ts                # HTTP client — geocoding & weather API calls
│   │   └── formatters.ts         # Markdown & JSON output formatters
│   └── tools/
│       └── weather.ts            # All 8 MCP tool registrations
├── dist/                         # Compiled JavaScript (auto-generated)
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🌐 Data Sources

All weather data comes from the [Open-Meteo](https://open-meteo.com/) family of free APIs:

| API | Used For |
|-----|---------|
| `api.open-meteo.com` | Current weather, forecasts, historical data |
| `geocoding-api.open-meteo.com` | Location search & coordinates |
| `air-quality-api.open-meteo.com` | AQI and pollutant data |
| `marine-api.open-meteo.com` | Wave and ocean forecasts |

> Open-Meteo is **free for non-commercial use**, requires **no API key**, and provides **global coverage**.

---

## 💬 Example Queries

Here are some things you can ask Claude once the server is connected:

```
What's the current weather in Bahawalpur?
Will it rain in Karachi this week?
Compare weather in Lahore, Islamabad, and Peshawar
What's the air quality in Lahore right now?
What were temperatures in Multan during July 2024?
Wave forecast near Karachi harbor
Hour-by-hour weather in Faisalabad for next 6 hours
7-day forecast for London in Fahrenheit
```

---

## 🆘 Troubleshooting

**`weather-local` not showing in Connectors:**
- Make sure you fully quit Claude Desktop (right-click taskbar icon → Quit) and reopened it
- Check that the path in `claude_desktop_config.json` uses double backslashes `\\` on Windows
- Verify the `dist/` folder exists by running `npm run build` again

**`npm run build` fails with TypeScript errors:**
- Run `npm install --save-dev @types/express` then try building again

**`node --version` not recognized:**
- Restart Command Prompt after installing Node.js

**Weather data not returning:**
- The server requires an internet connection to call the Open-Meteo API
- Try asking for a well-known city first (e.g., "London" or "Tokyo")

---

## 📄 License

MIT License — free for personal and commercial use.

---

## 🙏 Acknowledgements

- [Open-Meteo](https://open-meteo.com/) for the free weather API
- [Anthropic](https://anthropic.com/) for the MCP protocol and Claude Desktop
- [Model Context Protocol](https://modelcontextprotocol.io/) for the MCP SDK
