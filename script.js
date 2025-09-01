const UNSPLASH_ACCESS_KEY = "MIQ2wHM4W07ucC2OZBc-MtJVsjtyMfKv3xuZzaCfuH0"
const UNSPLASH_API_URL = "https://api.unsplash.com/search/photos"

let currentPage = 1
let currentQuery = ""
let favorites = JSON.parse(localStorage.getItem("favorites")) || []

const searchInput = document.getElementById("search-input")
const searchBtn = document.getElementById("search-btn")
const loadMoreBtn = document.getElementById("load-more")
const resultsGallery = document.getElementById("results-gallery")
const favoritesGallery = document.getElementById("favorites-gallery")
const noFavoritesMsg = document.querySelector(".no-favorites")

searchBtn.addEventListener("click", () => {
  currentPage = 1
  searchPhotos()
})

searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    currentPage = 1
    searchPhotos()
  }
})

loadMoreBtn.addEventListener("click", () => {
  currentPage++
  searchPhotos(currentQuery, currentPage)
})

async function searchPhotos(query = searchInput.value.trim(), page = 1) {
  if (!query) return
  currentQuery = query
  if (page === 1) resultsGallery.innerHTML = ""

  try {
    const response = await fetch(`${UNSPLASH_API_URL}?query=${query}&page=${page}&per_page=12&client_id=${UNSPLASH_ACCESS_KEY}`)
    const data = await response.json()

    if (data.results.length > 0) {
      displayPhotos(data.results, resultsGallery)
      loadMoreBtn.classList.remove("hidden")
    } else {
      if (page === 1) resultsGallery.innerHTML = "<p>No results found</p>"
      loadMoreBtn.classList.add("hidden")
    }
  } catch {
    resultsGallery.innerHTML = "<p>Error loading photos</p>"
  }
}

function displayPhotos(photos, container) {
  photos.forEach((photo) => {
    const isFavorited = favorites.some(fav => fav.id === photo.id)
    const photoCard = document.createElement("div")
    photoCard.className = "photo-card"

    const imageUrl = photo.urls ? photo.urls.regular : photo.url
    const imageAlt = photo.alt_description || photo.alt || ""

    photoCard.innerHTML = `
      <img src="${imageUrl}" alt="${imageAlt}">
      <button class="favorite-btn ${isFavorited ? "favorited" : ""}" data-id="${photo.id}">
        ${isFavorited ? "♥" : "♡"}
      </button>
    `
    photoCard.querySelector(".favorite-btn").addEventListener("click", toggleFavorite)
    container.appendChild(photoCard)
  })
}

function toggleFavorite(e) {
  const btn = e.target
  const photoCard = btn.closest(".photo-card")
  const img = photoCard.querySelector("img")
  const photoId = btn.getAttribute("data-id")
  const photoData = { id: photoId, url: img.src, alt: img.alt }
  const index = favorites.findIndex(fav => fav.id === photoId)

  if (index === -1) {
    favorites.push(photoData)
    btn.classList.add("favorited")
    btn.innerHTML = "♥"
  } else {
    favorites.splice(index, 1)
    btn.classList.remove("favorited")
    btn.innerHTML = "♡"
  }

  localStorage.setItem("favorites", JSON.stringify(favorites))
  if (document.getElementById("favorites-tab").classList.contains("active")) {
    displayFavorites()
  }
}

function displayFavorites() {
  favoritesGallery.innerHTML = ""
  if (favorites.length === 0) {
    noFavoritesMsg.style.display = "block"
    return
  }
  noFavoritesMsg.style.display = "none"
  displayPhotos(favorites, favoritesGallery)
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    const tabId = tab.getAttribute("data-tab")
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"))
    tab.classList.add("active")
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"))
    document.getElementById(tabId).classList.add("active")
    if (tabId === "favorites-tab") displayFavorites()
  })
})
