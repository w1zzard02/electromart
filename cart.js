// ============================================================
//  ElectroMart — Корзина (localStorage)
// ============================================================

const CART_KEY = 'electromart_cart';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(id, name, price, image, qty) {
  qty = parseInt(qty) || 1;
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === id);
  if (idx >= 0) {
    cart[idx].qty += qty;
  } else {
    cart.push({ id, name, price, image, qty });
  }
  saveCart(cart);
  updateCartBadge();
  showToast(`«${name}» добавлен в корзину!`);
}

function removeFromCart(id) {
  saveCart(getCart().filter(i => i.id !== id));
  updateCartBadge();
  renderCartPage();
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
  updateCartBadge();
  renderCartPage();
}

function cartTotal() {
  return getCart().reduce((s, i) => s + i.price * i.qty, 0);
}

function cartCount() {
  return getCart().reduce((s, i) => s + i.qty, 0);
}

function formatPrice(n) {
  return '₸' + n.toLocaleString('ru-KZ');
}

// Обновить счётчик в шапке
function updateCartBadge() {
  const count = cartCount();
  const total = cartTotal();
  document.querySelectorAll('.cart-link').forEach(el => {
    el.textContent = count > 0
      ? `Корзина (${count}) — ${formatPrice(total)}`
      : 'Корзина (пусто)';
  });
}

// Тост-уведомление
function showToast(msg) {
  let t = document.getElementById('em-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'em-toast';
    t.style.cssText = `
      position:fixed;bottom:28px;right:28px;z-index:9999;
      background:#2563eb;color:#fff;padding:14px 22px;
      border-radius:12px;font-weight:600;font-size:.95rem;
      box-shadow:0 4px 20px rgba(0,0,0,.18);
      opacity:0;transition:opacity .3s;pointer-events:none;`;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.style.opacity = '0', 2400);
}

// ---- Рендер страницы корзины ----
function renderCartPage() {
  const tbody = document.getElementById('cart-tbody');
  const tfoot = document.getElementById('cart-tfoot');
  const empty = document.getElementById('cart-empty');
  const tableWrap = document.getElementById('cart-table-wrap');
  if (!tbody) return;

  const cart = getCart();
  tbody.innerHTML = '';

  if (cart.length === 0) {
    if (empty) empty.style.display = 'block';
    if (tableWrap) tableWrap.style.display = 'none';
    return;
  }
  if (empty) empty.style.display = 'none';
  if (tableWrap) tableWrap.style.display = '';

  cart.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="display:flex;align-items:center;gap:12px;">
        <img src="${item.image}" alt="" style="width:54px;height:54px;object-fit:contain;border-radius:8px;background:#f1f5f9;">
        <span>${item.name}</span>
      </td>
      <td>${formatPrice(item.price)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="qty-btn" onclick="changeQty('${item.id}',-1)" style="width:28px;height:28px;border-radius:6px;border:1px solid #e5e7eb;background:#fff;cursor:pointer;font-size:1rem;">−</button>
          <span style="min-width:24px;text-align:center;">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}',1)" style="width:28px;height:28px;border-radius:6px;border:1px solid #e5e7eb;background:#fff;cursor:pointer;font-size:1rem;">+</button>
        </div>
      </td>
      <td>${formatPrice(item.price * item.qty)}</td>
      <td><button onclick="removeFromCart('${item.id}')" style="background:none;border:none;cursor:pointer;color:#ef4444;font-size:1.2rem;" title="Удалить">✕</button></td>`;
    tbody.appendChild(tr);
  });

  if (tfoot) {
    tfoot.innerHTML = `<tr>
      <td colspan="3" style="font-weight:700;">Итого</td>
      <td style="font-weight:700;color:#2563eb;">${formatPrice(cartTotal())}</td>
      <td></td>
    </tr>`;
  }
}

// ---- Рендер страницы оформления ----
function renderCheckoutSummary() {
  const box = document.getElementById('checkout-summary-items');
  const totalEl = document.getElementById('checkout-total');
  if (!box) return;
  const cart = getCart();
  box.innerHTML = '';
  cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'summary-item';
    row.innerHTML = `<span>${item.name} ×${item.qty}</span><strong>${formatPrice(item.price * item.qty)}</strong>`;
    box.appendChild(row);
  });
  if (totalEl) totalEl.textContent = formatPrice(cartTotal());
}

// ---- Инициализация ----
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCartPage();
  renderCheckoutSummary();

  // Перехватить кнопки "Добавить в корзину" на страницах товаров
  document.querySelectorAll('[data-add-cart]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const root = btn.closest('[data-product]') || document;
      const id = root.dataset.productId || btn.dataset.addCart;
      const name = root.dataset.productName || btn.dataset.productName;
      const price = parseInt(root.dataset.productPrice || btn.dataset.productPrice);
      const image = root.dataset.productImage || btn.dataset.productImage || '';
      const qtyEl = document.getElementById('qty-select') || document.querySelector('[name="qty"]');
      const qty = qtyEl ? parseInt(qtyEl.value) : 1;
      addToCart(id, name, price, image, qty);
    });
  });

  // Форма оформления
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', e => {
      e.preventDefault();
      if (getCart().length === 0) {
        alert('Корзина пуста!');
        return;
      }
      saveCart([]);
      updateCartBadge();
      window.location.href = 'order-success.html';
    });
  }
});
