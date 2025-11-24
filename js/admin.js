// Verificar autenticación al cargar
if (!API.isAdminLoggedIn()) {
    window.location.href = 'admin-login.html';
}

// ===== DATOS DE NAVEGACIÓN =====
const navItems = [
    { 
        name: 'Dashboard', 
        path: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
    },
    { 
        name: 'Usuario', 
        path: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
    },
    { 
        name: 'Pedidos', 
        path: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z'
    },
    { 
        name: 'Inventario', 
        path: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'
    },
    { 
        name: 'Empleados', 
        path: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'
    }
];

// ===== RENDERIZAR NAVEGACIÓN =====
const nav = document.getElementById('nav');
navItems.forEach((item, i) => {
    nav.innerHTML += `<button class="nav-item ${i === 0 ? 'active' : ''}" data-view="${item.name}">
        <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${item.path}"/>
        </svg>
        <span>${item.name}</span>
    </button>`;
});

// ===== VARIABLES GLOBALES =====
let products = [];
let users = [];
let orders = [];
let employees = [];
let currentEditingProductIndex = null;
let productImageUrl = '';

// ===== NAVEGACIÓN ACTIVA Y CAMBIO DE VISTA =====
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        
        const view = this.getAttribute('data-view');
        const dashboardView = document.getElementById('dashboardView');
        const usersView = document.getElementById('usersView');
        const ordersView = document.getElementById('ordersView');
        const inventoryView = document.getElementById('inventoryView');
        const employeesView = document.getElementById('employeesView');
        
        // Ocultar todas las vistas
        dashboardView.style.display = 'none';
        usersView.style.display = 'none';
        ordersView.style.display = 'none';
        inventoryView.style.display = 'none';
        employeesView.style.display = 'none';
        
        // Mostrar vista correspondiente
        if (view === 'Usuario') {
            usersView.style.display = 'block';
            loadUsers();
        } else if (view === 'Empleados') {
            employeesView.style.display = 'block';
            loadEmployees();
        } else if (view === 'Pedidos') {
            ordersView.style.display = 'block';
            loadOrders();
        } else if (view === 'Inventario') {
            inventoryView.style.display = 'block';
            loadProducts();
        } else {
            dashboardView.style.display = 'block';
            loadDashboard();
        }
    });
});

