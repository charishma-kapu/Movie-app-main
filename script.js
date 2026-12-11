// NOTE: this key is a public TMDB "API Read Access" style key meant for
// client-side demos. For a production app, proxy requests through your own
// backend so the key isn't sitting in shipped JS — see the review notes.
const API_KEY = "04c35731a5ee918f014970082a0088b1";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_PATH = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER_POSTER =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='450'><rect width='100%25' height='100%25' fill='%2326232a'/></svg>";

const main = document.getElementById("main");
const form = document.getElementById("form");
const search = document.getElementById("search");
const resultsLabel = document.getElementById("resultsLabel");
const emptyState = document.getElementById("emptyState");

document.addEventListener("DOMContentLoaded", () => {
    loadPopular();
});

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const term = search.value.trim();
    if (!term) return;
    loadSearch(term);
});

async function loadPopular() {
    resultsLabel.textContent = "Now showing — popular this week";
    await fetchAndRender(
        `${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&page=1`
    );
}

async function loadSearch(term) {
    resultsLabel.textContent = `Results for "${term}"`;
    await fetchAndRender(
        `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(term)}`
    );
}

async function fetchAndRender(url) {
    showSkeletons();
    try {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`Request failed: ${resp.status}`);
        const data = await resp.json();
        renderMovies(data.results || []);
    } catch (err) {
        console.error(err);
        main.innerHTML = "";
        emptyState.hidden = false;
        emptyState.textContent = "Something went wrong loading movies. Please try again.";
    }
}

function showSkeletons(count = 10) {
    emptyState.hidden = true;
    main.innerHTML = "";
    for (let i = 0; i < count; i++) {
        const card = document.createElement("div");
        card.className = "skeleton";
        card.innerHTML = `<div class="skeleton-poster"></div>`;
        main.appendChild(card);
    }
}

function renderMovies(movies) {
    main.innerHTML = "";

    if (!movies.length) {
        emptyState.hidden = false;
        emptyState.textContent = "No tickets to print. Try a different title.";
        return;
    }

    emptyState.hidden = true;

    movies.forEach((movie) => {
        const { poster_path, title, vote_average, overview } = movie;

        const card = document.createElement("article");
        card.className = "movie";

        const img = document.createElement("img");
        img.src = poster_path ? IMG_PATH + poster_path : PLACEHOLDER_POSTER;
        img.alt = title ? `${title} poster` : "No poster available";
        img.loading = "lazy";

        const info = document.createElement("div");
        info.className = "movie-info";

        const heading = document.createElement("h3");
        heading.textContent = title || "Untitled";

        const rating = document.createElement("span");
        rating.className = `rating ${getRatingClass(vote_average)}`;
        rating.textContent = (vote_average ?? 0).toFixed(1);

        info.append(heading, rating);

        const overviewEl = document.createElement("div");
        overviewEl.className = "overview";
        const overviewHeading = document.createElement("h4");
        overviewHeading.textContent = "Overview";
        const overviewText = document.createElement("p");
        overviewText.textContent = overview || "No overview available.";
        overviewEl.append(overviewHeading, overviewText);

        card.append(img, info, overviewEl);
        main.appendChild(card);
    });
}

function getRatingClass(vote) {
    if (vote >= 8) return "green";
    if (vote >= 5) return "orange";
    return "red";
}
