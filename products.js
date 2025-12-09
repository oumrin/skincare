// ===========================
// GLOBAL VARIABLES
// ===========================
let cartItems = JSON.parse(localStorage.getItem("cart")) || [];
let allProducts = [];
let searchHistory = JSON.parse(localStorage.getItem('glowskinSearchHistory')) || [];

// ===========================
// USER-SPECIFIC DATA MANAGEMENT
// ===========================

// Check login status
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const lastLogin = localStorage.getItem('lastLogin');
    
    // Check if session is expired (24 hours)
    if (lastLogin) {
        const lastLoginTime = new Date(lastLogin);
        const currentTime = new Date();
        const hoursDiff = (currentTime - lastLoginTime) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
            // Session expired
            localStorage.removeItem('currentUser');
            localStorage.setItem('isLoggedIn', 'false');
            return false;
        }
    }
    
    return isLoggedIn && currentUser.id;
}

// Get current user's data
function getUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.id) return null;
    
    const userData = JSON.parse(localStorage.getItem(`userData_${currentUser.id}`) || '{}');
    return { ...currentUser, ...userData };
}

// Save user data
function saveUserData(key, value) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.id) return false;
    
    const userDataKey = `userData_${currentUser.id}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    
    userData[key] = value;
    localStorage.setItem(userDataKey, JSON.stringify(userData));
    return true;
}

// Get user's cart
function getUserCart() {
    const userData = getUserData();
    return userData ? userData.cart || [] : [];
}

// Save user's cart
function saveUserCart(cartItems) {
    return saveUserData('cart', cartItems);
}

// Get user's orders
function getUserOrders() {
    const userData = getUserData();
    return userData ? userData.orders || [] : [];
}

// Save user's order
function saveUserOrder(order) {
    const orders = getUserOrders();
    orders.push(order);
    return saveUserData('orders', orders);
}

// Authentication UI
function updateAuthUI() {
    const userDropdownMenu = document.getElementById('userDropdownMenu');
    const userDropdownToggle = document.getElementById('userDropdown');
    const isLoggedIn = checkLoginStatus();
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!userDropdownMenu) return;
    
    if (isLoggedIn && currentUser.id) {
        // User is logged in
        userDropdownMenu.innerHTML = `
            <li>
                <div class="dropdown-header">
                    <strong>${currentUser.name || 'User'}</strong>
                    <div class="small text-muted">${currentUser.email}</div>
                </div>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="profile.html"><i class="fas fa-user-circle me-2"></i> My Profile</a></li>
            <li><a class="dropdown-item" href="profile.html"><i class="fas fa-box me-2"></i> My Orders</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" onclick="logout()"><i class="fas fa-sign-out-alt me-2"></i> Logout</a></li>
        `;
        
        if (userDropdownToggle) {
            userDropdownToggle.innerHTML = `<i class="fas fa-user-check me-1"></i> ${currentUser.name || 'Account'}`;
        }
    } else {
        // User is not logged in
        userDropdownMenu.innerHTML = `
            <li><a class="dropdown-item" href="LoginWithResponsive.html"><i class="fas fa-sign-in-alt me-2"></i> Login</a></li>
            <li><a class="dropdown-item" href="LoginWithResponsive.html"><i class="fas fa-user-plus me-2"></i> Register</a></li>
        `;
        
        if (userDropdownToggle) {
            userDropdownToggle.innerHTML = `<i class="fas fa-user me-1"></i> Account`;
        }
    }
}

// Logout function
function logout() {
    Swal.fire({
        title: 'Logout?',
        text: 'Are you sure you want to logout?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#ff6b6b',
        cancelButtonColor: '#90c695',
        confirmButtonText: 'Yes, logout',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.removeItem('currentUser');
            localStorage.setItem('isLoggedIn', 'false');
            updateAuthUI();
            
            Swal.fire({
                icon: 'success',
                title: 'Logged out!',
                text: 'You have been logged out successfully.',
                timer: 1500,
                showConfirmButton: false
            }).then(() => {
                window.location.href = 'index.html';
            });
        }
    });
}

// ===========================
// PRODUCT FETCHING AND DISPLAY
// ===========================

// Fetch products from API
fetch("https://oumrin.github.io/a/skin.json")
  .then(res => res.json())
  .then(data => {
    allProducts = data;
    displayProducts(allProducts);
    renderProductDetail();
    updateCartBadge();
    renderSimilarProducts();
    updateAuthUI();
    initSearch();
  })
  .catch(err => console.log("API Error:", err));

// Display products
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
            <a class="btn btn-sm btn-primary flex-grow-1" 
               href="product.html?id=${p.id}">Details</a>
            <button class="btn btn-outline-dark btn-sm" 
                    onclick="addToCart(${p.id})">Add</button>
          </div>
        </div>
      </div>
    </div>
  `).join("");
}

