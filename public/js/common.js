// common.js — shared helpers loaded on every page

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && data.error) || 'Something went wrong.');
  }
  return data;
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function formatMoney(n) {
  return Number(n).toLocaleString('en-IN');
}

async function refreshCartCount() {
  try {
    const cart = await api('/api/cart');
    const el = document.getElementById('cartCount');
    if (el) el.textContent = cart.itemCount;
  } catch (e) {
    /* ignore */
  }
}

async function refreshAuthNav() {
  try {
    const user = await api('/api/auth/me');
    const authSlot = document.getElementById('authSlot');
    if (!authSlot) return;
    if (user) {
      authSlot.innerHTML = `
        <a href="/orders.html" class="account-link">Hi, ${user.name.split(' ')[0]}</a>
        <a href="#" id="logoutLink" class="account-link">Log out</a>
      `;
      document.getElementById('logoutLink').addEventListener('click', async (e) => {
        e.preventDefault();
        await api('/api/auth/logout', { method: 'POST' });
        window.location.href = '/index.html';
      });
    } else {
      authSlot.innerHTML = `<a href="/login.html" class="account-link">Log in</a>`;
    }
  } catch (e) {
    /* ignore */
  }
}

function wireSearch() {
  const form = document.getElementById('navSearchForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('navSearchInput').value.trim();
    window.location.href = `/index.html?search=${encodeURIComponent(q)}`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  refreshCartCount();
  refreshAuthNav();
  wireSearch();
});
