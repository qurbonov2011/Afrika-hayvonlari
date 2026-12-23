// Sevimlilar
function getFavorites() {
  return JSON.parse(localStorage.getItem('aw_favorites') || '[]');
}
function saveFavorites(list) {
  localStorage.setItem('aw_favorites', JSON.stringify(list));
  updateFavCount();
}
function toggleFavorite(id) {
  let favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx > -1) {
    favs.splice(idx, 1);
    showToast(t('toast_fav_removed'));
  } else {
    favs.push(id);
    showToast(t('toast_fav_added'));
  }
  saveFavorites(favs);
  // UI ni yangilash
  document.querySelectorAll(`.fav-btn[data-fav="${id}"]`).forEach(btn => {
    const active = favs.includes(id);
    btn.classList.toggle('active', active);
    btn.textContent = active ? '❤️' : '🤍';
  });
}