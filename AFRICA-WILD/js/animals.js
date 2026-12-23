// Hayvonlar bilan ishlash
let allAnimals = [];
let allCategories = [];

async function loadAnimals() {
  try {
    const res = await fetch('data/animals.json');
    allAnimals = await res.json();
  } catch (e) {
    // Fallback: localStorage dan
    allAnimals = JSON.parse(localStorage.getItem('aw_animals') || '[]');
  }
  return allAnimals;
}

async function loadCategories() {
  try {
    const res = await fetch('data/categories.json');
    allCategories = await res.json();
  } catch (e) {
    allCategories = JSON.parse(localStorage.getItem('aw_categories') || '[]');
  }
  return allCategories;
}

function getAnimalById(id) {
  return allAnimals.find(a => a.id === parseInt(id));
}

// Hayvon kartochkasi HTML
function animalCardHTML(a) {
  const favs = JSON.parse(localStorage.getItem('aw_favorites') || '[]');
  const isFav = favs.includes(a.id);
  const statusClass = (a.conservation || 'lc').toLowerCase();
  return `
    <div class="animal-card reveal" data-id="${a.id}">
      <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${a.id}" title="${t('add_fav')}">
        ${isFav ? '❤️' : '🤍'}
      </button>
      <div class="animal-card-img">
        <img src="${a.image}" alt="${a.name_uz}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300/1a3a15/c9a84c?text=${encodeURIComponent(a.name_uz)}'">
        <span class="animal-badge ${statusClass}">${a.conservation || 'LC'}</span>
      </div>
      <div class="animal-card-body">
        <h3>${a.name_uz}</h3>
        <div class="scientific">${a.scientific}</div>
        <div class="animal-meta">
          <span>🏃 ${a.speed} km/soat</span>
          <span>⚖️ ${a.weight}</span>
        </div>
      </div>
    </div>
  `;
}

// Kartochkalarni render qilish
function renderAnimalsGrid(containerId, list) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!list.length) {
    el.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="icon">🔍</div>
        <h3>${t('no_results')}</h3>
        <p>${t('no_results_desc')}</p>
      </div>`;
    return;
  }
  el.innerHTML = list.map(animalCardHTML).join('');
  bindCardEvents(el);
  initReveal();
}

function bindCardEvents(container) {
  container.querySelectorAll('.animal-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.fav-btn')) return;
      const id = card.dataset.id;
      window.location.href = `animal-detail.html?id=${id}`;
    });
  });
  container.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(parseInt(btn.dataset.fav));
    });
  });
}