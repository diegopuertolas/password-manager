import Api from './api.js';

const apiService = new Api();

// URL Params
const params = new URLSearchParams(window.location.search);
const categoryId = params.get('categoryId');
const categoryName = params.get('categoryName');

// DOM - Header
const addSiteTitle = document.getElementById('add-site-title');

// DOM - Form & Inputs
const siteForm = document.getElementById('site-form');
const nameInput = document.getElementById('site-name');
const urlInput = document.getElementById('site-url');
const userInput = document.getElementById('site-user');
const passwordInput = document.getElementById('site-password');
const descriptionInput = document.getElementById('site-description');

// DOM - Validation Errors
const nameError = document.getElementById('name-error');
const userError = document.getElementById('user-error');
const passwordError = document.getElementById('password-error');

// DOM - Buttons & Icons
const btnGeneratePassword = document.getElementById('generate-password-btn');
const btnTogglePassword = document.getElementById('toggle-password-btn');
const togglePasswordIcon = document.getElementById('toggle-password-icon');
const btnCancel = document.getElementById('btn-cancel');

// Functions
function generatePassword() {
  const length = 8;

  const numbers = '0123456789';
  const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
  const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const symbols = '.,;-_!¡?¿()@#$%&*';

  const allChars = numbers + lowerChars + upperChars + symbols;

  let password = '';
  let isValid = false;

  while (!isValid) {
    password = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * allChars.length);
      password += allChars[randomIndex];
    }
    
    /*
    const chars = [...password];
    const hasNumber = chars.some(c => numbers.includes(c));
    const hasLower = chars.some(c => lowerChars.includes(c));
    const hasUpper = chars.some(c => upperChars.includes(c));
    const hasSymbol = chars.some(c => symbols.includes(c));
    */

    const hasNumber = /[0-9]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasSymbol = /[^a-zA-Z0-9]/.test(password);

    isValid = hasNumber && hasLower && hasUpper && hasSymbol;
  }

  return password;
}

function validateField(input, errorEl, minLength, message) {
  const value = input.value.trim();

  if (value.length < minLength) {
    input.classList.add('input-error');
    errorEl.textContent = message;
    return false;
  }

  input.classList.remove('input-error');
  errorEl.textContent = '';
  return true;
}

// Event Listeners
// Password Actions
btnGeneratePassword.addEventListener('click', () => {
  passwordInput.value = generatePassword();
  validateField(passwordInput, passwordError, 8, 'The password must be at least 8 characters long.');
});

btnTogglePassword.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';

  passwordInput.type = isHidden ? 'text' : 'password';

  togglePasswordIcon.src = isHidden ? './assets/eye-disable.svg' : './assets/eye.svg';
  togglePasswordIcon.alt = isHidden ? 'Hide Password' : 'Show Password';
});

// Field Validations (blur)
nameInput.addEventListener('blur', () => {
  validateField(nameInput, nameError, 3, 'The name must be at least 3 characters long.');
});

userInput.addEventListener('blur', () => {
  validateField(userInput, userError, 3, 'The user must be at least 3 characters long.');
});

passwordInput.addEventListener('blur', () => {
  validateField(passwordInput, passwordError, 8, 'The password must be at least 8 characters long.');
});

// Form Actions
siteForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const url = urlInput.value.trim();
  const user = userInput.value.trim();
  const password = passwordInput.value.trim();
  const description = descriptionInput.value.trim();

  const isNameValid = validateField(nameInput, nameError, 3, 'The name must be at least 3 characters long.');
  const isUserValid = validateField(userInput, userError, 3, 'The user must be at least 3 characters long.');
  const isPassValid = validateField(passwordInput, passwordError, 8, 'The password must be at least 8 characters long.');

  if (!isNameValid || !isUserValid || !isPassValid) return;

  const newSite = {
    name,
    url,
    user,
    password,
    description
  };

  try {
    const created = await apiService.createSite(categoryId, newSite);
    if (created) {
      window.location.href = 'index.html';
    }
  } catch (error) {
    console.error(`Error creating site: ${error}`);
  }
});

btnCancel.addEventListener('click', () => {
  window.location.href = 'index.html';
});

// Init
if (!categoryId) {
  window.location.href = 'index.html';
}

if (categoryName) {
  addSiteTitle.textContent = `Pass Saver · Adding site to ${categoryName}`;
}