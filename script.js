const STORAGE_KEYS = {
  API_KEY: "weather_app_api_key",
  UNIT: "weather_app_unit",
  RECENT: "weather_app_recent_cities",
};

// Optional fallback for local demos; users can override via the UI button
const DEFAULT_API_KEY = "";

const state = {
  apiKey: localStorage.getItem(STORAGE_KEYS.API_KEY) || DEFAULT_API_KEY,
  unit: localStorage.getItem(STORAGE_KEYS.UNIT) || "metric", // "metric" or "imperial"
  lastQuery: null,
};

const el = {
  apiPanel: document.getElementById("api-panel"),
  apiKeyInput: document.getElementById("api-key-input"),
  saveKeyBtn: document.getElementById("save-key-btn"),
  keyBtn: document.getElementById("key-btn"),
  unitToggle: document.getElementById("unit-toggle"),
  searchForm: document.getElementById("search-form"),
  locationInput: document.getElementById("location-input"),
  geoBtn: document.getElementById("geo-btn"),
  recentContainer: document.getElementById("recent-searches"),
  statusBanner: document.getElementById("status-banner"),
  loader: document.getElementById("loader"),
  dashboard: document.getElementById("weather-dashboard"),
  cityName: document.getElementById("city-name"),
  localDate: document.getElementById("local-date"),
  weatherIcon: document.getElementById("weather-icon"),
  temperature: document.getElementById("temperature"),
  conditionDesc: document.getElementById("condition-desc"),
  feelsLike: document.getElementById("feels-like"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  pressure: document.getElementById("pressure"),
  visibility: document.getElementById("visibility"),
  sunrise: document.getElementById("sunrise"),
  sunset: document.getElementById("sunset"),
  forecastGrid: document.getElementById("forecast-grid"),
};

function init() {
  if (!state.apiKey) {
    el.apiPanel.classList.remove("hidden");
  }

  renderRecentSearches();
  bindEvents();

  const recent = getRecentSearches();
  if (state.apiKey && recent.length > 0) {
    fetchWeatherByCity(recent[0]);
  }
}

function bindEvents() {
  el.keyBtn.addEventListener("click", () => {
    el.apiPanel.classList.toggle("hidden");
    el.apiKeyInput.value = state.apiKey;
  });

  el.saveKeyBtn.addEventListener("click", () => {
    const key = el.apiKeyInput.value.trim();
    if (!key) {
      showError("Please enter a valid OpenWeatherMap API key.");
      return;
    }
    state.apiKey = key;
    localStorage.setItem(STORAGE_KEYS.API_KEY, key);
    el.apiPanel.classList.add("hidden");
    clearError();
  });

  el.unitToggle.addEventListener("click", () => {
    state.unit = state.unit === "metric" ? "imperial" : "metric";
    localStorage.setItem(STORAGE_KEYS.UNIT, state.unit);
    if (state.lastQuery) {
      if (state.lastQuery.type === "city") {
        fetchWeatherByCity(state.lastQuery.value);
      } else {
        fetchWeatherByCoords(state.lastQuery.lat, state.lastQuery.lon);
      }
    }
  });

  el.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const city = el.locationInput.value.trim();
    if (!city) {
      showError("Please enter a city name.");
      return;
    }
    fetchWeatherByCity(city);
  });

  el.geoBtn.addEventListener("click", handleGeolocation);
}

function ensureApiKey() {
  if (!state.apiKey) {
    el.apiPanel.classList.remove("hidden");
    showError("Add your OpenWeatherMap API key above before searching.");
    return false;
  }
  return true;
}

async function fetchWeatherByCity(city) {
  if (!ensureApiKey()) return;
  state.lastQuery = { type: "city", value: city };

  const encodedCity = encodeURIComponent(city);
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&units=${state.unit}&appid=${state.apiKey}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&units=${state.unit}&appid=${state.apiKey}`;

  await loadWeatherData(currentUrl, forecastUrl, true);
}

async function fetchWeatherByCoords(lat, lon) {
  if (!ensureApiKey()) return;
  state.lastQuery = { type: "coords", lat, lon };

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${state.unit}&appid=${state.apiKey}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${state.unit}&appid=${state.apiKey}`;

  await loadWeatherData(currentUrl, forecastUrl, false);
}

