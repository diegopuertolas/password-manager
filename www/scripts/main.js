import Api from './api.js';

const apiService = new Api();

const ul = document.getElementById('categories-list');
const btnAddCategory = document.getElementById('btn-add-category');
const categoryDialog = document.getElementById('category-dialog');
const btnCancelCategory = document.getElementById('btn-cancel-category');
const categoryForm = document.getElementById('category-form');
const categoryNameInput = document.getElementById('category-name');
const categoryError = document.getElementById('category-error');
const sitesList = document.getElementById('sites-list');
const btnAddSite = document.getElementById('btn-add-site');
const categoryIconSelect = document.getElementById('category-icon');

let selectedCategoryId = null;
let selectedCategoryName = '';
let isDeleting = false;

async function renderCategories() {
  try {
    const categories = await apiService.getAllCategories();

    ul.innerHTML = '';
    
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
            <img src="../assets/bin-icon.svg" alt="Icono de borrar site" class="action-btn btn-delete" width="17px" height="17px">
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
      })
      
      const deleteBtn = li.querySelector('.bin-icon');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleDeleteCategory(category.id, category.name);
      });

      ul.appendChild(li);
    });
  } catch (error) {
    console.error(`Error al cargar las categorias: ${error}`);
  }
}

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
        sitesList.innerHTML = '';
      }
      await renderCategories();
    }
  } catch (error) {
    console.error(`Error deleting category: ${error}`)
  } finally {
    isDeleting = false;
  }
}

btnAddCategory.addEventListener('click', () => {
  categoryForm.reset();
  categoryNameInput.classList.remove('input-error');
  categoryError.textContent = '';
  categoryDialog.showModal();
});

btnAddSite.addEventListener('click', () => {
  if (!selectedCategoryId) {
    alert('Please, select a category if you want to create a site.')
    return;
  }

  const params = new URLSearchParams({
    categoryId: selectedCategoryId,
    categoryName: selectedCategoryName
  })
  window.location.href = `add-site.html?${params.toString()}`;
})

btnCancelCategory.addEventListener('click', () => {
  categoryDialog.close();
});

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
})

async function renderSites(categoryId) {
  try {
    const sites = await apiService.getSites(categoryId);

    sitesList.innerHTML = '';

    if (sites.length === 0) {
      sitesList.innerHTML = `
        <tr>
          <td colspan="4" class="empty-table" >No sites available</td>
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
          <img src="../assets/web-icon.svg" alt="Icono de ir a la web" class="action-btn btn-open">
          <img src="../assets/bin-icon.svg" alt="Icono de borrar site" class="action-btn btn-delete">
          <img src="../assets/edit-icon.svg" alt="Icono de editar site" class="action-btn btn-edit">
        </td>      
      `;

      const passwordCell = tr.querySelector('.password-cell');
      let isPasswordVisible = false; 
      
      passwordCell.addEventListener('click', () => {
        isPasswordVisible = !isPasswordVisible;
        passwordCell.textContent = isPasswordVisible ? site.password : hiddenPassword;
      })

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

  } catch (error) {
    console.error(`Error rendering sites: ${error}`)
  }
}

async function handleDeleteSite(id, name) {
  if (isDeleting) return;
  isDeleting = true;
  
  try {
    const confirmed = await confirmDelete(name)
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

categoryNameInput.addEventListener('blur', validateCategoryName);

renderCategories();