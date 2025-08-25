// Shopping cart management
class CartService {
    constructor() {
        this.cart = [];
        this.orders = [
            { id: 'ORD-001', customer: 'You', items: [{ name: 'टमाटर (Tomatoes)', quantity: 2, price: 40 }], total: 80, status: 'delivered', date: '2024-01-15', tracking: 'TRK123456' },
            { id: 'ORD-002', customer: 'You', items: [{ name: 'प्याज (Onions)', quantity: 1, price: 30 }, { name: 'आलू (Potatoes)', quantity: 1, price: 25 }], total: 55, status: 'shipped', date: '2024-01-18', tracking: 'TRK789012' },
            { id: 'ORD-003', customer: 'You', items: [{ name: 'आम (Mangoes)', quantity: 1, price: 120 }], total: 120, status: 'processing', date: '2024-01-20', tracking: 'TRK345678' }
        ];
    }

    // Add item to cart
    addToCart(productId) {
        const product = productService.getProductById(productId);
        if (!product) {
            showNotification('Product not found');
            return false;
        }
        
        if (product.stock === 0) {
            showNotification('Product is out of stock');
            return false;
        }
        
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            if (existingItem.quantity >= product.stock) {
                showNotification('Cannot add more items than available stock');
                return false;
            }
            existingItem.quantity += 1;
        } else {
            this.cart.push({ 
                ...product, 
                quantity: 1,
                addedAt: new Date().toISOString()
            });
        }
        
        this.updateCartUI();
        
