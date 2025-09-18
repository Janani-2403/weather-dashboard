document.addEventListener("DOMContentLoaded", () => {
  const apiKey = "0db39ada6782842d3adfa17a8c166684"; // Your API key
  const searchBtn = document.getElementById("search-btn");
  const cityInput = document.getElementById("city-input");
  const weatherDetails = document.getElementById("weather-details");
  const forecastContainer = document.getElementById("forecast-cards");
  const recentList = document.getElementById("recent-list");

  let currentUnits = "metric"; // default °C

  // Fetch Weather
  async function fetchWeather(city) {
    try {
      // Current Weather
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${currentUnits}`
      );
      if (!currentRes.ok) throw new Error("City not found");
      const currentData = await currentRes.json();
      displayCurrentWeather(currentData);

      // Forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${currentUnits}`
      );
      const forecastData = await forecastRes.json();
      displayForecast(forecastData.list);

      saveRecent(city);
    } catch (error) {
      weatherDetails.innerHTML = `<p style="color:red;">${error.message}</p>`;
      forecastContainer.innerHTML = "";
    }
  }

  // Display Current Weather
  function displayCurrentWeather(data) {
    const { name, main, wind, weather, sys } = data;
    const sunrise = new Date(sys.sunrise * 1000).toLocaleTimeString();
    const sunset = new Date(sys.sunset * 1000).toLocaleTimeString();

    weatherDetails.innerHTML = `
      <p><i class="fas fa-city"></i> <strong>City:</strong> ${name}</p>
      <p><i class="fas fa-temperature-high"></i> <strong>Temperature:</strong> ${main.temp}° ${currentUnits === "metric" ? "C" : "F"}</p>
      <p><i class="fas fa-thermometer-half"></i> <strong>Feels Like:</strong> ${main.feels_like}°</p>
      <p><i class="fas fa-tint"></i> <strong>Humidity:</strong> ${main.humidity}%</p>
      <p><i class="fas fa-wind"></i> <strong>Wind Speed:</strong> ${wind.speed} ${currentUnits === "metric" ? "m/s" : "mph"}</p>
      <p><i class="fas fa-cloud"></i> <strong>Condition:</strong> ${weather[0].description}</p>
      <p><i class="fas fa-sun"></i> <strong>Sunrise:</strong> ${sunrise}</p>
      <p><i class="fas fa-moon"></i> <strong>Sunset:</strong> ${sunset}</p>
      <img src="https://openweathermap.org/img/wn/${weather[0].icon}@2x.png" alt="Weather icon">
    `;
  }

  // Display Forecast
  function displayForecast(list) {
    forecastContainer.innerHTML = "";
    for (let i = 0; i < list.length; i += 8) {
      const day = list[i];
      const date = new Date(day.dt_txt).toLocaleDateString();
      const temp = day.main.temp;
      const icon = day.weather[0].icon;

      const card = document.createElement("div");
      card.classList.add("forecast-card");
      card.innerHTML = `
        <p>${date}</p>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="icon">
        <p>${temp}° ${currentUnits === "metric" ? "C" : "F"}</p>
      `;
      forecastContainer.appendChild(card);
    }
  }

  // Save Recent Searches
  function saveRecent(city) {
    let searches = JSON.parse(localStorage.getItem("recentCities")) || [];
    if (!searches.includes(city)) {
      searches.unshift(city);
      if (searches.length > 3) searches.pop(); // keep only last 3
      localStorage.setItem("recentCities", JSON.stringify(searches));
    }
    renderRecentSearches();
  }

  function renderRecentSearches() {
    recentList.innerHTML = "";
    const searches = JSON.parse(localStorage.getItem("recentCities")) || [];
    searches.forEach(c => {
      const btn = document.createElement("button");
      btn.textContent = c;
      btn.addEventListener("click", () => fetchWeather(c));
      recentList.appendChild(btn);
    });
  }

  // Unit Toggle
  document.getElementById("celsius-btn").addEventListener("click", () => {
    currentUnits = "metric";
    if (cityInput.value) fetchWeather(cityInput.value);
  });

  document.getElementById("fahrenheit-btn").addEventListener("click", () => {
    currentUnits = "imperial";
    if (cityInput.value) fetchWeather(cityInput.value);
  });

  // Event Listener
  searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) {
      weatherDetails.innerHTML = "<p>Loading...</p>";
      fetchWeather(city);
    }
  });

  // Load recent on start
  renderRecentSearches();
});