// ===========================
// CART SYSTEM (UPDATED FOR USER-SPECIFIC)
// ===========================

// Initialize cart based on login status
function initializeCart() {
    const isLoggedIn = checkLoginStatus();
    if (isLoggedIn) {
        cartItems = getUserCart();
    } else {
        cartItems = JSON.parse(localStorage.getItem("guest_cart") || "[]");
    }
    updateCartBadge();
}

// Add to cart - now user-specific
window.addToCart = function(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const qtyInput = document.getElementById(`qty-${productId}`);
    const qty = qtyInput ? parseInt(qtyInput.value) : 1;

    const exists = cartItems.find(i => i.id === productId);

    if (exists) {
        exists.qty += qty;
    } else {
        cartItems.push({ ...product, qty });
    }

    // Save based on login status
    if (checkLoginStatus()) {
        saveUserCart(cartItems);
    } else {
        localStorage.setItem("guest_cart", JSON.stringify(cartItems));
    }
    
    updateCartBadge();

    Swal.fire({
        title: `${product.title} added to cart!`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false
    });
};

// Update cart badge
function updateCartBadge() {
    const badge = document.querySelector(".cart-badge");
    const cartBox = document.querySelector("#card-Item");

    if (badge) {
        const total = cartItems.reduce((sum, item) => sum + item.qty, 0);
        badge.textContent = total;
        badge.style.display = total > 0 ? 'flex' : 'none';
    }

    if (!cartBox) return;

    if (cartItems.length === 0) {
        cartBox.innerHTML = `
            <div class="w-100 h-auto text-center">
                <i class="bi bi-cart-x fs-4"></i>
                <p class="text-center mt-3 fs-5">Your Cart Is Empty</p>
            </div>`;
        return;
    }

    let cartHTML = cartItems.map(item => `
        <div class="d-flex justify-content-between align-items-center border-bottom mb-2 w-100">
            <div class="d-flex gap-2 align-items-center" style="max-width: 70%;">
                <img src="${item.img}" style="width:50px; height:50px; object-fit:cover;">
                <div>
                    <h6 class="fw-bold mb-0 text-truncate">${item.title}</h6>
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
function removeItem(id) {
    cartItems = cartItems.filter(i => i.id !== id);
    
    // Save based on login status
    if (checkLoginStatus()) {
        saveUserCart(cartItems);
    } else {
        localStorage.setItem("guest_cart", JSON.stringify(cartItems));
    }
    
    updateCartBadge();
}

// ===========================
// CHECKOUT SYSTEM (UPDATED)
// ===========================

// Process checkout
function processCheckout() {
    if (cartItems.length === 0) {
        Swal.fire('Cart Empty', 'Add items to cart first!', 'warning');
        return;
    }
    
    const isLoggedIn = checkLoginStatus();
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!isLoggedIn) {
        // Ask user to login or continue as guest
        Swal.fire({
            title: 'Login Required',
            html: `
                <div class="text-start">
                    <p>Login to save your order history and get:</p>
                    <ul class="text-start">
                        <li>📦 Track your orders</li>
                        <li>💳 Faster checkout next time</li>
                        <li>🎁 Personalized recommendations</li>
                        <li>⭐ Save your preferences</li>
                    </ul>
                </div>
            `,
            icon: 'info',
            showCancelButton: true,
            confirmButtonText: 'Login & Checkout',
            cancelButtonText: 'Continue as Guest',
            showDenyButton: true,
            denyButtonText: 'Register First'
        }).then((result) => {
            if (result.isConfirmed) {
                // Save current cart for after login
                localStorage.setItem('guest_cart', JSON.stringify(cartItems));
                localStorage.setItem('redirectAfterLogin', window.location.href);
                window.location.href = 'LoginWithResponsive.html';
            } else if (result.isDenied) {
                localStorage.setItem('guest_cart', JSON.stringify(cartItems));
                localStorage.setItem('redirectAfterLogin', window.location.href);
                window.location.href = 'LoginWithResponsive.html';
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                completeGuestCheckout();
            }
        });
        return;
    }
    
    // User is logged in - process checkout
    completeUserCheckout(currentUser);
}

// Guest checkout
function completeGuestCheckout() {
    const order = {
        id: 'GUEST_' + Date.now(),
        date: new Date().toISOString(),
        items: [...cartItems],
        subtotal: cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0),
        delivery: 2,
        total: cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0) + 2,
        status: 'completed',
        guest: true,
        email: prompt('Enter your email for order confirmation (optional):') || ''
    };
    
    // Save guest order
    const guestOrders = JSON.parse(localStorage.getItem('guest_orders') || '[]');
    guestOrders.push(order);
    localStorage.setItem('guest_orders', JSON.stringify(guestOrders));
    
    // Clear cart
    cartItems = [];
    localStorage.setItem("guest_cart", JSON.stringify(cartItems));
    updateCartBadge();
    
    Swal.fire({
        title: '🎉 Order Placed Successfully!',
        html: `
            <div class="text-start">
                <p><strong>Order ID:</strong> ${order.id}</p>
                <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
                ${order.email ? `<p><strong>Confirmation sent to:</strong> ${order.email}</p>` : ''}
                <p class="mt-3"><small><i class="fas fa-info-circle"></i> Your order was placed as a guest. <a href="LoginWithResponsive.html" class="text-primary">Create an account</a> to track future orders.</small></p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: 'Continue Shopping'
    }).then(() => {
        window.location.href = 'products.html';
    });
}

