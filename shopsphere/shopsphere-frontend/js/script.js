const API = "http://localhost:8080/api/products";

let allProducts = [];

if (document.getElementById("products")) {
  fetch(API)
    .then((res) => res.json())
    .then((products) => {
      allProducts = products;

      renderProducts(products);
    });
}

function renderProducts(products) {
  let html = "";

  products.forEach((p) => {
    html += `
<div class="card">

<img src="${p.imageUrl}" onerror="this.src='images/product.png'">

<h3>${p.name}</h3>

<p>${p.description}</p>

<div class="price">₹ ${p.price}</div>

<button onclick="orderProduct(${p.id})">Order</button>

</div>
`;
  });

  document.getElementById("products").innerHTML = html;
}

function searchProducts() {
  const keyword = document.getElementById("searchBox").value.toLowerCase();

  const filtered = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(keyword) ||
      p.description.toLowerCase().includes(keyword),
  );

  renderProducts(filtered);
}

//   Login
function login() {
  fetch("http://localhost:8080/api/auth/login", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
    }),
  })
    .then(async (res) => {
      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");

        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.name);
      localStorage.setItem("role", data.role);

      window.location = "index.html";
    })

    .catch(() => {
      alert("Server error. Please try again.");
    });
}

function orderProduct(productId) {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Please login first");

    window.location = "login.html";

    return;
  }

  fetch("http://localhost:8080/api/orders", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },

    body: JSON.stringify({
      productId: productId,
    }),
  })
    .then((res) => res.json())
    .then(() => alert("Order placed"));
}

function signup() {
  fetch("http://localhost:8080/api/auth/signup", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
    }),
  }).then(() => {
    alert("Account created");

    window.location = "login.html";
  });
}

function loadNavbar() {
  const nav = document.getElementById("navLinks");

  if (!nav) return; // prevent crash if navbar not present

  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");

  if (username) {
    let html = `
      <span>Hello ${username}</span>
      <a href="orders.html">Orders</a>
      <a href="#" onclick="logout()">Logout</a>
    `;

    if (role === "ADMIN") {
      html += `<a href="admin.html">Admin</a>`;
    }

    nav.innerHTML = html;
  }
}

loadNavbar();

function logout() {
  localStorage.clear();

  window.location = "index.html";
}

function loadOrders() {
  const token = localStorage.getItem("token");

  fetch("http://localhost:8080/api/orders/my", {
    headers: {
      Authorization: "Bearer " + token,
    },
  })
    .then((res) => res.json())
    .then((data) => {
      let html = "";

      data.forEach((o) => {
        html += `

<div class="card">

<h3>Order #${o.orderId}</h3>

<p>Status: ${o.productName}</p>
<p>Status: ${o.status}</p>

<p>Total: ₹${o.price}</p>

</div>

`;
      });

      document.getElementById("orders").innerHTML = html;
    });
}

function addProduct() {
  const token = localStorage.getItem("token");

  const name = document.getElementById("name").value;
  const price = document.getElementById("price").value;
  const description = document.getElementById("description").value;
  const imageUrl = document.getElementById("imageUrl").value;

  if (!imageUrl) {
    alert("Image URL is required");
    return;
  }

  if (imageUrl.length > 250) {
    alert("Image URL cannot exceed 250 characters");
    return;
  }

  fetch("http://localhost:8080/api/products", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },

    body: JSON.stringify({
      name: name,
      price: price,
      description: description,
      imageUrl: imageUrl,
    }),
  })
    .then((res) => res.json())
    .then(() => {
      alert("Product added");
      window.location = "admin.html";
    });
}

function loadAdminOrders() {
  const token = localStorage.getItem("token");

  fetch("http://localhost:8080/api/orders/admin", {
    headers: {
      Authorization: "Bearer " + token,
    },
  })
    .then((res) => res.json())
    .then((data) => renderAdminOrders(data));
}

function renderAdminOrders(data) {
  let html = `

  <table border="1" cellpadding="10">

  <tr>
  <th>Order ID</th>
  <th>User</th>
  <th>Product</th>
  <th>Price</th>
  <th>Status</th>
  <th>Action</th>
  </tr>

  `;

  data.forEach((o) => {
    let actionBtn = "";

    if (o.status === "PENDING") {
      actionBtn = `
      <button onclick="updateOrder(${o.orderId},'ACCEPTED')">
        Accept
      </button>
      `;
    } else if (o.status === "ACCEPTED") {
      actionBtn = `
      <button onclick="updateOrder(${o.orderId},'DELIVERED')">
        Deliver
      </button>
      `;
    } else if (o.status === "DELIVERED") {
      actionBtn = `<span style="color:green;font-weight:bold">Completed</span>`;
    }

    html += `

    <tr>

    <td>${o.orderId}</td>

    <td>${o.userName}</td>

    <td>${o.productName}</td>

    <td>₹ ${o.price}</td>

    <td>${o.status}</td>

    <td>${actionBtn}</td>

    </tr>

    `;
  });

  html += `</table>`;

  document.getElementById("adminOrders").innerHTML = html;
}

function updateOrder(id, status) {
  const token = localStorage.getItem("token");

  fetch(`http://localhost:8080/api/orders/${id}/status?status=${status}`, {
    method: "PUT",

    headers: {
      Authorization: "Bearer " + token,
    },
  }).then(() => loadAdminOrders());
}

function loadAdminProducts() {
  fetch("http://localhost:8080/api/products")
    .then((res) => res.json())
    .then((products) => {
      let html = `

        <table border="1" cellpadding="10">

        <tr>
        <th>ID</th>
        <th>Image</th>
        <th>Name</th>
        <th>Price</th>
        <th>Action</th>
        </tr>

        `;

      products.forEach((p) => {
        html += `

        <tr>

        <td>${p.id}</td>

        <td><img src="${p.imageUrl}" width="60" onerror="this.src='images/product.png'"></td>

        <td>${p.name}</td>

        <td>₹ ${p.price}</td>

        <td>

        <button onclick="deleteProduct(${p.id})">Delete</button>

        </td>

        </tr>

        `;
      });

      html += `</table>`;

      document.getElementById("adminProducts").innerHTML = html;
    });
}

function deleteProduct(id) {
  const token = localStorage.getItem("token");

  fetch("http://localhost:8080/api/products/" + id, {
    method: "DELETE",

    headers: {
      Authorization: "Bearer " + token,
    },
  }).then(() => loadAdminProducts());
}

function showTab(tabId, btn) {
  // hide all tabs
  document
    .querySelectorAll(".tab-content")
    .forEach((tab) => (tab.style.display = "none"));

  // remove active from all buttons
  document
    .querySelectorAll(".tab-btn")
    .forEach((b) => b.classList.remove("active"));

  // show selected tab
  document.getElementById(tabId).style.display = "block";

  // activate clicked button
  btn.classList.add("active");
}

const path = window.location.pathname;

if (path.includes("orders.html")) {
  loadOrders();
}

if (path.includes("admin.html")) {
  loadAdminProducts();
  loadAdminOrders();
}