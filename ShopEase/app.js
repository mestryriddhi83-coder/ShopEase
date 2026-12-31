import { getProducts } from "./api.js";

const productsBox = document.getElementById("products");
const search = document.getElementById("search");
const category = document.getElementById("category");
const sort = document.getElementById("sort");
const loading = document.getElementById("loading");
const error = document.getElementById("error");

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const clearCart = document.getElementById("clearCart");

let products = [];

let cart = JSON.parse(
  localStorage.getItem("shopeaseCart")
) || [];

function saveCart() {
  localStorage.setItem(
    "shopeaseCart",
    JSON.stringify(cart)
  );

  updateCart();
}

function updateCart() {
  cartCount.textContent = cart.reduce(
    (total, item) => total + item.quantity, 0
  );

  cartItems.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    cartItems.textContent = "Your cart is empty.";
  }

  cart.forEach(item => {
    total += item.price * item.quantity;

    const div = document.createElement("div");
    div.className = "cart-item";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.title;

    const details = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = item.title;

    const price = document.createElement("p");
    price.textContent = `Price: $${item.price}`;

    const quantity = document.createElement("p");
    quantity.textContent = `Quantity: ${item.quantity}`;

    const remove = document.createElement("button");
    remove.textContent = "Remove";

    remove.addEventListener("click", () => {
      cart = cart.filter(p => p.id !== item.id);
      saveCart();
    });

    details.append(name, price, quantity);
    div.append(img, details, remove);
    cartItems.appendChild(div);
  });

  cartTotal.textContent = total.toFixed(2);
}

async function loadProducts() {
  try {
    loading.style.display = "block";
    error.textContent = "";

    products = await getProducts();

    const categories = [
      ...new Set(products.map(p => p.category))
    ];

    categories.forEach(item => {
      const option = document.createElement("option");
      option.value = item;
      option.textContent = item;
      category.appendChild(option);
    });

    displayProducts(products);

  } catch (err) {
    error.textContent =
      "Unable to load products. Please try again.";

  } finally {
    loading.style.display = "none";
  }
}

function displayProducts(items) {
  productsBox.innerHTML = "";

  if (items.length === 0) {
    productsBox.textContent = "No products found.";
    return;
  }

  items.forEach(product => {
    const card = document.createElement("div");
    card.className = "card";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;

    const title = document.createElement("h3");
    title.textContent = product.title;

    const price = document.createElement("p");
    price.textContent = `Price: $${product.price}`;

    const productCategory = document.createElement("p");
    productCategory.textContent =
      `Category: ${product.category}`;

    const button = document.createElement("button");
    button.textContent = "Add to Cart";

    button.addEventListener("click", () => {
      const existing = cart.find(
        p => p.id === product.id
      );

      if (existing) {
        existing.quantity++;
      } else {
        cart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity: 1
        });
      }

      saveCart();
    });

    card.append(
      img, title, price, productCategory, button
    );

    productsBox.appendChild(card);
  });
}

function filterProducts() {
  let result = [...products];

  const query = search.value.toLowerCase();

  result = result.filter(p =>
    p.title.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    p.description.toLowerCase().includes(query)
  );

  if (category.value !== "all") {
    result = result.filter(
      p => p.category === category.value
    );
  }

  if (sort.value === "low") {
    result.sort((a, b) => a.price - b.price);
  } else if (sort.value === "high") {
    result.sort((a, b) => b.price - a.price);
  } else if (sort.value === "az") {
    result.sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }

  displayProducts(result);
}

search.addEventListener("input", filterProducts);
category.addEventListener("change", filterProducts);
sort.addEventListener("change", filterProducts);

clearCart.addEventListener("click", () => {
  cart = [];
  saveCart();
});

updateCart();
loadProducts();