// Select elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const forecast = document.getElementById("forecast-container");

// Search button event
searchBtn.addEventListener("click", handleSearch);

// Handle search
async function handleSearch() {
  const city = cityInput.value.trim();

  if (city === "") {
    showError("Please enter a city.");
    return;
  }

  error.textContent = "";
  loading.style.display = "block";

  try {
    const location = await getCoordinates(city);

    await getWeather(
      location.latitude,
      location.longitude,
      location.name,
      location.country
    );

  } catch (err) {
    showError("City not found.");
  }

  loading.style.display = "none";
}

// Get coordinates
async function getCoordinates(city) {

  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found");
  }

  return data.results[0];
}

// Get weather
async function getWeather(lat, lon, city, country) {

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
  );

  const data = await response.json();

  displayCurrentWeather(data.current, city, country);

  displayForecast(data.daily);
}

// Display current weather
function displayCurrentWeather(current, city, country) {

  const weather = getWeatherDescription(current.weather_code);

  document.getElementById("cityName").textContent = city;

  document.getElementById("country").textContent = country;

  document.getElementById("temperature").textContent =
    current.temperature_2m + " °C";

  document.getElementById("description").textContent =
    weather.description;

  document.getElementById("weatherIcon").textContent =
    weather.icon;

  document.getElementById("humidity").textContent =
    current.relative_humidity_2m + "%";

  document.getElementById("wind").textContent =
    current.wind_speed_10m + " km/h";

  document.getElementById("uv").textContent = "N/A";
}

// Display forecast
function displayForecast(daily) {

  forecast.innerHTML = "";

  for (let i = 0; i < 5; i++) {

    const weather = getWeatherDescription(daily.weather_code[i]);

    const day = new Date(daily.time[i]).toLocaleDateString(
      "en-US",
      { weekday: "short" }
    );

    forecast.innerHTML += `
      <div class="forecast-card">
        <h3>${day}</h3>
        <div style="font-size:40px">${weather.icon}</div>
        <p>High: ${daily.temperature_2m_max[i]}°C</p>
        <p>Low: ${daily.temperature_2m_min[i]}°C</p>
      </div>
    `;
  }
}

// Convert weather code
function getWeatherDescription(code) {

  if (code === 0)
    return { description: "Clear Sky", icon: "☀" };

  if ([1,2,3].includes(code))
    return { description: "Partly Cloudy", icon: "⛅" };

  if ([45,48].includes(code))
    return { description: "Foggy", icon: "🌫" };

  if ([51,53,55].includes(code))
    return { description: "Drizzle", icon: "🌦" };

  if ([61,63,65].includes(code))
    return { description: "Rain", icon: "🌧" };

  if ([71,73,75].includes(code))
    return { description: "Snow", icon: "❄" };

  if ([80,81,82].includes(code))
    return { description: "Rain Showers", icon: "🌦" };

  if (code === 95)
    return { description: "Thunderstorm", icon: "⛈" };

  return { description: "Unknown", icon: "☁" };
}

// Show error
function showError(message) {
  error.textContent = message;
}

