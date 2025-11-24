// app.js - Sistema completo de e-commerce Culturas

// URL del API
const API_URL = 'http://localhost:8080/api';

// Estado de la aplicación
let currentProducts = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentView = 'home';

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateFavoritesCount();
    loadHomePage();
});

// ===== NAVEGACIÓN =====
function navigateToHome() {
    currentView = 'home';
    loadHomePage();
}

function navigateToCategory(category) {
    currentView = 'category';
    loadCategoryPage(category);
}

function navigateToCart() {
    currentView = 'cart';
    loadCartPage();
}

function navigateToFavorites() {
    currentView = 'favorites';
    loadFavoritesPage();
}

function navigateToProfile() {
    if (currentUser) {
        currentView = 'profile';
        loadProfilePage();
    } else {
        currentView = 'login';
        loadLoginPage();
    }
}

function navigateToLogin() {
    currentView = 'login';
    loadLoginPage();
}

function navigateToRegister() {
    currentView = 'register';
    loadRegisterPage();
}

function navigateToCheckout() {
    if (!currentUser) {
        alert('Debes iniciar sesión para continuar');
        navigateToLogin();
        return;
    }
    currentView = 'checkout';
    loadCheckoutPage();
}

function navigateToOrders() {
    currentView = 'orders';
    loadOrdersPage();
}

function navigateToAddress() {
    currentView = 'address';
    loadAddressPage();
}

function navigateToPaymentMethods() {
    currentView = 'payment-methods';
    loadPaymentMethodsPage();
}

function navigateToSupport() {
    currentView = 'support';
    loadSupportPage();
}

// ===== HOME PAGE =====
function loadHomePage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="home-grid">
            <div class="category-card" onclick="navigateToCategory('hombre')">
                <img src="https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400" alt="Hombres">
                <div class="category-card-label">HOMBRES</div>
            </div>
            <div class="category-card" onclick="navigateToCategory('mujer')">
                <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400" alt="Mujeres">
                <div class="category-card-label">MUJERES</div>
            </div>
            <div class="category-card" onclick="navigateToCategory('accesorios')">
                <img src="https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400" alt="Accesorios">
                <div class="category-card-label">ACCESORIOS</div>
            </div>
        </div>
    `;
}

// ===== CATEGORY PAGE =====
async function loadCategoryPage(category) {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = '<p style="text-align:center;padding:60px;">Cargando productos...</p>';
    
    try {
        const response = await fetch(`${API_URL}/products?category=${category}`);
        const products = await response.json();
        currentProducts = products.filter(p => p.category === category);
        
        mainContent.innerHTML = `
            <h1 style="text-align:center;font-size:32px;margin-bottom:40px;text-transform:uppercase;">${category}</h1>
            <div class="products-grid" id="products-grid"></div>
        `;
        
        renderProducts(currentProducts);
    } catch (error) {
        console.error('Error al cargar productos:', error);
        mainContent.innerHTML = '<p style="text-align:center;padding:60px;color:#999;">Error al cargar productos</p>';
    }
}

function renderProducts(products) {
    const grid = document.getElementById('products-grid');
    
    if (!products || products.length === 0) {
        grid.innerHTML = '<p style="text-align:center;padding:60px;color:#999;">No hay productos disponibles</p>';
        return;
    }
    
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image-container" onclick="viewProductDetail(${product.id})">
                <img src="${product.image || 'https://via.placeholder.com/400x600'}" alt="${product.name}">
                <button class="favorite-heart ${isFavorite(product.id) ? 'active' : ''}" 
                        onclick="event.stopPropagation(); toggleFavorite(${product.id})">
                    <svg viewBox="0 0 24 24">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </button>
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-price">$${product.price}</div>
                <button class="add-cart-btn" onclick="addToCart(${product.id})">
                    Agregar al carrito
                </button>
            </div>
        </div>
    `).join('');
}

function viewProductDetail(productId) {
    alert(`Vista de detalles del producto ${productId} - Próximamente`);
}