// User checkout
function completeUserCheckout(currentUser) {
    const order = {
        id: 'USER_' + Date.now(),
        date: new Date().toISOString(),
        items: [...cartItems],
        subtotal: cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0),
        delivery: 2,
        total: cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0) + 2,
        status: 'completed',
        userEmail: currentUser.email,
        userId: currentUser.id
    };
    
    // Save to user's orders
    saveUserOrder(order);
    
    // Clear cart
    cartItems = [];
    saveUserCart(cartItems);
    updateCartBadge();
    
    Swal.fire({
        title: '🎉 Order Placed Successfully!',
        html: `
            <div class="text-start">
                <p><strong>Order ID:</strong> ${order.id}</p>
                <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
                <p><strong>Thank you, ${currentUser.name}!</strong></p>
                <p>Your order has been saved to your account.</p>
            </div>
        `,
        icon: 'success',
        confirmButtonText: 'View Orders',
        showCancelButton: true,
        cancelButtonText: 'Continue Shopping'
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = 'profile.html';
        } else {
            window.location.href = 'products.html';
        }
    });
}

// ===========================
// OTHER FUNCTIONS (KEEP THESE)
// ===========================

// Update QTY (Detail page)
window.UpdateQty = function(productID, change) {
    const input = document.getElementById(`qty-${productID}`);
    if (!input) return;
    
    let qty = parseInt(input.value);
    qty += change;
    if (qty < 1) qty = 1;
    input.value = qty;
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
    
    renderSimilarProducts(product);
}