// ===== CARGAR DASHBOARD =====
async function loadDashboard() {
    try {
        const stats = await API.getStatistics();
        
        document.getElementById('total-sales').textContent = stats.totalSales || 0;
        document.getElementById('avg-sales').textContent = (stats.totalSales / 30).toFixed(1) || 0;
        document.getElementById('total-revenue').textContent = `$${stats.totalRevenue?.toLocaleString() || 0}`;
        document.getElementById('growth').textContent = `+${stats.growth || 0}%`;
        
        // Renderizar tarjetas de estadísticas
        const statsContainer = document.getElementById('stats');
        statsContainer.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                    </svg>
                    <span class="card-title">Ventas Totales</span>
                </div>
                <div class="card-value">${stats.totalSales || 0}</div>
            </div>
            <div class="card">
                <div class="card-header">
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
                    </svg>
                    <span class="card-title">Usuarios</span>
                </div>
                <div class="card-value">${stats.totalUsers || 0}</div>
            </div>
            <div class="card">
                <div class="card-header">
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <span class="card-title">Ingresos</span>
                </div>
                <div class="card-value">$${(stats.totalRevenue / 1000).toFixed(1) || 0}K</div>
            </div>
            <div class="card">
                <div class="card-header">
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                    </svg>
                    <span class="card-title">Pedidos</span>
                </div>
                <div class="card-value">${stats.totalOrders || 0}</div>
            </div>
        `;
        
        // Inicializar gráficos
        initCharts();
    } catch (error) {
        console.error('Error al cargar dashboard:', error);
    }
}

// ===== INICIALIZAR GRÁFICOS =====
function initCharts() {
    // Gráfico de línea
    const lineCtx = document.getElementById('line');
    new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: ['1', '5', '10', '15', '20', '25', '30'],
            datasets: [{
                label: 'Ventas',
                data: [12, 19, 15, 25, 22, 30, 28],
                borderColor: '#8B5CF6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.4,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Ventas' }
                },
                x: {
                    title: { display: true, text: 'Día del mes' }
                }
            }
        }
    });

    // Gráfico de barras
    const barCtx = document.getElementById('bar');
    new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Huipiles', 'Bolsas', 'Rebozos', 'Textiles', 'Accesorios'],
            datasets: [{
                label: 'Unidades vendidas',
                data: [45, 32, 28, 38, 52],
                backgroundColor: '#3B82F6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    // Gráfico circular
    const pieCtx = document.getElementById('pie');
    new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['Hombres', 'Mujeres', 'Accesorios'],
            datasets: [{
                data: [35, 45, 20],
                backgroundColor: ['#8B5CF6', '#3B82F6', '#F59E0B'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// ===== CARGAR PRODUCTOS =====
async function loadProducts() {
    try {
        products = await API.getAllProducts();
        renderProducts();
    } catch (error) {
        console.error('Error al cargar productos:', error);
        products = [];
        renderProducts();
    }
}

// ===== RENDERIZAR PRODUCTOS =====
function renderProducts() {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';
    
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:40px;color:#999;">No hay productos registrados</td></tr>';
        return;
    }
    
    products.forEach((product, index) => {
        const row = document.createElement('tr');
        const stockBadgeClass = product.stock > 0 ? 'product-stock-badge' : 'product-stock-badge out-of-stock';
        const stockText = product.stock > 0 ? 'Disponible' : 'Agotado';
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td>
                <div class="product-image-cell">
                    <img src="${product.image || 'https://via.placeholder.com/50'}" alt="${product.name}" class="product-image">
                    <div class="product-name">${product.name}</div>
                </div>
            </td>
            <td>${product.stock}</td>
            <td>${product.category}</td>
            <td>$${product.price}</td>
            <td><span class="${stockBadgeClass}">${stockText}</span></td>
            <td>
                <button class="product-edit-btn" data-product-index="${index}">
                    Editar ✎
                </button>
            </td>
            <td>
                <button class="product-delete-btn" data-product-index="${index}">
                    Eliminar 🗑
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Event listeners
    document.querySelectorAll('.product-edit-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const productIndex = this.getAttribute('data-product-index');
            openEditProductModal(productIndex);
        });
    });
    
    document.querySelectorAll('.product-delete-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            const productIndex = this.getAttribute('data-product-index');
            await deleteProductHandler(productIndex);
        });
    });
}

// ===== ELIMINAR PRODUCTO =====
async function deleteProductHandler(productIndex) {
    const product = products[productIndex];
    const confirmed = confirm(`¿Estás seguro de que deseas eliminar el producto ${product.name}?`);
    
    if (confirmed) {
        try {
            await API.deleteProduct(product.id);
            alert('Producto eliminado exitosamente');
            await loadProducts();
        } catch (error) {
            alert('Error al eliminar producto');
            console.error(error);
        }
    }
}

// ===== MODAL PRODUCTOS =====
document.getElementById('newProductBtn').addEventListener('click', openNewProductModal);

function openNewProductModal() {
    currentEditingProductIndex = null;
    document.getElementById('productModalTitle').textContent = 'Añadir nuevo producto';
    document.getElementById('productName').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('productStock').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productDescription').value = '';
    document.getElementById('productUploadPreview').style.display = 'none';
    document.getElementById('productUploadPlaceholder').style.display = 'flex';
    productImageUrl = '';
    
    document.getElementById('productModal').style.display = 'flex';
}

function openEditProductModal(productIndex) {
    currentEditingProductIndex = productIndex;
    const product = products[productIndex];
    
    document.getElementById('productModalTitle').textContent = 'Editar producto';
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productDescription').value = product.description || '';
    
    if (product.image) {
        document.getElementById('productUploadPreview').src = product.image;
        document.getElementById('productUploadPreview').style.display = 'block';
        document.getElementById('productUploadPlaceholder').style.display = 'none';
        productImageUrl = product.image;
    }
    
    document.getElementById('productModal').style.display = 'flex';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
    productImageUrl = '';
    currentEditingProductIndex = null;
}

document.getElementById('productModalCloseBtn').addEventListener('click', closeProductModal);
document.getElementById('productModalCancelBtn').addEventListener('click', closeProductModal);

// Upload image
document.getElementById('productUploadPlaceholder').addEventListener('click', function() {
    document.getElementById('productImageInput').click();
});

document.getElementById('productUploadPreview').addEventListener('click', function() {
    document.getElementById('productImageInput').click();
});

document.getElementById('productImageInput').addEventListener('change', async function(e) {
    const file = e.target.files[0];
    if (file) {
        try {
            // Mostrar preview local
            const reader = new FileReader();
            reader.onload = function(event) {
                document.getElementById('productUploadPreview').src = event.target.result;
                document.getElementById('productUploadPreview').style.display = 'block';
                document.getElementById('productUploadPlaceholder').style.display = 'none';
            };
            reader.readAsDataURL(file);
            
            // Subir imagen al servidor
            productImageUrl = await API.uploadImage(file);
        } catch (error) {
            console.error('Error al subir imagen:', error);
            alert('Error al subir la imagen');
        }
    }
});

// Guardar producto
document.getElementById('productModalSubmitBtn').addEventListener('click', async function() {
    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    const stock = parseInt(document.getElementById('productStock').value);
    const price = parseFloat(document.getElementById('productPrice').value);
    const description = document.getElementById('productDescription').value.trim();
    
    // Validaciones
    if (!name) {
        alert('Por favor ingresa el nombre del producto');
        return;
    }
    
    if (!category) {
        alert('Por favor selecciona una categoría');
        return;
    }
    
    if (isNaN(stock) || stock < 0) {
        alert('Por favor ingresa un stock válido');
        return;
    }
    
    if (isNaN(price) || price <= 0) {
        alert('Por favor ingresa un precio válido');
        return;
    }
    
    const productData = {
        name,
        category,
        stock,
        price,
        description,
        image: productImageUrl || 'https://via.placeholder.com/400x600/8B5CF6/FFFFFF?text=Producto'
    };
    
    try {
        if (currentEditingProductIndex !== null) {
            // Editar producto existente
            const productId = products[currentEditingProductIndex].id;
            await API.updateProduct(productId, productData);
            alert('Producto actualizado exitosamente');
        } else {
            // Crear nuevo producto
            await API.createProduct(productData);
            alert('Producto creado exitosamente');
        }
        
        await loadProducts();
        closeProductModal();
    } catch (error) {
        alert('Error al guardar producto');
        console.error(error);
    }
});

// ===== CARGAR USUARIOS =====
async function loadUsers() {
    try {
        users = await API.getAllUsers();
        renderUsers();
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        users = [];
        renderUsers();
    }
}

function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:#999;">No hay usuarios registrados</td></tr>';
        return;
    }
    
    users.forEach(user => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${user.name || 'N/A'}</td>
            <td>${user.email}</td>
            <td>${user.phone || 'N/A'}</td>
            <td>${user.registrationDate || 'N/A'}</td>
            <td>${user.lastPurchase || 'N/A'}</td>
            <td><div class="status-bar ${user.active ? 'active' : 'inactive'}"></div></td>
            <td></td>
        `;
        
        tbody.appendChild(row);
    });
}

