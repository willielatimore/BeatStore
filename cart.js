// cart.js - COMPLETE WORKING VERSION
class ShoppingCart {
    constructor() {
        this.cart = [];
        this.shippingCost = 0;
        this.discount = 0;
        this.discountCode = '';
        this.init();
    }

    init() {
        this.loadCart();
        this.renderCart();
        this.setupEventListeners();
        this.updateCartCount();
        this.updateOrderSummary();
    }

    loadCart() {
        const savedCart = localStorage.getItem('djCart');
        this.cart = savedCart ? JSON.parse(savedCart) : [];
    }

    saveCart() {
        localStorage.setItem('djCart', JSON.stringify(this.cart));
        this.updateCartCount();
    }

    renderCart() {
        const container = document.getElementById('cartItems');
        
        if (!container) return;
        
        if (this.cart.length === 0) {
            container.innerHTML = this.getEmptyCartHTML();
            document.getElementById('checkoutBtn').disabled = true;
            return;
        }
        
        container.innerHTML = this.cart.map(item => this.createCartItemHTML(item)).join('');
        document.getElementById('checkoutBtn').disabled = false;
        
        // Add event listeners to new elements
        this.bindCartItemEvents();
    }

    getEmptyCartHTML() {
        return `
            <div class="empty-cart text-center py-5">
                <i class="bi bi-cart-x display-1 text-muted mb-4"></i>
                <h3 class="text-muted mb-3">Your cart is empty</h3>
                <p class="text-muted mb-4">Add some awesome DJ skins to get started!</p>
                <a href="index.html" class="btn btn-neon-lg">
                    <i class="bi bi-arrow-left"></i> Continue Shopping
                </a>
            </div>
        `;
    }

    createCartItemHTML(item) {
        const totalPrice = (item.price * item.quantity).toFixed(2);
        
        return `
            <div class="cart-item d-flex align-items-center" data-id="${item.id}">
                <div class="cart-item-image me-4">
                    <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
                </div>
                
                <div class="cart-item-details me-4">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <div class="cart-item-meta">
                        <span class="text-muted">Unit Price: $${item.price.toFixed(2)}</span>
                    </div>
                    <div class="cart-item-price">$${totalPrice}</div>
                </div>
                
                <div class="cart-item-actions ms-auto">
                    <div class="quantity-selector">
                        <button class="quantity-btn decrease" data-id="${item.id}">
                            <i class="bi bi-dash"></i>
                        </button>
                        <input type="number" class="quantity-input" 
                               value="${item.quantity}" min="1" max="99"
                               data-id="${item.id}">
                        <button class="quantity-btn increase" data-id="${item.id}">
                            <i class="bi bi-plus"></i>
                        </button>
                    </div>
                    
                    <button class="remove-item" data-id="${item.id}" title="Remove item">
                        <i class="bi bi-trash fs-5"></i>
                    </button>
                </div>
            </div>
        `;
    }

