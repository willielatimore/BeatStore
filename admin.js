// admin.js - SIMPLE VERSION (just for product management if needed)
class AdminPanel {
    constructor() {
        console.log('Admin Panel Initialized');
        // Product management logic can go here
    }
    
    init() {
        console.log('Admin Panel Ready');
        // Initialize any admin-specific functionality
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanel();
});