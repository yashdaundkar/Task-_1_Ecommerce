// orders.js — order history page logic

function orderTemplate(order) {
  const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
  return `
    <div class="order-card">
      <div class="order-head">
        <div>
          <div class="order-id">Order #${order.id}</div>
          <div class="order-date">${date}</div>
        </div>
        <span class="order-status">${order.status}</span>
      </div>
      <div class="order-items">
        ${order.items
          .map(
            (i) => `<div class="order-item-row"><span>${i.name} × ${i.quantity}</span><span class="price">${formatMoney(i.subtotal)}</span></div>`
          )
          .join('')}
        <div class="order-total-row"><span>Total</span><span class="price">${formatMoney(order.total)}</span></div>
      </div>
    </div>
  `;
}

async function init() {
  const container = document.getElementById('ordersContent');
  const user = await api('/api/auth/me');
  if (!user) {
    window.location.href = '/login.html?next=/orders.html';
    return;
  }

  const orders = await api('/api/orders');
  if (orders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No orders yet</h3>
        <p>Once you place an order, it'll show up here.</p>
        <a href="/index.html" class="btn btn-primary">Start shopping</a>
      </div>
    `;
    return;
  }
  container.innerHTML = orders.map(orderTemplate).join('');
}

init();
