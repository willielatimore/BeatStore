// admin-auth.js - SIMPLIFIED WORKING VERSION
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin Auth loaded');
    
    // Demo credentials
    const DEMO_CREDENTIALS = {
        username: 'admin',
        password: 'BeatStore2024!'
    };
    
    // Initialize
    initAuth();
    
    function initAuth() {
        // Set focus to username
        const usernameInput = document.getElementById('adminUsername');
        if (usernameInput) {
            setTimeout(() => usernameInput.focus(), 100);
        }
        
        // Setup event listeners
        setupEventListeners();
        
        // Check for redirect message
        const redirectReason = sessionStorage.getItem('loginRedirectReason');
        if (redirectReason) {
            showError(redirectReason);
            sessionStorage.removeItem('loginRedirectReason');
        }
    }
    
    function setupEventListeners() {
        // Form submission
        const loginForm = document.getElementById('adminLoginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }
        
        // Password toggle
        const togglePasswordBtn = document.getElementById('togglePassword');
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
        }
        
        // Auto-focus password on username enter
        const usernameInput = document.getElementById('adminUsername');
        if (usernameInput) {
            usernameInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const passwordInput = document.getElementById('adminPassword');
                    if (passwordInput) passwordInput.focus();
                }
            });
        }
        
        // Auto-submit on password enter
        const passwordInput = document.getElementById('adminPassword');
        if (passwordInput) {
            passwordInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleLogin();
                }
            });
        }
    }
    
    function handleLogin(e) {
        if (e) e.preventDefault();
        
        // Get form values
        const usernameInput = document.getElementById('adminUsername');
        const passwordInput = document.getElementById('adminPassword');
        
        if (!usernameInput || !passwordInput) return;
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        // Basic validation
        if (!username || !password) {
            showError('Please enter both username and password');
            return;
        }
        
        // Show loading state
        setLoading(true);
        
        // Validate credentials
        setTimeout(() => {
            if (validateCredentials(username, password)) {
                loginSuccess(username);
            } else {
                loginFailed();
            }
            setLoading(false);
        }, 500);
    }
    
    function validateCredentials(username, password) {
        return username === DEMO_CREDENTIALS.username && 
               password === DEMO_CREDENTIALS.password;
    }
    
    function loginSuccess(username) {
        console.log('Login successful for:', username);
        
        // Create session data
        const sessionData = {
            username: username,
            loggedIn: true,
            timestamp: Date.now()
        };
        
        // Save to sessionStorage
        sessionStorage.setItem('adminSession', JSON.stringify(sessionData));
        
        // Redirect to admin panel
        window.location.href = 'admin.html';
    }
    
    function loginFailed() {
        console.log('Login failed');
        
        // Clear password field
        const passwordInput = document.getElementById('adminPassword');
        if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
        }
        
        // Show error message
        showError('Invalid username or password');
    }
    
    function togglePasswordVisibility() {
        const passwordInput = document.getElementById('adminPassword');
        const toggleBtn = document.getElementById('togglePassword');
        
        if (!passwordInput || !toggleBtn) return;
        
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        toggleBtn.innerHTML = type === 'password' ? 
            '<i class="bi bi-eye"></i>' : 
            '<i class="bi bi-eye-slash"></i>';
    }
    
    function setLoading(isLoading) {
        const loginBtn = document.getElementById('loginBtn');
        if (!loginBtn) return;
        
        if (isLoading) {
            loginBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Authenticating...';
            loginBtn.disabled = true;
        } else {
            loginBtn.innerHTML = '<i class="bi bi-box-arrow-in-right"></i> Login to Admin Panel';
            loginBtn.disabled = false;
        }
    }
    
    function showError(message) {
        const errorAlert = document.getElementById('loginError');
        const errorMessage = document.getElementById('errorMessage');
        
        if (errorAlert && errorMessage) {
            errorMessage.textContent = message;
            errorAlert.classList.remove('d-none');
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
                errorAlert.classList.add('d-none');
            }, 5000);
        }
    }
    
    // Demo reset function
    window.resetDemo = function() {
        if (confirm('Reset demo login system?')) {
            const usernameInput = document.getElementById('adminUsername');
            const passwordInput = document.getElementById('adminPassword');
            
            if (usernameInput) usernameInput.value = '';
            if (passwordInput) passwordInput.value = '';
            
            alert('Demo reset complete. Use:\nUsername: admin\nPassword: BeatStore2024!');
        }
    };
});