# Weather App

A simple weather app built with HTML, CSS, and JavaScript.

The user writes a city name. The app finds the city, gets the current weather, and changes the background image based on the result.

No API key is needed. The app uses the free Open-Meteo APIs.

## What the app does

1. The user enters a city name and clicks **Search**.
2. The app sends the city name to the Geocoding API.
3. The Geocoding API returns the city name, country, latitude, and longitude.
4. The app sends the latitude and longitude to the Forecast API.
5. The Forecast API returns the current temperature, weather code, and day or night value.
6. The app converts this data into one of six states.
7. The app shows the city, country, temperature, and state, and changes the background image.

The full flow is:

```text
City name
  -> Geocoding API
  -> Latitude and longitude
  -> Forecast API
  -> Current weather data
  -> Weather state
  -> Render the result
```

## How to run the app

Open `index.html` in the browser, or run the project with Live Server in VS Code.

You need an internet connection because the app gets live data from Open-Meteo.

Try searching for:

- Cairo
- Tokyo
- London

## Project files

```text
index.html
style.css
main.js
imgs/
  day-normal.webp
  day-hot.webp
  day-rain.webp
  night-normal.webp
  night-hot.webp
  night-rain.webp
```

- `index.html` contains the page structure.
- `style.css` contains the design and the six background classes.
- `main.js` contains all the JavaScript logic.
- `imgs/` contains the six background images.

## API 1: Geocoding API

The Weather API does not search by city name. It needs coordinates.

So the first request converts the city name into latitude and longitude.

### Endpoint

```text
https://geocoding-api.open-meteo.com/v1/search
```

### Example request

```text
https://geocoding-api.open-meteo.com/v1/search?name=Cairo&count=1&language=en&format=json
```

### Parameters we use

| Parameter | Value in this app | Meaning |
| --- | --- | --- |
| `name` | The city name from the input | The place we search for. This parameter is required. |
| `count` | `1` | Return only one result because we use the first result only. |
| `language` | `en` | Return names in English. |
| `format` | `json` | Return the response as JSON. |

### Important search rule

The Geocoding API uses prefix matching:

- An empty search returns no results.
- One character returns no results.
- Two characters search for an exact match.
- Three or more characters must match the beginning of a place name.

For example, `Cai` can return `Cairo`, but a random word will not return the nearest city.

### Response fields we use

The response contains a `results` array. We take the first item, `results[0]`, and use these fields:

| Field | Meaning |
| --- | --- |
| `name` | City name |
| `country` | Country name |
| `latitude` | Latitude of the city |
| `longitude` | Longitude of the city |

If `results` does not exist or is empty, the app throws this error:

```js
throw new Error("City not found");
```

### Function: `getCoordinates(city)`

This function sends the city name to the Geocoding API and returns only the data we need:

```js
{
  name,
  country,
  latitude,
  longitude
}
```

## API 2: Forecast API

After we get the coordinates, we send them to the Forecast API to get the current weather.

### Endpoint

```text
https://api.open-meteo.com/v1/forecast
```

### Example request

```text
https://api.open-meteo.com/v1/forecast?latitude=30.06263&longitude=31.24967&current=temperature_2m,weather_code,is_day
```

### Parameters we use

| Parameter | Value in this app | Meaning |
| --- | --- | --- |
| `latitude` | From the Geocoding API | Latitude of the city. This parameter is required. |
| `longitude` | From the Geocoding API | Longitude of the city. This parameter is required. |
| `current` | `temperature_2m,weather_code,is_day` | The current weather values we want. |

### Current weather values

| Value | Meaning |
| --- | --- |
| `temperature_2m` | Current temperature in degrees Celsius |
| `weather_code` | WMO weather code that describes the weather condition |
| `is_day` | `1` means day and `0` means night |

### Response fields we use

The values are inside the `current` object:

```js
data.current.temperature_2m
data.current.weather_code
data.current.is_day
```

### Function: `getWeather(latitude, longitude)`

This function sends the coordinates to the Forecast API and returns only the data we need, with shorter names:

```js
{
  temp,
  weatherCode,
  isDay
}
```

## Weather states

The design has six background images, so the app converts the weather data into one of six states:

```text
day-normal
day-hot
day-rain
night-normal
night-hot
night-rain
```

Each state has two parts:

- Time: `day` or `night`
- Condition: `normal`, `hot`, or `rain`

### Function: `getWeatherState(isDay, weatherCode, temp)`

The rules are simple:

1. If `isDay` is `1`, the time is `day`. Otherwise, the time is `night`.
2. If `weatherCode` is `51` or more, the condition is `rain`.
3. Else, if `temp` is `30` or more, the condition is `hot`.
4. Otherwise, the condition is `normal`.

Rain has priority over hot weather. This means if it is raining and the temperature is also 30 or more, the state will be `rain`.

Examples:

| `isDay` | `weatherCode` | `temp` | State |
| --- | --- | --- | --- |
| `1` | `0` | `14.2` | `day-normal` |
| `1` | `0` | `35` | `day-hot` |
| `0` | `61` | `18` | `night-rain` |

