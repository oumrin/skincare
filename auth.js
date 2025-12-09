// ===========================
// AUTHENTICATION SYSTEM
// ===========================

// Initialize user system on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Auth system loaded');
    
    // If we're on login page, setup forms
    if (document.getElementById('login-form')) {
        setupLoginForms();
    }
    
    // Update UI on all pages
    updateAuthUI();
});

// Setup login/register forms
function setupLoginForms() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        Swal.fire('Error', 'Please fill in all fields', 'error');
        return;
    }
    
    // Get all users
    const allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');
    
    // Find user
    const user = allUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Create session
        const userSession = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            loginTime: new Date().toISOString()
        };
        
        // Save session
        localStorage.setItem('currentUser', JSON.stringify(userSession));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('lastLogin', new Date().toISOString());
        
        // Check for guest cart to merge
        mergeGuestCart(user.id);
        
        Swal.fire({
            icon: 'success',
            title: `Welcome back, ${user.name}!`,
            timer: 1500,
            showConfirmButton: false
        }).then(() => {
            // Redirect to shop page
            window.location.href = 'products.html';
        });
    } else {
        Swal.fire('Error', 'Invalid email or password', 'error');
    }
}

// Handle registration
function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    
    if (!name || !email || !password || !role) {
        Swal.fire('Error', 'Please fill in all fields', 'error');
        return;
    }
    
    // Check terms
    if (!document.getElementById('terms').checked) {
        Swal.fire('Error', 'Please accept the Terms & Conditions', 'error');
        return;
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        Swal.fire('Error', 'Please enter a valid email address', 'error');
        return;
    }
    
    // Check if user exists
    const allUsers = JSON.parse(localStorage.getItem('allUsers') || '[]');
    if (allUsers.some(u => u.email === email)) {
        Swal.fire('Error', 'User with this email already exists', 'error');
        return;
    }
    
    // Create user ID
    const userId = 'user_' + Date.now();
    
    // Create user
    const newUser = {
        id: userId,
        name: name,
        email: email,
        password: password,
        role: role,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        isActive: true
    };
    
    // Save to all users
    allUsers.push(newUser);
    localStorage.setItem('allUsers', JSON.stringify(allUsers));
    
    // Create user data storage
    localStorage.setItem(`userData_${userId}`, JSON.stringify({
        cart: [],
        orders: [],
        wishlist: [],
        preferences: {},
        createdAt: new Date().toISOString()
    }));
    
    // Auto-login
    const userSession = {
        id: userId,
        name: name,
        email: email,
        role: role,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('currentUser', JSON.stringify(userSession));
    localStorage.setItem('isLoggedIn', 'true');
    
    Swal.fire({
        icon: 'success',
        title: 'Account Created!',
        html: `Welcome to GlowSkin, ${name}!`,
        timer: 2000,
        showConfirmButton: false
    }).then(() => {
        // Redirect to shop page
        window.location.href = 'products.html';
    });
}

// Merge guest cart with user cart on login
function mergeGuestCart(userId) {
    const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    
    if (guestCart.length === 0) return;
    
    // Get user's data
    const userDataKey = `userData_${userId}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    
    // Initialize cart if doesn't exist
    if (!userData.cart) userData.cart = [];
    
    // Merge carts
    guestCart.forEach(guestItem => {
        const existingItem = userData.cart.find(item => item.id === guestItem.id);
        if (existingItem) {
            existingItem.qty += guestItem.qty;
        } else {
            userData.cart.push({...guestItem});
        }
    });
    
    // Save merged cart
    localStorage.setItem(userDataKey, JSON.stringify(userData));
    
    // Clear guest cart
    localStorage.removeItem('guest_cart');
    
    console.log('Guest cart merged with user cart');
}

// Update auth UI
function updateAuthUI() {
    const userDropdownMenu = document.getElementById('userDropdownMenu');
    const userDropdownToggle = document.getElementById('userDropdown');
    
    if (!userDropdownMenu) return;
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (isLoggedIn && currentUser.id) {
        // User logged in
        userDropdownMenu.innerHTML = `
            <li>
                <div class="dropdown-header">
                    <strong>${currentUser.name}</strong>
                    <div class="small text-muted">${currentUser.email}</div>
                </div>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="profile.html"><i class="fas fa-user me-2"></i> Profile</a></li>
            <li><a class="dropdown-item" href="order-history.html"><i class="fas fa-box me-2"></i> Orders</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" onclick="logout()"><i class="fas fa-sign-out-alt me-2"></i> Logout</a></li>
        `;
        
        if (userDropdownToggle) {
            userDropdownToggle.innerHTML = `<i class="fas fa-user-check me-1"></i> ${currentUser.name}`;
        }
    } else {
        // User not logged in
        userDropdownMenu.innerHTML = `
            <li><a class="dropdown-item" href="LoginWithResponsive.html"><i class="fas fa-sign-in-alt me-2"></i> Login</a></li>
            <li><a class="dropdown-item" href="LoginWithResponsive.html" onclick="showRegisterForm()"><i class="fas fa-user-plus me-2"></i> Register</a></li>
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
        confirmButtonText: 'Yes, logout',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            // Save current cart as guest cart before logout
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            if (currentUser.id) {
                const userData = JSON.parse(localStorage.getItem(`userData_${currentUser.id}`) || '{}');
                if (userData.cart && userData.cart.length > 0) {
                    localStorage.setItem('guest_cart', JSON.stringify(userData.cart));
                }
            }
            
            // Clear session
            localStorage.removeItem('currentUser');
            localStorage.setItem('isLoggedIn', 'false');
            
            // Update UI
            updateAuthUI();
            
            Swal.fire({
                icon: 'success',
                title: 'Logged out!',
                timer: 1000,
                showConfirmButton: false
            }).then(() => {
                window.location.href = 'index.html';
            });
        }
    });
}

// Check login status
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    return isLoggedIn && currentUser.id;
}

// Get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || '{}');
}

// Get user data
function getUserData() {
    const currentUser = getCurrentUser();
    if (!currentUser.id) return null;
    
    const userData = JSON.parse(localStorage.getItem(`userData_${currentUser.id}`) || '{}');
    return { ...currentUser, ...userData };
}

// Save user data
function saveUserData(key, value) {
    const currentUser = getCurrentUser();
    if (!currentUser.id) return false;
    
    const userDataKey = `userData_${currentUser.id}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    
    userData[key] = value;
    localStorage.setItem(userDataKey, JSON.stringify(userData));
    return true;
}

// Show register form (for login page)
window.showRegisterForm = function() {
    if (typeof showForm === 'function') {
        showForm('register-form');
    }
};