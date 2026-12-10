import { formatCurrencyAmount, formatPrice, isCurrency, localPriceFromUsd } from "../utils/market-pricing";

const CART_KEY = "osh-mfg-cart";
const CURRENCY_KEY = "osh-mfg-currency";
if (document.documentElement.classList.contains("font-test")) {
  const preserveFontPreview = (link) => {
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.searchParams.get("fonts") === "test") return;
    destination.searchParams.set("fonts", "test");
    link.href = `${destination.pathname}${destination.search}${destination.hash}`;
  };
  document.querySelectorAll("a[href]").forEach(preserveFontPreview);
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (link) preserveFontPreview(link);
  }, true);
}
let activeCurrency = "USD";
let exchangeRate = 1;
let currencyReady = Promise.resolve();
let currencyRequestId = 0;
const getCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch { return []; } };
const saveCart = (cart) => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartViews(); };
const formatMoney = (value, marketPrices) => formatPrice(value, activeCurrency, exchangeRate, marketPrices);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const parseMarketPrices = (value) => {
  const parsed = JSON.parse(value || "{}");
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
};
function updateCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => el.textContent = String(count));
}
let toastTimer;
function showToast(message) {
  const toast = document.querySelector("[data-cart-toast]");
  if (!toast) return;
  const text = toast.querySelector("[data-toast-message]");
  if (text) text.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
}
function addItem(button, size) {
  const id = button.dataset.productId;
  const cart = getCart();
  const marketPrices = parseMarketPrices(button.dataset.productMarketPrices);
  const existing = cart.find((item) => item.id === id && item.size === size);
  if (existing) {
    existing.quantity = Math.min(10, existing.quantity + 1);
    existing.colour = button.dataset.productColour;
    existing.marketPrices = marketPrices;
  } else cart.push({ id, size, quantity: 1, name: button.dataset.productName, colour: button.dataset.productColour, price: Number(button.dataset.productPrice), marketPrices, image: button.dataset.productImage });
  saveCart(cart);
  showToast(`${button.dataset.productName} · ${button.dataset.productColour} · ${size} added to bag`);
}

document.querySelectorAll("[data-quick-add]").forEach((button) => button.addEventListener("click", () => addItem(button, button.dataset.size)));
document.querySelectorAll("[data-detail-size]").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll("[data-detail-size]").forEach((item) => item.classList.remove("selected"));
  button.classList.add("selected");
  document.querySelectorAll("[data-detail-add]").forEach((addButton) => {
    addButton.classList.add("is-ready");
    addButton.classList.remove("is-added");
    addButton.textContent = "Add to bag";
  });
}));
document.querySelectorAll("[data-detail-add]").forEach((button) => button.addEventListener("click", () => {
  const selected = document.querySelector("[data-detail-size].selected");
  if (!selected) { showToast("Select a size first"); return; }
  addItem(button, selected.dataset.size);
  button.classList.add("is-ready", "is-added");
  button.textContent = "Added";
}));