Note: this is a simple learning project, so we simplified the weather codes. In the WMO table, rain-related codes start from `51`.

## HTML elements

JavaScript uses these element IDs from `index.html`:

| ID | Element |
| --- | --- |
| `bgLayer` | Background layer |
| `searchForm` | Search form |
| `cityInput` | City name input |
| `searchBtn` | Search button |
| `resultCard` | Result card |
| `resultCity` | City and country text |
| `resultTemp` | Temperature text |
| `resultCondition` | Weather state text |
| `statusText` | Loading, error, and help message |

Do not change these IDs unless you also change them in `main.js`.

## Rendering the result

### Function: `render(state, place, weather)`

This function only shows data on the screen. It does not fetch data.

It receives:

- `state` from `getWeatherState`
- `place` from `getCoordinates`
- `weather` from `getWeather`

It does four things:

1. Changes the background class:

   ```js
   bgLayer.className = "bg-layer " + state;
   ```

   The state name is the same as the CSS class name, for example `day-normal` or `night-rain`.

2. Shows the city and country:

   ```js
   resultCity.textContent = `${place.name}, ${place.country}`;
   ```

3. Shows the rounded temperature:

   ```js
   resultTemp.textContent = `${Math.round(weather.temp)}°C`;
   ```

4. Shows the state as readable text and makes the result card visible:

   ```js
   resultCondition.textContent = state.replace("-", " ");
   resultCard.hidden = false;
   ```

   For example, `day-normal` becomes `day normal`.

## Search flow

When the user submits the form, JavaScript runs these steps:

1. Stop the page from reloading with `event.preventDefault()`.
2. Read the city name from the input and remove extra spaces with `trim()`.
3. If the input is empty, show `Please enter a city name` and stop.
4. Show `Loading...`, hide the old result, and disable the Search button.
5. Call `getCoordinates(city)`.
6. Call `getWeather(place.latitude, place.longitude)`.
7. Call `getWeatherState(weather.isDay, weather.weatherCode, weather.temp)`.
8. Call `render(state, place, weather)`.
9. Clear the loading message.
10. If an error happens, show the error message.
11. In `finally`, enable the Search button again.

The Search button is disabled during the request so the user does not send many requests at the same time.

## First render

When the page first opens, before any search:

- The background is `night-normal`.
- The result card is hidden.
- The status message says `Try Cairo, Tokyo, or London.`

This first view comes from `index.html` and `style.css`, so it does not need extra JavaScript.

## How to rebuild the app step by step

If you want to build the app again by yourself, follow this order:

### Step 1: City name to coordinates

Write `getCoordinates(city)`:

- Fetch the Geocoding endpoint with the city name.
- Convert the response to JSON with `response.json()`.
- Check that `data.results` exists and is not empty.
- Return `name`, `country`, `latitude`, and `longitude` from `results[0]`.

Test it in the console:

```js
async function test() {
  const place = await getCoordinates("Cairo");
  console.log(place);
}

test();
```

### Step 2: Coordinates to current weather

Write `getWeather(latitude, longitude)`:

- Fetch the Forecast endpoint with the coordinates.
- Ask for `temperature_2m`, `weather_code`, and `is_day` in `current`.
- Convert the response to JSON.
- Return `temp`, `weatherCode`, and `isDay`.

Test both functions together:

```js
async function test() {
  const place = await getCoordinates("Cairo");
  const weather = await getWeather(place.latitude, place.longitude);
  console.log(weather);
}

test();
```

### Step 3: Weather data to state

Write `getWeatherState(isDay, weatherCode, temp)`:

- Convert `isDay` to `day` or `night`.
- Convert `weatherCode` and `temp` to `rain`, `hot`, or `normal`.
- Return the two parts together, for example `day-normal`.

### Step 4: Show the result

- Select the HTML elements by their IDs.
- Write `render(state, place, weather)`.
- Change the background class.
- Show the city, country, temperature, and state.
- Make the result card visible.

### Step 5: Connect the search form

- Select the form, input, and button.
- Listen to the form `submit` event.
- Prevent the page reload.
- Handle the empty input, loading state, success, error, and button state.
- Run the full flow inside `try`, `catch`, and `finally`.
- Remove the temporary `test` function at the end.

## Common problems

### The city is not found

Check the spelling of the city name. Remember that the Geocoding API uses prefix matching, so the text must match the beginning of the place name.

### Nothing happens when I click Search

Check that:

- The input is not empty.
- You are connected to the internet.
- The IDs in `index.html` are the same as the IDs in `main.js`.
- There are no errors in the browser console.

### The background image does not change

Check that:

- The state is one of the six state names.
- The CSS class name is exactly the same as the state name.
- The image file exists inside the `imgs` folder.
- The image path in `style.css` is correct.

### The temperature or weather looks wrong

Open the Forecast API URL in the browser and check the values inside `current`. The app shows the live data returned by Open-Meteo for the coordinates it received.

## API documentation

- Geocoding API: https://open-meteo.com/en/docs/geocoding-api
- Forecast API: https://open-meteo.com/en/docs

Read the documentation first, test the endpoint in the browser, look at the response, and only then use the fields in your code.
