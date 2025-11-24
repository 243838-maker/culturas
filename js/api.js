// Configuración de la API
const API_URL = 'http://localhost:8080/api'; // Cambiar por tu URL del backend

// Función helper para hacer peticiones
async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    // Agregar token de autenticación si existe
    const token = localStorage.getItem('adminToken');
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ===== PRODUCTOS =====
async function getAllProducts() {
    try {
        return await apiRequest('/products');
    } catch (error) {
        console.error('Error al obtener productos:', error);
        return [];
    }
}

async function getProductById(id) {
    try {
        return await apiRequest(`/products/${id}`);
    } catch (error) {
        console.error('Error al obtener producto:', error);
        return null;
    }
}

async function createProduct(productData) {
    try {
        return await apiRequest('/products', 'POST', productData);
    } catch (error) {
        console.error('Error al crear producto:', error);
        throw error;
    }
}

async function updateProduct(id, productData) {
    try {
        return await apiRequest(`/products/${id}`, 'PUT', productData);
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        throw error;
    }
}

async function deleteProduct(id) {
    try {
        return await apiRequest(`/products/${id}`, 'DELETE');
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        throw error;
    }
}

// ===== USUARIOS =====
async function getAllUsers() {
    try {
        return await apiRequest('/users');
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        return [];
    }
}

async function getUserById(id) {
    try {
        return await apiRequest(`/users/${id}`);
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        return null;
    }
}

// ===== PEDIDOS =====
async function getAllOrders() {
    try {
        return await apiRequest('/orders');
    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        return [];
    }
}

async function getOrderById(id) {
    try {
        return await apiRequest(`/orders/${id}`);
    } catch (error) {
        console.error('Error al obtener pedido:', error);
        return null;
    }
}

async function updateOrderStatus(id, status) {
    try {
        return await apiRequest(`/orders/${id}/status`, 'PUT', { status });
    } catch (error) {
        console.error('Error al actualizar estado del pedido:', error);
        throw error;
    }
}

// ===== EMPLEADOS =====
async function getAllEmployees() {
    try {
        return await apiRequest('/employees');
    } catch (error) {
        console.error('Error al obtener empleados:', error);
        return [];
    }
}

async function createEmployee(employeeData) {
    try {
        return await apiRequest('/employees', 'POST', employeeData);
    } catch (error) {
        console.error('Error al crear empleado:', error);
        throw error;
    }
}

async function deleteEmployee(id) {
    try {
        return await apiRequest(`/employees/${id}`, 'DELETE');
    } catch (error) {
        console.error('Error al eliminar empleado:', error);
        throw error;
    }
}

// ===== ESTADÍSTICAS =====
async function getStatistics() {
    try {
        return await apiRequest('/statistics');
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        return {
            totalSales: 0,
            totalRevenue: 0,
            totalUsers: 0,
            totalOrders: 0
        };
    }
}

// ===== AUTENTICACIÓN =====
async function loginAdmin(email, password) {
    try {
        const response = await apiRequest('/auth/login', 'POST', { email, password });
        if (response.token) {
            localStorage.setItem('adminToken', response.token);
            localStorage.setItem('adminUser', JSON.stringify(response.user));
        }
        return response;
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        throw error;
    }
}

function logoutAdmin() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    window.location.href = 'index.html';
}

function isAdminLoggedIn() {
    return !!localStorage.getItem('adminToken');
}

// ===== SUBIDA DE IMÁGENES =====
async function uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const token = localStorage.getItem('adminToken');
    
    try {
        const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error('Error al subir imagen');
        }

        const data = await response.json();
        return data.imageUrl;
    } catch (error) {
        console.error('Error al subir imagen:', error);
        throw error;
    }
}

// Exportar funciones para uso en otros archivos
window.API = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllUsers,
    getUserById,
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    getAllEmployees,
    createEmployee,
    deleteEmployee,
    getStatistics,
    loginAdmin,
    logoutAdmin,
    isAdminLoggedIn,
    uploadImage
};