// Product cards auto-preview on hover-capable devices and support touch swipes.
document.querySelectorAll("[data-gallery]").forEach((gallery) => {
  let images = [];
  try { images = JSON.parse(gallery.dataset.images || "[]"); } catch {}
  let index = 0;
  const track = gallery.querySelector("[data-gallery-track]");
  const canHover = () => window.matchMedia("(min-width: 701px) and (hover: hover) and (pointer: fine)").matches;
  const slides = track ? [...track.querySelectorAll("[data-gallery-image]")] : [];
  let hoverTimer;
  let startX;
  let dragging = false;
  let suppressClick = false;
  const render = (offset = 0, immediate = false) => {
    if (!track) return;
    slides.forEach((slide, slideIndex) => {
      if (slideIndex === index) slide.removeAttribute("aria-hidden");
      else slide.setAttribute("aria-hidden", "true");
    });
    track.style.transition = immediate ? "none" : "";
    track.style.transform = `translate3d(calc(${-index * 100}% + ${offset}px), 0, 0)`;
  };
  const stopHoverPreview = (reset = false) => {
    clearInterval(hoverTimer);
    if (reset) {
      index = 0;
      render(0, true);
    }
  };
  gallery.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !canHover() || images.length < 2) return;
    stopHoverPreview();
    hoverTimer = setInterval(() => {
      if (!canHover()) {
        stopHoverPreview(true);
        return;
      }
      index = (index + 1) % images.length;
      render(0, true);
    }, 750);
  });
  gallery.addEventListener("pointerleave", (event) => {
    stopHoverPreview(event.pointerType === "mouse" && canHover());
  });
  gallery.addEventListener("pointerdown", (event) => {
    if ((event.pointerType !== "touch" && event.pointerType !== "pen") || images.length < 2) return;
    startX = event.clientX;
    dragging = true;
    suppressClick = false;
    if (event.isTrusted) gallery.setPointerCapture(event.pointerId);
    render(0, true);
  });
  gallery.addEventListener("pointermove", (event) => {
    if (!dragging || startX === undefined) return;
    render(event.clientX - startX, true);
  });
  gallery.addEventListener("pointerup", (event) => {
    if (!dragging || startX === undefined) return;
    const distance = event.clientX - startX;
    startX = undefined;
    dragging = false;
    if (Math.abs(distance) >= Math.max(35, gallery.clientWidth * 0.15)) {
      index = (index + (distance < 0 ? 1 : -1) + images.length) % images.length;
      suppressClick = true;
    }
    render();
  });
  gallery.addEventListener("pointercancel", () => {
    startX = undefined;
    dragging = false;
    render();
  });
  gallery.addEventListener("click", (event) => {
    if (!suppressClick) return;
    event.preventDefault();
    suppressClick = false;
  }, true);
  render();
});

// Category filters keep the full category list visible and update the product count.
const filterButtons = document.querySelectorAll("[data-category-filter]");
const categoryDescription = document.querySelector("[data-red-label-description]");
const applyCategory = (category) => {
  filterButtons.forEach((item) => item.classList.toggle("active", item.dataset.categoryFilter === category));
  let count = 0;
  document.querySelectorAll("[data-product-card]").forEach((card) => {
    const visible = category === "All" || (category === "Red Label" ? card.dataset.redLabel === "true" : card.dataset.category === category);
    card.hidden = !visible;
    if (visible) count++;
  });
  const countNode = document.querySelector("[data-results-count]");
  if (countNode) countNode.textContent = `${count} ${count === 1 ? "product" : "products"}`;
  const empty = document.querySelector("[data-no-products]");
  if (empty) empty.hidden = count !== 0;
  if (categoryDescription) categoryDescription.hidden = category !== "Red Label";
};
filterButtons.forEach((button) => button.addEventListener("click", () => {
  const category = button.dataset.categoryFilter;
  applyCategory(category);
  const url = new URL(window.location.href);
  if (category === "Red Label") url.searchParams.set("category", "red-label");
  else url.searchParams.delete("category");
  history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
}));
const requestedCategory = new URLSearchParams(window.location.search).get("category");
applyCategory(requestedCategory === "red-label" ? "Red Label" : "All");

const announcement = document.querySelector("[data-announcement]");
const themedHeader = document.querySelector(".has-splash .site-header");
const splash = document.querySelector(".splash");
const updateHeaderTheme = () => {
  if (!themedHeader || !splash) return;
  themedHeader.classList.toggle("is-scrolled", splash.getBoundingClientRect().bottom <= themedHeader.getBoundingClientRect().bottom);
};
if (themedHeader && splash) {
  updateHeaderTheme();
  window.addEventListener("scroll", updateHeaderTheme, { passive: true });
  window.addEventListener("resize", updateHeaderTheme);
}
document.querySelector("[data-close-announcement]")?.addEventListener("click", () => {
  announcement?.remove();
  document.body.classList.add("announcement-closed");
  updateHeaderTheme();
});
document.querySelector("[data-toast-close]")?.addEventListener("click", () => document.querySelector("[data-cart-toast]")?.classList.remove("is-visible"));

