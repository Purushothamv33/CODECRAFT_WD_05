# Atmosphere — Real-Time Weather & 5-Day Forecast Dashboard

A responsive, dark-themed weather telemetry web application built with vanilla HTML5, CSS3, and JavaScript (ES6+). Powered by the OpenWeatherMap API, it delivers live weather conditions, atmospheric metrics, geolocation support, and a 5-day midday outlook.

---

## Features

- **Global City Search & Geolocation:** Fetch real-time weather by city name or automatically detect coordinates via the browser Geolocation API.
- **Comprehensive Weather Metrics:** Displays current temperature, "feels like" temperature, condition icons, humidity, wind speed, atmospheric pressure, visibility, and local sunrise/sunset times.
- **5-Day Forecast:** Retrieves and renders daily midday weather projections using parallel API requests (`Promise.all`).
- **Dynamic Unit Conversion:** Toggle seamlessly between Metric (`°C`, `m/s`) and Imperial (`°F`, `mph`) units with automatic state persistence.
- **Recent Search History:** Stores up to 5 recent cities in `localStorage` as one-click quick-access chips and reloads your last searched location on startup.
- **Client-Side API Key Management:** Stores your personal OpenWeatherMap API key locally in `localStorage` rather than hardcoding credentials in source control.

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (Custom Properties, Grid, Flexbox, Glassmorphism)
- **Scripting:** Vanilla JavaScript (ES6+, Async/Await, Fetch API, Geolocation API, LocalStorage)
- **External API:** [OpenWeatherMap Current Weather & 5-Day Forecast APIs](https://openweathermap.org/api)

---

## Project Structure

```text
CODECRAFT_WD_05/
├── index.html      # Semantic dashboard layout & UI controls
├── style.css       # Dark glassmorphism theme & responsive grid styles
├── script.js       # API integration, state management & DOM rendering
└── README.md       # Project documentation
<img width="1141" height="768" alt="Gemini_Generated_Image_9qk69d9qk69d9qk6" src="https://github.com/user-attachments/assets/1857a172-85d8-46d7-95a9-516bfac9a9a2" />