// ===========================
// SHOW SIMILAR PRODUCTS
// ===========================
function renderSimilarProducts(currentProduct) {
  const similarBox = document.getElementById("similarProductContainer");
  if (!similarBox || !currentProduct) return;

  similarBox.innerHTML = "";

  const mainWords = (currentProduct.title || "").toLowerCase().split(" ");
  const category = (currentProduct.category || "").toLowerCase();
  const skinType = (currentProduct.skin || "").toLowerCase();

  // combine items (allProducts or items) filtering and scoring
  const similarProducts = allProducts
    .filter(p => p.id !== currentProduct.id) // skip main product
    .map(p => {
      let score = 0;
      const title = (p.title || "").toLowerCase();
      const pCategory = (p.category || "").toLowerCase();
      const pSkin = (p.skin || "").toLowerCase();

      // title word match
      if (mainWords.some(word => title.includes(word))) score += 2;

      // same category
      if (category && pCategory === category) score += 1;

      // same skin type
      if (skinType && pSkin === skinType) score += 1;

      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score) // highest score first
    .map(item => item.product)
    .slice(0, 8); // show max 8 products

  if (!similarProducts.length) {
    similarBox.innerHTML = "<p>No similar products found.</p>";
    return;
  }

  similarBox.innerHTML = similarProducts
    .map(
      p => `
   <div class="col-6 col-md-3">
  <div class="sim-card cool-card text-center">
    
    <div class="img-box">
      <img src="${p.img}" class="img-fluid" alt="${p.title}">
    </div>

    <h6 class="product-title">${p.title}</h6>

    <p class="rating">${p.rating || 0} ★</p>

    <p class="price">$${p.price || "N/A"}</p>

    <a href="product.html?id=${p.id}" class="btn view-btn">View</a>
  </div>
</div>

  `
    )
    .join("");
}

// Search functions (keep your existing search code)
const search = () => {
    const value = document.getElementById("search-item").value.toUpperCase();
    const products = document.querySelectorAll(".product");
    
    products.forEach(product => {
        const title = product.querySelector("h6").textContent.toUpperCase();
        product.style.display = title.includes(value) ? "" : "none";
    });
};

// Initialize everything
document.addEventListener('DOMContentLoaded', function() {
    // Update auth UI
    updateAuthUI();
    
    // Initialize cart based on login status
    initializeCart();
    
    // Initialize search
    const searchInput = document.getElementById('search-input') || document.getElementById('search-item');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchProductsByName(this.value);
            }
        });
    }
});

// Simple search by name
function searchProductsByName(searchTerm) {
    if (!searchTerm || searchTerm.trim() === '') {
        displayProducts(allProducts);
        return;
    }
    
    const term = searchTerm.toLowerCase().trim();
    const filtered = allProducts.filter(product => {
        const title = product.title ? product.title.toLowerCase() : '';
        return title.includes(term);
    });
    
    displayProducts(filtered);
    
    if (filtered.length === 0) {
        const container = document.getElementById("show-product");
        if (container) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fas fa-search fa-3x text-muted mb-3"></i>
                    <h4>No products found for "${searchTerm}"</h4>
                    <p class="text-muted">Try a different search term</p>
                    <button class="btn btn-primary" onclick="clearSearch()">
                        Show All Products
                    </button>
                </div>
            `;
        }
    }
}

function clearSearch() {
    const searchInput = document.getElementById('search-input') || document.getElementById('search-item');
    if (searchInput) {
        searchInput.value = '';
    }
    displayProducts(allProducts);
}
// ===========================
// ORDER MANAGEMENT SYSTEM
// ===========================

// Save order to user's history
function saveOrderToUser(orderData) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!currentUser.id) {
        console.error("No user logged in");
        return false;
    }
    
    // Get user's existing data
    const userDataKey = `userData_${currentUser.id}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    
    // Initialize orders array if it doesn't exist
    if (!userData.orders) {
        userData.orders = [];
    }
    
    // Add new order with complete details
    const order = {
        ...orderData,
        orderNumber: generateOrderNumber(),
        timestamp: new Date().toISOString(),
        status: 'processing', // processing, shipped, delivered, cancelled
        trackingNumber: generateTrackingNumber(),
        paymentMethod: 'Credit Card', // You can make this dynamic
        shippingAddress: getUserShippingAddress(),
        estimatedDelivery: calculateEstimatedDelivery()
    };
    
    userData.orders.push(order);
    
    // Save updated user data
    localStorage.setItem(userDataKey, JSON.stringify(userData));
    
    // Also save to global orders for admin view
    saveToGlobalOrders(order);
    
    return order;
}

// Generate unique order number
function generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
}

