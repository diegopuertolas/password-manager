import Api from './api.js';

const apiService = new Api();

// DOM - Categories & Modal
const ul = document.getElementById('categories-list');
const btnAddCategory = document.getElementById('btn-add-category');
const categoryDialog = document.getElementById('category-dialog');
const btnCancelCategory = document.getElementById('btn-cancel-category');
const categoryForm = document.getElementById('category-form');
const categoryNameInput = document.getElementById('category-name');
const categoryIconSelect = document.getElementById('category-icon');
const categoryError = document.getElementById('category-error');
const searchCategoriesInput = document.getElementById('search-categories');

// DOM - Sites
const sitesList = document.getElementById('sites-list');
const btnAddSite = document.getElementById('btn-add-site');
const searchSitesInput = document.getElementById('search-sites');

let selectedCategoryId = null;
let selectedCategoryName = '';
let isDeleting = false;
let allCategories = [];
let currentSites = [];

// Helpers
async function confirmDelete(itemName) {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `${itemName} will be eliminated.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: 'red',
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel'
  });
  return result.isConfirmed;
}

function validateCategoryName() {
  const name = categoryNameInput.value.trim();

  if (name.length < 3) {
    categoryNameInput.classList.add('input-error');
    categoryError.textContent = 'The name must be at least 3 characters long.';
    return false;
  }

  categoryNameInput.classList.remove('input-error');
  categoryError.textContent = '';
  return true;
}

// Categories
async function renderCategories() {
  try {
    allCategories = await apiService.getAllCategories();
    searchCategoriesInput.value = '';
    drawCategories(allCategories);
  } catch (error) {
    console.error(`Error rendering categories: ${error}`);
  }
}

function drawCategories(categories) {
  ul.innerHTML = '';

  if (categories.length === 0) {
    ul.innerHTML = '<li class="empty-table">No categories found</li>';
    return;
  }

  categories.forEach(category => {
    const li = document.createElement('li');
    li.className = 'category';

    const icon = category.icon || '📁';

    if (category.id === selectedCategoryId) {
      li.classList.add('category--active');
    }

    li.innerHTML = `
      <div class="category-container">
        <div class="category-container__info">
          <span>${icon}</span>
          <span>${category.name}</span>
        </div>
        <button class="bin-icon">
          <img src="./assets/bin-icon.svg" alt="Delete category icon" class="action-btn btn-delete" width="17px" height="17px">
        </button>
      </div>
    `;

    li.addEventListener('click', () => {
      const currentActive = ul.querySelector('.category--active');
      if (currentActive) currentActive.classList.remove('category--active');

      li.classList.add('category--active');

      selectedCategoryId = category.id;
      selectedCategoryName = category.name;
      renderSites(category.id);
    });

    const deleteBtn = li.querySelector('.bin-icon');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleDeleteCategory(category.id, category.name);
    });

    ul.appendChild(li);
  });
}

async function handleDeleteCategory(id, name) {
  if (isDeleting) return;
  isDeleting = true;

  try {
    const confirmed = await confirmDelete(name);
    if (!confirmed) return;

    const deleted = await apiService.deleteCategory(id);
    if (deleted) {
      if (selectedCategoryId === id) {
        selectedCategoryId = null;
        selectedCategoryName = '';
        currentSites = [];
        sitesList.innerHTML = '';
        searchSitesInput.value = '';
      }
      await renderCategories();
    }
  } catch (error) {
    console.error(`Error deleting category: ${error}`);
  } finally {
    isDeleting = false;
  }
}

// Sites
async function renderSites(categoryId) {
  try {
    currentSites = await apiService.getSites(categoryId);
    searchSitesInput.value = '';
    drawSites(currentSites);
  } catch (error) {
    console.error(`Error rendering sites: ${error}`);
  }
}

function drawSites(sites) {
  sitesList.innerHTML = '';

  if (sites.length === 0) {
    sitesList.innerHTML = `
      <tr>
        <td colspan="5" class="empty-table">No sites available</td>
      </tr>
    `;
    return;
  }

  sites.forEach(site => {
    const tr = document.createElement('tr');
    const date = new Date(site.createdAt).toLocaleDateString('es-ES');
    const hiddenPassword = '*'.repeat(site.password.length);

    tr.innerHTML = `
      <td>${site.name}</td>
      <td>${site.user}</td>
      <td class="password-cell">${hiddenPassword}</td>
      <td>${date}</td>
      <td class="actions-cell">
        <img src="./assets/web-icon.svg" alt="Go to website icon" class="action-btn btn-open">
        <img src="./assets/bin-icon.svg" alt="Delete site icon" class="action-btn btn-delete">
      </td>
    `;

    const passwordCell = tr.querySelector('.password-cell');
    let isPasswordVisible = false;

    passwordCell.addEventListener('click', () => {
      isPasswordVisible = !isPasswordVisible;
      passwordCell.textContent = isPasswordVisible ? site.password : hiddenPassword;
    });

    const openUrlBtn = tr.querySelector('.btn-open');
    openUrlBtn.addEventListener('click', () => {
      if (!site.url) return;

      const hasProtocol = site.url.startsWith('http://') || site.url.startsWith('https://');
      const url = hasProtocol ? site.url : `https://${site.url}`;
      window.open(url, '_blank');
    });

    const deleteBtn = tr.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', () => handleDeleteSite(site.id, site.name));

    sitesList.appendChild(tr);
  });
}

async function handleDeleteSite(id, name) {
  if (isDeleting) return;
  isDeleting = true;

  try {
    const confirmed = await confirmDelete(name);
    if (!confirmed) return;

    const deleted = await apiService.deleteSite(id);
    if (deleted) {
      await renderSites(selectedCategoryId);
    }
  } catch (error) {
    console.error(`Error deleting site: ${error}`);
  } finally {
    isDeleting = false;
  }
}

// Event Listeners
// Categories & Modal
btnAddCategory.addEventListener('click', () => {
  categoryForm.reset();
  categoryNameInput.classList.remove('input-error');
  categoryError.textContent = '';
  categoryDialog.showModal();
});

btnCancelCategory.addEventListener('click', () => {
  categoryDialog.close();
});

categoryNameInput.addEventListener('blur', validateCategoryName);

categoryForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = categoryNameInput.value.trim();
  const icon = categoryIconSelect.value;

  if (!validateCategoryName()) return;

  try {
    const created = await apiService.createCategory(name, icon);
    if (created) {
      categoryDialog.close();
      renderCategories();
    }
  } catch (error) {
    console.error(`Error creating category: ${error}`);
  }
});

// Sites
btnAddSite.addEventListener('click', () => {
  if (!selectedCategoryId) {
    Swal.fire({
      icon: 'info',
      title: 'No category selected',
      text: 'Please select a category before adding a site.'
    });
    return;
  }

  const params = new URLSearchParams({
    categoryId: selectedCategoryId,
    categoryName: selectedCategoryName
  });
  window.location.href = `add-site.html?${params.toString()}`;
});

// Search
searchCategoriesInput.addEventListener('input', () => {
  const query = searchCategoriesInput.value.trim().toLowerCase();

  const filteredCategories = allCategories.filter(category =>
    category.name.toLowerCase().includes(query)
  );
  drawCategories(filteredCategories);
});

searchSitesInput.addEventListener('input', () => {
  if (!selectedCategoryId) return;

  const query = searchSitesInput.value.trim().toLowerCase();

  const filteredSites = currentSites.filter(site =>
    site.name.toLowerCase().includes(query)
  );
  drawSites(filteredSites);
});

// Init
renderCategories();