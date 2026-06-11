/*
  Skycast — Weather App
  ─────────────────────────────────────────────────────────
  Uses the FREE OpenWeatherMap "Current Weather" API.

  HOW TO GET YOUR FREE API KEY (takes ~2 min):
  1. Go to https://openweathermap.org/api
  2. Click "Sign Up" and create a free account
  3. After login, go to https://home.openweathermap.org/api_keys
  4. Copy your default key (or generate a new one)
  5. Paste it below as the value of API_KEY
  ─────────────────────────────────────────────────────────
*/

const API_KEY = "2c853f7a82ff98f82c0448c273c81097"; // ← Replace with your OpenWeatherMap API key
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// ── DOM refs ──────────────────────────────────────────────
const cityInput   = document.getElementById("cityInput");
const searchBtn   = document.getElementById("searchBtn");
const errorMsg    = document.getElementById("errorMsg");
const loader      = document.getElementById("loader");
const weatherCard = document.getElementById("weatherCard");
const emptyState  = document.getElementById("emptyState");

// Card fields
const cityNameEl   = document.getElementById("cityName");
const countryEl    = document.getElementById("country");
const dateStrEl    = document.getElementById("dateStr");
const timeStrEl    = document.getElementById("timeStr");
const weatherIcon  = document.getElementById("weatherIcon");
const tempValEl    = document.getElementById("tempVal");
const feelsLikeEl  = document.getElementById("feelsLike");
const weatherDescEl= document.getElementById("weatherDesc");
const tempMaxEl    = document.getElementById("tempMax");
const tempMinEl    = document.getElementById("tempMin");
const humidityEl   = document.getElementById("humidity");
const windEl       = document.getElementById("wind");
const pressureEl   = document.getElementById("pressure");
const visibilityEl = document.getElementById("visibility");
const sunriseEl    = document.getElementById("sunrise");
const sunsetEl     = document.getElementById("sunset");

// ── Event listeners ───────────────────────────────────────
searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});

// ── Main search handler ───────────────────────────────────
async function handleSearch() {
  const city = cityInput.value.trim();
  if (!city) return;

  hideError();
  showLoader();
  hideCard();
  hideEmpty();

  try {
    const data = await fetchWeather(city);
    renderWeather(data);
    showCard();
  } catch (err) {
    showError();
    showEmpty();
  } finally {
    hideLoader();
  }
}

// ── API call ──────────────────────────────────────────────
async function fetchWeather(city) {
  if (API_KEY === "YOUR_API_KEY_HERE") {
    throw new Error("No API key set. See the instructions in app.js to get your free key.");
  }

  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
  const res = await fetch(url);

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Render ────────────────────────────────────────────────
function renderWeather(d) {
  // Location
  cityNameEl.textContent  = d.name;
  countryEl.textContent   = getCountryName(d.sys.country);

  // Date & time (local to the city using timezone offset)
  const { date, time } = getCityDateTime(d.timezone);
  dateStrEl.textContent = date;
  timeStrEl.textContent = time;

  // Icon
  const iconCode = d.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = d.weather[0].description;

  // Temps
  tempValEl.textContent     = `${Math.round(d.main.temp)}°C`;
  feelsLikeEl.textContent   = `${Math.round(d.main.feels_like)}°C`;
  tempMaxEl.textContent     = `${Math.round(d.main.temp_max)}°C`;
  tempMinEl.textContent     = `${Math.round(d.main.temp_min)}°C`;

  // Description
  weatherDescEl.textContent = d.weather[0].description;

  // Details
  humidityEl.textContent   = `${d.main.humidity}%`;
  windEl.textContent       = `${(d.wind.speed * 3.6).toFixed(1)} km/h`;
  pressureEl.textContent   = `${d.main.pressure} hPa`;
  visibilityEl.textContent = d.visibility
    ? `${(d.visibility / 1000).toFixed(1)} km`
    : "N/A";
  sunriseEl.textContent    = formatUnixTime(d.sys.sunrise, d.timezone);
  sunsetEl.textContent     = formatUnixTime(d.sys.sunset, d.timezone);
}

// ── Helpers ───────────────────────────────────────────────

/** Convert Unix timestamp + timezone offset (seconds) → "HH:MM AM/PM" */
function formatUnixTime(unix, tzOffsetSec) {
  const utcMs = unix * 1000;
  const localMs = utcMs + tzOffsetSec * 1000;
  const d = new Date(localMs);
  let h = d.getUTCHours(), m = d.getUTCMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

/** Get current date & time for the city */
function getCityDateTime(tzOffsetSec) {
  const now = Date.now();
  const localMs = now + tzOffsetSec * 1000;
  const d = new Date(localMs);

  const days   = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const dayName = days[d.getUTCDay()];
  const month   = months[d.getUTCMonth()];
  const dateNum = d.getUTCDate();
  const year    = d.getUTCFullYear();

  let h = d.getUTCHours(), min = d.getUTCMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;

  return {
    date: `${dayName}, ${dateNum} ${month} ${year}`,
    time: `${h}:${String(min).padStart(2, "0")} ${ampm}`
  };
}

/** ISO 3166-1 alpha-2 → full country name using Intl API if available */
function getCountryName(code) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
}

// ── UI state helpers ──────────────────────────────────────
function showLoader()  { loader.classList.remove("hidden"); }
function hideLoader()  { loader.classList.add("hidden"); }
function showCard()    { weatherCard.classList.remove("hidden"); }
function hideCard()    { weatherCard.classList.add("hidden"); }
function showEmpty()   { emptyState.classList.remove("hidden"); }
function hideEmpty()   { emptyState.classList.add("hidden"); }
function showError()   {
  if (API_KEY === "YOUR_API_KEY_HERE") {
    errorMsg.textContent = "⚠ No API key set. Open app.js and follow the instructions at the top.";
  } else {
    errorMsg.textContent = "City not found. Try another name.";
  }
  errorMsg.classList.remove("hidden");
}
function hideError() { errorMsg.classList.add("hidden"); }