function renderCartItems(container, cart) {
  if (!cart.length) {
    container.innerHTML = '<p class="empty-cart">Your bag is empty.</p><a href="/#catalog" class="continue-shopping" data-close-bag-link>Continue shopping</a>';
    return;
  }
  container.innerHTML = cart.map((item, index) => {
    const unitPrice = localPriceFromUsd(item.price, activeCurrency, exchangeRate, item.marketPrices);
    return `
      <article class="cart-item">
        <img src="${escapeHtml(item.image)}" alt="" />
        <div class="cart-item-info"><a href="/#catalog"><h3>${escapeHtml(item.name)}</h3></a>${item.colour ? `<p>${escapeHtml(item.colour)}</p>` : ""}<p>Size: ${escapeHtml(item.size)}</p><p>${formatCurrencyAmount(unitPrice, activeCurrency)}</p>
          <div class="quantity-control"><button type="button" data-qty="${index}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-qty="${index}" data-change="1" aria-label="Increase quantity">＋</button><button type="button" class="remove-item" data-remove="${index}">Remove</button></div>
        </div><strong>${formatCurrencyAmount(unitPrice * item.quantity, activeCurrency)}</strong>
      </article>`;
  }).join("");
}
function updateCartViews() {
  const cart = getCart();
  document.querySelectorAll("[data-cart-items], [data-cart-drawer-items]").forEach((container) => renderCartItems(container, cart));
  const subtotal = cart.reduce((sum, item) => sum + localPriceFromUsd(item.price, activeCurrency, exchangeRate, item.marketPrices) * item.quantity, 0);
  document.querySelectorAll("[data-cart-subtotal]").forEach((el) => el.textContent = formatCurrencyAmount(subtotal, activeCurrency));
  document.querySelectorAll("[data-checkout]").forEach((checkout) => checkout.disabled = cart.length === 0);
  updateCount();
}
function updateProductPrices() {
  document.querySelectorAll("[data-currency-price]").forEach((price) => {
    const basePrice = Number(price.dataset.basePrice);
    if (!Number.isFinite(basePrice)) return;
    const marketPrices = parseMarketPrices(price.dataset.marketPrices);
    const fractionDigits = Number(price.dataset.currencyPrecision);
    price.textContent = formatPrice(basePrice, activeCurrency, exchangeRate, marketPrices, Number.isInteger(fractionDigits) ? fractionDigits : undefined);
  });
}

document.querySelectorAll("[data-cart-items], [data-cart-drawer-items]").forEach((container) => {
  container.addEventListener("click", (event) => {
    const qty = event.target.closest("[data-qty]");
    const remove = event.target.closest("[data-remove]");
    const cart = getCart();
    if (qty) {
      const index = Number(qty.dataset.qty);
      cart[index].quantity += Number(qty.dataset.change);
      if (cart[index].quantity <= 0) cart.splice(index, 1);
      saveCart(cart);
    }
    if (remove) { cart.splice(Number(remove.dataset.remove), 1); saveCart(cart); }
  });
});

const bagDrawer = document.querySelector("[data-bag-drawer]");
const bagTriggers = document.querySelectorAll("[data-open-bag]");
const bagOverlay = document.querySelector("[data-bag-overlay]");
let focusReturnElement = bagTriggers[0];
const openBag = (trigger) => {
  if (!bagDrawer) return;
  focusReturnElement = trigger || bagTriggers[0];
  bagDrawer.classList.add("is-open");
  bagDrawer.setAttribute("aria-hidden", "false");
  bagTriggers.forEach((item) => item.setAttribute("aria-expanded", "true"));
  bagOverlay.hidden = false;
  document.body.classList.add("bag-open");
  bagDrawer.querySelector("[data-close-bag]")?.focus();
};
const closeBag = () => {
  if (!bagDrawer) return;
  bagDrawer.classList.remove("is-open");
  bagDrawer.setAttribute("aria-hidden", "true");
  bagTriggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
  bagOverlay.hidden = true;
  document.body.classList.remove("bag-open");
  if (window.location.hash === "#bag-drawer") history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  focusReturnElement?.focus();
};
bagTriggers.forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    openBag(trigger);
  });
});
if (window.location.hash === "#bag-drawer") openBag(bagTriggers[0]);
bagOverlay?.addEventListener("click", closeBag);
bagDrawer?.querySelector("[data-close-bag]")?.addEventListener("click", closeBag);
bagDrawer?.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-bag-link]")) closeBag();
});
bagDrawer?.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = [...bagDrawer.querySelectorAll('a[href], button:not([disabled])')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && bagDrawer?.classList.contains("is-open")) closeBag();
});

