// Data || States
const getCoordinates = async (city) => {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`,
  );

  const data = await res.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City Not Found");
  }

  const place = data.results[0];

  return {
    name: place.name,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
  };
};

const getWeather = async (latitude, longitude) => {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,is_day`,
  );

  const data = await res.json();

  return {
    temp: data.current.temperature_2m,
    weatherCode: data.current.weather_code,
    isDay: data.current.is_day,
  };
};

const getWeatherState = (isDay, weatherCode, temp) => {
  const time = isDay === 1 ? "day" : "night";

  let condition;
  if (weatherCode >= 51) {
    condition = "rain";
  } else if (temp >= 30) {
    condition = "hot";
  } else {
    condition = "normal";
  }

  return `${time}-${condition}`;
};

// Elements
const bgLayer = document.querySelector("#bgLayer");
const resultCard = document.querySelector("#resultCard");
const resultCity = document.querySelector("#resultCity");
const resultCondition = document.querySelector("#resultCondition");
const resultTemp = document.querySelector("#resultTemp");
const statusText = document.querySelector("#statusText");

const searchForm = document.querySelector("#searchForm");
const cityInput = document.querySelector("#cityInput");
const searchBtn = document.querySelector("#searchBtn");

// Render
const render = (state, place, weather) => {
  bgLayer.className = `bg-layer ${state}`;

  resultCity.textContent = `${place.name}, ${place.country}`;
  resultTemp.textContent = `${weather.temp} C`;
  resultCondition.textContent = state.replace("-", " ");

  resultCard.hidden = false;
};

// async function test() {
//   const place = await getCoordinates("Cairo");
//   const weather = await getWeather(place.latitude, place.longitude);
//   const state = getWeatherState(
//     weather.isDay,
//     weather.weatherCode,
//     weather.temp,
//   );

//   render(state, place, weather);
// }

// test();

// Events
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value;

  const place = await getCoordinates(city);
  const weather = await getWeather(place.latitude, place.longitude);
  const state = getWeatherState(
    weather.isDay,
    weather.weatherCode,
    weather.temp,
  );

  render(state, place, weather);
});

// First Render