// Generate tracking number
function generateTrackingNumber() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// Get user's shipping address (simplified - you should create a proper address form)
function getUserShippingAddress() {
    const userData = getUserData();
    return userData.shippingAddress || {
        street: "123 Main St",
        city: "New York",
        state: "NY",
        zipCode: "10001",
        country: "USA"
    };
}

// Calculate estimated delivery date (7-14 days from now)
function calculateEstimatedDelivery() {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7 + Math.floor(Math.random() * 7));
    return deliveryDate.toISOString().split('T')[0]; // YYYY-MM-DD format
}

// Save to global orders list (for admin dashboard)
function saveToGlobalOrders(order) {
    const allOrders = JSON.parse(localStorage.getItem('allOrders') || '[]');
    allOrders.push(order);
    localStorage.setItem('allOrders', JSON.stringify(allOrders));
}

// Get all orders for current user
function getUserOrders() {
    const userData = getUserData();
    return userData ? (userData.orders || []) : [];
}

// Get specific order by ID
function getOrderById(orderId) {
    const orders = getUserOrders();
    return orders.find(order => order.id === orderId || order.orderNumber === orderId);
}

// Update order status
function updateOrderStatus(orderId, newStatus) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.id) return false;
    
    const userDataKey = `userData_${currentUser.id}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    
    if (userData.orders) {
        const orderIndex = userData.orders.findIndex(order => 
            order.id === orderId || order.orderNumber === orderId
        );
        
        if (orderIndex !== -1) {
            userData.orders[orderIndex].status = newStatus;
            userData.orders[orderIndex].updatedAt = new Date().toISOString();
            localStorage.setItem(userDataKey, JSON.stringify(userData));
            return true;
        }
    }
    return false;
}

// Get order statistics
function getUserOrderStats() {
    const orders = getUserOrders();
    
    return {
        totalOrders: orders.length,
        totalSpent: orders.reduce((sum, order) => sum + order.total, 0),
        pendingOrders: orders.filter(order => order.status === 'processing').length,
        deliveredOrders: orders.filter(order => order.status === 'delivered').length,
        lastOrder: orders.length > 0 ? orders[orders.length - 1] : null,
        favoriteCategory: getFavoriteCategory(orders)
    };
}

// Get user's favorite product category
function getFavoriteCategory(orders) {
    if (orders.length === 0) return "None";
    
    const categories = {};
    orders.forEach(order => {
        order.items.forEach(item => {
            // Assuming each product has a category field
            const category = item.category || 'Unknown';
            categories[category] = (categories[category] || 0) + item.qty;
        });
    });
    
    const favorite = Object.entries(categories)
        .sort((a, b) => b[1] - a[1])[0];
    
    return favorite ? favorite[0] : "None";
}

// Export order as PDF (simulated)
function exportOrderToPDF(orderId) {
    const order = getOrderById(orderId);
    if (!order) {
        alert("Order not found!");
        return;
    }
    
    // In a real app, you would generate a PDF here
    // This is just a simulation
    const orderDetails = `
        ================================
        ORDER INVOICE
        ================================
        Order Number: ${order.orderNumber}
        Date: ${new Date(order.timestamp).toLocaleDateString()}
        Status: ${order.status.toUpperCase()}
        
        SHIPPING ADDRESS:
        ${order.shippingAddress.street}
        ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
        
        ITEMS:
        ${order.items.map(item => `${item.title} x${item.qty} - $${(item.price * item.qty).toFixed(2)}`).join('\n')}
        
        SUBTOTAL: $${order.subtotal.toFixed(2)}
        DELIVERY: $${order.delivery.toFixed(2)}
        TOTAL: $${order.total.toFixed(2)}
        
        Tracking: ${order.trackingNumber}
        Estimated Delivery: ${order.estimatedDelivery}
        ================================
        Thank you for shopping with GlowSkin!
    `;
    
    // Create a downloadable text file (in real app, create PDF)
    const blob = new Blob([orderDetails], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `order-${order.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}






