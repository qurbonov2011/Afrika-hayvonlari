// Qidiruv va filtr
function initSearch() {
  const searchInput = document.getElementById('searchInput');
  const catFilter = document.getElementById('catFilter');
  const habFilter = document.getElementById('habFilter');
  const dietFilter = document.getElementById('dietFilter');
  const statusFilter = document.getElementById('statusFilter');
  const sortSelect = document.getElementById('sortSelect');
  const grid = document.getElementById('animalsGrid');

  if (!grid) return;

  function applyFilters() {
    let list = [...allAnimals];
    const q = (searchInput?.value || '').toLowerCase().trim();
    if (q) {
      list = list.filter(a =>
        a.name_uz.toLowerCase().includes(q) ||
        a.name_en.toLowerCase().includes(q) ||
        a.scientific.toLowerCase().includes(q)
      );
    }
    if (catFilter?.value) list = list.filter(a => a.category === catFilter.value);
    if (habFilter?.value) list = list.filter(a => a.habitat === habFilter.value);
    if (dietFilter?.value) list = list.filter(a => a.diet.toLowerCase().includes(dietFilter.value.toLowerCase()));
    if (statusFilter?.value) list = list.filter(a => a.conservation === statusFilter.value);

    const sort = sortSelect?.value || 'az';
    if (sort === 'speed') list.sort((a, b) => b.speed - a.speed);
    else if (sort === 'az') list.sort((a, b) => a.name_uz.localeCompare(b.name_uz));
    else if (sort === 'za') list.sort((a, b) => b.name_uz.localeCompare(a.name_uz));

    renderAnimalsGrid('animalsGrid', list);
  }

  [searchInput, catFilter, habFilter, dietFilter, statusFilter, sortSelect].forEach(el => {
    if (el) el.addEventListener('input', applyFilters);
  });
  applyFilters();
}