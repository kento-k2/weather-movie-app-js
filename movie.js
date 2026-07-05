// AeroCinema Movie Module (ES6)

// --- 1. MODULE STATE ---
const movieState = {
  moviesList: [], // Holds current search result items
  apiKey: "",
  defaultApiKey: "thewdb",
  currentQuery: ""
};

// --- 2. EXPOSED FUNCTIONS ---
export function initMovie(appState) {
  movieState.apiKey = appState.omdbApiKey || movieState.defaultApiKey;

  const searchForm = document.getElementById("movie-search-form");
  const searchInput = document.getElementById("movie-search-input");
  const filterType = document.getElementById("movie-filter-type");
  const sortSelect = document.getElementById("movie-sort-select");

  // Handle Search Submission
  searchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
      movieState.currentQuery = query;
      await fetchMovies(query, filterType.value);
    }
  });

  // Handle Filter Change (Triggers a new fetch for best pagination data)
  filterType.addEventListener("change", async () => {
    if (movieState.currentQuery) {
      await fetchMovies(movieState.currentQuery, filterType.value);
    }
  });

  // Handle Sorting Selector Change (Client-side array sort)
  sortSelect.addEventListener("change", () => {
    if (movieState.moviesList.length > 0) {
      sortAndRenderMovies(sortSelect.value);
    }
  });

  // Handle Close Modal Trigger
  const modal = document.getElementById("movie-detail-modal");
  const closeBtn = document.getElementById("movie-modal-close");

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });
}

export function updateMovieApiKey(newKey) {
  movieState.apiKey = newKey || movieState.defaultApiKey;
}

// --- 3. DATA FETCHING MECHANISMS ---
async function fetchMovies(query, type) {
  showLoader();
  hideError();

  const apiKey = movieState.apiKey;
  const typeParam = type ? `&type=${type}` : "";
  const url = `https://www.omdbapi.com/?s=${encodeURIComponent(query)}${typeParam}&apikey=${apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Server responded with an error status.");
    
    const data = await response.json();

    if (data.Response === "False") {
      throw new Error(data.Error || "No movies found.");
    }

    // Save results and trigger client-side sorting and drawing
    movieState.moviesList = data.Search || [];
    const sortVal = document.getElementById("movie-sort-select").value;
    sortAndRenderMovies(sortVal);
    
  } catch (error) {
    console.error("Movie Fetch Error:", error);
    showError(error.message);
    movieState.moviesList = [];
    document.getElementById("movie-cards-container").innerHTML = "";
  } finally {
    hideLoader();
  }
}

async function fetchMovieDetail(imdbID) {
  const apiKey = movieState.apiKey;
  const url = `https://www.omdbapi.com/?i=${imdbID}&plot=full&apikey=${apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not retrieve detailed movie data.");
    
    const data = await response.json();
    if (data.Response === "False") throw new Error(data.Error);

    renderDetailModalUI(data);
    openModal();
  } catch (error) {
    console.error("Movie Detail Error:", error);
    alert(`Could not fetch details: ${error.message}`);
  }
}

// --- 4. SORTING AND CARD RENDERING ---
function sortAndRenderMovies(sortCriteria) {
  let listCopy = [...movieState.moviesList];

  // Sorting logics
  if (sortCriteria === "year-desc") {
    // Newest first. Release years can be ranges (e.g. 1999-2004), so parse first 4 digits
    listCopy.sort((a, b) => parseInt(b.Year) - parseInt(a.Year));
  } else if (sortCriteria === "year-asc") {
    // Oldest first
    listCopy.sort((a, b) => parseInt(a.Year) - parseInt(b.Year));
  } else if (sortCriteria === "title-asc") {
    // A - Z
    listCopy.sort((a, b) => a.Title.localeCompare(b.Title));
  } else if (sortCriteria === "title-desc") {
    // Z - A
    listCopy.sort((a, b) => b.Title.localeCompare(a.Title));
  }

  renderMovieGrid(listCopy);
}

