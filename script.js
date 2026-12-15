const sampleProducts = [
  {name:"Fresh Red Apples",category:"Fruits",price:3.50,stock:120,emoji:"🍎"},
  {name:"Organic Bananas",category:"Fruits",price:1.80,stock:85,emoji:"🍌"},
  {name:"Green Broccoli",category:"Vegetables",price:2.40,stock:12,emoji:"🥦"},
  {name:"Farm Fresh Milk",category:"Dairy",price:2.99,stock:0,emoji:"🥛"},
  {name:"Whole Wheat Bread",category:"Bakery",price:2.25,stock:42,emoji:"🍞"}
];
let products = sampleProducts.map(p => ({...p}));
const rows = document.getElementById("productRows");
const productSearch = document.getElementById("productSearch");
const categoryFilter = document.getElementById("categoryFilter");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function statusFor(stock) {
  if (stock === 0) return '<span class="status out-stock">Out of stock</span>';
  if (stock < 20) return '<span class="status low-stock">Low stock</span>';
  return '<span class="status in-stock">In stock</span>';
}
function renderProducts() {
  const query = productSearch.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filtered = products.filter(p =>
    (p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)) &&
    (category === "all" || p.category === category)
  );
  rows.innerHTML = "";
  filtered.forEach((p) => {
    const index = products.indexOf(p);
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><div class="product-name"><span class="product-emoji">${p.emoji || "🛒"}</span>${escapeHTML(p.name)}</div></td>
      <td>${escapeHTML(p.category)}</td><td>$${Number(p.price).toFixed(2)}</td><td>${p.stock} pcs</td>
      <td>${statusFor(Number(p.stock))}</td><td><button class="action-btn" data-delete="${index}" title="Delete product" aria-label="Delete ${escapeHTML(p.name)}">•••</button></td>`;
    rows.appendChild(tr);
  });
  document.getElementById("productCount").textContent = `Showing ${filtered.length} of ${products.length} products`;
  if (!filtered.length) rows.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:25px;color:#98a1ae">No products found.</td></tr>';
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
productSearch.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
rows.addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  const index = Number(button.dataset.delete);
  const removed = products.splice(index, 1)[0];
  renderProducts();
  showToast(`${removed.name} removed from inventory.`);
});

const productDialog = document.getElementById("productDialog");
document.getElementById("addProductButton").addEventListener("click", () => productDialog.showModal());
document.getElementById("productForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = data.get("name").trim();
  const category = data.get("category");
  const price = Number(data.get("price"));
  const stock = Number(data.get("stock"));
  if (!name || price <= 0 || stock < 0) return showToast("Please enter valid product details.");
  const icons = {Fruits:"🍎",Vegetables:"🥦",Dairy:"🥛",Bakery:"🍞"};
  products.unshift({name,category,price,stock,emoji:icons[category] || "🛒"});
  form.reset();
  productDialog.close();
  renderProducts();
  showToast(`${name} added successfully.`);
});

document.getElementById("resetProducts").addEventListener("click", () => {
  products = sampleProducts.map(p => ({...p}));
  productSearch.value = "";
  categoryFilter.value = "all";
  renderProducts();
  showToast("Sample products restored.");
});
document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const query = document.getElementById("globalSearch").value.trim();
  if (!query) return showToast("Type something to search.");
  productSearch.value = query;
  categoryFilter.value = "all";
  renderProducts();
  document.getElementById("inventory").scrollIntoView({behavior:"smooth"});
  showToast(`Searching products for "${query}".`);
});
document.getElementById("reportButton").addEventListener("click", () => {
  const csv = ["Product,Category,Price,Stock", ...products.map(p => `"${p.name.replaceAll('"','""')}",${p.category},${p.price},${p.stock}`)].join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], {type:"text/csv"}));
  link.download = "grocify-product-report.csv";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Your product report has been generated.");
});
document.getElementById("insightButton").addEventListener("click", () => showToast("Sales insight: compare daily sales to identify your busiest days."));
document.getElementById("chartPeriod").addEventListener("change", event => {
  const values = {
    Daily:[92,77,63,45,31,19],
    Weekly:[55,70,82,66,90,76],
    Monthly:[35,48,62,72,83,95]
  }[event.target.value];
  document.querySelectorAll(".bar").forEach((bar,i) => bar.style.setProperty("--bar", values[i] + "%"));
  showToast(`${event.target.value} sales overview updated.`);
});
document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  document.getElementById("themeToggle").textContent = document.body.classList.contains("dark") ? "☀" : "☾";
});
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", () => {
  document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
  link.classList.add("active");
  document.getElementById("sidebar").classList.remove("open");
}));
renderProducts();
