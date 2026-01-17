// admin-session.js - COMPLETE WORKING VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin Session Check Initialized');
    
    // Only run on admin.html
    if (!window.location.pathname.includes('admin.html')) {
        return;
    }
    
    // Check authentication
    if (!isAuthenticated()) {
        redirectToLogin();
        return;
    }
    
    // Load admin interface
    loadAdminInterface();
    
    // Initialize admin functionality
    setTimeout(() => {
        if (window.adminPanel) {
            window.adminPanel.init();
        }
        setupEventListeners();
    }, 100);
    
    function isAuthenticated() {
        try {
            const session = sessionStorage.getItem('adminSession');
            if (!session) return false;
            
            const sessionData = JSON.parse(session);
            
            // Check session expiration (30 minutes)
            const sessionAge = Date.now() - sessionData.timestamp;
            const maxSessionAge = 30 * 60 * 1000;
            
            if (sessionAge > maxSessionAge) {
                sessionStorage.removeItem('adminSession');
                return false;
            }
            
            return sessionData.loggedIn === true;
        } catch (error) {
            console.error('Session check error:', error);
            return false;
        }
    }
    
    function redirectToLogin() {
        sessionStorage.setItem('loginRedirectReason', 'Session expired. Please login again.');
        window.location.href = 'admin-login.html';
    }
    
    function loadAdminInterface() {
        // Get session data
        const session = JSON.parse(sessionStorage.getItem('adminSession'));
        const username = session?.username || 'Admin';
        
        // Remove loading screen
        const loadingScreen = document.getElementById('adminLoading');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
        
        // Inject admin interface
        document.body.innerHTML = getAdminHTML(username);
    }
    
    function getAdminHTML(username) {
        return `
            <!-- Admin Navigation -->
            <nav class="navbar navbar-dark admin-navbar">
                <div class="container-fluid">
                    <a class="navbar-brand d-flex align-items-center" href="index.html">
                        <div class="admin-logo"></div>
                        <span class="brand-text">BEAT<span class="text-neon">STORE</span> ADMIN</span>
                    </a>
                    
                    <div class="d-flex align-items-center">
                        <div class="me-3 text-end">
                            <span class="text-light">
                                <i class="bi bi-person-check me-1"></i> ${username}
                            </span>
                            <br>
                            <small class="text-muted" id="sessionTimer">Session active</small>
                        </div>
                        <button class="btn btn-outline-neon btn-sm" id="logoutBtn">
                            <i class="bi bi-box-arrow-right"></i> Logout
                        </button>
                    </div>
                </div>
            </nav>

            <!-- Admin Layout -->
            <div class="container-fluid mt-4">
                <div class="row">
                    <!-- Sidebar -->
                    <div class="col-lg-2">
                        <div class="admin-sidebar">
                            <div class="sidebar-sticky pt-3">
                                <ul class="nav flex-column">
                                    <li class="nav-item">
                                        <a class="nav-link active" href="#dashboard" data-section="dashboard">
                                            <i class="bi bi-speedometer2"></i> Dashboard
                                        </a>
                                    </li>
                                    <li class="nav-item">
                                        <a class="nav-link" href="#products" data-section="products">
                                            <i class="bi bi-box-seam"></i> Products
                                        </a>
                                    </li>
                                    <li class="nav-item">
                                        <a class="nav-link" href="#add-product" data-section="add-product">
                                            <i class="bi bi-plus-circle"></i> Add Product
                                        </a>
                                    </li>
                                    <li class="nav-item">
                                        <a class="nav-link" href="#orders" data-section="orders">
                                            <i class="bi bi-cart-check"></i> Orders
                                            <span class="badge bg-neon float-end">0</span>
                                        </a>
                                    </li>
                                    <li class="nav-item">
                                        <a class="nav-link" href="#customers" data-section="customers">
                                            <i class="bi bi-people"></i> Customers
                                        </a>
                                    </li>
                                    <li class="nav-item">
                                        <a class="nav-link" href="#analytics" data-section="analytics">
                                            <i class="bi bi-graph-up"></i> Analytics
                                        </a>
                                    </li>
                                </ul>
                                
                                <div class="sidebar-footer mt-5">
                                    <div class="card bg-dark border-neon">
                                        <div class="card-body text-center">
                                            <h6 class="card-title">Quick Stats</h6>
                                            <div class="stats-small">
                                                <p class="mb-1"><strong>0</strong> Pending Orders</p>
                                                <p class="mb-1"><strong>0</strong> Products</p>
                                                <p class="mb-0"><strong>$0</strong> Today</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Main Content Area -->
                    <div class="col-lg-10">
                        <div class="admin-main" id="adminMainContent">
                            <!-- Dashboard will be loaded here -->
                            <div class="text-center py-5">
                                <div class="spinner-border text-neon" role="status"></div>
                                <p class="mt-3">Loading dashboard...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function setupEventListeners() {
        // Logout button
        document.getElementById('logoutBtn')?.addEventListener('click', logout);
        
        // Sidebar navigation
        document.querySelectorAll('.nav-link[data-section]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.getAttribute('data-section');
                loadSection(section);
                
                // Update active state
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // Load dashboard by default
        loadSection('dashboard');
    }
    
    function loadSection(section) {
        const contentArea = document.getElementById('adminMainContent');
        if (!contentArea) return;
        
        // Show loading
        contentArea.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-neon" role="status"></div>
                <p class="mt-3">Loading ${section}...</p>
            </div>
        `;
        
        // Load section content
        setTimeout(() => {
            contentArea.innerHTML = getSectionHTML(section);
        }, 300);
    }
    
    function getSectionHTML(section) {
        switch(section) {
            case 'dashboard':
                return getDashboardHTML();
            case 'products':
                return getProductsHTML();
            case 'add-product':
                return getAddProductHTML();
            case 'orders':
                return getOrdersHTML();
            case 'customers':
                return getCustomersHTML();
            case 'analytics':
                return getAnalyticsHTML();
            default:
                return getDashboardHTML();
        }
    }
    
    function getDashboardHTML() {
        const session = JSON.parse(sessionStorage.getItem('adminSession'));
        const username = session?.username || 'Admin';
        
        return `
            <div class="admin-section">
                <div class="admin-header">
                    <h1 class="admin-title">Dashboard</h1>
                    <p class="admin-subtitle">Welcome back, ${username}!</p>
                </div>
                
                <!-- Stats Cards -->
                <div class="row mb-4">
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-icon bg-purple">
                                <i class="bi bi-currency-dollar"></i>
                            </div>
                            <div class="stats-content">
                                <h3>$0</h3>
                                <p>Today's Revenue</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-icon bg-neon">
                                <i class="bi bi-cart3"></i>
                            </div>
                            <div class="stats-content">
                                <h3>0</h3>
                                <p>Total Orders</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-icon bg-blue">
                                <i class="bi bi-box-seam"></i>
                            </div>
                            <div class="stats-content">
                                <h3>0</h3>
                                <p>Products</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-icon bg-pink">
                                <i class="bi bi-people"></i>
                            </div>
                            <div class="stats-content">
                                <h3>1</h3>
                                <p>Customers</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Quick Actions -->
                <div class="row">
                    <div class="col-lg-8">
                        <div class="admin-card">
                            <div class="card-header">
                                <h5 class="card-title">Getting Started</h5>
                            </div>
                            <div class="card-body">
                                <p>Welcome to your BeatStore admin panel! Here's what you can do:</p>
                                <div class="row mt-4">
                                    <div class="col-md-4">
                                        <div class="text-center p-3">
                                            <div class="mb-3">
                                                <i class="bi bi-plus-circle display-4 text-neon"></i>
                                            </div>
                                            <h5>Add Products</h5>
                                            <p class="text-muted">Upload your first DJ skins</p>
                                            <a href="#add-product" class="btn btn-sm btn-neon">Get Started</a>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="text-center p-3">
                                            <div class="mb-3">
                                                <i class="bi bi-gear display-4 text-neon"></i>
                                            </div>
                                            <h5>Configure Store</h5>
                                            <p class="text-muted">Set up payment & shipping</p>
                                            <button class="btn btn-sm btn-outline-neon">Configure</button>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="text-center p-3">
                                            <div class="mb-3">
                                                <i class="bi bi-eye display-4 text-neon"></i>
                                            </div>
                                            <h5>View Store</h5>
                                            <p class="text-muted">See how customers see it</p>
                                            <a href="index.html" target="_blank" class="btn btn-sm btn-outline-neon">Preview</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-4">
                        <div class="admin-card">
                            <div class="card-header">
                                <h5 class="card-title">Recent Activity</h5>
                            </div>
                            <div class="card-body">
                                <div class="text-center py-4">
                                    <i class="bi bi-activity text-muted display-4 mb-3"></i>
                                    <p class="text-muted">No recent activity</p>
                                    <small>Your store activity will appear here</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function getProductsHTML() {
        return `
            <div class="admin-section">
                <div class="admin-header">
                    <h1 class="admin-title">Product Management</h1>
                    <p class="admin-subtitle">Manage your DJ skins collection</p>
                </div>
                
                <div class="admin-card">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h5 class="card-title mb-0">All Skins</h5>
                        <button class="btn btn-neon" onclick="loadSection('add-product')">
                            <i class="bi bi-plus-lg"></i> Add New Skin
                        </button>
                    </div>
                    <div class="card-body">
                        <div class="text-center py-5">
                            <i class="bi bi-box-seam display-4 text-muted mb-3"></i>
                            <h4>No products yet</h4>
                            <p class="text-muted">Start by adding your first DJ skin</p>
                            <button class="btn btn-neon mt-2" onclick="loadSection('add-product')">
                                <i class="bi bi-plus-lg"></i> Add First Product
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function getAddProductHTML() {
        return `
            <div class="admin-section">
                <div class="admin-header">
                    <h1 class="admin-title">Add New Product</h1>
                    <p class="admin-subtitle">Create a new DJ skin listing</p>
                </div>
                
                <div class="admin-card">
                    <form id="addProductForm">
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Product Name</label>
                                        <input type="text" class="form-control" placeholder="e.g., Neon Glow DJ Controller Skin" required>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Description</label>
                                        <textarea class="form-control" rows="3" placeholder="Describe your product..." required></textarea>
                                    </div>
                                    
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">Price ($)</label>
                                                <input type="number" class="form-control" step="0.01" min="0" placeholder="0.00" required>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">Stock Quantity</label>
                                                <input type="number" class="form-control" min="0" value="0" required>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Product Image</label>
                                        <div class="image-upload-area">
                                            <i class="bi bi-cloud-upload display-4 text-muted d-block mb-2"></i>
                                            <p class="text-muted">Drag & drop or click to upload</p>
                                            <input type="file" class="form-control d-none" accept="image/*">
                                        </div>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Category</label>
                                        <select class="form-select">
                                            <option>Controller Skin</option>
                                            <option>Mixer Skin</option>
                                            <option>Headphone Skin</option>
                                            <option>Laptop Skin</option>
                                        </select>
                                    </div>
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Brand</label>
                                        <select class="form-select">
                                            <option>Pioneer DJ</option>
                                            <option>Denon</option>
                                            <option>Numark</option>
                                            <option>Allen & Heath</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-footer">
                            <button type="submit" class="btn btn-neon">
                                <i class="bi bi-check-lg"></i> Add Product
                            </button>
                            <button type="button" class="btn btn-outline-neon" onclick="loadSection('products')">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }
    
    function getOrdersHTML() {
        return `
            <div class="admin-section">
                <div class="admin-header">
                    <h1 class="admin-title">Order Management</h1>
                    <p class="admin-subtitle">View and manage customer orders</p>
                </div>
                
                <div class="admin-card">
                    <div class="card-body">
                        <div class="text-center py-5">
                            <i class="bi bi-cart-check display-4 text-muted mb-3"></i>
                            <h4>No orders yet</h4>
                            <p class="text-muted">Orders will appear here when customers make purchases</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function getCustomersHTML() {
        return `
            <div class="admin-section">
                <div class="admin-header">
                    <h1 class="admin-title">Customer Management</h1>
                    <p class="admin-subtitle">View and manage customer accounts</p>
                </div>
                
                <div class="admin-card">
                    <div class="card-body">
                        <div class="text-center py-5">
                            <i class="bi bi-people display-4 text-muted mb-3"></i>
                            <h4>No customers yet</h4>
                            <p class="text-muted">Customer information will appear here</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function getAnalyticsHTML() {
        return `
            <div class="admin-section">
                <div class="admin-header">
                    <h1 class="admin-title">Analytics</h1>
                    <p class="admin-subtitle">View store performance metrics</p>
                </div>
                
                <div class="admin-card">
                    <div class="card-body">
                        <div class="text-center py-5">
                            <i class="bi bi-graph-up display-4 text-muted mb-3"></i>
                            <h4>No analytics data yet</h4>
                            <p class="text-muted">Analytics will appear as your store gets traffic</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function logout() {
        if (confirm('Are you sure you want to logout?')) {
            sessionStorage.removeItem('adminSession');
            window.location.href = 'admin-login.html';
        }
    }
    
    // Make loadSection available globally
    window.loadSection = loadSection;
});