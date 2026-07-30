// checkout.js — checkout page logic

async function loadSummary() {
  const summary = document.getElementById('checkoutSummary');
  const cart = await api('/api/cart');

  if (cart.items.length === 0) {
    document.getElementById('checkoutContent').innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Add something to the shelf before checking out.</p>
        <a href="/index.html" class="btn btn-primary">Browse products</a>
      </div>
    `;
    return null;
  }

  summary.innerHTML = `
    <h3>Order summary</h3>
    ${cart.items
      .map(
        (i) => `<div class="summary-row"><span>${i.name} × ${i.quantity}</span><span class="price">${formatMoney(i.subtotal)}</span></div>`
      )
      .join('')}
    <div class="summary-row"><span>Shipping</span><span>${cart.total >= 1999 ? 'Free' : '₹99'}</span></div>
    <div class="summary-row total"><span>Total</span><span class="price">${formatMoney(cart.total >= 1999 ? cart.total : cart.total + 99)}</span></div>
  `;
  return cart;
}

async function requireLogin() {
  const user = await api('/api/auth/me');
  if (!user) {
    window.location.href = '/login.html?next=/checkout.html';
    return false;
  }
  return true;
}

async function init() {
  const ok = await requireLogin();
  if (!ok) return;
  await loadSummary();

  const form = document.getElementById('checkoutForm');
  const errorBox = document.getElementById('checkoutError');
  const submitBtn = document.getElementById('placeOrderBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.remove('show');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Placing order…';

    const payload = {
      fullName: document.getElementById('fullName').value.trim(),
      address: document.getElementById('address').value.trim(),
      city: document.getElementById('city').value.trim(),
      pincode: document.getElementById('pincode').value.trim(),
      phone: document.getElementById('phone').value.trim(),
    };

    try {
      const order = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      window.location.href = `/order-confirmation.html?id=${order.id}`;
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.add('show');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Place order';
    }
  });
}

init();
