// ===========================
// SHOPPING CART SYSTEM
// ===========================

let cartItems = [];
let allProducts = [];

// Initialize cart
document.addEventListener('DOMContentLoaded', function() {
    console.log('Cart system loaded');
    
    // Load cart based on login status
    initializeCart();
    
    // Load products if on shop page
    if (document.getElementById('show-product') || 
        document.getElementById('productDetailContainer')) {
        loadProducts();
    }
});

// Load products from API
function loadProducts() {
    fetch("https://oumrin.github.io/a/skin.json")
        .then(res => res.json())
        .then(data => {
            allProducts = data;
            displayProducts(allProducts);
            renderProductDetail();
        })
        .catch(err => console.log("Error loading products:", err));
}

// Initialize cart
function initializeCart() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (isLoggedIn) {
        const userData = getUserData();
        cartItems = userData ? (userData.cart || []) : [];
    } else {
        cartItems = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    }
    
    updateCartBadge();
}

// Display products on shop page
function displayProducts(products) {
    const container = document.getElementById("show-product");
    if (!container) return;

    container.innerHTML = products.map(p => `
        <div class="product col-6 col-md-4 col-lg-3">
            <div class="product-card d-flex flex-column">
                <img src="${p.img}" alt="${p.title}">
                <div class="mt-3">
                    <h6 class="mb-1">${p.title}</h6>
                    <div class="d-flex justify-content-between align-items-center">
                        <strong>$${p.price}</strong>
                        <small class="text-muted">${p.rating} ★</small>
                    </div>
                    <p class="small text-muted mb-2">${p.excerpt}</p>
                    <div class="d-flex gap-2">
                        <a class="btn btn-sm btn-primary flex-grow-1" href="product.html?id=${p.id}">Details</a>
                        <button class="btn btn-outline-dark btn-sm" onclick="addToCart(${p.id})">Add</button>
                    </div>
                </div>
            </div>
        </div>
    `).join("");
}

// Add item to cart
window.addToCart = function(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const qtyInput = document.getElementById(`qty-${productId}`);
    const qty = qtyInput ? parseInt(qtyInput.value) : 1;

    // Check if item already in cart
    const exists = cartItems.find(i => i.id === productId);

    if (exists) {
        exists.qty += qty;
    } else {
        cartItems.push({ 
            ...product, 
            qty: qty,
            addedDate: new Date().toISOString()
        });
    }

    // Save based on login status
    if (checkLoginStatus()) {
        saveUserData('cart', cartItems);
    } else {
        localStorage.setItem('guest_cart', JSON.stringify(cartItems));
    }
    
    updateCartBadge();
    updateCartDisplay();

    Swal.fire({
        title: `Added to cart!`,
        html: `<strong>${product.title}</strong><br>Quantity: ${qty}`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false
    });
};

// Update cart badge
function updateCartBadge() {
    const badge = document.querySelector(".cart-badge");
    if (badge) {
        const total = cartItems.reduce((sum, item) => sum + item.qty, 0);
        badge.textContent = total;
        badge.style.display = total > 0 ? 'flex' : 'none';
    }
}

// Update cart display in offcanvas
function updateCartDisplay() {
    const cartBox = document.querySelector("#card-Item");
    if (!cartBox) return;

    if (cartItems.length === 0) {
        cartBox.innerHTML = `
            <div class="w-100 h-auto text-center">
                <i class="bi bi-cart-x fs-4"></i>
                <p class="text-center mt-3 fs-5">Your Cart Is Empty</p>
                <a href="products.html" class="btn btn-primary mt-2">Shop Now</a>
            </div>`;
        return;
    }

    let cartHTML = cartItems.map(item => `
        <div class="d-flex justify-content-between align-items-center border-bottom mb-2 w-100">
            <div class="d-flex gap-2 align-items-center" style="max-width: 70%;">
                <img src="${item.img}" style="width:50px; height:50px; object-fit:cover; border-radius:5px;">
                <div>
                    <h6 class="fw-bold mb-0 text-truncate" style="max-width:150px;">${item.title}</h6>
                    <small>$${item.price} x ${item.qty}</small>
                </div>
            </div>
            <div class="d-flex flex-column align-items-end">
                <p class="fw-bold mb-1">$${(item.price * item.qty).toFixed(2)}</p>
                <button class="btn btn-sm btn-outline-danger" onclick="removeItem(${item.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        </div>
    `).join("");

    const subtotal = cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const delivery = 2;
    const total = subtotal + delivery;

    cartHTML += `
        <div class="mt-3 border-top pt-2 w-100">
            <div class="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <strong>$${subtotal.toFixed(2)}</strong>
            </div>
            <div class="d-flex justify-content-between mb-2">
                <span>Delivery</span>
                <strong>$${delivery.toFixed(2)}</strong>
            </div>
            <hr/>
            <div class="d-flex justify-content-between mb-3">
                <h5 class="fw-bold">Total</h5>
                <h5 class="fw-bold">$${total.toFixed(2)}</h5>
            </div>
            <button class="checkout-btn w-100" onclick="processCheckout()">Proceed to Checkout</button>
        </div>
    `;

    cartBox.innerHTML = cartHTML;
}

// Remove item from cart
window.removeItem = function(id) {
    cartItems = cartItems.filter(i => i.id !== id);
    
    // Save based on login status
    if (checkLoginStatus()) {
        saveUserData('cart', cartItems);
    } else {
        localStorage.setItem('guest_cart', JSON.stringify(cartItems));
    }
    
    updateCartBadge();
    updateCartDisplay();
};

// Product detail page
function renderProductDetail() {
    const box = document.getElementById("productDetailContainer");
    if (!box) return;
    
    const id = parseInt(new URLSearchParams(location.search).get("id"));
    const product = allProducts.find(p => p.id === id);
    
    if (!product) {
        box.innerHTML = "<p>Product not found.</p>";
        return;
    }
    
    box.innerHTML = `
        <div class="container12 shadow d-flex justify-content-center align-items-center">
            <div class="left">
                <img src="${product.img}" alt="${product.title}">
            </div>
            <div class="right">
                <h1>${product.title}</h1>
                <p>${product.excerpt}</p>
                <div class="price">
                    <span class="old">$25.99</span>
                    <span class="new">$${product.price}</span>
                </div>
                <label class="label">Quantity</label>
                <div class="qty-box">
                    <button onclick="UpdateQty(${product.id}, -1)">-</button>
                    <input id="qty-${product.id}" value="1" readonly>
                    <button onclick="UpdateQty(${product.id}, 1)">+</button>
                </div>
                <div class="d-flex gap-2 mt-3">
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to cart</button>
                    <a href="products.html" class="btn btn-outline-secondary">Back to shop</a>
                </div>
            </div>
        </div>
    `;
}

// Update quantity
window.UpdateQty = function(productID, change) {
    const input = document.getElementById(`qty-${productID}`);
    if (!input) return;
    
    let qty = parseInt(input.value);
    qty += change;
    if (qty < 1) qty = 1;
    input.value = qty;
};