const mobileMenu = document.querySelector("[data-mobile-menu-drawer]");
const mobileMenuTriggers = document.querySelectorAll("[data-open-mobile-menu]");
const mobileMenuOverlay = document.querySelector("[data-mobile-menu-overlay]");
let mobileMenuFocusReturn;
const closeMobileMenu = () => {
  if (!mobileMenu) return;
  mobileMenu.classList.remove("is-open");
  mobileMenu.setAttribute("aria-hidden", "true");
  mobileMenuTriggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
  if (mobileMenuOverlay) mobileMenuOverlay.hidden = true;
  document.body.classList.remove("mobile-menu-open");
  mobileMenuFocusReturn?.focus();
};
mobileMenuTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    if (!mobileMenu) return;
    mobileMenuFocusReturn = trigger;
    mobileMenu.classList.add("is-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    mobileMenuTriggers.forEach((item) => item.setAttribute("aria-expanded", "true"));
    if (mobileMenuOverlay) mobileMenuOverlay.hidden = false;
    document.body.classList.add("mobile-menu-open");
    mobileMenu.querySelector("[data-close-mobile-menu]")?.focus();
  });
});
mobileMenuOverlay?.addEventListener("click", closeMobileMenu);
mobileMenu?.querySelector("[data-close-mobile-menu]")?.addEventListener("click", closeMobileMenu);
mobileMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileMenu));
mobileMenu?.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = [...mobileMenu.querySelectorAll('a[href], button:not([disabled])')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu?.classList.contains("is-open")) closeMobileMenu();
});

const vancouverClock = document.querySelector("[data-vancouver-time]");
if (vancouverClock) {
  const updateVancouverTime = () => {
    const now = new Date();
    vancouverClock.textContent = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Vancouver",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    }).format(now);
    vancouverClock.dateTime = now.toISOString();
  };
  updateVancouverTime();
  setInterval(updateVancouverTime, 1000);
}

const currencyPicker = document.querySelector("[data-currency-picker]");
async function setCurrency(currency) {
  const requestId = ++currencyRequestId;
  try {
    if (!isCurrency(currency)) throw new Error("Choose a supported currency.");
    if (currency === "USD") {
      activeCurrency = "USD";
      exchangeRate = 1;
    } else {
      const response = await fetch(`/api/exchange-rate?currency=${encodeURIComponent(currency)}`);
      const result = await response.json();
      if (!response.ok || result.currency !== currency || !Number.isFinite(result.rate) || result.rate <= 0) {
        throw new Error(result.error || `Exchange rates are currently unavailable for ${currency}.`);
      }
      if (requestId !== currencyRequestId) return;
      activeCurrency = currency;
      exchangeRate = result.rate;
    }
    if (requestId !== currencyRequestId) return;
    localStorage.setItem(CURRENCY_KEY, activeCurrency);
  } catch (error) {
    if (requestId !== currencyRequestId) return;
    activeCurrency = "USD";
    exchangeRate = 1;
    localStorage.setItem(CURRENCY_KEY, "USD");
    if (currencyPicker) currencyPicker.value = "USD";
    showToast(error instanceof Error ? error.message : "Currency conversion is currently unavailable.");
  }
  updateProductPrices();
  updateCartViews();
}
currencyPicker?.addEventListener("change", () => {
  currencyReady = setCurrency(currencyPicker.value);
});
const savedCurrency = localStorage.getItem(CURRENCY_KEY) || "USD";
if (currencyPicker) {
  currencyPicker.value = isCurrency(savedCurrency) ? savedCurrency : "USD";
  currencyReady = setCurrency(currencyPicker.value);
}

document.querySelector("[data-newsletter-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = document.querySelector("[data-newsletter-status]");
  if (status) {
    status.textContent = "Newsletter sign-up is not connected yet.";
    status.hidden = false;
  }
});

document.querySelectorAll("[data-checkout]").forEach((checkoutButton) => checkoutButton.addEventListener("click", async () => {
  checkoutButton.disabled = true;
  checkoutButton.textContent = "Connecting to Stripe…";
  try {
    await currencyReady;
    const response = await fetch("/api/create-checkout-session", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: getCart().map(({ id, quantity, size }) => ({ id, quantity, size })), currency: activeCurrency })
    });
    const result = await response.json();
    if (!response.ok || !result.url) throw new Error(result.error || "Checkout could not be started.");
    window.location.assign(result.url);
  } catch (error) {
    alert(error.message || "Something went wrong.");
    checkoutButton.disabled = false;
    checkoutButton.textContent = "Checkout";
  }
}));
updateCartViews();
