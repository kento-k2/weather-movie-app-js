// AeroCinema Weather Module (ES6)

// --- 1. WMO WEATHER CODES MAPPER ---
const wmoCodes = {
  0: { text: "Clear Sky", icon: "fa-sun", bgClass: "weather-sunny" },
  1: { text: "Mainly Clear", icon: "fa-cloud-sun", bgClass: "weather-cloudy" },
  2: { text: "Partly Cloudy", icon: "fa-cloud-sun", bgClass: "weather-cloudy" },
  3: { text: "Overcast", icon: "fa-cloud", bgClass: "weather-cloudy" },
  45: { text: "Foggy", icon: "fa-smog", bgClass: "weather-cloudy" },
  48: { text: "Depositing Rime Fog", icon: "fa-smog", bgClass: "weather-cloudy" },
  51: { text: "Light Drizzle", icon: "fa-cloud-rain", bgClass: "weather-rainy" },
  53: { text: "Moderate Drizzle", icon: "fa-cloud-rain", bgClass: "weather-rainy" },
  55: { text: "Dense Drizzle", icon: "fa-cloud-showers-heavy", bgClass: "weather-rainy" },
  56: { text: "Light Freezing Drizzle", icon: "fa-snowflake", bgClass: "weather-snowy" },
  57: { text: "Dense Freezing Drizzle", icon: "fa-snowflake", bgClass: "weather-snowy" },
  61: { text: "Slight Rain", icon: "fa-cloud-rain", bgClass: "weather-rainy" },
  63: { text: "Moderate Rain", icon: "fa-cloud-rain", bgClass: "weather-rainy" },
  65: { text: "Heavy Rain", icon: "fa-cloud-showers-heavy", bgClass: "weather-rainy" },
  66: { text: "Light Freezing Rain", icon: "fa-snowflake", bgClass: "weather-snowy" },
  67: { text: "Heavy Freezing Rain", icon: "fa-snowflake", bgClass: "weather-snowy" },
  71: { text: "Slight Snowfall", icon: "fa-snowflake", bgClass: "weather-snowy" },
  73: { text: "Moderate Snowfall", icon: "fa-snowflake", bgClass: "weather-snowy" },
  75: { text: "Heavy Snowfall", icon: "fa-snowflake", bgClass: "weather-snowy" },
  77: { text: "Snow Grains", icon: "fa-snowflake", bgClass: "weather-snowy" },
  80: { text: "Slight Rain Showers", icon: "fa-cloud-rain", bgClass: "weather-rainy" },
  81: { text: "Moderate Rain Showers", icon: "fa-cloud-rain", bgClass: "weather-rainy" },
  82: { text: "Violent Rain Showers", icon: "fa-cloud-showers-heavy", bgClass: "weather-rainy" },
  85: { text: "Slight Snow Showers", icon: "fa-snowflake", bgClass: "weather-snowy" },
  86: { text: "Heavy Snow Showers", icon: "fa-snowflake", bgClass: "weather-snowy" },
  95: { text: "Thunderstorm", icon: "fa-cloud-bolt", bgClass: "weather-stormy" },
  96: { text: "Thunderstorm with Hail", icon: "fa-cloud-bolt", bgClass: "weather-stormy" },
  99: { text: "Severe Thunderstorm with Hail", icon: "fa-cloud-bolt", bgClass: "weather-stormy" }
};

function getWeatherDetails(code, isDay) {
  const weather = wmoCodes[code] || { text: "Unknown Weather", icon: "fa-cloud-sun", bgClass: "weather-cloudy" };
  
  // Custom night overrides for clear / partly cloudy
  if (!isDay) {
    if (code === 0) {
      return { text: "Clear Night", icon: "fa-moon", bgClass: weather.bgClass };
    }
    if (code === 1 || code === 2) {
      return { text: "Partly Cloudy Night", icon: "fa-cloud-moon", bgClass: weather.bgClass };
    }
  }
  return weather;
}

// --- 2. MODULE STATE ---
const weatherState = {
  lastData: null,
  cityName: "London",
  countryCode: "GB",
  activeUnit: "C" // C or F
};

