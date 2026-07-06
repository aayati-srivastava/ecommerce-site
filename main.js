// Scroll to top button
const scrollBtn = document.getElementById('scrollTopBtn');

window.addEventListener('scroll', () => {
  if (!scrollBtn) return;
  scrollBtn.style.display = window.scrollY > 200 ? 'block' : 'none';
});

if (scrollBtn) {
  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Dummy product data used across pages
// Uses your PNG images from /images folder
const products = [
  {
    id: 1,
    name: 'Smartphone',
    category: 'electronics',
    price: 29999,
    image: 'images/phone1.png',
    rating: 4.5
  },
  {
    id: 2,
    name: 'Headphones',
    category: 'electronics',
    price: 1999,
    image: 'images/headphones1.png',
    rating: 4.2
  },
  {
    id: 3,
    name: 'T-shirt',
    category: 'fashion',
    price: 499,
    image: 'images/tshirt1.png',
    rating: 4.0
  },
  {
    id: 4,
    name: 'Sneakers',
    category: 'fashion',
    price: 1499,
    image: 'images/sneakers1.png',
    rating: 4.3
  }
];

// Simple cart in localStorage
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(p => p.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart(cart);
  alert('Added to cart');
}

// Helper to read query parameters
function getQueryParam(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

// Page initialisation
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;

  if (page === 'home') {
    initHome();
  } else if (page === 'products') {
    initProducts();
  } else if (page === 'product-view') {
    initProductView();
  } else if (page === 'category') {
    initCategory();
  } else if (page === 'cart') {
    initCart();
  } else if (page === 'checkout') {
    initCheckout();
  } else if (page === 'order-confirmation') {
    initOrderConfirmation();
  } else if (page === 'contact') {
    initContactValidation();
  } else if (page === 'search') {
    initSearch();
  }
});

// Home page – fill "Latest Products"
function initHome() {
  const latestContainer = document.getElementById('latestProducts');
  if (!latestContainer) return;

  products.slice(0, 4).forEach(p => {
    latestContainer.innerHTML += `
      <div class="product-card">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p class="price">₹${p.price}</p>
        <a href="product-view.html?id=${p.id}" class="btn">View</a>
      </div>
    `;
  });
}

// Products page – list + filters
function initProducts() {
  const list = document.getElementById('productsList');
  const catFilter = document.getElementById('categoryFilter');
  const priceFilter = document.getElementById('priceFilter');
  if (!list || !catFilter || !priceFilter) return;

  function render() {
    list.innerHTML = '';
    const cat = catFilter.value;
    const price = priceFilter.value;
    products
      .filter(p => !cat || p.category === cat)
      .filter(p => {
        if (!price) return true;
        if (price === 'low') return p.price < 1000;
        if (price === 'mid') return p.price >= 1000 && p.price <= 3000;
        return p.price > 3000;
      })
      .forEach(p => {
        list.innerHTML += `
          <div class="product-card">
            <img src="${p.image}" alt="${p.name}">
            <h3>${p.name}</h3>
            <p class="price">₹${p.price}</p>
            <p>Rating: ${p.rating}</p>
            <a href="product-view.html?id=${p.id}" class="btn">View</a>
          </div>
        `;
      });
  }

  catFilter.addEventListener('change', render);
  priceFilter.addEventListener('change', render);
  render();
}

// Product view page
function initProductView() {
  const id = parseInt(getQueryParam('id') || '0', 10);
  const product = products.find(p => p.id === id);
  const container = document.getElementById('productDetail');
  const related = document.getElementById('relatedProducts');
  if (!product || !container || !related) return;

  container.innerHTML = `
    <div class="product-card">
      <img src="${product.image}" alt="${product.name}">
      <h2>${product.name}</h2>
      <p class="price">₹${product.price}</p>
      <p>Rating: ${product.rating}</p>
      <p>Lorem ipsum description for ${product.name}.</p>
      <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
    </div>
  `;

  products
    .filter(p => p.category === product.category && p.id !== product.id)
    .forEach(p => {
      related.innerHTML += `
        <div class="product-card">
          <img src="${p.image}" alt="${p.name}">
          <h3>${p.name}</h3>
          <p class="price">₹${p.price}</p>
          <a href="product-view.html?id=${p.id}" class="btn">View</a>
        </div>
      `;
    });
}