// ===== CARRITO =====
function addToCart(productId) {
    const product = currentProducts.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showToast('Producto agregado al carrito');
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countElement = document.getElementById('cart-count');
    
    if (count > 0) {
        countElement.textContent = count;
        countElement.classList.remove('hidden');
    } else {
        countElement.classList.add('hidden');
    }
}

function loadCartPage() {
    const mainContent = document.getElementById('main-content');
    
    if (cart.length === 0) {
        mainContent.innerHTML = `
            <div class="empty-cart">
                <p>Tu carrito está vacío</p>
                <button onclick="navigateToHome()" class="add-cart-btn" style="max-width:200px;margin:20px auto;">
                    Ir a comprar
                </button>
            </div>
        `;
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    mainContent.innerHTML = `
        <div class="cart-header">
            <h1 class="cart-title">Mi Carrito</h1>
            <div class="cart-quantity">${cart.length} productos</div>
        </div>
        <div class="cart-grid">
            ${cart.map((item, index) => `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image || 'https://via.placeholder.com/400x600'}" alt="${item.name}">
                    </div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-meta">${item.category}</div>
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                        </div>
                        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="cart-footer">
            <div class="cart-total">Total: $${total.toFixed(2)}</div>
            <button class="btn-checkout" onclick="navigateToCheckout()">Proceder al pago</button>
        </div>
    `;
}

function updateQuantity(index, change) {
    cart[index].quantity += change;
    
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    loadCartPage();
}

// ===== FAVORITOS =====
function toggleFavorite(productId) {
    const index = favorites.indexOf(productId);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showToast('Eliminado de favoritos');
    } else {
        favorites.push(productId);
        showToast('Agregado a favoritos');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
    
    const button = document.querySelector(`button[onclick*="toggleFavorite(${productId})"]`);
    if (button) {
        button.classList.toggle('active');
    }
}

function isFavorite(productId) {
    return favorites.includes(productId);
}

function updateFavoritesCount() {
    const count = favorites.length;
    const countElement = document.getElementById('favorites-count');
    
    if (count > 0) {
        countElement.textContent = count;
        countElement.classList.remove('hidden');
    } else {
        countElement.classList.add('hidden');
    }
}

async function loadFavoritesPage() {
    const mainContent = document.getElementById('main-content');
    
    if (favorites.length === 0) {
        mainContent.innerHTML = `
            <div class="empty-favorites">
                <p>No tienes productos favoritos</p>
                <button onclick="navigateToHome()" class="add-cart-btn" style="max-width:200px;margin:20px auto;">
                    Explorar productos
                </button>
            </div>
        `;
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/products`);
        const allProducts = await response.json();
        const favoriteProducts = allProducts.filter(p => favorites.includes(p.id));
        
        mainContent.innerHTML = `
            <div class="favorites-header">
                <h1 class="favorites-title">Mis Favoritos</h1>
                <div class="favorites-quantity">${favoriteProducts.length} productos</div>
            </div>
            <div class="favorites-grid">
                ${favoriteProducts.map(product => `
                    <div class="favorites-item">
                        <div class="favorites-item-image" onclick="viewProductDetail(${product.id})">
                            <img src="${product.image || 'https://via.placeholder.com/400x600'}" alt="${product.name}">
                        </div>
                        <div class="favorites-item-info">
                            <div class="favorites-item-name">${product.name}</div>
                            <div class="favorites-item-price">$${product.price}</div>
                            <button class="add-cart-btn" onclick="addToCart(${product.id})">
                                Agregar al carrito
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error al cargar favoritos:', error);
    }
}