async function loadWeatherData(currentUrl, forecastUrl, saveCity) {
  setLoading(true);
  clearError();

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl),
    ]);

    if (!currentRes.ok) {
      const errData = await currentRes.json().catch(() => ({}));
      throw new Error(errData.message || "Location not found.");
    }

    const currentData = await currentRes.json();
    const forecastData = forecastRes.ok ? await forecastRes.json() : null;

    renderCurrentWeather(currentData);
    if (forecastData) renderForecast(forecastData);

    if (saveCity && currentData.name) {
      addRecentSearch(currentData.name);
    }

    el.dashboard.classList.remove("hidden");
  } catch (err) {
    showError(capitalize(err.message));
  } finally {
    setLoading(false);
  }
}

function handleGeolocation() {
  if (!ensureApiKey()) return;
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  setLoading(true);
  clearError();

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
    },
    () => {
      setLoading(false);
      showError("Location permission denied or unavailable.");
    },
    { timeout: 10000 }
  );
}

function renderCurrentWeather(data) {
  const tempUnit = state.unit === "metric" ? "°C" : "°F";
  const windUnit = state.unit === "metric" ? "m/s" : "mph";

  el.cityName.textContent = `${data.name}, ${data.sys.country}`;
  el.localDate.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const iconCode = data.weather[0].icon;
  el.weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  el.weatherIcon.alt = data.weather[0].description;

  el.temperature.textContent = `${Math.round(data.main.temp)}${tempUnit}`;
  el.conditionDesc.textContent = data.weather[0].description;
  el.feelsLike.textContent = `Feels like ${Math.round(data.main.feels_like)}${tempUnit}`;

  el.humidity.textContent = `${data.main.humidity}%`;
  el.wind.textContent = `${data.wind.speed} ${windUnit}`;
  el.pressure.textContent = `${data.main.pressure} hPa`;
  el.visibility.textContent = data.visibility
    ? `${(data.visibility / 1000).toFixed(1)} km`
    : "N/A";

  el.sunrise.textContent = formatUnixTime(data.sys.sunrise, data.timezone);
  el.sunset.textContent = formatUnixTime(data.sys.sunset, data.timezone);
}

function renderForecast(forecastData) {
  const tempUnit = state.unit === "metric" ? "°C" : "°F";
  // Pick one midday snapshot (12:00:00) per day
  const dailySnapshots = forecastData.list
    .filter((item) => item.dt_txt.includes("12:00:00"))
    .slice(0, 5);

  el.forecastGrid.innerHTML = dailySnapshots
    .map((day) => {
      const dateLabel = new Date(day.dt * 1000).toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
      return `
        <div class="forecast-item">
          <div class="forecast-day">${dateLabel}</div>
          <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}" />
          <div class="forecast-temp">${Math.round(day.main.temp)}${tempUnit}</div>
          <div class="forecast-desc">${day.weather[0].description}</div>
        </div>
      `;
    })
    .join("");
}

function formatUnixTime(unixSeconds, timezoneOffsetSeconds) {
  const date = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
  return date.toUTCString().slice(17, 22);
}

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENT)) || [];
  } catch {
    return [];
  }
}

function addRecentSearch(city) {
  const existing = getRecentSearches().filter(
    (item) => item.toLowerCase() !== city.toLowerCase()
  );
  const updated = [city, ...existing].slice(0, 5);
  localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(updated));
  renderRecentSearches();
}

function renderRecentSearches() {
  const cities = getRecentSearches();
  el.recentContainer.innerHTML = cities
    .map((city) => `<button type="button" class="chip" data-city="${city}">${city}</button>`)
    .join("");

  el.recentContainer.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      el.locationInput.value = chip.dataset.city;
      fetchWeatherByCity(chip.dataset.city);
    });
  });
}

function setLoading(isLoading) {
  el.loader.classList.toggle("hidden", !isLoading);
}

function showError(message) {
  el.statusBanner.textContent = message;
  el.statusBanner.classList.remove("hidden");
}

function clearError() {
  el.statusBanner.classList.add("hidden");
  el.statusBanner.textContent = "";
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

init();