    bindCartItemEvents() {
        // Quantity buttons
        document.querySelectorAll('.quantity-btn.decrease').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('button').dataset.id;
                this.updateQuantity(id, -1);
            });
        });
        
        document.querySelectorAll('.quantity-btn.increase').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('button').dataset.id;
                this.updateQuantity(id, 1);
            });
        });
        
        // Quantity inputs
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                const newQuantity = parseInt(e.target.value);
                this.setQuantity(id, newQuantity);
            });
        });
        
        // Remove buttons
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('button').dataset.id;
                this.removeItem(id);
            });
        });
    }

    setupEventListeners() {
        // Update cart button
        const updateCartBtn = document.getElementById('updateCart');
        if (updateCartBtn) {
            updateCartBtn.addEventListener('click', () => {
                this.saveCart();
                this.showNotification('Cart updated!', 'success');
            });
        }
        
        // Shipping calculator
        const calculateShippingBtn = document.getElementById('calculateShipping');
        if (calculateShippingBtn) {
            calculateShippingBtn.addEventListener('click', () => {
                this.calculateShipping();
            });
        }
        
        // Promo code
        const applyPromoBtn = document.getElementById('applyPromo');
        if (applyPromoBtn) {
            applyPromoBtn.addEventListener('click', () => {
                this.applyPromoCode();
            });
        }
        
        const promoCodeInput = document.getElementById('promoCode');
        if (promoCodeInput) {
            promoCodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.applyPromoCode();
                }
            });
        }
        
        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.initiateCheckout();
            });
        }
    }

    updateQuantity(itemId, change) {
        const item = this.cart.find(item => item.id === itemId);
        if (!item) return;
        
        const newQuantity = item.quantity + change;
        if (newQuantity < 1) {
            this.removeItem(itemId);
            return;
        }
        
        item.quantity = newQuantity;
        this.saveCart();
        this.renderCart();
        this.updateOrderSummary();
    }

    setQuantity(itemId, quantity) {
        if (quantity < 1) {
            this.removeItem(itemId);
            return;
        }
        
        const item = this.cart.find(item => item.id === itemId);
        if (item) {
            item.quantity = quantity;
            this.saveCart();
            this.renderCart();
            this.updateOrderSummary();
        }
    }

    removeItem(itemId) {
        if (confirm('Remove this item from your cart?')) {
            this.cart = this.cart.filter(item => item.id !== itemId);
            this.saveCart();
            this.renderCart();
            this.updateOrderSummary();
            this.showNotification('Item removed from cart', 'info');
        }
    }

    updateOrderSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = this.shippingCost;
        const discount = this.discount;
        const total = subtotal + shipping - discount;
        
        // Update UI
        const subtotalEl = document.getElementById('subtotal');
        const shippingEl = document.getElementById('shipping');
        const discountEl = document.getElementById('discount');
        const totalEl = document.getElementById('totalAmount');
        
        if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        if (shippingEl) shippingEl.textContent = shipping > 0 ? `$${shipping.toFixed(2)}` : '-';
        if (discountEl) discountEl.textContent = discount > 0 ? `-$${discount.toFixed(2)}` : '$0.00';
        if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
        
        // Update cart count
        this.updateCartCount();
    }

    updateCartCount() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCount = document.getElementById('cartCount');
        const mobileCartCount = document.getElementById('mobileCartCount');
        
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
        
        if (mobileCartCount) {
            mobileCartCount.textContent = totalItems;
            mobileCartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    calculateShipping() {
        const country = document.getElementById('shippingCountry');
        const zip = document.getElementById('shippingZip');
        
        if (!country || !zip) return;
        
        const zipValue = zip.value.trim();
        if (!zipValue) {
            this.showNotification('Please enter your ZIP/postal code', 'warning');
            return;
        }
        
        // Mock shipping calculation
        const shippingRates = {
            'US': { standard: 9.99, express: 19.99 },
            'UK': { standard: 14.99, express: 29.99 },
            'CA': { standard: 12.99, express: 24.99 }
        };
        
        const rates = shippingRates[country.value] || shippingRates.US;
        
        const resultsEl = document.getElementById('shippingResults');
        if (resultsEl) {
            resultsEl.innerHTML = `
                <div class="shipping-option" data-rate="${rates.standard}">
                    <input type="radio" name="shipping" id="standard" checked>
                    <label for="standard" class="ms-2">
                        <strong>Standard Shipping</strong>
                        <br>
                        <small class="text-muted">7-10 business days</small>
                        <span class="float-end">$${rates.standard}</span>
                    </label>
                </div>
                <div class="shipping-option" data-rate="${rates.express}">
                    <input type="radio" name="shipping" id="express">
                    <label for="express" class="ms-2">
                        <strong>Express Shipping</strong>
                        <br>
                        <small class="text-muted">2-3 business days</small>
                        <span class="float-end">$${rates.express}</span>
                    </label>
                </div>
            `;
            resultsEl.classList.remove('d-none');
            
            // Add shipping option selection
            document.querySelectorAll('.shipping-option').forEach(option => {
                option.addEventListener('click', (e) => {
                    const rate = parseFloat(e.currentTarget.dataset.rate);
                    this.selectShipping(rate);
                });
            });
            
            // Set default shipping
            this.selectShipping(rates.standard);
        }
    }

    selectShipping(rate) {
        this.shippingCost = rate;
        this.updateOrderSummary();
    }

    applyPromoCode() {
        const codeInput = document.getElementById('promoCode');
        const code = codeInput ? codeInput.value.trim().toUpperCase() : '';
        const validPromoEl = document.getElementById('validPromo');
        
        const validCodes = {
            'DJ15': 0.15,  // 15% off
            'BEAT10': 0.10, // 10% off
        };
        
        if (!code) {
            this.showNotification('Please enter a promo code', 'warning');
            return;
        }
        
        if (validCodes[code]) {
            const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            this.discount = subtotal * validCodes[code];
            this.discountCode = code;
            
            if (validPromoEl) {
                validPromoEl.innerHTML = `<span class="badge bg-success">${code} - ${(validCodes[code] * 100)}% discount applied</span>`;
                validPromoEl.classList.remove('d-none');
            }
            
            this.updateOrderSummary();
            this.showNotification('Promo code applied successfully!', 'success');
        } else {
            if (validPromoEl) {
                validPromoEl.classList.add('d-none');
            }
            this.showNotification('Invalid promo code', 'error');
        }
    }

    initiateCheckout() {
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty', 'warning');
            return;
        }
        
        this.showNotification('Proceeding to checkout...', 'success');
        
        // Demo checkout process
        setTimeout(() => {
            const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const total = subtotal + this.shippingCost - this.discount;
            
            alert(`Checkout Complete!\n\nTotal: $${total.toFixed(2)}\n\nThank you for your order!`);
            
            // Clear cart after successful checkout
            this.cart = [];
            this.shippingCost = 0;
            this.discount = 0;
            this.discountCode = '';
            this.saveCart();
            this.renderCart();
            this.updateOrderSummary();
            
            // Clear promo code
            const promoCodeInput = document.getElementById('promoCode');
            if (promoCodeInput) promoCodeInput.value = '';
            
            const validPromoEl = document.getElementById('validPromo');
            if (validPromoEl) validPromoEl.classList.add('d-none');
        }, 1000);
    }

    showNotification(message, type = 'info') {
        // Create toast
        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} border-0`;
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
                             div.className = 'toast-container position-fixed top-0 end-0 p-3';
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

// Initialize cart
document.addEventListener('DOMContentLoaded', () => {
    window.shoppingCart = new ShoppingCart();
});