// ===== LOGIN =====
function loadLoginPage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="login-header">
            <h1 class="login-title">Iniciar Sesión</h1>
        </div>
        <form class="login-form" id="login-form">
            <input type="email" placeholder="Correo electrónico" id="login-email" required>
            <input type="password" placeholder="Contraseña" id="login-password" required>
            <button type="submit" class="btn btn-primary">Iniciar Sesión</button>
        </form>
        <div class="login-register">
            <p>¿No tienes cuenta? <a onclick="navigateToRegister()">Regístrate aquí</a></p>
        </div>
    `;
    
    document.getElementById('login-form').addEventListener('submit', handleLogin);
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        // Simular login (reemplazar con API real)
        const user = {
            id: 1,
            name: email.split('@')[0],
            email: email
        };
        
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        showToast('Sesión iniciada correctamente');
        loadProfilePage();
    } catch (error) {
        alert('Error al iniciar sesión');
    }
}

// ===== REGISTER =====
function loadRegisterPage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="register-header">
            <h1 class="register-title">Crear Cuenta</h1>
        </div>
        <form class="register-form" id="register-form">
            <input type="text" placeholder="Nombre completo" id="register-name" required>
            <input type="email" placeholder="Correo electrónico" id="register-email" required>
            <input type="password" placeholder="Contraseña" id="register-password" required>
            <input type="password" placeholder="Confirmar contraseña" id="register-password-confirm" required>
            <button type="submit" class="btn btn-primary">Crear Cuenta</button>
        </form>
        <div class="register-login">
            <p>¿Ya tienes cuenta? <a onclick="navigateToLogin()">Inicia sesión aquí</a></p>
        </div>
    `;
    
    document.getElementById('register-form').addEventListener('submit', handleRegister);
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const passwordConfirm = document.getElementById('register-password-confirm').value;
    
    if (password !== passwordConfirm) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    try {
        // Simular registro (reemplazar con API real)
        const user = {
            id: Date.now(),
            name: name,
            email: email
        };
        
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        showToast('Cuenta creada correctamente');
        loadProfilePage();
    } catch (error) {
        alert('Error al crear cuenta');
    }
}

