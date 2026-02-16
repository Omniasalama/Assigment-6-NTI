/** @format */

const API_KEY = "68b0909116cf0f2b932ee3fb4531c464";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER_IMG =
  "https://via.placeholder.com/500x750/667eea/ffffff?text=No+Image";

let allMovies = []; 
let searchTimeout = null;


const searchInput = document.getElementById("searchInput");
const moviesContainer = document.getElementById("moviesContainer");
const loadingSpinner = document.getElementById("loadingSpinner");
const noResults = document.getElementById("noResults");

async function fetchPopularMovies() {
  showLoading();
  try {
    const url = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    allMovies = data.results;
    displayMovies(allMovies);
  } catch (error) {
    console.error("Error fetching movies:", error);
    hideLoading();
    moviesContainer.innerHTML = `
                    <div class="col-12">
                        <div class="alert alert-danger" role="alert">
                            <h4 class="alert-heading">Error Loading Movies</h4>
                            <p>${error.message}</p>
                            <hr>
                            <p class="mb-0">Please check your internet connection and try refreshing the page.</p>
                        </div>
                    </div>
                `;
  }
}

async function searchMovies(query) {
  showLoading();
  try {
    const url = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    displayMovies(data.results);
  } catch (error) {
    console.error("Error searching movies:", error);
    hideLoading();
    showNoResults();
  }
}

function filterMoviesLocally(query) {
  const filtered = allMovies.filter((movie) =>
    movie.title.toLowerCase().includes(query.toLowerCase()),
  );
  displayMovies(filtered);
}

function displayMovies(movies) {
  hideLoading();
  moviesContainer.innerHTML = "";

  if (movies.length === 0) {
    showNoResults();
    return;
  }

  hideNoResults();

  movies.forEach((movie) => {
    const movieCard = createMovieCard(movie);
    moviesContainer.innerHTML += movieCard;
  });
}

function createMovieCard(movie) {
  const posterPath = movie.poster_path
    ? `${IMG_BASE_URL}${movie.poster_path}`
    : PLACEHOLDER_IMG;

  const rating = movie.vote_average.toFixed(1);
  const releaseDate = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  return `
                <div class="col-12 col-md-6 col-lg-4 col-xl-3 g-5">
                    <div class="movie-card">
                        <img src="${posterPath}" alt="${movie.title}" class="movie-poster">
                        <div class="movie-info">
                            <h3 class="movie-title">${movie.title}</h3>
                            <div class="movie-meta">
                                <span class="movie-rating"><i class="fa-regular fa-star"></i> ${rating}</span>
                                <span class="movie-date">${releaseDate}</span>
                            </div>
                            <p class="movie-overview">${movie.overview || "No description available."}</p>
                        </div>
                    </div>
                </div>
            `;
}

function showLoading() {
  loadingSpinner.style.display = "block";
  moviesContainer.style.display = "none";
  noResults.style.display = "none";
}

function hideLoading() {
  loadingSpinner.style.display = "none";
  moviesContainer.style.display = "flex";
}

function showNoResults() {
  noResults.style.display = "block";
  moviesContainer.innerHTML = "";
}

function hideNoResults() {
  noResults.style.display = "none";
}

searchInput.addEventListener("input", (e) => {
  const query = e.target.value.trim();

  clearTimeout(searchTimeout);

  if (query === "") {
    displayMovies(allMovies);
    return;
  }

  searchTimeout = setTimeout(() => {
    const localMatches = allMovies.filter((movie) =>
      movie.title.toLowerCase().includes(query.toLowerCase()),
    );

    if (localMatches.length > 0) {
    } else {
      searchMovies(query);
    }
  }, 500);
});

fetchPopularMovies();