// Búsqueda de usuarios
document.getElementById('usersSearch').addEventListener('input', function(e) {
    const query = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('.users-table tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
    });
});

// ===== CARGAR PEDIDOS =====
async function loadOrders() {
    try {
        orders = await API.getAllOrders();
        renderOrders();
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
        orders = [];
        renderOrders();
    }
}

function renderOrders() {
    const ordersContainer = document.getElementById('ordersListContainer');
    ordersContainer.innerHTML = '';
    
    if (orders.length === 0) {
        ordersContainer.innerHTML = '<div style="text-align:center;padding:60px;color:#999;">No hay pedidos registrados</div>';
        return;
    }
    
    orders.forEach(order => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        
        let statusClass = 'order-status-pending';
        if (order.status === 'completed') statusClass = 'order-status-completed';
        if (order.status === 'cancelled') statusClass = 'order-status-cancelled';
        
        orderItem.innerHTML = `
            <div class="order-item-text">#${order.id}</div>
            <div class="order-item-text">${order.customerName || 'Cliente'}</div>
            <div class="order-item-text">${order.date || 'N/A'}</div>
            <div class="order-item-text">$${order.total || 0}</div>
            <div><span class="${statusClass}">${order.status || 'Pendiente'}</span></div>
            <button class="order-details-btn">Ver detalles</button>
        `;
        
        ordersContainer.appendChild(orderItem);
    });
}

