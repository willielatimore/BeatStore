// main.js - COMPLETE WORKING VERSION
class DJMarketplace {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.productsPerPage = 12;
        this.currentFilters = {
            category: 'all',
            brand: 'all',
            sort: 'newest',
            search: ''
        };

        this.init();
    }

    async init() {
        await this.loadProducts();
        this.setupEventListeners();
        this.renderProducts();
        this.updateCartCount();
        this.renderTrending();
        this.setupArtistSeries();
        this.setupMobileNavigation();
    }

    async loadProducts() {
        try {
            // Try to load from data/products.json
            const response = await fetch('data/products.json');
            if (!response.ok) throw new Error('Failed to load products');
            
            const data = await response.json();
            this.products = data.skins || [];
            this.filteredProducts = [...this.products];
        } catch (error) {
            console.warn('Using sample products:', error.message);
            // Fallback to sample products
            this.products = this.getSampleProducts();
            this.filteredProducts = [...this.products];
        }
    }

    getSampleProducts() {
        return [
            {
                id: 'sk001',
                name: 'Neon Pulse DJ Controller Skin',
                type: 'controller',
                category: 'pro',
                brand: 'Pioneer',
                price: 89.99,
                discount: 15,
                stock: 50,
                rating: 4.8,
                reviews: 127,
                preview: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&auto=format&fit=crop',
                description: 'High-quality vinyl skin with neon accents',
                sold: 345
            },
            {
                id: 'sk002',
                name: 'Carbon Fiber Mixer Skin',
                type: 'mixer',
                category: 'premium',
                brand: 'Allen & Heath',
                price: 129.99,
                stock: 25,
                rating: 4.9,
                reviews: 89,
                preview: 'https://images.unsplash.com/photo-1566305977571-5666677c6e98?w=400&auto=format&fit=crop',
                description: '3D textured carbon fiber skin',
                sold: 210
            },
            {
                id: 'sk003',
                name: 'Glow in the Dark Headphone Skin',
                type: 'headphones',
                category: 'fun',
                brand: 'Technics',
                price: 49.99,
                discount: 10,
                stock: 100,
                rating: 4.5,
                reviews: 56,
                preview: 'https://images.unsplash.com/photo-1593115057322-e94b77572f20?w=400&auto=format&fit=crop',
                description: 'Phosphorescent skin for night performances',
                sold: 189
            }
        ];
    }

    setupEventListeners() {
        // Filter change events
        const filterCategory = document.getElementById('filterCategory');
        const filterBrand = document.getElementById('filterBrand');
        const filterSort = document.getElementById('filterSort');
        
        if (filterCategory) {
            filterCategory.addEventListener('change', (e) => {
                this.currentFilters.category = e.target.value;
                this.applyFilters();
            });
        }

        if (filterBrand) {
            filterBrand.addEventListener('change', (e) => {
                this.currentFilters.brand = e.target.value;
                this.applyFilters();
            });
        }

        if (filterSort) {
            filterSort.addEventListener('change', (e) => {
                this.currentFilters.sort = e.target.value;
                this.applyFilters();
            });
        }

        // Search
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch());
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleSearch();
            });
        }

        // Load more
        const loadMoreBtn = document.getElementById('loadMore');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMoreProducts());
        }

        // Category cards
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const category = e.currentTarget.dataset.category;
                this.filterByCategory(category);
            });
        });

        // Dropdown filters
        document.querySelectorAll('.dropdown-item[data-filter]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = e.target.dataset.filter;
                this.filterByCategory(filter);
            });
        });

        // Event delegation for dynamic elements
        document.addEventListener('click', (e) => {
            // Wishlist buttons
            if (e.target.closest('.wishlist-btn')) {
                const productId = e.target.closest('.wishlist-btn').dataset.id;
                this.toggleWishlist(productId);
            }
            
            // Quick view buttons
            if (e.target.closest('.quick-view-btn')) {
                const productId = e.target.closest('.quick-view-btn').dataset.id;
                this.showQuickView(productId);
            }
            
            // Add to cart buttons
            if (e.target.closest('.add-to-cart-btn')) {
                const productId = e.target.closest('.add-to-cart-btn').dataset.id;
                this.addToCart(productId);
            }
        });
    }

    handleSearch() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            this.currentFilters.search = searchInput.value.toLowerCase();
            this.applyFilters();
        }
    }

    filterByCategory(category) {
        this.currentFilters.category = category;
        const filterSelect = document.getElementById('filterCategory');
        if (filterSelect) filterSelect.value = category;
        this.applyFilters();
        
        // Scroll to products
        const featuredSection = document.getElementById('featured');
        if (featuredSection) {
            featuredSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            // Category filter
            if (this.currentFilters.category !== 'all' && 
                product.type !== this.currentFilters.category) {
                return false;
            }
            
            // Brand filter
            if (this.currentFilters.brand !== 'all' && 
                product.brand?.toLowerCase() !== this.currentFilters.brand) {
                return false;
            }
            
            // Search filter
            if (this.currentFilters.search) {
                const searchable = `${product.name} ${product.description}`.toLowerCase();
                if (!searchable.includes(this.currentFilters.search)) return false;
            }
            
            return true;
        });

        // Apply sorting
        this.sortProducts();
        
        // Reset to first page
        this.currentPage = 1;
        
        // Render products
        this.renderProducts();
    }

    sortProducts() {
        switch (this.currentFilters.sort) {
            case 'price-low':
                this.filteredProducts.sort((a, b) => {
                    const priceA = a.price * (1 - (a.discount || 0) / 100);
                    const priceB = b.price * (1 - (b.discount || 0) / 100);
                    return priceA - priceB;
                });
                break;
                
            case 'price-high':
                this.filteredProducts.sort((a, b) => {
                    const priceA = a.price * (1 - (a.discount || 0) / 100);
                    const priceB = b.price * (1 - (b.discount || 0) / 100);
                    return priceB - priceA;
                });
                break;
                
            case 'popular':
                this.filteredProducts.sort((a, b) => (b.sold || 0) - (a.sold || 0));
                break;
                
            case 'rating':
                this.filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
                
            case 'newest':
            default:
                // Sort by ID (newest first)
                this.filteredProducts.sort((a, b) => b.id.localeCompare(a.id));
                break;
        }
    }

    renderProducts() {
        const grid = document.getElementById('productsGrid');
        if (!grid) return;
        
        // Calculate products to show
        const start = (this.currentPage - 1) * this.productsPerPage;
        const end = start + this.productsPerPage;
        const productsToShow = this.filteredProducts.slice(start, end);
        
        if (productsToShow.length === 0) {
            grid.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="bi bi-emoji-frown display-1 text-muted mb-3"></i>
                    <h3>No skins found</h3>
                    <p class="text-muted">Try changing your filters or search terms</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = productsToShow.map(product => this.createProductCard(product)).join('');
        
        // Update load more button
        const loadMoreBtn = document.getElementById('loadMore');
        if (loadMoreBtn) {
            loadMoreBtn.style.display = end >= this.filteredProducts.length ? 'none' : 'block';
        }
    }

    createProductCard(product) {
        const currentPrice = product.discount ? 
            (product.price * (1 - product.discount / 100)).toFixed(2) : 
            product.price.toFixed(2);
        
        const stockStatus = product.stock > 10 ? 'stock-in' : 
                           product.stock > 0 ? 'stock-low' : 'stock-out';
        const stockText = product.stock > 10 ? 'In Stock' : 
                         product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock';
        
        return `
            <div class="col-lg-3 col-md-4 col-sm-6">
                <div class="product-card" data-id="${product.id}">
                    <div class="product-image">
                        <img src="${product.preview}" 
                             alt="${product.name}"
                             loading="lazy">
                        
                        <div class="product-badges">
                            ${product.discount ? `<span class="badge bg-danger">-${product.discount}%</span>` : ''}
                        </div>
                        
                        <div class="product-actions">
                            <button class="action-btn wishlist-btn" data-id="${product.id}" 
                                    title="Add to wishlist">
                                <i class="bi bi-heart"></i>
                            </button>
                            <button class="action-btn quick-view-btn" data-id="${product.id}"
                                    title="Quick view">
                                <i class="bi bi-eye"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="product-info">
                        <div class="product-category">
                            ${this.formatCategory(product.type)} • ${product.brand || 'DJ Gear'}
                        </div>
                        
                        <h3 class="product-title">${product.name}</h3>
                        
                        <p class="product-description">${product.description}</p>
                        
                        <div class="product-price">
                            <span class="current-price">$${currentPrice}</span>
                            ${product.discount ? `
                                <span class="original-price">$${product.price.toFixed(2)}</span>
                            ` : ''}
                        </div>
                        
                        <div class="product-meta">
                            <div class="product-rating">
                                <div class="stars">
                                    ${this.generateStars(product.rating || 0)}
                                </div>
                                <span class="rating-count">(${product.reviews || 0})</span>
                            </div>
                            <div class="product-stock ${stockStatus}">
                                ${stockText}
                            </div>
                        </div>
                        
                        <button class="btn btn-neon w-100 mt-3 add-to-cart-btn" 
                                data-id="${product.id}"
                                ${product.stock <= 0 ? 'disabled' : ''}>
                            <i class="bi bi-cart-plus"></i> 
                            ${product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    generateStars(rating) {
        let stars = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars += '<i class="bi bi-star-fill"></i>';
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars += '<i class="bi bi-star-half"></i>';
            } else {
                stars += '<i class="bi bi-star"></i>';
            }
        }
        
        return stars;
    }

    formatCategory(category) {
        const categories = {
            'controller': 'Controller',
            'mixer': 'Mixer',
            'headphones': 'Headphones',
            'laptop': 'Laptop Skin'
        };
        return categories[category] || category;
    }

    loadMoreProducts() {
        this.currentPage++;
        this.renderProducts();
    }

    showQuickView(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        // For demo, just show alert
        alert(`Quick View: ${product.name}\nPrice: $${product.price}\nDescription: ${product.description}`);
    }

    toggleWishlist(productId) {
        const wishlist = JSON.parse(localStorage.getItem('djWishlist') || '[]');
        const index = wishlist.indexOf(productId);
        
        if (index === -1) {
            wishlist.push(productId);
            this.showNotification('Added to wishlist!', 'success');
        } else {
            wishlist.splice(index, 1);
            this.showNotification('Removed from wishlist', 'info');
        }
        
        localStorage.setItem('djWishlist', JSON.stringify(wishlist));
        this.updateWishlistCount();
    }

    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product || product.stock <= 0) return;
        
        const cart = JSON.parse(localStorage.getItem('djCart') || '[]');
        
        // Check if product already in cart
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity = (existingItem.quantity || 1) + 1;
        } else {
            cart.push({
                id: productId,
                name: product.name,
                price: product.discount ? 
                    product.price * (1 - product.discount / 100) : 
                    product.price,
                image: product.preview,
                quantity: 1
            });
        }
        
        localStorage.setItem('djCart', JSON.stringify(cart));
        this.updateCartCount();
        
        this.showNotification(`${product.name} added to cart!`, 'success');
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('djCart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
    }

    updateWishlistCount() {
        const wishlist = JSON.parse(localStorage.getItem('djWishlist') || '[]');
        const wishlistCount = document.getElementById('wishlistCount');
        if (wishlistCount) {
            wishlistCount.textContent = wishlist.length;
            wishlistCount.style.display = wishlist.length > 0 ? 'inline-block' : 'none';
        }
    }

    renderTrending() {
        const trendingGrid = document.getElementById('trendingGrid');
        if (!trendingGrid) return;
        
        // Get top 4 products by sales
        const trending = [...this.products]
            .sort((a, b) => (b.sold || 0) - (a.sold || 0))
            .slice(0, 4);
        
        trendingGrid.innerHTML = trending.map(product => this.createProductCard(product)).join('');
    }

    setupArtistSeries() {
        // This would setup artist series functionality
        console.log('Artist series setup complete');
    }

    setupMobileNavigation() {
        // Mobile navigation setup
        this.updateMobileCartCount();
    }

    updateMobileCartCount() {
        const cart = JSON.parse(localStorage.getItem('djCart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        
        const mobileCartCount = document.getElementById('mobileCartCount');
        if (mobileCartCount) {
            mobileCartCount.textContent = totalItems;
            mobileCartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    showNotification(message, type = 'success') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type} border-0`;
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        // Add to container
        const container = document.querySelector('.toast-container') || 
                         (() => {
                             const div = document.createElement('div');
                             div.className = 'toast-container position-fixed bottom-0 end-0 p-3';
                             document.body.appendChild(div);
                             return div;
                         })();
        
        container.appendChild(toast);
        
        // Show and auto-remove
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.djMarketplace = new DJMarketplace();
});