// --- 3. EXPOSED FUNCTIONS ---
export function initWeather(appState) {
  weatherState.activeUnit = appState.tempUnit || "C";
  
  const searchForm = document.getElementById("weather-search-form");
  const searchInput = document.getElementById("weather-search-input");
  const geoBtn = document.getElementById("weather-geo-btn");
  const unitToggle = document.getElementById("temp-unit-toggle");

  // Handle Search Submission
  searchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
      await fetchAndRenderWeatherByCity(query);
    }
  });

  // Handle Geolocation Button
  geoBtn.addEventListener("click", () => {
    if (navigator.geolocation) {
      geoBtn.classList.add("animate-pulse");
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await fetchAndRenderWeatherByCoords(latitude, longitude, "Current Location", "");
          geoBtn.classList.remove("animate-pulse");
        },
        (error) => {
          console.error("Geolocation error:", error);
          showError("Location access denied. Please type your city in the search bar.");
          geoBtn.classList.remove("animate-pulse");
        }
      );
    } else {
      showError("Geolocation is not supported by your browser.");
    }
  });

  // Handle Unit Toggle Button
  unitToggle.addEventListener("click", (e) => {
    const target = e.target.closest(".unit-btn");
    if (!target) return;

    const unit = target.dataset.unit;
    if (unit !== weatherState.activeUnit) {
      weatherState.activeUnit = unit;
      appState.tempUnit = unit;
      localStorage.setItem("tempUnit", unit);

      // Toggle active classes
      unitToggle.querySelectorAll(".unit-btn").forEach(btn => btn.classList.remove("active"));
      target.classList.add("active");

      // Re-render display if we have data
      if (weatherState.lastData) {
        renderWeatherUI();
      }
    }
  });

  // Load default city on startup
  const savedCity = localStorage.getItem("defaultCity") || "London";
  fetchAndRenderWeatherByCity(savedCity);
}

// --- 4. DATA FETCHING MECHANISMS ---
async function fetchAndRenderWeatherByCity(cityName) {
  showLoader();
  hideError();

  try {
    // 1. Geocode City Name to Latitude/Longitude
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geocodeUrl);
    
    if (!geoResponse.ok) throw new Error("Geocoding service unavailable.");
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found.");
    }

    const { latitude, longitude, name, country_code, admin1 } = geoData.results[0];
    const regionName = admin1 ? `${name}, ${admin1}` : name;
    
    await fetchAndRenderWeatherByCoords(latitude, longitude, regionName, country_code);
    
    // Save successfully searched city as default
    localStorage.setItem("defaultCity", name);
  } catch (error) {
    console.error("Weather Fetch Error:", error);
    showError(error.message);
    hideLoader();
  }
}

async function fetchAndRenderWeatherByCoords(latitude, longitude, displayName, countryCode) {
  showLoader();
  hideError();

  try {
    // 2. Fetch Weather Data from Open-Meteo
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
    const response = await fetch(forecastUrl);

    if (!response.ok) throw new Error("Weather forecast service down.");
    const weatherData = await response.json();

    weatherState.cityName = displayName;
    weatherState.countryCode = countryCode;
    weatherState.lastData = weatherData;

    renderWeatherUI();
    hideLoader();
  } catch (error) {
    console.error("Coords Fetch Error:", error);
    showError("Could not retrieve weather details. Please try again.");
    hideLoader();
  }
}

