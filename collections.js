// collections.js - SIMPLIFIED WORKING VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('Collections page loaded');
    
    // Initialize collections functionality
    setupCollections();
    
    function setupCollections() {
        // Setup filter buttons
        const filterTags = document.querySelectorAll('.filter-tag');
        filterTags.forEach(tag => {
            tag.addEventListener('click', function() {
                const filter = this.dataset.filter;
                filterCollections(filter);
                
                // Update active state
                filterTags.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // Setup sort dropdown
        const sortSelect = document.getElementById('sortCollections');
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                sortCollections(this.value);
            });
        }
        
        // Setup collection item clicks
        document.addEventListener('click', function(e) {
            if (e.target.closest('.collection-item') || e.target.closest('.view-collection-btn')) {
                e.preventDefault();
                const collectionId = e.target.closest('[data-id]')?.dataset.id || 'demo';
                viewCollection(collectionId);
            }
        });
        
        // Load more button
        const loadMoreBtn = document.getElementById('loadMoreCollections');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', loadMoreCollections);
        }
        
        // Custom collection form
        const customForm = document.getElementById('customCollectionForm');
        if (customForm) {
            customForm.addEventListener('submit', function(e) {
                e.preventDefault();
                handleCustomCollection(this);
            });
        }
    }
    
    function filterCollections(filter) {
        console.log('Filtering by:', filter);
        // In a real app, this would filter the collections
        showNotification(`Filtered by: ${filter}`, 'info');
    }
    
    function sortCollections(sortBy) {
        console.log('Sorting by:', sortBy);
        // In a real app, this would sort the collections
        showNotification(`Sorted by: ${sortBy}`, 'info');
    }
    
    function viewCollection(collectionId) {
        console.log('Viewing collection:', collectionId);
        showNotification(`Opening collection ${collectionId}...`, 'info');
        
        // In a real app, this would show collection details
        // For demo, show a simple modal
        const collectionName = getCollectionName(collectionId);
        alert(`Collection: ${collectionName}\n\nThis would show all skins in the collection with purchase options.`);
    }
    
    function getCollectionName(id) {
        const names = {
            'demo': 'Demo Collection',
            'col001': 'Neon Glow Series',
            'col002': 'Carbon Elite',
            'col003': 'Retro Wave'
        };
        return names[id] || 'Unknown Collection';
    }
    
    function loadMoreCollections() {
        console.log('Loading more collections...');
        showNotification('Loading more collections...', 'info');
        
        // In a real app, this would load more collections
        setTimeout(() => {
            showNotification('More collections loaded!', 'success');
        }, 1000);
    }
    
    function handleCustomCollection(form) {
        console.log('Custom collection request submitted');
        
        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Show success message
        showNotification('Custom collection request submitted! Our team will contact you within 24 hours.', 'success');
        
        // Reset form and close modal
        form.reset();
        const modal = bootstrap.Modal.getInstance(document.getElementById('customCollectionModal'));
        if (modal) {
            modal.hide();
        }
    }
    
    function showNotification(message, type = 'info') {
        // Create toast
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
    
    // Update cart count
    updateCartCount();
    
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('djCart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
        
        const mobileCartCount = document.getElementById('mobileCartCount');
        if (mobileCartCount) {
            mobileCartCount.textContent = totalItems;
            mobileCartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }
});