// ===== PROFILE =====
function loadProfilePage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="profile-welcome">
            <h1 class="profile-welcome-title">¡Hola ${currentUser.name}!</h1>
            <p class="profile-welcome-email">${currentUser.email}</p>
        </div>

        <div class="profile-cards-grid">
            <div class="profile-card" onclick="navigateToOrders()">
                <div class="profile-card-icon">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                    </svg>
                </div>
                <div class="profile-card-content">
                    <div class="profile-card-title">Mis Pedidos</div>
                    <p class="profile-card-description">Revisa el estado de tus pedidos</p>
                </div>
            </div>

            <div class="profile-card" onclick="navigateToFavorites()">
                <div class="profile-card-icon">
                    <svg fill="currentColor" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </div>
                <div class="profile-card-content">
                    <div class="profile-card-title">Favoritos</div>
                    <p class="profile-card-description">Productos que te encantan</p>
                </div>
            </div>

            <div class="profile-card" onclick="navigateToAddress()">
                <div class="profile-card-icon">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                </div>
                <div class="profile-card-content">
                    <div class="profile-card-title">Direcciones</div>
                    <p class="profile-card-description">Gestiona tus direcciones de envío</p>
                </div>
            </div>

            <div class="profile-card" onclick="navigateToPaymentMethods()">
                <div class="profile-card-icon">
                    <svg fill="currentColor" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                    </svg>
                </div>
                <div class="profile-card-content">
                    <div class="profile-card-title">Métodos de Pago</div>
                    <p class="profile-card-description">Opciones para realizar tu compra</p>
                </div>
            </div>

            <div class="profile-card" onclick="navigateToSupport()">
                <div class="profile-card-icon">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"/>
                    </svg>
                </div>
                <div class="profile-card-content">
                    <div class="profile-card-title">Soporte</div>
                    <p class="profile-card-description">¿Necesitas ayuda? Contáctanos</p>
                </div>
            </div>
        </div>

        <div class="profile-logout">
            <button class="btn-logout" onclick="logout()">Cerrar Sesión</button>
        </div>
    `;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showToast('Sesión cerrada');
    navigateToHome();
}

// ===== CHECKOUT =====
function loadCheckoutPage() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const mainContent = document.getElementById('main-content');
    
    mainContent.innerHTML = `
        <div class="checkout-container">
            <h1 class="checkout-title">Finalizar Compra</h1>

            <div class="checkout-section">
                <h2 class="checkout-section-title">Información de Envío</h2>
                <form class="checkout-form" id="shipping-form">
                    <input type="text" placeholder="Nombre completo" required>
                    <input type="tel" placeholder="Teléfono" required>
                    <input type="text" placeholder="Dirección" required>
                    <div class="checkout-row">
                        <input type="text" placeholder="Ciudad" required>
                        <input type="text" placeholder="Código Postal" required>
                    </div>
                </form>
            </div>

            <div class="checkout-section">
                <h2 class="checkout-section-title">Método de Pago</h2>
                <div class="payment-methods">
                    <label class="payment-method">
                        <input type="radio" name="payment" value="transfer" checked>
                        <div class="payment-method-content">
                            <div class="payment-icon">💳</div>
                            <div>
                                <strong>Transferencia Bancaria</strong>
                                <p>BBVA Bancomer</p>
                                <p class="account-number">012345678901234567</p>
                                <p class="account-note">Envía tu comprobante por WhatsApp</p>
                            </div>
                        </div>
                    </label>

                    <label class="payment-method">
                        <input type="radio" name="payment" value="store">
                        <div class="payment-method-content">
                            <div class="payment-icon">🏪</div>
                            <div>
                                <strong>Pago en Tienda</strong>
                                <p class="store-address">Av. Central 123, Tuxtla Gutiérrez</p>
                                <p class="store-hours">Lun-Sáb 9:00-18:00</p>
                            </div>
                        </div>
                    </label>
                </div>
            </div>

            <div class="checkout-section">
                <h2 class="checkout-section-title">Resumen de Compra</h2>
                <div class="checkout-summary">
                    <div class="summary-row">
                        <span>Subtotal (${cart.length} productos)</span>
                        <span>$${total.toFixed(2)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Envío</span>
                        <span>Gratis</span>
                    </div>
                    <div class="summary-row summary-total">
                        <span>Total</span>
                        <span>$${total.toFixed(2)}</span>
                    </div>
                </div>

                <button class="btn-confirm-order" onclick="confirmOrder()">
                    Confirmar Pedido
                </button>
            </div>
        </div>
    `;
}

function confirmOrder() {
    alert('¡Pedido confirmado! Recibirás un correo con los detalles.');
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    navigateToHome();
}

// ===== OTRAS PÁGINAS =====
function loadOrdersPage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="profile-section">
            <button class="btn-back" onclick="navigateToProfile()">← Volver</button>
            <h1 class="section-title">Mis Pedidos</h1>
            <div class="empty-section">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                </svg>
                <p>Aún no tienes pedidos</p>
            </div>
        </div>
    `;
}

