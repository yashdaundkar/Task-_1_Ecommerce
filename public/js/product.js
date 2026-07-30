// product.js — product detail page logic

function getProductId() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get('id'));
}

function renderProduct(p) {
  const main = document.getElementById('productMain');
  const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  const outOfStock = p.stock === 0;

  main.innerHTML = `
    <div class="product-detail">
      <div class="gallery">
        <img src="${p.image}" alt="${p.name}">
      </div>
      <div class="pd-info">
        <div class="pd-category">${p.category}</div>
        <h1 class="pd-title">${p.name}</h1>
        <div class="pd-rating">${stars} <span style="color:var(--ink-soft); font-weight:400;">(${p.rating})</span></div>
        <div class="pd-price price">${formatMoney(p.price)}</div>
        <p class="pd-desc">${p.description}</p>

        <div class="qty-row">
          <div class="qty-stepper">
            <button type="button" id="qtyMinus">−</button>
            <input type="text" id="qtyInput" value="1" inputmode="numeric">
            <button type="button" id="qtyPlus">+</button>
          </div>
          <span class="stock-note ${p.stock <= 5 && p.stock > 0 ? 'low' : ''}">
            ${outOfStock ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left in stock` : `${p.stock} in stock`}
          </span>
        </div>

        <div class="pd-actions">
          <button class="btn btn-primary" id="addToCartBtn" ${outOfStock ? 'disabled' : ''}>Add to cart</button>
          <a href="/cart.html" class="btn btn-outline">View cart</a>
        </div>
      </div>
    </div>
  `;

  const qtyInput = document.getElementById('qtyInput');
  document.getElementById('qtyMinus').addEventListener('click', () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
  });
  document.getElementById('qtyPlus').addEventListener('click', () => {
    qtyInput.value = Math.min(p.stock, Number(qtyInput.value) + 1);
  });

  const addBtn = document.getElementById('addToCartBtn');
  if (addBtn) {
    addBtn.addEventListener('click', async () => {
      const qty = Number(qtyInput.value) || 1;
      await api('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: p.id, quantity: qty }),
      });
      showToast('Added to cart');
      refreshCartCount();
    });
  }
}

async function init() {
  const id = getProductId();
  if (!id) {
    document.getElementById('productMain').innerHTML = '<p>Product not found.</p>';
    return;
  }
  try {
    const product = await api(`/api/products/${id}`);
    renderProduct(product);
  } catch (e) {
    document.getElementById('productMain').innerHTML = `<div class="empty-state"><h3>Product not found</h3><a href="/index.html" class="btn btn-outline">Back to shop</a></div>`;
  }
}

init();