function renderMovieGrid(movies) {
  const container = document.getElementById("movie-cards-container");
  container.innerHTML = "";

  if (movies.length === 0) {
    container.innerHTML = `
      <div class="initial-prompt-card">
        <i class="fa-solid fa-face-frown clapper-prompt"></i>
        <h3>No Movies Found</h3>
        <p>Try searching with another keyword or adjust your category filter.</p>
      </div>
    `;
    return;
  }

  movies.forEach(movie => {
    const { Title, Year, Poster, Type, imdbID } = movie;
    
    const card = document.createElement("div");
    card.className = "movie-card";
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `View details for ${Title}`);
    
    // Poster HTML check
    let posterHTML = "";
    if (Poster === "N/A" || !Poster) {
      posterHTML = `
        <div class="fallback-poster">
          <i class="fa-solid fa-clapperboard"></i>
          <span class="fallback-poster-title">${Title}</span>
          <span style="font-size:10px; opacity:0.6;">(No Image Available)</span>
        </div>
      `;
    } else {
      posterHTML = `<img src="${Poster}" alt="${Title} Poster" class="movie-poster" loading="lazy">`;
    }

    card.innerHTML = `
      <div class="movie-poster-wrapper">
        ${posterHTML}
      </div>
      <div class="movie-info-overlay">
        <span class="movie-type-badge">${Type}</span>
        <h4 class="movie-title" title="${Title}">${Title}</h4>
        <div class="movie-meta">
          <span>${Year}</span>
          <span style="color:var(--primary); font-weight:600;"><i class="fa-solid fa-chevron-right" style="font-size:10px;"></i> More Info</span>
        </div>
      </div>
    `;

    // Click handler to open detailed modal
    card.addEventListener("click", () => fetchMovieDetail(imdbID));
    
    // Keypress handler for accessibility (Enter opens card)
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        fetchMovieDetail(imdbID);
      }
    });

    container.appendChild(card);
  });
}

