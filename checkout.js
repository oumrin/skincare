// ===========================
// CHECKOUT SYSTEM
// ===========================

// Process checkout
window.processCheckout = function() {
    if (cartItems.length === 0) {
        Swal.fire('Cart Empty', 'Add items to cart first!', 'warning');
        return;
    }
    
    const isLoggedIn = checkLoginStatus();
    const currentUser = getCurrentUser();
    
    if (!isLoggedIn) {
        // Ask to login or continue as guest
        Swal.fire({
            title: 'Login Required',
            html: `
                <div class="text-start">
                    <p>Login to save your order history</p>
                    <p><small>Or continue as guest</small></p>
                </div>
            `,
            icon: 'info',
            showCancelButton: true,
            confirmButtonText: 'Login & Checkout',
            cancelButtonText: 'Continue as Guest'
        }).then((result) => {
            if (result.isConfirmed) {
                // Save cart and redirect to login
                localStorage.setItem('guest_cart', JSON.stringify(cartItems));
                localStorage.setItem('redirectAfterLogin', 'products.html');
                window.location.href = 'LoginWithResponsive.html';
            } else {
                completeGuestCheckout();
            }
        });
        return;
    }
    
    // User is logged in
    completeUserCheckout(currentUser);
};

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
        guest: true
    };
    
    // Save guest order
    const guestOrders = JSON.parse(localStorage.getItem('guest_orders') || '[]');
    guestOrders.push(order);
    localStorage.setItem('guest_orders', JSON.stringify(guestOrders));
    
    // Clear cart
    cartItems = [];
    localStorage.setItem("guest_cart", JSON.stringify(cartItems));
    updateCartBadge();
    updateCartDisplay();
    
    Swal.fire({
        title: '🎉 Order Placed!',
        html: `
            <div class="text-start">
                <p><strong>Order ID:</strong> ${order.id}</p>
                <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
                <p>Thank you for your order!</p>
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
        userId: currentUser.id,
        userName: currentUser.name
    };
    
    // Get user's existing orders
    const userData = getUserData();
    if (!userData.orders) userData.orders = [];
    
    // Add new order
    userData.orders.push(order);
    
    // Save to user data
    saveUserData('orders', userData.orders);
    
    // Clear cart
    cartItems = [];
    saveUserData('cart', []);
    updateCartBadge();
    updateCartDisplay();
    
    // Show confirmation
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
        confirmButtonText: 'Continue Shopping',
        showCancelButton: true,
        cancelButtonText: 'View Orders'
    }).then((result) => {
        if (result.dismiss === Swal.DismissReason.cancel) {
            window.location.href = 'order-history.html';
        } else {
            window.location.href = 'products.html';
        }
    });
}