        const productName = product.name[currentLanguage] || product.name.en || product.name;
        showNotification(`${productName} added to cart!`);
        return true;
    }

    // Remove item from cart
    removeFromCart(productId) {
        const itemIndex = this.cart.findIndex(item => item.id === productId);
        if (itemIndex !== -1) {
            const removedItem = this.cart.splice(itemIndex, 1)[0];
            this.updateCartUI();
            
            const productName = removedItem.name[currentLanguage] || removedItem.name.en || removedItem.name;
            showNotification(`${productName} removed from cart`);
            return true;
        }
        return false;
    }

    // Update item quantity in cart
    updateCartQuantity(productId, change) {
        const item = this.cart.find(item => item.id === productId);
        if (!item) return false;
        
        const product = productService.getProductById(productId);
        const newQuantity = item.quantity + change;
        
        if (newQuantity <= 0) {
            this.removeFromCart(productId);
            return true;
        }
        
        if (newQuantity > product.stock) {
            showNotification(`Only ${product.stock} items available in stock`);
            return false;
        }
        
        item.quantity = newQuantity;
        this.updateCartUI();
        return true;
    }

    // Get cart total
    getCartTotal() {
        return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    // Get cart item count
    getCartItemCount() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    // Clear cart
    clearCart() {
        this.cart = [];
        this.updateCartUI();
    }

    // Update cart UI
    updateCartUI() {
        const cartCount = document.getElementById('cart-count');
        const cartItems = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');
        
        if (!cartCount || !cartItems || !cartTotal) return;
        
        const totalItems = this.getCartItemCount();
        const totalPrice = this.getCartTotal();
        
        cartCount.textContent = totalItems;
        cartTotal.textContent = `₹${totalPrice.toFixed(2)}`;
        
        if (this.cart.length === 0) {
            const emptyMessage = currentLanguage === 'hi' ? 'आपकी कार्ट खाली है' : 'Your cart is empty';
            cartItems.innerHTML = `<p class="text-gray-500 text-center py-8">${emptyMessage}</p>`;
        } else {
            cartItems.innerHTML = this.cart.map(item => {
                const itemName = item.name[currentLanguage] || item.name.en || item.name;
                const removeText = currentLanguage === 'hi' ? 'हटाएं' : 'Remove';
                const perText = currentLanguage === 'hi' ? 'प्रति' : 'per';
                
                return `
                    <div class="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                        <div class="flex-1">
                            <h4 class="font-medium text-gray-900">${itemName}</h4>
                            <p class="text-sm text-gray-500">₹${item.price} ${perText} ${item.unit}</p>
                            <p class="text-xs text-gray-400">Stock: ${item.stock} available</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <button onclick="updateCartQuantity(${item.id}, -1)" 
                                    class="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">-</button>
                            <span class="w-8 text-center font-medium">${item.quantity}</span>
                            <button onclick="updateCartQuantity(${item.id}, 1)" 
                                    class="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition-colors ${item.quantity >= item.stock ? 'btn-disabled' : ''}"
                                    ${item.quantity >= item.stock ? 'disabled' : ''}>+</button>
                        </div>
                        <div class="text-right">
                            <p class="font-medium">₹${(item.price * item.quantity).toFixed(2)}</p>
                            <button onclick="removeFromCart(${item.id})" 
                                    class="text-red-500 text-sm hover:text-red-700 transition-colors">${removeText}</button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // Toggle cart sidebar
    toggleCart() {
        const sidebar = document.getElementById('cart-sidebar');
        if (sidebar) {
            sidebar.classList.toggle('translate-x-full');
        }
    }

    // Start checkout process
    checkout() {
        if (this.cart.length === 0) {
            const emptyCartMessage = currentLanguage === 'hi' ? 'आपकी कार्ट खाली है!' : 'Your cart is empty!';
            showNotification(emptyCartMessage);
            return;
        }
        
        // Check stock availability before checkout
        const unavailableItems = [];
        for (const cartItem of this.cart) {
            const currentProduct = productService.getProductById(cartItem.id);
            if (!currentProduct || currentProduct.stock < cartItem.quantity) {
                unavailableItems.push(cartItem);
            }
        }
        
        if (unavailableItems.length > 0) {
            const itemNames = unavailableItems.map(item => 
                item.name[currentLanguage] || item.name.en || item.name
            ).join(', ');
            showNotification(`Some items are no longer available: ${itemNames}`);
            
            // Remove unavailable items
            unavailableItems.forEach(item => this.removeFromCart(item.id));
            return;
        }
        
        document.getElementById('checkout-modal').classList.remove('hidden');
        document.getElementById('checkout-modal').classList.add('flex');
        
        // Reset checkout steps
        document.getElementById('checkout-step-1').classList.remove('hidden');
        document.getElementById('checkout-step-2').classList.add('hidden');
    }

    // Close checkout modal
    closeCheckout() {
        document.getElementById('checkout-modal').classList.add('hidden');
        document.getElementById('checkout-modal').classList.remove('flex');
        
        // Reset form
        const form = document.querySelector('#checkout-step-1');
        if (form) {
            const inputs = form.querySelectorAll('input, textarea');
            inputs.forEach(input => {
                input.value = '';
                authService.clearInputValidation(input.id);
            });
        }
        
        document.getElementById('verification-code').value = '';
        authService.clearInputValidation('verification-code');
    }

    // Add order to order history
    addOrder(orderData) {
        this.orders.unshift(orderData);
        this.renderOrders();
    }

    // Render orders
    renderOrders() {
        const container = document.getElementById('orders-list');
        if (!container) return;
        
        if (this.orders.length === 0) {
            const noOrdersMessage = currentLanguage === 'hi' ? 'कोई ऑर्डर नहीं मिला' : 'No orders found';
            container.innerHTML = `<p class="text-gray-500 text-center py-8">${noOrdersMessage}</p>`;
            return;
        }
        
        const trackOrderText = currentLanguage === 'hi' ? 'ऑर्डर ट्रैक करें' : 'Track Order';
        const reorderText = currentLanguage === 'hi' ? 'फिर से ऑर्डर करें' : 'Reorder';
        const placedOnText = currentLanguage === 'hi' ? 'दिनांक' : 'Placed on';
        const trackingText = currentLanguage === 'hi' ? 'ट्रैकिंग:' : 'Tracking:';
        const totalText = currentLanguage === 'hi' ? 'कुल:' : 'Total:';
        
        container.innerHTML = this.orders.map(order => `
            <div class="bg-white rounded-lg shadow-md p-6">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-lg font-semibold text-gray-900">Order ${order.id}</h3>
                        <p class="text-sm text-gray-500">${placedOnText} ${order.date}</p>
                    </div>
                    <span class="status-${order.status} px-3 py-1 rounded-full text-sm font-medium">
                        ${this.getStatusText(order.status)}
                    </span>
                </div>
                
                <div class="space-y-2 mb-4">
                    ${order.items.map(item => `
                        <div class="flex justify-between text-sm">
                            <span>${item.name} x${item.quantity}</span>
                            <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="border-t pt-4">
                    <div class="flex justify-between items-center">
                        <div>
                            <p class="text-sm text-gray-500">${trackingText} ${order.tracking}</p>
                        </div>
                        <div class="text-right">
                            <p class="text-lg font-semibold">${totalText} ₹${order.total.toFixed(2)}</p>
                        </div>
                    </div>
                </div>
                
                <div class="mt-4 flex gap-2">
                    <button onclick="trackOrder('${order.tracking}')" 
                            class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
                        ${trackOrderText}
                    </button>
                    ${order.status === 'delivered' ? 
                        `<button onclick="reorder('${order.id}')" 
                                 class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors">
                            ${reorderText}
                         </button>` : ''
                    }
                </div>
            </div>
        `).join('');
    }

    // Get localized status text
    getStatusText(status) {
        const statusTexts = {
            pending: { hi: 'लंबित', en: 'Pending' },
            processing: { hi: 'प्रसंस्करण', en: 'Processing' },
            shipped: { hi: 'भेजा गया', en: 'Shipped' },
            delivered: { hi: 'डिलीवर किया गया', en: 'Delivered' },
            cancelled: { hi: 'रद्द', en: 'Cancelled' }
        };
        
        return statusTexts[status] ? statusTexts[status][currentLanguage] : status;
    }

    // Track order
    trackOrder(tracking) {
        const trackingMessage = currentLanguage === 'hi' 
            ? `ट्रैकिंग ${tracking}: आपका ऑर्डर प्रोसेस हो रहा है और जल्द ही डिलीवर किया जाएगा!`
            : `Tracking ${tracking}: Your order is being processed and will be delivered soon!`;
        showNotification(trackingMessage);
    }

    // Reorder items
    reorder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        let addedItems = 0;
        
        order.items.forEach(orderItem => {
            // Find matching product by name (since IDs might have changed)
            const matchingProduct = productService.getAllProducts().find(product => 
                product.name.en === orderItem.name || 
                product.name.hi === orderItem.name ||
                orderItem.name.includes(product.name.en) ||
                orderItem.name.includes(product.name.hi)
            );
            
            if (matchingProduct && matchingProduct.stock > 0) {
                const existingItem = this.cart.find(cartItem => cartItem.id === matchingProduct.id);
                const quantityToAdd = Math.min(orderItem.quantity, matchingProduct.stock);
                
                if (existingItem) {
                    const newQuantity = Math.min(existingItem.quantity + quantityToAdd, matchingProduct.stock);
                    existingItem.quantity = newQuantity;
                } else {
                    this.cart.push({ 
                        ...matchingProduct, 
                        quantity: quantityToAdd,
                        addedAt: new Date().toISOString()
                    });
                }
                addedItems++;
            }
        });
        
        this.updateCartUI();
        
        if (addedItems > 0) {
            const successMessage = currentLanguage === 'hi' 
                ? 'आइटम कार्ट में जोड़े गए!' 
                : 'Items added to cart!';
            showNotification(successMessage);
        } else {
            const noItemsMessage = currentLanguage === 'hi' 
                ? 'कोई आइटम उपलब्ध नहीं है' 
                : 'No items available to add';
            showNotification(noItemsMessage);
        }
    }

    // Get cart data for checkout
    getCartData() {
        return {
            items: [...this.cart],
            total: this.getCartTotal(),
            itemCount: this.getCartItemCount()
        };
    }
}

// Initialize cart service
const cartService = new CartService();

// Global functions for HTML onclick handlers
function addToCart(productId) {
    cartService.addToCart(productId);
}

function removeFromCart(productId) {
    cartService.removeFromCart(productId);
}

function updateCartQuantity(productId, change) {
    cartService.updateCartQuantity(productId, change);
}

function toggleCart() {
    cartService.toggleCart();
}

function checkout() {
    cartService.checkout();
}

function closeCheckout() {
    cartService.closeCheckout();
}

function trackOrder(tracking) {
    cartService.trackOrder(tracking);
}

function reorder(orderId) {
    cartService.reorder(orderId);
}

// Make cart and orders globally accessible
let cart = cartService.cart;
let orders = cartService.orders;

// Update global references when cart changes
function updateCartUI() {
    cartService.updateCartUI();
}

function renderOrders() {
    cartService.renderOrders();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CartService, cartService };
}