// ===== CARGAR EMPLEADOS =====
async function loadEmployees() {
    try {
        employees = await API.getAllEmployees();
        renderEmployees();
    } catch (error) {
        console.error('Error al cargar empleados:', error);
        employees = [];
        renderEmployees();
    }
}

function renderEmployees() {
    const tbody = document.getElementById('employeesTableBody');
    tbody.innerHTML = '';
    
    if (employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:40px;color:#999;">No hay empleados registrados</td></tr>';
        return;
    }
    
    employees.forEach((employee, index) => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${employee.name}</td>
            <td>${employee.role}</td>
            <td>${employee.email}</td>
            <td>${employee.hireDate || 'N/A'}</td>
            <td>
                <button class="employee-edit-action-btn">Editar ⊙</button>
            </td>
            <td>
                <button class="employee-delete-btn" data-employee-index="${index}">Eliminar 🗑</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    document.querySelectorAll('.employee-delete-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            const employeeIndex = this.getAttribute('data-employee-index');
            await deleteEmployeeHandler(employeeIndex);
        });
    });
}

async function deleteEmployeeHandler(employeeIndex) {
    const employee = employees[employeeIndex];
    const confirmed = confirm(`¿Estás seguro de que deseas eliminar a ${employee.name}?`);
    
    if (confirmed) {
        try {
            await API.deleteEmployee(employee.id);
            alert('Empleado eliminado exitosamente');
            await loadEmployees();
        } catch (error) {
            alert('Error al eliminar empleado');
            console.error(error);
        }
    }
}

// Búsqueda de empleados
document.getElementById('employeesSearch').addEventListener('input', function(e) {
    const query = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('.employees-table tbody tr');
    
    rows.forEach(row => {
        const name = row.cells[0].textContent.toLowerCase();
        row.style.display = name.includes(query) ? '' : 'none';
    });
});

// Modal nuevo empleado
document.getElementById('newEmployeeBtn').addEventListener('click', function() {
    document.getElementById('newEmployeeModal').style.display = 'flex';
});

document.getElementById('modalCloseBtn').addEventListener('click', function() {
    document.getElementById('newEmployeeModal').style.display = 'none';
});

document.getElementById('modalCancelBtn').addEventListener('click', function() {
    document.getElementById('newEmployeeModal').style.display = 'none';
});

document.getElementById('modalSubmitBtn').addEventListener('click', async function() {
    const name = document.getElementById('newEmployeeName').value.trim();
    const email = document.getElementById('newEmployeeEmail').value.trim();
    const phone = document.getElementById('newEmployeePhone').value.trim();
    const password = document.getElementById('newEmployeePassword').value;
    const passwordConfirm = document.getElementById('newEmployeePasswordConfirm').value;
    const role = document.getElementById('newEmployeeRole').value;
    
    if (!name || !email || !phone || !password) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    if (password !== passwordConfirm) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    try {
        await API.createEmployee({ name, email, phone, password, role });
        alert('Empleado creado exitosamente');
        document.getElementById('newEmployeeModal').style.display = 'none';
        await loadEmployees();
    } catch (error) {
        alert('Error al crear empleado');
        console.error(error);
    }
});

// ===== BÚSQUEDA GENERAL =====
const search = document.getElementById('search');
const query = document.getElementById('query');
const results = document.getElementById('results');

search.addEventListener('input', e => {
    const q = e.target.value.trim();
    if (q) {
        query.textContent = q;
        results.classList.add('show');
    } else {
        results.classList.remove('show');
    }
});

// ===== INICIALIZAR =====
loadDashboard();