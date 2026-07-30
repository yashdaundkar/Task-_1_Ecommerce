// index.js — product listing page logic

let allCategories = [];
let activeCategory = 'All';

function cardTemplate(p) {
  const lowStock = p.stock > 0 && p.stock <= 5;
  const outOfStock = p.stock === 0;
  return `
    <div class="tag-card">
      <a class="thumb-link" href="/product.html?id=${p.id}">
        <img class="thumb" src="${p.image}" alt="${p.name}">
      </a>
      <div class="tag-body">
        <div class="tag-category">${p.category}</div>
        <h3><a href="/product.html?id=${p.id}">${p.name}</a></h3>
        <div class="tag-bottom">
          <span class="price">${formatMoney(p.price)}</span>
          <button class="add-btn" title="Add to cart" data-id="${p.id}" ${outOfStock ? 'disabled' : ''}>+</button>
        </div>
        <div class="stock-note ${lowStock ? 'low' : ''}">
          ${outOfStock ? 'Out of stock' : lowStock ? `Only ${p.stock} left` : `${p.stock} in stock`}
        </div>
      </div>
    </div>
  `;
}

function renderChips() {
  const chipRow = document.getElementById('categoryChips');
  const cats = ['All', ...allCategories];
  chipRow.innerHTML = cats
    .map(
      (c) =>
        `<button class="chip ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`
    )
    .join('');

  chipRow.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      loadProducts();
      renderChips();
    });
  });
}

async function loadProducts() {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '<p>Loading products…</p>';

  const params = new URLSearchParams(window.location.search);
  const search = params.get('search') || '';

  const query = new URLSearchParams();
  if (activeCategory && activeCategory !== 'All') query.set('category', activeCategory);
  if (search) query.set('search', search);

  const products = await api(`/api/products?${query.toString()}`);

  if (products.length === 0) {
    grid.innerHTML = `<div class="empty-state"><h3>No products found</h3><p>Try a different search or category.</p></div>`;
    return;
  }

  grid.innerHTML = products.map(cardTemplate).join('');

  grid.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id);
      await api('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });
      showToast('Added to cart');
      refreshCartCount();
    });
  });
}

async function init() {
  allCategories = await api('/api/products/categories');
  renderChips();
  await loadProducts();
}

init();
