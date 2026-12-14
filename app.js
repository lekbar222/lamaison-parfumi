const whatsappNumber = "22234342784";

const products = [
  { id: 1, name: "Santal Obscur", family: "خشبي", note: "صندل · خشب · فانيليا", tone: "#e7dfcf", liquid: "#9a7c48", prices: { "5": 120, "10": 220, "20": 380, "100": 1450 }, badge: "الأكثر طلباً" },
  { id: 2, name: "Rose Éclat", family: "زهري", note: "ورد · عنبر · مسك", tone: "#ead9d5", liquid: "#bd7d78", prices: { "5": 110, "10": 200, "20": 350, "100": 1350 } },
  { id: 3, name: "Amber Royale", family: "شرقي", note: "عنبر · خشب بخور · فانيليا", tone: "#dfd2bd", liquid: "#9b663f", prices: { "5": 130, "10": 240, "20": 420, "100": 1550 }, badge: "اختيار فاخر" },
  { id: 4, name: "Oud Imperial", family: "خشبي", note: "عود · توابل · جلد", tone: "#d8d2c5", liquid: "#5e5141", prices: { "5": 150, "10": 280, "20": 500, "100": 1850 } },
  { id: 5, name: "Citrus Neroli", family: "منعش", note: "برتقال · زهر البرتقال · نعناع", tone: "#e8e4cc", liquid: "#c9a95d", prices: { "5": 100, "10": 180, "20": 320, "100": 1250 } },
  { id: 6, name: "Velvet Musk", family: "زهري", note: "مسك أبيض · ياسمين · فانيليا", tone: "#ddd9dc", liquid: "#d1bbb5", prices: { "5": 115, "10": 210, "20": 360, "100": 1400 } },
  { id: 7, name: "Mystique Oud", family: "شرقي", note: "عود · ورد · توابل", tone: "#dfcdbf", liquid: "#743f32", prices: { "5": 145, "10": 260, "20": 470, "100": 1750 } },
  { id: 8, name: "Marine Light", family: "منعش", note: "ليمون · ماء البحر · أخشاب", tone: "#d4e0df", liquid: "#91b1ad", prices: { "5": 105, "10": 190, "20": 330, "100": 1280 } }
];

let cart = [];
let activeFilter = "الكل";

const grid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

function formatPrice(value) {
  return new Intl.NumberFormat("ar-MR", { maximumFractionDigits: 0 }).format(value) + " أوقية";
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = products.filter(product =>
    (activeFilter === "الكل" || product.family === activeFilter) &&
    (!query || `${product.name} ${product.note} ${product.family}`.toLowerCase().includes(query))
  );

  grid.innerHTML = visible.map(product => `
    <article class="product-card" data-id="${product.id}">
      <div class="product-image" style="--tone:${product.tone}; --liquid:${product.liquid}">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <div class="mini-bottle" aria-hidden="true"></div>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="product-meta">${product.note}</p>
        <div class="size-row" aria-label="اختر حجم العطر">
          ${Object.entries(product.prices).map(([size, price], index) => `
            <button class="size-option ${index === 1 ? "active" : ""}" type="button" data-size="${size}" data-price="${price}">
              <span>${size} مل</span><b>${formatPrice(price)}</b>
            </button>
          `).join("")}
        </div>
        <button class="add-button" type="button" data-id="${product.id}">أضف إلى السلة</button>
      </div>
    </article>
  `).join("");
  emptyState.hidden = visible.length > 0;
}

grid.addEventListener("click", event => {
  const sizeButton = event.target.closest(".size-option");
  if (sizeButton) {
    sizeButton.parentElement.querySelectorAll(".size-option").forEach(button => button.classList.remove("active"));
    sizeButton.classList.add("active");
  }

  const addButton = event.target.closest(".add-button");
  if (addButton) {
    const card = addButton.closest(".product-card");
    const product = products.find(item => item.id === Number(card.dataset.id));
    const selected = card.querySelector(".size-option.active");
    cart.push({
      key: `${product.id}-${selected.dataset.size}-${Date.now()}`,
      product,
      size: selected.dataset.size,
      price: Number(selected.dataset.price)
    });
    renderCart();
    openCart();
  }
});

document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  document.querySelectorAll(".filters button").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

function openCart() {
  cartOverlay.hidden = false;
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
}

function renderCart() {
  const items = document.getElementById("cartItems");
  document.getElementById("cartCount").textContent = cart.length;
  document.getElementById("cartTotal").textContent = formatPrice(cart.reduce((sum, item) => sum + item.price, 0));

  if (!cart.length) {
    items.innerHTML = '<p class="cart-empty">سلتك فارغة حاليًا.</p>';
    return;
  }

  items.innerHTML = cart.map(item => `
    <div class="cart-item" data-key="${item.key}">
      <div class="cart-thumb" style="--tone:${item.product.tone}; --liquid:${item.product.liquid}">
        <i></i>
      </div>
      <div>
        <h3>${item.product.name}</h3>
        <p>${item.size} مل · ${formatPrice(item.price)}</p>
      </div>
      <button type="button" aria-label="حذف ${item.product.name}" data-remove="${item.key}">×</button>
    </div>
  `).join("");
}

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter(item => item.key !== button.dataset.remove);
  renderCart();
});

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("whatsappOrder").addEventListener("click", () => {
  if (!cart.length) return;
  const lines = cart.map((item, index) =>
    `${index + 1}. ${item.product.name} — ${item.size} مل — ${formatPrice(item.price)}`
  );
  const total = formatPrice(cart.reduce((sum, item) => sum + item.price, 0));
  const message = `السلام عليكم، أريد تأكيد الطلب:\n\n${lines.join("\n")}\n\nالمجموع: ${total}\nالاسم:\nالولاية:\nالعنوان/التوصيل:`;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

renderProducts();
renderCart();
