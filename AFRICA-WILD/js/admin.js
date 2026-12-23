// Admin panel logikasi
function isAdminLoggedIn() {
  return localStorage.getItem('aw_admin_logged') === 'true';
}
function requireAdmin() {
  if (!isAdminLoggedIn()) {
    window.location.href = 'login.html';
  }
}
function adminLogin(username, password) {
  if (username === 'admin' && password === 'admin123') {
    localStorage.setItem('aw_admin_logged', 'true');
    return true;
  }
  return false;
}
function adminLogout() {
  localStorage.removeItem('aw_admin_logged');
  window.location.href = 'login.html';
}

// Animals CRUD
function getAdminAnimals() {
  return JSON.parse(localStorage.getItem('aw_animals') || '[]');
}
function saveAdminAnimals(list) {
  localStorage.setItem('aw_animals', JSON.stringify(list));
}
function addAnimal(animal) {
  const list = getAdminAnimals();
  animal.id = list.length ? Math.max(...list.map(a => a.id)) + 1 : 1;
  list.push(animal);
  saveAdminAnimals(list);
}
function updateAnimal(id, data) {
  const list = getAdminAnimals();
  const idx = list.findIndex(a => a.id === id);
  if (idx > -1) {
    list[idx] = { ...list[idx], ...data };
    saveAdminAnimals(list);
  }
}
function deleteAnimal(id) {
  const list = getAdminAnimals().filter(a => a.id !== id);
  saveAdminAnimals(list);
}