// Category page – list by category
function initCategory() {
  const cat = getQueryParam('cat') || 'electronics';
  const title = document.getElementById('categoryTitle');
  const list = document.getElementById('categoryProducts');
  if (!title || !list) return;

  title.textContent = cat.toUpperCase();
  list.innerHTML = '';

  products
    .filter(p => p.category === cat)
    .forEach(p => {
      list.innerHTML += `
        <div class="category-item">
          <img src="${p.image}" alt="${p.name}">
          <h3>${p.name}</h3>
          <p>Short description of ${p.name}.</p>
          <a href="product-view.html?id=${p.id}" class="btn">View</a>
        </div>
      `;
    });
}

// Cart page
function initCart() {
  const tableBody = document.getElementById('cartTableBody');
  const totalSpan = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('goCheckout');
  if (!tableBody || !totalSpan || !checkoutBtn) return;

  const cart = getCart();

  function render() {
    tableBody.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (!product) return;
      const lineTotal = product.price * item.qty;
      total += lineTotal;

      tableBody.innerHTML += `
        <tr>
          <td>${product.name}</td>
          <td><img src="${product.image}" alt="${product.name}" width="60"></td>
          <td><input type="number" min="1" value="${item.qty}" data-id="${item.id}" class="qty-input"></td>
          <td>₹${product.price}</td>
          <td>₹${lineTotal}</td>
        </tr>
      `;
    });

    totalSpan.textContent = '₹' + total;
    attachQtyListeners();
  }

  function attachQtyListeners() {
    document.querySelectorAll('.qty-input').forEach(input => {
      input.addEventListener('change', e => {
        const id = parseInt(e.target.dataset.id, 10);
        const val = Math.max(1, parseInt(e.target.value, 10) || 1);
        const item = cart.find(c => c.id === id);
        if (item) item.qty = val;
        saveCart(cart);
        render();
      });
    });
  }

  render();

  checkoutBtn.addEventListener('click', () => {
    window.location.href = 'checkout.html';
  });
}

// Checkout page
function initCheckout() {
  const summary = document.getElementById('checkoutSummary');
  const form = document.getElementById('shippingForm');
  if (!summary || !form) return;

  const cart = getCart();
  let total = 0;
  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;
    total += product.price * item.qty;
  });
  summary.textContent = `Total amount: ₹${total}`;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const orderNo = 'ORD' + Date.now();
    localStorage.setItem('lastOrderNo', orderNo);
    localStorage.removeItem('cart');
    window.location.href = 'order-confirmation.html';
  });
}

// Order confirmation page
function initOrderConfirmation() {
  const orderNoSpan = document.getElementById('orderNo');
  const statusSpan = document.getElementById('orderStatus');
  if (!orderNoSpan || !statusSpan) return;

  const orderNo = localStorage.getItem('lastOrderNo') || 'N/A';
  orderNoSpan.textContent = orderNo;
  statusSpan.textContent = 'Confirmed';
}

// Contact page – form validation
function initContactValidation() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const msg = form.message.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !msg) {
      alert('All fields are required');
      return;
    }
    if (!emailRegex.test(email)) {
      alert('Enter a valid email');
      return;
    }
    alert('Message submitted successfully');
    form.reset();
  });
}

// Search page
function initSearch() {
  const list = document.getElementById('searchResults');
  const qSpan = document.getElementById('searchQuery');
  if (!list || !qSpan) return;

  const q = (getQueryParam('q') || '').toLowerCase();
  qSpan.textContent = q || 'All';

  products
    .filter(p => !q || p.name.toLowerCase().includes(q))
    .forEach(p => {
      list.innerHTML += `
        <div class="product-card">
          <img src="${p.image}" alt="${p.name}">
          <h3>${p.name}</h3>
          <p class="price">₹${p.price}</p>
          <a href="product-view.html?id=${p.id}" class="btn">View</a>
        </div>
      `;
    });
}
