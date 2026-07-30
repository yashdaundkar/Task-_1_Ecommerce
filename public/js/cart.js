// cart.js — cart page logic

function lineTemplate(item) {
  return `
    <div class="cart-line" data-id="${item.productId}">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h4><a href="/product.html?id=${item.productId}">${item.name}</a></h4>
        <div class="unit-price price">${formatMoney(item.price)} each</div>
      </div>
      <div class="line-qty">
        <button type="button" class="qty-dec">−</button>
        <span>${item.quantity}</span>
        <button type="button" class="qty-inc">+</button>
      </div>
      <div>
        <div class="line-subtotal price">${formatMoney(item.subtotal)}</div>
        <button type="button" class="line-remove">Remove</button>
      </div>
    </div>
  `;
}

async function updateQty(productId, quantity) {
  await api(`/api/cart/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
  await loadCart();
  refreshCartCount();
}

async function removeItem(productId) {
  await api(`/api/cart/${productId}`, { method: 'DELETE' });
  await loadCart();
  refreshCartCount();
}

async function loadCart() {
  const container = document.getElementById('cartContent');
  const cart = await api('/api/cart');

  if (cart.items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything to the shelf yet.</p>
        <a href="/index.html" class="btn btn-primary">Browse products</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="cart-layout">
      <div class="cart-lines">
        ${cart.items.map(lineTemplate).join('')}
      </div>
      <div class="summary-card">
        <h3>Order summary</h3>
        <div class="summary-row"><span>Items (${cart.itemCount})</span><span class="price">${formatMoney(cart.total)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${cart.total >= 1999 ? 'Free' : '₹99'}</span></div>
        <div class="summary-row total"><span>Total</span><span class="price">${formatMoney(cart.total >= 1999 ? cart.total : cart.total + 99)}</span></div>
        <a href="/checkout.html" class="btn btn-primary btn-block" style="margin-top:18px;">Proceed to checkout</a>
      </div>
    </div>
  `;

  container.querySelectorAll('.cart-line').forEach((line) => {
    const id = Number(line.dataset.id);
    const currentQty = () => Number(line.querySelector('.line-qty span').textContent);

    line.querySelector('.qty-inc').addEventListener('click', () => updateQty(id, currentQty() + 1));
    line.querySelector('.qty-dec').addEventListener('click', () => updateQty(id, Math.max(0, currentQty() - 1)));
    line.querySelector('.line-remove').addEventListener('click', () => removeItem(id));
  });
}

loadCart();