// Updated User checkout
function completeUserCheckout(currentUser) {
    const orderData = {
        id: 'USER_' + Date.now(),
        date: new Date().toISOString(),
        items: [...cartItems],
        subtotal: cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0),
        delivery: 2,
        total: cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0) + 2,
        status: 'processing',
        userEmail: currentUser.email,
        userId: currentUser.id,
        userName: currentUser.name
    };
    
    // Save the order using our new system
    const savedOrder = saveOrderToUser(orderData);
    
    if (!savedOrder) {
        Swal.fire({
            icon: 'error',
            title: 'Order Failed',
            text: 'Could not save your order. Please try again.'
        });
        return;
    }
    
    // Clear cart
    cartItems = [];
    saveUserCart(cartItems);
    updateCartBadge();
    
    // Show order confirmation
    Swal.fire({
        title: '🎉 Order Placed Successfully!',
        html: `
            <div class="text-start">
                <p><strong>Order Number:</strong> ${savedOrder.orderNumber}</p>
                <p><strong>Total:</strong> $${savedOrder.total.toFixed(2)}</p>
                <p><strong>Tracking:</strong> ${savedOrder.trackingNumber}</p>
                <p><strong>Estimated Delivery:</strong> ${savedOrder.estimatedDelivery}</p>
                <p><strong>Thank you, ${currentUser.name}!</strong></p>
                <hr>
                <div class="mt-3">
                    <button id="viewOrderBtn" class="btn btn-primary btn-sm">View Order Details</button>
                    <button id="downloadBtn" class="btn btn-outline-primary btn-sm ms-2">Download Invoice</button>
                </div>
            </div>
        `,
        icon: 'success',
        showConfirmButton: true,
        confirmButtonText: 'Continue Shopping',
        showCancelButton: true,
        cancelButtonText: 'View All Orders'
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = 'products.html';
        } else if (result.dismiss === Swal.DismissReason.cancel) {
            window.location.href = 'profile.html#orders';
        }
    });
    
    // Add event listeners to the buttons in the SweetAlert
    setTimeout(() => {
        const viewOrderBtn = document.getElementById('viewOrderBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        
        if (viewOrderBtn) {
            viewOrderBtn.onclick = () => {
                Swal.close();
                window.location.href = `order-details.html?order=${savedOrder.orderNumber}`;
            };
        }
        
        if (downloadBtn) {
            downloadBtn.onclick = () => {
                exportOrderToPDF(savedOrder.orderNumber);
            };
        }
    }, 100);
}





// Debug function to see stored data
window.debugStorage = function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log("=== CURRENT USER ===");
    console.log(currentUser);
    
    if (currentUser.id) {
        const userData = JSON.parse(localStorage.getItem(`userData_${currentUser.id}`) || '{}');
        console.log("=== USER DATA ===");
        console.log(userData);
        
        console.log("=== ORDERS ===");
        console.log(userData.orders || []);
        console.log(`Total orders: ${(userData.orders || []).length}`);
    }
    
    console.log("=== ALL USERS ===");
    console.log(JSON.parse(localStorage.getItem('allUsers') || '[]'));
    
    console.log("=== ALL ORDERS (GLOBAL) ===");
    console.log(JSON.parse(localStorage.getItem('allOrders') || '[]'));
};