// --- 5. RENDER DETAIL MODAL ---
function renderDetailModalUI(data) {
  const modalBody = document.getElementById("movie-modal-body");
  
  const {
    Title, Year, Rated, Released, Runtime, Genre, Director, Writer,
    Actors, Plot, Language, Country, Awards, Poster, Ratings, imdbRating, BoxOffice
  } = data;

  // 1. Poster side details
  let posterHTML = "";
  if (Poster === "N/A" || !Poster) {
    posterHTML = `
      <div class="fallback-poster">
        <i class="fa-solid fa-film"></i>
        <span class="fallback-poster-title">${Title}</span>
        <span>No Poster Available</span>
      </div>
    `;
  } else {
    posterHTML = `<img src="${Poster}" alt="${Title} Large Poster" class="modal-poster-img">`;
  }

  // 2. Compute Ratings values for progress bars
  let imdbPct = 0, rtPct = 0, metaPct = 0;
  let imdbVal = "N/A", rtVal = "N/A", metaVal = "N/A";

  if (imdbRating && imdbRating !== "N/A") {
    imdbPct = parseFloat(imdbRating) * 10;
    imdbVal = `${imdbRating} / 10`;
  }

  // Parse Ratings Array from OMDb
  if (Ratings && Array.isArray(Ratings)) {
    Ratings.forEach(rating => {
      const source = rating.Source;
      const val = rating.Value;

      if (source === "Rotten Tomatoes") {
        rtPct = parseInt(val);
        rtVal = val;
      } else if (source === "Metacritic") {
        metaPct = parseInt(val.split("/")[0]);
        metaVal = val;
      }
    });
  }

  // Fallback box office display
  const finalBoxOffice = BoxOffice && BoxOffice !== "N/A" ? BoxOffice : "Unknown / Independent";

  modalBody.innerHTML = `
    <div class="modal-movie-grid">
      
      <!-- Left Side: Poster -->
      <div class="modal-poster-side">
        ${posterHTML}
      </div>

      <!-- Right Side: Detailed Info -->
      <div class="modal-info-side">
        <h2 class="modal-movie-title" id="modal-title">${Title}</h2>
        
        <div class="modal-meta-row">
          <span class="meta-tag accent-bg">${Year}</span>
          <span class="meta-tag">${Rated !== "N/A" ? Rated : "Not Rated"}</span>
          <span class="meta-tag">${Runtime}</span>
          <span class="meta-tag rating-bg"><i class="fa-solid fa-star"></i> IMDb: ${imdbRating}</span>
        </div>

        <p class="modal-plot">${Plot}</p>

        <!-- Facts Grid -->
        <div class="facts-grid">
          <div class="fact-item">
            <span class="fact-label">Genre</span>
            <span class="fact-value">${Genre}</span>
          </div>
          <div class="fact-item">
            <span class="fact-label">Released</span>
            <span class="fact-value">${Released}</span>
          </div>
          <div class="fact-item">
            <span class="fact-label">Director</span>
            <span class="fact-value">${Director}</span>
          </div>
          <div class="fact-item">
            <span class="fact-label">Writers</span>
            <span class="fact-value">${Writer}</span>
          </div>
          <div class="fact-item" style="grid-column: 1 / -1;">
            <span class="fact-label">Cast Members</span>
            <span class="fact-value">${Actors}</span>
          </div>
          <div class="fact-item">
            <span class="fact-label">Box Office Earnings</span>
            <span class="fact-value">${finalBoxOffice}</span>
          </div>
          <div class="fact-item">
            <span class="fact-label">Languages</span>
            <span class="fact-value">${Language}</span>
          </div>
          <div class="fact-item" style="grid-column: 1 / -1;">
            <span class="fact-label">Awards & Achievements</span>
            <span class="fact-value"><i class="fa-solid fa-trophy text-primary" style="font-size:11px; margin-right:4px;"></i> ${Awards}</span>
          </div>
        </div>

        <!-- Ratings panel -->
        <div class="ratings-panel">
          <h4 class="ratings-title">Critic Scores & Ratings</h4>
          
          <!-- IMDb rating bar -->
          <div class="rating-row">
            <div class="rating-source-info">
              <span>Internet Movie Database (IMDb)</span>
              <span>${imdbVal}</span>
            </div>
            <div class="rating-bar-bg">
              <div class="rating-bar-fill imdb" style="width: ${imdbPct}%"></div>
            </div>
          </div>
          
          <!-- Rotten Tomatoes rating bar -->
          <div class="rating-row">
            <div class="rating-source-info">
              <span>Rotten Tomatoes</span>
              <span>${rtVal}</span>
            </div>
            <div class="rating-bar-bg">
              <div class="rating-bar-fill rt" style="width: ${rtPct}%"></div>
            </div>
          </div>
          
          <!-- Metacritic rating bar -->
          <div class="rating-row">
            <div class="rating-source-info">
              <span>Metacritic</span>
              <span>${metaVal}</span>
            </div>
            <div class="rating-bar-bg">
              <div class="rating-bar-fill meta" style="width: ${metaPct}%"></div>
            </div>
          </div>

        </div>

      </div>

    </div>
  `;
}

// --- 6. MODAL UTILITIES ---
function openModal() {
  const modal = document.getElementById("movie-detail-modal");
  modal.classList.add("active");
  document.body.style.overflow = "hidden"; // Disable background scrolling
}

function closeModal() {
  const modal = document.getElementById("movie-detail-modal");
  modal.classList.remove("active");
  document.body.style.overflow = ""; // Re-enable background scrolling
}

function showLoader() {
  document.getElementById("movie-loading-skeleton").classList.remove("hidden");
  document.getElementById("movie-cards-container").classList.add("hidden");
}

function hideLoader() {
  document.getElementById("movie-loading-skeleton").classList.add("hidden");
  document.getElementById("movie-cards-container").classList.remove("hidden");
}

function showError(msg) {
  const errBox = document.getElementById("movie-error");
  errBox.querySelector(".error-message").textContent = msg;
  errBox.classList.remove("hidden");
}

function hideError() {
  document.getElementById("movie-error").classList.add("hidden");
}
