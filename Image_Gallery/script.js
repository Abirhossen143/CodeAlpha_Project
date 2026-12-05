
const ACCESS_KEY = '74Tt-5wtGwUAp4dOVsKxVeeMZfgdGaRVdQq8852-9JM';

let slideImages = [];
let currentIndex = 0;

async function fetchSliderImages() {
  const keyword = 'nature,landscapes';
  const params = new URLSearchParams({
    query: keyword,
    orientation: 'landscape',
    per_page: '5',
    client_id: ACCESS_KEY
  });
  const url = `https://api.unsplash.com/search/photos?${params}`;

  try {
    const response = await fetch(url, { headers: { 'Accept-Version': 'v1' } });
    if (!response.ok) {
      throw new Error(`Unsplash request failed (${response.status} ${response.statusText})`);
    }

    const data = await response.json();

    slideImages = data.results
      .map(photo => photo.urls.regular)
      .filter(Boolean);

    if (slideImages.length > 0) {
      updateHeroBackground();
      return;
    }

    throw new Error('Unsplash returned no images');
  } catch (error) {
    console.error('Error loading slider items:', error);
    slideImages = [
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1920&q=80',
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1920&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80'
    ];
    updateHeroBackground();
  }
}

function updateHeroBackground() {
  const heroElement = document.getElementById('hero');
  if (!heroElement || slideImages.length === 0) return;

  heroElement.style.backgroundImage = `url('${slideImages[currentIndex]}')`;
}

function setupSlider() {
  const heroElement = document.getElementById('hero');
  if (!heroElement) return;

  const nextButton = document.getElementById('next-btn');
  const previousButton = document.getElementById('prev-btn');

  if (!nextButton || !previousButton) {
    console.error('Slider navigation buttons were not found.');
    return;
  }

  nextButton.addEventListener('click', () => {
    if (slideImages.length === 0) return;
    currentIndex = (currentIndex + 1) % slideImages.length;
    updateHeroBackground();
  });

  previousButton.addEventListener('click', () => {
    if (slideImages.length === 0) return;
    currentIndex = (currentIndex - 1 + slideImages.length) % slideImages.length;
    updateHeroBackground();
  });

  fetchSliderImages();
}

function setupNavbarFilter() {
  const filterButton = document.querySelector('.filter-btn');
  const filterPanel = document.getElementById('filter-panel');
  const filterForm = document.querySelector('.filter-form');
  const searchInput = document.getElementById('image-search');

  if (!filterButton || !filterPanel || !filterForm || !searchInput) return;

  const parentWindow = window.parent;
  const parentDocument = parentWindow.document;
  if (parentWindow !== window) {
    parentDocument.body.append(filterPanel);
  }

  function closeFilterPanel() {
    filterPanel.hidden = true;
    filterButton.setAttribute('aria-expanded', 'false');
  }

  function searchGallery(query) {
    const galleryFrame = parentDocument.getElementById('gallery-section');
    const galleryWindow = galleryFrame?.contentWindow;
    if (!galleryWindow || typeof galleryWindow.searchGallery !== 'function') {
      console.error('The image gallery is not ready to search.');
      return;
    }

    galleryWindow.searchGallery(query);
    closeFilterPanel();
  }

  filterButton.addEventListener('click', () => {
    const isOpening = filterPanel.hidden;
    filterPanel.hidden = !isOpening;
    filterButton.setAttribute('aria-expanded', String(isOpening));
    if (isOpening) searchInput.focus();
  });

  filterForm.addEventListener('submit', event => {
    event.preventDefault();
    searchGallery(searchInput.value.trim());
  });

  filterPanel.querySelectorAll('[data-query]').forEach(button => {
    button.addEventListener('click', () => {
      searchInput.value = button.dataset.query;
      searchGallery(button.dataset.query);
    });
  });

  parentDocument.addEventListener('click', event => {
    if (!filterPanel.hidden && !filterPanel.contains(event.target)) {
      closeFilterPanel();
    }
  });

  parentDocument.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeFilterPanel();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  setupSlider();
  setupNavbarFilter();
});
