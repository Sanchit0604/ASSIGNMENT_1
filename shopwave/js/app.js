// app.js — ShopWave core logic

let cart = [];
let filteredProducts = [...allProducts];
let currentCategory = "all";

// ─── RENDER PRODUCTS ──────────────────────────────────────────────
function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const noResults = document.getElementById("noResults");

  if (products.length === 0) {
    grid.innerHTML = "";
    noResults.style.display = "block";
    return;
  }

  noResults.style.display = "none";
  grid.innerHTML = products.map(p => `
    <div class="product-card" onclick="openModal(${p.id})">
      ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
      <div class="product-emoji">${p.emoji}</div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="product-meta">
          <span class="product-rating">${"★".repeat(Math.floor(p.rating))}${"☆".repeat(5 - Math.floor(p.rating))} ${p.rating}</span>
          <span class="product-reviews">(${p.reviews})</span>
        </div>
        <div class="product-bottom">
          <span class="product-price">₹${p.price.toLocaleString()}</span>
          <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">+ Cart</button>
        </div>
      </div>
    </div>
  `).join("");
}

// ─── FILTER BY CATEGORY ───────────────────────────────────────────
function filterByCategory(category) {
  currentCategory = category;
  document.querySelectorAll(".cat-card").forEach(c => c.classList.remove("active"));
  event.currentTarget.classList.add("active");
  applyFilters();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
}

// ─── SEARCH ──────────────────────────────────────────────────────
function filterProducts() {
  applyFilters();
}

function applyFilters() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  filteredProducts = allProducts.filter(p => {
    const matchesCategory = currentCategory === "all" || p.category === currentCategory;
    const matchesSearch = p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
  sortProducts();
}

// ─── SORT ────────────────────────────────────────────────────────
function sortProducts() {
  const val = document.getElementById("sortSelect").value;
  let sorted = [...filteredProducts];
  if (val === "price-asc") sorted.sort((a, b) => a.price - b.price);
  else if (val === "price-desc") sorted.sort((a, b) => b.price - a.price);
  else if (val === "rating") sorted.sort((a, b) => b.rating - a.rating);
  renderProducts(sorted);
}

// ─── CART ────────────────────────────────────────────────────────
function addToCart(id) {
  const product = allProducts.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
  showToast(`${product.emoji} ${product.name} added to cart!`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = count;

  const cartItems = document.getElementById("cartItems");
  const cartFooter = document.getElementById("cartFooter");

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="empty-cart">Your cart is empty!</p>`;
    cartFooter.style.display = "none";
    return;
  }

  cartFooter.style.display = "block";
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span class="cart-item-emoji">${item.emoji}</span>
      <div class="cart-item-info">
        <p>${item.name}</p>
        <small>₹${item.price.toLocaleString()} × ${item.qty}</small>
      </div>
      <div class="cart-item-actions">
        <button onclick="changeQty(${item.id}, -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)">+</button>
        <button class="remove-btn" onclick="removeFromCart(${item.id})">🗑</button>
      </div>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById("cartTotal").textContent = `₹${total.toLocaleString()}`;
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else updateCartUI();
}

function toggleCart() {
  document.getElementById("cartSidebar").classList.toggle("open");
  document.getElementById("cartOverlay").classList.toggle("active");
}

function checkout() {
  if (cart.length === 0) return;
  showToast("🎉 Order placed successfully! Thank you for shopping!");
  cart = [];
  updateCartUI();
  toggleCart();
}

// ─── MODAL ───────────────────────────────────────────────────────
function openModal(id) {
  const p = allProducts.find(prod => prod.id === id);
  document.getElementById("modalContent").innerHTML = `
    <div class="modal-emoji">${p.emoji}</div>
    <div class="modal-details">
      <h2>${p.name}</h2>
      <div class="modal-rating">${"★".repeat(Math.floor(p.rating))}${"☆".repeat(5 - Math.floor(p.rating))} <strong>${p.rating}</strong> <span>(${p.reviews} reviews)</span></div>
      <p class="modal-desc">${p.description}</p>
      <p class="modal-price">₹${p.price.toLocaleString()}</p>
      <button class="btn-primary" onclick="addToCart(${p.id}); closeModal()">Add to Cart 🛒</button>
    </div>
  `;
  document.getElementById("productModal").classList.add("open");
  document.getElementById("modalOverlay").classList.add("active");
}

function closeModal() {
  document.getElementById("productModal").classList.remove("open");
  document.getElementById("modalOverlay").classList.remove("active");
}

// ─── TOAST ───────────────────────────────────────────────────────
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// ─── CONTACT FORM ────────────────────────────────────────────────
function submitForm(e) {
  e.preventDefault();
  const name = document.getElementById("fname").value;
  document.getElementById("formSuccess").textContent = `✅ Thanks, ${name}! We'll get back to you soon.`;
  e.target.reset();
  setTimeout(() => document.getElementById("formSuccess").textContent = "", 4000);
}

// ─── NAVBAR SCROLL ───────────────────────────────────────────────
window.addEventListener("scroll", () => {
  const nav = document.getElementById("navbar");
  nav.classList.toggle("scrolled", window.scrollY > 50);
});

// ─── MOBILE MENU ─────────────────────────────────────────────────
function toggleMenu() {
  document.querySelector(".nav-links").classList.toggle("mobile-open");
}

// ─── INIT ────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderProducts(allProducts);
});
