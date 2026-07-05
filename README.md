# AeroCinema - Weather & Movie Search Portal

A premium, highly responsive dual-utility web application featuring a **Weather Dashboard** and a **Movie Explorer**. This project is built as a front-end minor project demonstrating semantic HTML5, modern layout techniques in CSS3 (glassmorphism, variables, flexbox, grid, keyframe animations), and clean ES6+ JavaScript concepts (asynchronous fetching, module decomposition, destructuring, and client-side array management).

---

## 🚀 Key Features

### ⛅ Weather Dashboard
- **City Search**: Retrieve real-time weather details for any city globally.
- **Asynchronous Chaining**: Automatically queries the Open-Meteo Geocoding API to translate city names into geographic coordinates, then queries the Forecast API to load details.
- **WMO Code Mapping**: Translates raw weather codes into human-readable descriptions and dynamic weather icons.
- **Dynamic Backgrounds**: Shifts the page's ambient glow gradients and background color theme dynamically based on the current weather condition (e.g. sunny, cloudy, rainy, snowy, stormy).
- **Unit Conversion**: Seamlessly toggles temperatures and forecasts between Celsius (°C) and Fahrenheit (°F) on-the-fly without sending repetitive network requests.
- **Geolocation Integration**: Detects the user's current city with browser GPS tracking coordinates at the click of a button.
- **5-Day Forecast**: Shows max/min daily temperature predictions with weather descriptors.
- **Graceful Error States**: Displays clean feedback blocks if a city name is misspelled or the server fails.

### 🎬 Movie Explorer
- **OMDb API Integration**: Explores hundreds of thousands of titles from the Open Movie Database.
- **Poster Fallbacks**: Detects when titles lack artwork and renders custom CSS-designed posters in place of broken image tags.
- **Detail Overlays**: Clicking on a movie card opens an details panel with runtime, release dates, plot summaries, cast members, directors, and box office earnings.
- **Score Progress Bars**: Displays IMDb, Rotten Tomatoes, and Metacritic ratings visually with animated scale bars.
- **Type Filtering**: Restricts searches to Movies, TV Shows, or specific Episodes directly from the interface.
- **Client-Side Sorting**: Supports client-side sorting by Release Year (Newest/Oldest) or Title (A-Z/Z-A) demonstrating array parsing.
- **Rate-Limit Guard**: Includes an API Settings configuration modal. In case the default developer key (`thewdb`) hits search limits, users can input their own free key which persists in `localStorage`.

---

## 🛠️ Tech Stack & Architecture

- **Structure**: Semantic HTML5 (header, main, section, nav, dialog role overlays).
- **Styles**: Vanilla CSS3 using custom properties (CSS variables), glassmorphic design (`backdrop-filter`), flexbox/grid layout paradigms, custom scrollbars, and keyframe loading animations.
- **Logic**: Vanilla ES6+ JavaScript.
- **APIs**:
  - **Open-Meteo Geocoding API**: `https://geocoding-api.open-meteo.com/v1/search`
  - **Open-Meteo Forecast API**: `https://api.open-meteo.com/v1/forecast`
  - **OMDb API**: `https://www.omdbapi.com/`
- **Build Server**: The app runs natively in modern web browsers by opening `index.html` directly, or can be run via standard developer tools like Vite, Live Server (VS Code), or Python `SimpleHTTPServer`.

---

## 📂 Project Structure

```text
weather-movie-apps/
├── index.html     # Portal layout, modals, skeletons, and assets markup
├── style.css      # Core styles, animations, ambient themes, and grids
├── app.js         # Entry point, orchestrates view switching and settings
├── weather.js     # Weather coordinates mapping, forecast fetching, unit toggle
├── movie.js       # Movie fetching, sorting, details render, ratings progress
└── README.md      # Project documentation
```

---

## 💻 ES6+ Concepts Demonstrated

1. **JavaScript Modules (`import` / `export`)**: Separation of concerns; `app.js` coordinates tab switching and preferences, importing weather and movie routines as isolated modules.
2. **Async / Await & Promises**: Handles asynchronous fetch pipelines cleanly, eliminating callback hell.
3. **Template Literals**: Dynamically inserts API responses into HTML string representations for cards and detail modal renderings.
4. **Destructuring Assignment**: Extracts properties directly from geocoding and movie objects (e.g. `const { Title, Year, Poster } = movie;`).
5. **Modern Array Methods**: Utilizes `forEach` for iteration, spreads (`[...list]`) for copy operations, and client-side sorting (`.sort()`).
6. **Arrow Functions**: Syntactically concise event listener handlers and helper utility declarations.
7. **Storage API (`localStorage`)**: Persists temperature preferences, last searched default city, and customized OMDb API keys across page reloads.

---

## ⚙️ How to Run Locally

### Option 1: Live Server (Recommended)
1. Open this directory inside a code editor (like VS Code).
2. Right-click `index.html` and select **Open with Live Server** (or use any static file server plug-in).
3. The browser will open the application at `http://127.0.0.1:5500/index.html`.

### Option 2: Run with Vite (If Node.js is installed)
In the workspace root directory, run:
```bash
npm run dev
```
Navigate to the URL provided in the console (usually `http://localhost:5173/weather-movie-apps/index.html` or similar).

### Option 3: Double Click
You can also run it by double-clicking the `index.html` file to open it directly in a browser. *(Note: Some browsers restrict ES6 module loading over `file://` protocols for security reasons, so a local server environment (Option 1 or 2) is recommended).*
