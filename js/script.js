"use strict";

const products = [
  { id: "espresso", name: "Espresso", category: "hot", label: "THE CLASSIC", description: "A bold, beautiful little shot. All character, no fuss.", price: 120, image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=700&q=80" },
  { id: "cappuccino", name: "Cappuccino", category: "hot", label: "A CROWD FAVOURITE", description: "Velvety steamed milk, a cloud of foam, and a double shot.", price: 180, image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=700&q=80" },
  { id: "caffe-latte", name: "Caffè Latte", category: "hot", label: "", description: "Espresso and silky milk. Comfort in a cup, any time.", price: 190, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80" },
  { id: "americano", name: "Americano", category: "hot", label: "", description: "A smooth, easy-sipping long black. Room to breathe.", price: 150, image: "https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=700&q=80" },
  { id: "mocha", name: "Mocha", category: "special", label: "A LITTLE TREAT", description: "Dark chocolate meets espresso, finished with soft milk.", price: 220, image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=700&q=80" },
  { id: "cold-coffee", name: "Cold Coffee", category: "cold", label: "CHILLED & LOVELY", description: "Slow-cooled coffee, creamy and refreshing over ice.", price: 200, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80" },
  { id: "iced-latte", name: "Iced Latte", category: "cold", label: "", description: "A double shot, cold milk, and plenty of clinking ice.", price: 210, image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=700&q=80" },
  { id: "caramel-macchiato", name: "Caramel Macchiato", category: "special", label: "HOUSE FAVOURITE", description: "Espresso, velvety milk, and a little caramel drizzle.", price: 240, image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=700&q=80" }
];
const offerProduct = { id: "slow-morning", name: "Slow Morning Combo", description: "Cappuccino with a buttery house croissant.", price: 249, image: "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=700&q=80" };
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const productGrid = document.querySelector("#product-grid");
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector("#cart-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSummary = document.querySelector("#cart-summary");
const toast = document.querySelector("#toast");
const cartStorageKey = "coffeeHouseCart";
let cart = loadCart();
let toastTimeout;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((line) => {
      return line && typeof line.id === "string" &&
        products.concat(offerProduct).some((product) => product.id === line.id) &&
        Number.isSafeInteger(line.quantity) && line.quantity > 0;
    }).map((line) => ({ id: line.id, quantity: Math.min(line.quantity, 99) }));
  } catch (error) {
    console.error("Could not read the saved cart.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  } catch (error) {
    console.error("Could not save the cart in this browser.", error);
    showToast("Your browser couldn’t save the cart. It may not persist after refresh.");
  }
}

function renderProducts(filter = "all") {
  const visibleProducts = products.filter((product) => filter === "all" || product.category === filter);
  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name} coffee" loading="lazy">
        ${product.label ? `<span class="product-badge">${product.label}</span>` : ""}
      </div>
      <div class="product-info">
        <div class="product-title-row"><h3>${product.name}</h3><span class="product-price">${currency.format(product.price)}</span></div>
        <p>${product.description}</p>
        <button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to cart">Add to your bag <span aria-hidden="true">+</span></button>
      </div>
    </article>
  `).join("");
}

function getProduct(id) {
  return products.find((product) => product.id === id) || (offerProduct.id === id ? offerProduct : null);
}

function addToCart(id, quantity = 1) {
  const product = getProduct(id);
  if (!product) return;
  const line = cart.find((entry) => entry.id === id);
  if (line) line.quantity = Math.min(99, line.quantity + quantity);
  else cart.push({ id, quantity: Math.min(99, quantity) });
  saveCart();
  renderCart();
  showToast(`${product.name} added to your bag`);
}

function updateQuantity(id, change) {
  const line = cart.find((entry) => entry.id === id);
  if (!line) return;
  line.quantity += change;
  if (line.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
  else line.quantity = Math.min(99, line.quantity);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((line) => line.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = cart.reduce((total, line) => {
    const product = getProduct(line.id);
    return total + (product ? product.price * line.quantity : 0);
  }, 0);
  document.querySelector("#cart-count").textContent = String(count);
  document.querySelector("#cart-subtotal").textContent = currency.format(subtotal);
  cartEmpty.classList.toggle("is-visible", cart.length === 0);
  cartSummary.classList.toggle("is-hidden", cart.length === 0);
  cartItems.hidden = cart.length === 0;
  cartItems.innerHTML = cart.map((line) => {
    const product = getProduct(line.id);
    if (!product) return "";
    return `<article class="cart-line">
      <img src="${product.image}" alt="">
      <div><h3>${product.name}</h3><span class="cart-line-price">${currency.format(product.price)} each</span>
        <div class="quantity-control" aria-label="${product.name} quantity">
          <button type="button" data-quantity="${line.id}" data-change="-1" aria-label="Decrease ${product.name} quantity">−</button>
          <span>${line.quantity}</span>
          <button type="button" data-quantity="${line.id}" data-change="1" aria-label="Increase ${product.name} quantity">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-remove="${line.id}" aria-label="Remove ${product.name}">Remove</button>
    </article>`;
  }).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function openCart() {
  cartBackdrop.hidden = false;
  requestAnimationFrame(() => cartBackdrop.classList.add("is-visible"));
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-open");
  cartDrawer.querySelector("[data-close-cart]").focus();
}

function closeCart() {
  cartBackdrop.classList.remove("is-visible");
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
  window.setTimeout(() => { cartBackdrop.hidden = true; }, 250);
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-button.is-active")?.classList.remove("is-active");
    document.querySelector(".filter-button[aria-pressed='true']")?.setAttribute("aria-pressed", "false");
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
    renderProducts(button.dataset.filter);
  });
});

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) addToCart(addButton.dataset.add);
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) removeFromCart(removeButton.dataset.remove);
});

document.querySelectorAll("[data-open-cart]").forEach((button) => button.addEventListener("click", openCart));
document.querySelectorAll("[data-close-cart]").forEach((button) => button.addEventListener("click", closeCart));
cartBackdrop.addEventListener("click", closeCart);
document.querySelector("[data-add-offer]").addEventListener("click", () => addToCart(offerProduct.id));

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isOpen);
});
primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  primaryNav.classList.remove("is-open");
}));

const reviews = [
  { name: "Aarav M.", detail: "Regular since last monsoon", quote: "The cappuccino is lovely, but it’s the calm in this place that keeps me coming back. My favourite little reset in the middle of the day.", initials: "AM" },
  { name: "Nisha R.", detail: "Popped in for a quick coffee", quote: "Came in for five minutes and stayed for an hour. The latte was perfect, the playlist was perfect, and nobody rushed me out.", initials: "NR" },
  { name: "Kabir S.", detail: "Found our new weekend spot", quote: "Really good coffee made by people who genuinely care. The iced latte is my summer order, and the warm welcome is year-round.", initials: "KS" }
];
let reviewIndex = 0;
function renderReview() {
  const review = reviews[reviewIndex];
  document.querySelector("#review-text").textContent = `“${review.quote}”`;
  document.querySelector("#review-name").textContent = review.name;
  document.querySelector("#review-detail").textContent = review.detail;
  document.querySelector("#review-avatar").textContent = review.initials;
  document.querySelector("#review-count").innerHTML = `${String(reviewIndex + 1).padStart(2, "0")} <i>/ 03</i>`;
}
document.querySelectorAll("[data-review]").forEach((button) => button.addEventListener("click", () => {
  reviewIndex = (reviewIndex + (button.dataset.review === "next" ? 1 : -1) + reviews.length) % reviews.length;
  renderReview();
}));

const confirmationDialog = document.querySelector("#confirmation-dialog");
document.querySelector("#checkout-button").addEventListener("click", () => {
  if (cart.length === 0) return;
  const total = cart.reduce((sum, line) => {
    const product = getProduct(line.id);
    return sum + (product ? product.price * line.quantity : 0);
  }, 0);
  document.querySelector("#confirmation-copy").textContent = `Your demo order of ${currency.format(total)} is ready to imagine. No real order or payment has been submitted.`;
  closeCart();
  confirmationDialog.showModal();
  document.body.classList.add("dialog-open");
  cart = [];
  saveCart();
  renderCart();
});
function closeConfirmation() {
  confirmationDialog.close();
  document.body.classList.remove("dialog-open");
}
document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", closeConfirmation));
confirmationDialog.addEventListener("click", (event) => {
  if (event.target === confirmationDialog) closeConfirmation();
});
confirmationDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#form-status");
  if (!form.reportValidity()) return;
  status.textContent = "Thanks for your note! This demo form doesn’t send messages.";
  form.reset();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeCart();
});
document.querySelector("#year").textContent = String(new Date().getFullYear());
renderProducts();
renderCart();
renderReview();