function loadAddressPage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="profile-section">
            <button class="btn-back" onclick="navigateToProfile()">← Volver</button>
            <h1 class="section-title">Mis Direcciones</h1>
            <div class="address-card">
                <h3 style="margin-bottom:15px;">Agregar Nueva Dirección</h3>
                <form class="address-form">
                    <input type="text" placeholder="Nombre completo">
                    <input type="tel" placeholder="Teléfono">
                    <input type="text" placeholder="Dirección completa">
                    <div class="address-row">
                        <input type="text" placeholder="Ciudad">
                        <input type="text" placeholder="Estado">
                    </div>
                    <input type="text" placeholder="Código Postal">
                    <button type="submit" class="btn btn-primary">Guardar Dirección</button>
                </form>
            </div>
        </div>
    `;
}

function loadPaymentMethodsPage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="profile-section">
            <button class="btn-back" onclick="navigateToProfile()">← Volver</button>
            <h1 class="section-title">Métodos de Pago</h1>
            
            <div class="payment-info">
                <div class="payment-option">
                    <svg style="width:48px;height:48px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                    </svg>
                    <div>
                        <h3>Transferencia Bancaria</h3>
                        <p><strong>Banco:</strong> BBVA Bancomer</p>
                        <p><strong>Cuenta:</strong> 012345678901234567</p>
                        <p><strong>CLABE:</strong> 012345678901234567</p>
                        <p class="payment-note">Envía tu comprobante al finalizar la compra</p>
                    </div>
                </div>

                <div class="payment-option">
                    <svg style="width:48px;height:48px;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                    </svg>
                    <div>
                        <h3>Pago en Tienda</h3>
                        <p><strong>Dirección:</strong> Av. Central 123, Tuxtla Gutiérrez, Chiapas</p>
                        <p><strong>Horario:</strong> Lunes a Sábado 9:00 - 18:00</p>
                        <p class="payment-note">Recoge y paga en nuestra tienda física</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function loadSupportPage() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="profile-section">
            <button class="btn-back" onclick="navigateToProfile()">← Volver</button>
            <h1 class="section-title">Soporte</h1>
            
            <div class="support-content">
                <div class="support-card">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                    <h3>Email</h3>
                    <p>contacto@culturas.com</p>
                </div>

                <div class="support-card">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    <h3>WhatsApp</h3>
                    <p>+52 961 123 4567</p>
                </div>

                <div class="support-card">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <h3>Tienda Física</h3>
                    <p>Av. Central 123, Tuxtla Gutiérrez</p>
                </div>
            </div>
        </div>
    `;
}

// ===== BÚSQUEDA =====
function openSearchModal() {
    document.getElementById('search-modal').classList.remove('hidden');
    document.getElementById('search-input').focus();
}

function closeSearchModal() {
    document.getElementById('search-modal').classList.add('hidden');
    document.getElementById('search-input').value = '';
    document.getElementById('search-results').innerHTML = '';
}

document.getElementById('search-input')?.addEventListener('input', async function(e) {
    const query = e.target.value.trim().toLowerCase();
    const resultsContainer = document.getElementById('search-results');
    
    if (!query) {
        resultsContainer.innerHTML = '';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        const filtered = products.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.category.toLowerCase().includes(query)
        );
        
        if (filtered.length === 0) {
            resultsContainer.innerHTML = `
                <div class="search-empty">
                    <p>No se encontraron resultados</p>
                </div>
            `;
            return;
        }
        
        resultsContainer.innerHTML = filtered.map(product => `
            <div class="search-result-item" onclick="closeSearchModal(); viewProductDetail(${product.id})">
                <img src="${product.image || 'https://via.placeholder.com/80'}" alt="${product.name}">
                <div class="search-result-info">
                    <div class="search-result-name">${product.name}</div>
                    <div class="search-result-price">$${product.price}</div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error en búsqueda:', error);
    }
});

document.getElementById('search-modal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeSearchModal();
    }
});

// ===== NOTIFICACIONES =====
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 2000);
}

// ===== EXPORTAR FUNCIONES =====
window.navigateToHome = navigateToHome;
window.navigateToCategory = navigateToCategory;
window.navigateToCart = navigateToCart;
window.navigateToFavorites = navigateToFavorites;
window.navigateToProfile = navigateToProfile;
window.navigateToLogin = navigateToLogin;
window.navigateToRegister = navigateToRegister;
window.navigateToCheckout = navigateToCheckout;
window.navigateToOrders = navigateToOrders;
window.navigateToAddress = navigateToAddress;
window.navigateToPaymentMethods = navigateToPaymentMethods;
window.navigateToSupport = navigateToSupport;
window.viewProductDetail = viewProductDetail;
window.addToCart = addToCart;
window.toggleFavorite = toggleFavorite;
window.updateQuantity = updateQuantity;
window.confirmOrder = confirmOrder;
window.logout = logout;
window.openSearchModal = openSearchModal;
window.closeSearchModal = closeSearchModal;