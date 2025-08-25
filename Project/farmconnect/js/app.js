// Main application logic
class FarmConnectApp {
    constructor() {
        this.currentView = 'marketplace';
        this.currentFarmerTab = 'profile';
        this.currentLanguage = CONFIG.APP.DEFAULT_LANGUAGE;
        
        this.init();
    }

    // Initialize the application
    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupEventListeners();
            this.loadInitialData();
            this.updateLanguageDisplay();
        });
    }

    // Setup event listeners
    setupEventListeners() {
        // Close cart when clicking outside
        document.addEventListener('click', (event) => {
            const cartSidebar = document.getElementById('cart-sidebar');
            const cartButton = event.target.closest('[onclick="toggleCart()"]');
            
            if (cartSidebar && !cartSidebar.contains(event.target) && !cartButton && !cartSidebar.classList.contains('translate-x-full')) {
                cartSidebar.classList.add('translate-x-full');
            }
        });

        // Close modals when clicking outside
        document.addEventListener('click', (event) => {
            const modals = ['checkout-modal', 'farmer-verification-modal'];
            
            modals.forEach(modalId => {
                const modal = document.getElementById(modalId);
                if (modal && !modal.classList.contains('hidden')) {
                    const modalContent = modal.querySelector('.bg-white');
                    if (modalContent && !modalContent.contains(event.target)) {
                        this.closeModal(modalId);
                    }
                }
            });
        });

        // Search on Enter key
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('keypress', (event) => {
                if (event.key === 'Enter') {
                    searchProducts();
                }
            });
        }

        // Real-time form validation
        this.setupFormValidation();
    }

    // Setup real-time form validation
    setupFormValidation() {
        // Checkout form validation
        const checkoutInputs = ['checkout-name', 'checkout-phone', 'checkout-email', 'checkout-address'];
        checkoutInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('blur', () => {
                    this.validateSingleInput(inputId);
                });
                
                input.addEventListener('input', () => {
                    // Clear error on input
                    authService.clearInputValidation(inputId);
                });
            }
        });

        // OTP input formatting
        const otpInputs = ['verification-code', 'farmer-otp'];
        otpInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', (event) => {
                    // Only allow numbers
                    event.target.value = event.target.value.replace(/\D/g, '');
                    
                    // Auto-submit when 6 digits entered
                    if (event.target.value.length === 6) {
                        if (inputId === 'verification-code') {
                            setTimeout(() => verifyOTPAndOrder(), 500);
                        }
                    }
                });
            }
        });

        // Phone number formatting
        const phoneInputs = ['checkout-phone', 'farmer-phone'];
        phoneInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', (event) => {
                    // Only allow numbers
                    event.target.value = event.target.value.replace(/\D/g, '');
                    
                    // Limit to 10 digits
                    if (event.target.value.length > 10) {
                        event.target.value = event.target.value.slice(0, 10);
                    }
                });
            }
        });
    }

    // Validate single input
    validateSingleInput(inputId) {
        const input = document.getElementById(inputId);
        if (!input) return;

        const value = input.value.trim();
        let errors = [];

        switch (inputId) {
            case 'checkout-name':
                errors = authService.validateInput('name', value);
                break;
            case 'checkout-phone':
                errors = authService.validateInput('phone', value);
                break;
            case 'checkout-email':
                errors = authService.validateInput('email', value);
                break;
            case 'checkout-address':
                errors = authService.validateInput('address', value);
                break;
        }

        authService.showInputError(inputId, errors);
    }

    // Load initial data
    loadInitialData() {
        productService.renderProducts(this.currentLanguage);
        productService.renderFarmerProducts();
        cartService.renderOrders();
        cartService.updateCartUI();
    }

    // Language Management
    switchLanguage(lang) {
        this.currentLanguage = lang;
        
        // Update language buttons
        document.getElementById('lang-en').classList.remove('bg-white', 'text-green-600');
        document.getElementById('lang-hi').classList.remove('bg-white', 'text-green-600');
        document.getElementById('lang-en').classList.add('text-white', 'hover:bg-white', 'hover:bg-opacity-20');
        document.getElementById('lang-hi').classList.add('text-white', 'hover:bg-white', 'hover:bg-opacity-20');
        
        if (lang === 'en') {
            document.getElementById('lang-en').classList.remove('text-white', 'hover:bg-white', 'hover:bg-opacity-20');
            document.getElementById('lang-en').classList.add('bg-white', 'text-green-600');
        } else {
            document.getElementById('lang-hi').classList.remove('text-white', 'hover:bg-white', 'hover:bg-opacity-20');
            document.getElementById('lang-hi').classList.add('bg-white', 'text-green-600');
        }
        
        // Update global language variable
        window.currentLanguage = lang;
        
        this.updateLanguageDisplay();
    }

    // Update language display
    updateLanguageDisplay() {
        // Update all elements with language data attributes
        document.querySelectorAll('[data-en][data-hi]').forEach(element => {
            if (this.currentLanguage === 'en') {
                element.textContent = element.getAttribute('data-en');
            } else {
                element.textContent = element.getAttribute('data-hi');
            }
        });
        
        // Update placeholder text
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            if (this.currentLanguage === 'en') {
                searchInput.placeholder = searchInput.getAttribute('data-placeholder-en');
            } else {
                searchInput.placeholder = searchInput.getAttribute('data-placeholder-hi');
            }
        }
        
        // Re-render dynamic content
        productService.renderProducts(this.currentLanguage);
        productService.renderFarmerProducts();
        cartService.renderOrders();
        cartService.updateCartUI();
    }

    // View Management
    switchView(view) {
        document.querySelectorAll('.view-container').forEach(container => {
            container.classList.add('hidden');
        });
        
        const viewContainer = document.getElementById(view + '-view');
        if (viewContainer) {
            viewContainer.classList.remove('hidden');
        }
        
        this.currentView = view;
        
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('bg-white', 'bg-opacity-20');
        });
        
        const activeBtn = document.querySelector(`[onclick="switchView('${view}')"]`);
        if (activeBtn) {
            activeBtn.classList.add('bg-white', 'bg-opacity-20');
        }
        
        // Load view-specific data
        if (view === 'farmer') {
            productService.renderFarmerProducts();
        } else if (view === 'orders') {
            cartService.renderOrders();
        }
    }

    // Farmer Dashboard Tab Management
    switchFarmerTab(tab) {
        // Hide all tab contents
        document.querySelectorAll('.farmer-tab-content').forEach(content => {
            content.classList.add('hidden');
        });
        
        // Show selected tab content
        const tabContent = document.getElementById('farmer-' + tab);
        if (tabContent) {
            tabContent.classList.remove('hidden');
        }
        
        // Update tab buttons
        document.querySelectorAll('.farmer-tab').forEach(btn => {
            btn.classList.remove('tab-active');
        });
        
        const activeTab = document.querySelector(`[onclick="switchFarmerTab('${tab}')"]`);
        if (activeTab) {
            activeTab.classList.add('tab-active');
        }
        
        this.currentFarmerTab = tab;
        
        // Load tab-specific data
        if (tab === 'products') {
            productService.renderFarmerProducts();
        }
    }

    // Modal Management
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    }

    // Notification System
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notification-text');
        
        if (!notification || !notificationText) return;
        
        notificationText.textContent = message;
        
        // Set notification color based on type
        notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg notification z-50 ${
            type === 'error' ? 'bg-red-500' : 
            type === 'warning' ? 'bg-yellow-500' : 
            'bg-green-500'
        } text-white`;
        
        notification.classList.remove('hidden');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    }

    // Utility Functions
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Local Storage Management
    saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
        }
    }

    loadFromLocalStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            return null;
        }
    }

    // Analytics and Tracking
    trackEvent(eventName, eventData = {}) {
        if (CONFIG.APP.FEATURES.ANALYTICS) {
            console.log('Analytics Event:', eventName, eventData);
            // In production, send to analytics service
        }
    }

    // Error Handling
    handleError(error, context = '') {
        console.error(`Error in ${context}:`, error);
        this.showNotification('An error occurred. Please try again.', 'error');
    }

    // Performance Monitoring
    measurePerformance(name, fn) {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        console.log(`${name} took ${end - start} milliseconds`);
        return result;
    }
}

// Initialize the application
const farmConnectApp = new FarmConnectApp();

// Global variables for backward compatibility
let currentLanguage = CONFIG.APP.DEFAULT_LANGUAGE;

// Global functions for HTML onclick handlers
function switchView(view) {
    farmConnectApp.switchView(view);
}

function switchLanguage(lang) {
    farmConnectApp.switchLanguage(lang);
}

function switchFarmerTab(tab) {
    farmConnectApp.switchFarmerTab(tab);
}

function showNotification(message, type = 'success') {
    farmConnectApp.showNotification(message, type);
}

function showFarmerVerification() {
    const modal = document.getElementById('farmer-verification-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeFarmerVerification() {
    farmConnectApp.closeModal('farmer-verification-modal');
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FarmConnectApp, farmConnectApp };
}