// --- 5. RENDER FUNCTIONS ---
function renderWeatherUI() {
  const data = weatherState.lastData;
  if (!data) return;

  const current = data.current;
  const daily = data.daily;
  
  // Format Temperature values based on active unit
  const isC = weatherState.activeUnit === "C";
  const temp = Math.round(isC ? current.temperature_2m : celsiusToFahrenheit(current.temperature_2m));
  const feelsLike = Math.round(isC ? current.apparent_temperature : celsiusToFahrenheit(current.apparent_temperature));
  
  // Weather details mappings
  const details = getWeatherDetails(current.weather_code, current.is_day);

  // Update Body Ambient Background Class
  document.body.className = document.body.className.replace(/\bweather-\S+/g, "");
  document.body.classList.add(details.bgClass);

  // Set values in Card
  document.getElementById("w-city-name").textContent = weatherState.cityName;
  
  const countryBadge = document.getElementById("w-country-code");
  if (weatherState.countryCode) {
    countryBadge.textContent = weatherState.countryCode;
    countryBadge.classList.remove("hidden");
  } else {
    countryBadge.classList.add("hidden");
  }

  // Current Date and Time formatting
  const localDate = new Date();
  const dateOptions = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
  document.getElementById("w-date-time").textContent = localDate.toLocaleDateString('en-US', dateOptions);

  // Day/Night Indicator
  const dayNightText = document.getElementById("w-day-night-text");
  const dayNightIcon = document.getElementById("w-day-night").querySelector("i");
  if (current.is_day === 1) {
    dayNightText.textContent = "Day";
    dayNightIcon.className = "fa-solid fa-sun";
  } else {
    dayNightText.textContent = "Night";
    dayNightIcon.className = "fa-solid fa-moon";
  }

  // Temperature readings
  document.getElementById("w-temp").textContent = temp;
  document.getElementById("w-temp-symbol").textContent = `°${weatherState.activeUnit}`;
  document.getElementById("w-feels-like").textContent = feelsLike;
  document.getElementById("w-condition").textContent = details.text;

  // Icon
  const iconElement = document.getElementById("w-icon");
  iconElement.className = `fa-solid ${details.icon} weather-icon-large`;

  // Details panel
  document.getElementById("w-humidity").textContent = `${current.relative_humidity_2m}%`;
  document.getElementById("w-wind").textContent = `${current.wind_speed_10m} km/h`;
  document.getElementById("w-pressure").textContent = `${Math.round(current.pressure_msl)} hPa`;
  document.getElementById("w-cloud").textContent = `${current.cloud_cover}%`;

  // 5-Day Forecast drawing
  const forecastContainer = document.getElementById("w-forecast-container");
  forecastContainer.innerHTML = "";

  // Loop through 5 days starting from index 0
  for (let i = 0; i < 5; i++) {
    const fDateStr = daily.time[i];
    const fWmoCode = daily.weather_code[i];
    const fMaxTempRaw = daily.temperature_2m_max[i];
    const fMinTempRaw = daily.temperature_2m_min[i];

    const fMaxTemp = Math.round(isC ? fMaxTempRaw : celsiusToFahrenheit(fMaxTempRaw));
    const fMinTemp = Math.round(isC ? fMinTempRaw : celsiusToFahrenheit(fMinTempRaw));
    
    const fDetails = getWeatherDetails(fWmoCode, 1); // Treat forecast as day icon
    
    // Format forecast day name
    const fDate = new Date(fDateStr);
    const dayName = i === 0 ? "Today" : fDate.toLocaleDateString("en-US", { weekday: "short" });
    const formattedDate = fDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const fCard = document.createElement("div");
    fCard.className = "forecast-card";
    fCard.innerHTML = `
      <span class="forecast-day">${dayName}</span>
      <span class="forecast-date">${formattedDate}</span>
      <i class="fa-solid ${fDetails.icon} forecast-icon" title="${fDetails.text}"></i>
      <div class="forecast-temps">
        <span class="temp-max">${fMaxTemp}°</span>
        <span class="temp-min">${fMinTemp}°</span>
      </div>
    `;
    forecastContainer.appendChild(fCard);
  }
}

// --- 6. UTILITY FUNCTIONS ---
function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32;
}

function showLoader() {
  document.getElementById("weather-loading-skeleton").classList.remove("hidden");
  document.getElementById("weather-content-area").classList.add("hidden");
}

function hideLoader() {
  document.getElementById("weather-loading-skeleton").classList.add("hidden");
  document.getElementById("weather-content-area").classList.remove("hidden");
}

function showError(msg) {
  const errBox = document.getElementById("weather-error");
  errBox.querySelector(".error-message").textContent = msg;
  errBox.classList.remove("hidden");
  document.getElementById("weather-content-area").classList.add("hidden");
}

function hideError() {
  document.getElementById("weather-error").classList.add("hidden");
}
