const GALLERY_ACCESS_KEY = '74Tt-5wtGwUAp4dOVsKxVeeMZfgdGaRVdQq8852-9JM';
const fallbackPhotos = [
  ['photo-1500530855697-b586d89ba3ee', 'Mountain lake at sunset'],
  ['photo-1470770841072-f978cf4d019e', 'Mountain valley beneath a cloudy sky'],
  ['photo-1501785888041-af3ef285b470', 'A lake surrounded by mountains'],
  ['photo-1470252649378-9c29740c9fa8', 'Sunrise over a misty landscape'],
  ['photo-1441974231531-c6227db76b6e', 'Sunlight filtering through a forest'],
  ['photo-1470071459604-3b5ec3a7fe05', 'Misty hills at sunrise'],
  ['photo-1472396961693-142e6e269027', 'Wild deer in a green forest'],
  ['photo-1500534623283-312aade485b7', 'Rolling green hills'],
  ['photo-1464822759023-fed622ff2c3b', 'Snowy mountain peaks'],
  ['photo-1518837695005-2083093ee35b', 'Ocean waves beneath a blue sky'],
  ['photo-1507525428034-b723cf961d3e', 'Tropical beach and turquoise water'],
  ['photo-1511497584788-876760111969', 'A quiet forest trail'],
  ['photo-1500534314209-a25ddb2bd429', 'Desert landscape at golden hour'],
  ['photo-1469474968028-56623f02e42e', 'Sunlit mountain range'],
  ['photo-1519681393784-d120267933ba', 'Starry night above snowy mountains'],
  ['photo-1439853949127-fa647821eba0', 'Waterfall in a forest'],
  ['photo-1473116763249-2faaef81ccda', 'A peaceful lake and forest'],
  ['photo-1497250681960-ef046c08a56e', 'Green leaves in soft daylight'],
  ['photo-1500534314209-a25ddb2bd429', 'Warm light across desert dunes'],
  ['photo-1518837695005-2083093ee35b', 'Waves rolling onto the shore']
];

const gallery = document.getElementById('image-gallery');
const viewer = document.getElementById('image-viewer');
const viewerDocument = window.parent === window ? document : window.parent.document;
if (viewer.ownerDocument !== viewerDocument) {
  viewerDocument.body.append(viewer);
}
const viewerImage = viewer.querySelector('.viewer-image');
const viewerCount = viewer.querySelector('.viewer-count');
const photos = [];
let currentPhotoIndex = 0;
let touchStartX = null;
let searchRequestId = 0;

function makeImageUrl(photoId, width = 900) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=85`;
}

function notifyParentToResize() {
  if (window.parent === window) return;

  const section = document.querySelector('.gallery-section');
  const galleryFrame = window.parent.document.getElementById('gallery-section');
  if (galleryFrame) {
    const height = Math.ceil(Math.max(
      section.scrollHeight,
      section.getBoundingClientRect().height,
      document.documentElement.scrollHeight
    ));
    if (galleryFrame.style.height !== `${height}px`) {
      galleryFrame.style.height = `${height}px`;
    }
  }
}

function renderPhotos(items) {
  gallery.replaceChildren();

  items.forEach((photo, index) => {
    photos.push(photo);

    const button = document.createElement('button');
    button.className = 'gallery-card';
    button.type = 'button';
    button.setAttribute('aria-label', `View image: ${photo.description}`);

    const image = document.createElement('img');
    image.src = photo.thumbnail;
    image.alt = photo.description;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('load', notifyParentToResize, { once: true });

    button.append(image);
    button.addEventListener('click', () => openViewer(index));
    gallery.append(button);
  });

  notifyParentToResize();
}

function openViewer(index) {
  currentPhotoIndex = index;
  updateViewer();
  viewer.showModal();
}

function updateViewer() {
  const photo = photos[currentPhotoIndex];
  viewerImage.src = photo.full;
  viewerImage.alt = photo.description;
  viewerCount.textContent = `${currentPhotoIndex + 1} / ${photos.length}`;
  viewer.querySelector('.viewer-caption').textContent = photo.description;
}

function showAdjacentPhoto(direction) {
  currentPhotoIndex = (currentPhotoIndex + direction + photos.length) % photos.length;
  updateViewer();
}

async function fetchGalleryPhotos(query) {
  const params = new URLSearchParams({
    query,
    orientation: 'portrait',
    per_page: '30',
    client_id: GALLERY_ACCESS_KEY
  });
  const response = await fetch(`https://api.unsplash.com/search/photos?${params}`, {
    headers: { 'Accept-Version': 'v1' }
  });

  if (!response.ok) {
    throw new Error(`Unsplash request failed (${response.status} ${response.statusText})`);
  }

  const data = await response.json();
  return data.results
    .filter(photo => photo.urls?.regular)
    .map(photo => ({
      thumbnail: photo.urls.small || photo.urls.regular,
      full: photo.urls.regular,
      description: photo.alt_description || photo.description || query
    }));
}

async function searchGallery(query) {
  const requestId = ++searchRequestId;
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return;

  gallery.replaceChildren();
  const status = document.createElement('p');
  status.className = 'gallery-status';
  status.textContent = `Searching for “${normalizedQuery}”…`;
  gallery.append(status);

  try {
    const results = await fetchGalleryPhotos(normalizedQuery);

    if (requestId !== searchRequestId) return;
    if (results.length === 0) {
      gallery.replaceChildren();
      const message = document.createElement('p');
      message.className = 'gallery-status';
      message.textContent = `No images found for “${normalizedQuery}”. Try another search.`;
      gallery.append(message);
      notifyParentToResize();
      return;
    }

    photos.length = 0;
    renderPhotos(results);
  } catch (error) {
    if (requestId !== searchRequestId) return;
    console.error(`Error searching gallery for "${normalizedQuery}":`, error);
    gallery.replaceChildren();
    const message = document.createElement('p');
    message.className = 'gallery-status';
    message.textContent = 'Could not load images. Please try another search.';
    gallery.append(message);
    notifyParentToResize();
  }
}

async function loadPhotos() {
  const requestId = searchRequestId;

  try {
    const results = await fetchGalleryPhotos('nature landscape travel');

    if (results.length === 0) throw new Error('Unsplash returned no images');
    if (requestId !== searchRequestId) return;

    photos.length = 0;
    renderPhotos(results);
  } catch (error) {
    if (requestId !== searchRequestId) return;
    console.error('Error loading gallery images:', error);
    photos.length = 0;
    renderPhotos(fallbackPhotos.map(([id, description]) => ({
      thumbnail: makeImageUrl(id, 600),
      full: makeImageUrl(id, 1800),
      description
    })));
  }
}

window.searchGallery = searchGallery;
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.querySelector('.viewer-previous').addEventListener('click', () => showAdjacentPhoto(-1));
viewer.querySelector('.viewer-next').addEventListener('click', () => showAdjacentPhoto(1));
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    showAdjacentPhoto(-1);
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    showAdjacentPhoto(1);
  }
});
viewer.addEventListener('touchstart', event => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
viewer.addEventListener('touchend', event => {
  if (touchStartX === null) return;

  const swipeDistance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(swipeDistance) > 50) showAdjacentPhoto(swipeDistance > 0 ? -1 : 1);
  touchStartX = null;
}, { passive: true });
window.addEventListener('resize', notifyParentToResize);
const galleryResizeObserver = new ResizeObserver(notifyParentToResize);
galleryResizeObserver.observe(document.querySelector('.gallery-section'));
galleryResizeObserver.observe(gallery);

loadPhotos();
